import { useEffect, useState } from "react";
import { usePageTitle } from "../utils/pageTitle";
import { Link, useNavigate } from "react-router-dom";
import { addDoc, collection, doc, increment, serverTimestamp, updateDoc } from "firebase/firestore";
import { HiOutlineCheckCircle, HiOutlineTag } from "react-icons/hi2";
import { auth, db } from "../services/firebase";
import dashboardBg from "../assets/dashboard-bg.jpg";
import { CATEGORIES } from "../constants/categories";
import CategorySelect from "../components/CategorySelect";
import PhotoSlot from "../components/PhotoSlot";
import { ensurePublicProfile } from "../utils/publicProfile";
import { DetailsFields, PriceField } from "../components/PostDetailsFields";
import { PRICE_MAX } from "../utils/postDetails";
import { useLang } from "../i18n/LanguageContext";

const inter = { fontFamily: "'Inter', 'Noto Sans Myanmar', sans-serif" };

// --- Cloudinary unsigned upload config (these are NOT secrets; safe in client code) ---
const CLOUDINARY_CLOUD_NAME = "jrwzbtls";
const CLOUDINARY_LISTINGS_PRESET = "campushub_listings_unsigned";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PHOTOS = 3;
const TITLE_MAX = 80;
const DESCRIPTION_MAX = 600;

export default function CreateListing() {
  const { t } = useLang();
  usePageTitle(t("cl.pageTitle"));
  // Category names in the current language (stored values stay the keys).
  const categoryOptions = CATEGORIES.map((c) => ({ key: c.key, label: t(`cat.${c.key}`) }));
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  // Stage 16 details. Currency is the seller's choice per post (not the app language).
  const [currency, setCurrency] = useState("MMK");
  const [condition, setCondition] = useState("");
  const [meetupSpot, setMeetupSpot] = useState("flexible");
  const [negotiable, setNegotiable] = useState(false);
  const [category, setCategory] = useState("");
  const [photos, setPhotos] = useState([null, null, null]); // slot values: null | { url, uploading }
  const [submitting, setSubmitting] = useState(false);
  const [posted, setPosted] = useState(false);
  const [popup, setPopup] = useState({ show: false, text: "", ok: true });

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 80);
    return () => clearTimeout(timer);
  }, []);

  const showPopup = (text, ok = true, ms = 2600) => {
    setPopup({ show: true, text, ok });
    setTimeout(() => setPopup((p) => ({ ...p, show: false })), ms);
  };

  const filledPhotoCount = photos.filter((p) => p && p.url).length;
  const anyUploading = photos.some((p) => p && p.uploading);

  const handlePhotoChange = async (slotIndex, e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = ""; // let the same file be re-picked later
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showPopup(t("form.errImage"), false);
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      showPopup(t("form.errTooBig"), false);
      return;
    }

    setPhotos((prev) => {
      const next = [...prev];
      next[slotIndex] = { url: null, uploading: true };
      return next;
    });

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLOUDINARY_LISTINGS_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.secure_url) {
        throw new Error((json && json.error && json.error.message) || "Upload failed");
      }
      setPhotos((prev) => {
        const next = [...prev];
        next[slotIndex] = { url: json.secure_url, uploading: false };
        return next;
      });
    } catch (err) {
      console.error("Listing photo upload failed:", err);
      setPhotos((prev) => {
        const next = [...prev];
        next[slotIndex] = null;
        return next;
      });
      showPopup(t("form.errUpload"), false);
    }
  };

  const removePhoto = (slotIndex) => {
    setPhotos((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setCategory("");
    setPhotos([null, null, null]);
    // 19-2b: also clear the stage-16 details, so "Post another" starts fresh.
    setCurrency("MMK");
    setCondition("");
    setMeetupSpot("flexible");
    setNegotiable(false);
    setPosted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const priceNum = Math.round(Number(price)); // whole numbers only (firestore.rules)
    const photoUrls = photos.filter((p) => p && p.url).map((p) => p.url);

    if (!trimmedTitle) return showPopup(t("cl.errTitle"), false);
    if (!trimmedDescription) return showPopup(t("form.errDescription"), false);
    if (!price || !(priceNum > 0)) return showPopup(t("form.errPrice"), false);
    if (priceNum > PRICE_MAX) return showPopup(t("form.errPriceHigh"), false);
    if (!condition) return showPopup(t("form.errCondition"), false);
    if (!category) return showPopup(t("form.errCategory"), false);
    if (photoUrls.length < 1) return showPopup(t("form.errPhoto"), false);
    if (photoUrls.length > MAX_PHOTOS) return showPopup(t("form.errMaxPhotos", { max: MAX_PHOTOS }), false);

    setSubmitting(true);
    try {
      await addDoc(collection(db, "listings"), {
        sellerId: user.uid,
        title: trimmedTitle,
        description: trimmedDescription,
        price: priceNum,
        currency,
        condition,
        meetupSpot,
        negotiable,
        category,
        photos: photoUrls,
        status: "active",
        createdAt: serverTimestamp(),
      });
      // Keep the Dashboard "Listings" tile in step. The post already
      // succeeded, so a failure here is logged, never shown as a failed post.
      try {
        await updateDoc(doc(db, "users", user.uid), { listingsCount: increment(1) });
      } catch (countErr) {
        console.error("Couldn't update listingsCount:", countErr);
      }
      // Make sure our name/photo mirror exists so this post shows who we are.
      // The post already succeeded, so a failure here is only logged.
      try {
        await ensurePublicProfile(user.uid, user.email || "");
      } catch (mirrorErr) {
        console.error("Couldn't sync publicProfiles:", mirrorErr);
      }
      setPosted(true);
    } catch (err) {
      console.error("Couldn't post listing:", err);
      showPopup(t("cl.err"), false);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-[#d6bd97]/25 bg-[#090704]/70 px-4 py-3 text-[#f4e6cd] placeholder:text-white/30 outline-none transition focus:border-[#c9963f] focus:shadow-[0_0_0_4px_rgba(201,150,63,0.18)]";
  const labelClass = "mb-2 block text-sm font-medium text-[#f4e6cd]/75";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0d0b07] px-4 py-8 sm:px-6" style={inter}>
      {/* Background: same photo + overlay stack as Dashboard/Profile/Admin */}
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${dashboardBg})` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-[#0d0b07]/85" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a120a]/45 via-[#0d0b07]/75 to-black/95" aria-hidden />

      {/* Ambient warm glow, same bronze→amber language as the CTA button's own shadow */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gradient-to-br from-[#c9963f]/25 via-[#8f774b]/10 to-transparent blur-3xl"
        aria-hidden
      />

      {/* Large faint tag watermark — grounds the page in "you're pricing & listing an item",
          reusing the same icon Admin already uses to represent listings/posts */}
      <HiOutlineTag
        className="pointer-events-none absolute -right-16 top-20 hidden h-[26rem] w-[26rem] -rotate-12 text-[#d6bd97]/[0.05] sm:block"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-2xl">
        <Link
          to="/dashboard"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#c9963f] transition-colors hover:text-[#d6bd97]"
        >
          {t("form.backDashboard")}
        </Link>

        <div
          className="relative overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all duration-700 sm:p-8"
          style={{
            opacity: show ? 1 : 0,
            transform: show ? "translateY(0)" : "translateY(16px)",
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
            style={{ background: "linear-gradient(90deg,#8f774b,#c9963f)" }}
          />

          {posted ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/10 shadow-[0_8px_26px_rgba(16,185,129,0.25)]">
                <HiOutlineCheckCircle className="h-7 w-7 text-emerald-300" />
              </div>
              <h1 className="mt-4 text-2xl font-bold text-white" style={inter}>
                {t("cl.done")}
              </h1>
              <p className="mt-2 text-sm text-[#f4e6cd]/55">{t("cl.doneBody")}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button onClick={resetForm} className="btn-quiet h-11 rounded-2xl px-6 text-sm">
                  {t("form.postAnother")}
                </button>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex h-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] px-6 text-sm font-semibold text-white/75 transition-all duration-200 hover:bg-white/[0.09] hover:text-white"
                >
                  {t("form.backToDashboard")}
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-white sm:text-3xl" style={inter}>
                {t("cl.heading")}
              </h1>
              <p className="mt-1 text-sm text-[#f4e6cd]/55">
                {t("cl.intro")}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="post-title" className={labelClass}>{t("form.title")}</label>
                    <span className="mb-2 text-[11px] text-[#f4e6cd]/30">{title.length}/{TITLE_MAX}</span>
                  </div>
                  <input
                    id="post-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t("cl.titlePh")}
                    className={inputClass}
                    maxLength={TITLE_MAX}
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="post-description" className={labelClass}>{t("form.description")}</label>
                    <span className="mb-2 text-[11px] text-[#f4e6cd]/30">{description.length}/{DESCRIPTION_MAX}</span>
                  </div>
                  <textarea
                    id="post-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t("cl.descPh")}
                    rows={4}
                    className={inputClass}
                    maxLength={DESCRIPTION_MAX}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <PriceField
                    price={price}
                    setPrice={setPrice}
                    currency={currency}
                    setCurrency={setCurrency}
                    inputClass={inputClass}
                    labelClass={labelClass}
                  />
                  <div>
                    <p className={labelClass}>{t("form.category")}</p>
                    <CategorySelect value={category} onChange={setCategory} options={categoryOptions} inputClass={inputClass} label={t("form.category")} />
                    <p className="mt-1.5 h-4 text-[11px] text-[#f4e6cd]/40">&nbsp;</p>
                  </div>
                </div>

                <DetailsFields
                  isListing={true}
                  condition={condition}
                  setCondition={setCondition}
                  meetupSpot={meetupSpot}
                  setMeetupSpot={setMeetupSpot}
                  negotiable={negotiable}
                  setNegotiable={setNegotiable}
                  inputClass={inputClass}
                  labelClass={labelClass}
                />

                <div>
                  <label className={labelClass}>
                    {t("form.photos")}{" "}
                    <span className="text-[#f4e6cd]/40">
                      {t("form.photosCountReq", { n: filledPhotoCount, max: MAX_PHOTOS })}
                    </span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((slotIndex) => (
                      <PhotoSlot
                        key={slotIndex}
                        slotIndex={slotIndex}
                        slot={photos[slotIndex]}
                        onChange={handlePhotoChange}
                        onRemove={removePhoto}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || anyUploading}
                  className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#8f774b] to-[#c9963f] text-sm font-bold tracking-[0.04em] text-[#f4e6cd] shadow-[0_6px_18px_rgba(143,119,75,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#9c8352] hover:to-[#d6a24a] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? t("form.posting") : anyUploading ? t("form.uploading") : t("cl.submit")}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {popup.show && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 top-[calc(16px+env(safe-area-inset-top,0px))] z-[70] w-72 max-w-[78vw] rounded-xl p-4 text-sm font-semibold text-white shadow-lg animate-cl-slide-in ${
            popup.ok ? "bg-gradient-to-r from-[#8f774b] to-[#c9963f]" : "bg-gradient-to-r from-red-500 to-rose-500"
          }`}
        >
          {popup.text}
        </div>
      )}

      <style>{`
        @keyframes cl-slide-in {
          0% { transform: translateX(120%); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        .animate-cl-slide-in { animation: cl-slide-in 0.35s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .animate-cl-slide-in { animation: none; }
        }
      `}</style>
    </div>
  );
}
