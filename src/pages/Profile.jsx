import { useEffect, useMemo, useState } from "react";
import { usePageTitle } from "../utils/pageTitle";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, updateDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { memberSinceFor } from "../utils/publicProfile";
import dashboardBg from "../assets/dashboard-bg.jpg";
import { useLang } from "../i18n/LanguageContext";
import { reviewNoteText } from "../utils/adminLog";

const inter = { fontFamily: "'Inter', 'Noto Sans Myanmar', sans-serif" };

// --- Cloudinary unsigned upload config (these are NOT secrets; safe in client code) ---
const CLOUDINARY_CLOUD_NAME = "jrwzbtls";
const CLOUDINARY_UPLOAD_PRESET = "campushub_unsigned";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

// Wide range: last 10 years (alumni) .. +7 (current students' expected year)
const GRAD_YEARS = (() => {
  const y = new Date().getFullYear();
  const arr = [];
  for (let yr = y - 10; yr <= y + 7; yr++) arr.push(String(yr));
  return arr;
})();

const isFilled = (v) => v != null && String(v).trim() !== "";
const pad2 = (n) => String(Number(n) || 0).padStart(2, "0");

const formatMemberSince = (createdAt) => {
  try {
    let d;
    if (createdAt && typeof createdAt.toDate === "function") d = createdAt.toDate();
    else if (typeof createdAt === "string") d = new Date(createdAt);
    else return "—";
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
  } catch {
    return "—";
  }
};

export default function Profile() {
  const { t } = useLang();
  usePageTitle(t("nav.profile"));
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [popup, setPopup] = useState({ show: false, text: "", ok: true });

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    bio: "",
    university: "",
    department: "",
    graduationYear: "",
    studentId: "",
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        navigate("/login");
        return;
      }
      setUser(currentUser);
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        const data = snap.exists() ? snap.data() : null;
        setProfile(data);
        if (data) {
          setForm({
            fullName: data.fullName || "",
            username: data.username || "",
            bio: data.bio || "",
            university: data.university || "",
            department: data.department || "",
            graduationYear: data.graduationYear || "",
            studentId: data.studentId || "",
          });
        }
      } catch (err) {
        console.error("Profile load failed:", err);
        // store the key, not the text, so this effect needn't re-run (and reset the form) on a language change
        setPopup({ show: true, text: "", textKey: "prof.loadErr", ok: false });
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, [navigate]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const completionPct = useMemo(() => {
    const fields = [form.fullName, form.bio, form.department, form.graduationYear, form.university, profile?.profilePhoto];
    return Math.round((fields.filter(isFilled).length / 6) * 100);
  }, [form, profile]);

  const showPopup = (text, ok = true, ms = 2200) => {
    setPopup({ show: true, text, textKey: null, ok });
    setTimeout(() => setPopup((p) => ({ ...p, show: false })), ms);
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = ""; // let the same file be re-picked later
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) {
      showPopup(t("form.errImage"), false);
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      showPopup(t("form.errTooBig"), false, 2800);
      return;
    }
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.secure_url) {
        throw new Error((json && json.error && json.error.message) || "Upload failed");
      }
      const url = json.secure_url;

      // Recompute completion from STORED fields + the new photo, then save both.
      const completionFields = [profile?.fullName, profile?.bio, profile?.department, profile?.graduationYear, profile?.university, url];
      const allFilled = completionFields.every(isFilled);

      await updateDoc(doc(db, "users", user.uid), { profilePhoto: url, profileCompleted: allFilled });
      setProfile((p) => ({ ...(p || {}), profilePhoto: url, profileCompleted: allFilled }));

      // Keep the public mirror in sync so listings show the current photo.
      try {
        await setDoc(
          doc(db, "publicProfiles", user.uid),
          { name: displayName, photo: url, updatedAt: serverTimestamp() },
          { merge: true }
        );
      } catch (mirrorErr) {
        console.error("Couldn't sync publicProfiles:", mirrorErr);
      }

      showPopup(t("prof.photoUpdated"));
    } catch (err) {
      console.error("Photo upload failed:", err);
      showPopup(t("prof.photoErr"), false, 3200);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const completionFields = [form.fullName, form.bio, form.department, form.graduationYear, form.university, profile?.profilePhoto];
      const allFilled = completionFields.every(isFilled);

      // Partial update — never sends approved/role, so the security rules stay satisfied.
      await updateDoc(doc(db, "users", user.uid), {
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        bio: form.bio.trim(),
        university: form.university.trim(),
        department: form.department.trim(),
        graduationYear: form.graduationYear,
        studentId: form.studentId.trim(),
        profileCompleted: allFilled,
      });

      setProfile((p) => ({
        ...(p || {}),
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        bio: form.bio.trim(),
        university: form.university.trim(),
        department: form.department.trim(),
        graduationYear: form.graduationYear,
        studentId: form.studentId.trim(),
        profileCompleted: allFilled,
      }));

      // Keep the public mirror in sync so listings show the current name/photo.
      try {
        await setDoc(
          doc(db, "publicProfiles", user.uid),
          {
            name: displayName,
            photo: profile?.profilePhoto || "",
            department: form.department.trim().slice(0, 80),
            ...(memberSinceFor(user) ? { memberSince: memberSinceFor(user) } : {}),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (mirrorErr) {
        console.error("Couldn't sync publicProfiles:", mirrorErr);
      }

      showPopup(allFilled ? t("prof.savedAll") : t("prof.saved"));
    } catch (err) {
      console.error("Profile save failed:", err);
      showPopup(t("prof.saveErr"), false, 2800);
    } finally {
      setSaving(false);
    }
  };

  const displayName = (form.fullName || form.username || user?.email || t("prof.yourProfile")).trim();
  const initial = (form.fullName || form.username || user?.email || "?").trim().charAt(0).toUpperCase() || "?";
  const photo = profile?.profilePhoto || "";
  const photoIsUrl = /^https?:\/\//i.test(photo);

  const inputClass =
    "w-full rounded-2xl border border-[#d6bd97]/25 bg-[#090704]/70 px-4 py-3 text-[#f4e6cd] placeholder:text-white/30 outline-none transition focus:border-[#c9963f] focus:shadow-[0_0_0_4px_rgba(201,150,63,0.18)]";
  const labelClass = "mb-2 block text-sm font-medium text-[#f4e6cd]/75";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0d0b07] px-4 py-8 sm:px-6" style={inter}>
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${dashboardBg})` }} aria-hidden />
      <div className="absolute inset-0 bg-[#0d0b07]/85" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a120a]/45 via-[#0d0b07]/70 to-black/95" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <Link to="/dashboard" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#c9963f] transition-colors hover:text-[#d6bd97]">
          ← Back to dashboard
        </Link>

        {/* Stage 18c-2: the admin's "Request changes" note, while still pending. */}
        {!loading && profile && profile.approved !== true && String(profile.changesRequested ?? "").trim() !== "" && (
          <div role="status" className="mb-5 rounded-2xl border border-[#c9963f]/35 bg-[#c9963f]/[0.08] px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8c88f]">{t("prof.changesTitle")}</p>
            <p className="mt-1 text-sm leading-6 text-[#f4e6cd]/90">{reviewNoteText(profile.changesRequested, t)}</p>
            <p className="mt-1 text-xs text-white/45">{t("prof.changesBody")}</p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-3 rounded-[24px] border border-white/10 bg-white/[0.05] p-8 text-white/60 backdrop-blur-xl">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-[#c9963f]" />
            {t("prof.loading")}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_1fr]">
            {/* IDENTITY CARD */}
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.05] shadow-[0_20px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              <div className="h-[3px] bg-gradient-to-r from-[#8f774b] to-[#c9963f]" />
              <div className="p-5 text-center sm:p-6">
                <div className="relative mx-auto h-[92px] w-[92px]">
                  {photoIsUrl ? (
                    <img src={photo} alt={t("prof.yourProfile")} className="h-[92px] w-[92px] rounded-full object-cover ring-2 ring-[#c9963f]/40" />
                  ) : (
                    <div className="flex h-[92px] w-[92px] items-center justify-center rounded-full bg-gradient-to-br from-[#8f774b] to-[#c9963f] text-3xl font-semibold text-[#f4e6cd] shadow-[0_8px_26px_rgba(143,119,75,0.45)]">
                      {initial}
                    </div>
                  )}
                  {uploadingPhoto && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55">
                      <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-[#f4e6cd]" />
                    </div>
                  )}
                </div>
                <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#c9963f]/40 px-3.5 py-1.5 text-xs font-medium text-[#d6bd97] transition hover:border-[#c9963f] hover:text-[#f4e6cd]">
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} disabled={uploadingPhoto} />
                  {uploadingPhoto ? t("prof.uploading") : photoIsUrl ? t("prof.changePhoto") : t("prof.addPhoto")}
                </label>

                <h2 className="mt-3 text-xl font-semibold text-[#f4e6cd]" style={inter}>{displayName}</h2>
                <p className="mt-0.5 text-[13px] text-[#f4e6cd]/60">
                  <span lang="en">{form.username ? `@${form.username}` : "@student"}</span> · {profile?.role === "admin" ? t("nav.admin") : t("nav.student")}
                </p>

                <div className="my-5 h-px bg-white/10" />

                <div className="flex flex-col gap-3.5 text-left">
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="text-[#f4e6cd]/50">{t("prof.email")}</span>
                    <span className="truncate text-right font-medium text-[#f4e6cd]">{user?.email || profile?.email || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="text-[#f4e6cd]/50">{t("prof.university")}</span>
                    <span className="text-right font-medium text-[#f4e6cd]">{form.university || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="text-[#f4e6cd]/50">{t("prof.department")}</span>
                    <span className="text-right font-medium text-[#f4e6cd]">{form.department || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="text-[#f4e6cd]/50">{t("prof.memberSince")}</span>
                    <span className="text-right font-medium text-[#f4e6cd]">{formatMemberSince(profile?.createdAt)}</span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[[t("dash.listings"), profile?.listingsCount], [t("nav.services"), profile?.servicesCount], [t("nav.saved"), profile?.savedCount]].map(([label, n]) => (
                    <div key={label} className="rounded-2xl border border-white/[0.07] bg-black/25 px-1.5 py-2.5">
                      <div className="text-lg font-semibold text-[#d6bd97]">{pad2(n)}</div>
                      <div className="mt-0.5 text-[10px] uppercase tracking-[0.08em] text-[#f4e6cd]/45">{label}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 text-left">
                  <div className="flex justify-between text-xs text-[#f4e6cd]/65">
                    <span>{t("prof.completion")}</span>
                    <span className="font-semibold text-[#d6bd97]">{completionPct}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#8f774b] to-[#c9963f] transition-[width] duration-500" style={{ width: `${completionPct}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* EDIT FORM */}
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.05] shadow-[0_20px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              <div className="h-[3px] bg-[#d6bd97]/80" />
              <div className="p-6 sm:p-7">
                <h1 className="text-2xl font-semibold text-[#f4e6cd] sm:text-3xl" style={inter}>{t("prof.edit")}</h1>
                <p className="mt-1.5 mb-6 text-sm text-[#f4e6cd]/60">{t("prof.editIntro")}</p>

                <div className="space-y-4">
                  <div>
                    <label className={labelClass} htmlFor="fullName">{t("prof.fullName")}</label>
                    <input id="fullName" name="fullName" value={form.fullName} onChange={onChange} placeholder={t("prof.fullNamePh")} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="username">{t("prof.username")}</label>
                    <input id="username" name="username" value={form.username} onChange={onChange} placeholder={t("prof.usernamePh")} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="bio">{t("prof.bio")}</label>
                    <textarea id="bio" name="bio" value={form.bio} onChange={onChange} rows={3} placeholder={t("prof.bioPh")} className={`${inputClass} resize-none`} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass} htmlFor="university">{t("prof.university")}</label>
                      <input id="university" name="university" value={form.university} onChange={onChange} placeholder={t("prof.universityPh")} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="department">{t("prof.department")}</label>
                      <input id="department" name="department" value={form.department} onChange={onChange} placeholder={t("prof.departmentPh")} className={inputClass} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass} htmlFor="graduationYear">{t("prof.gradYear")}</label>
                      <div className="relative">
                        <select id="graduationYear" name="graduationYear" value={form.graduationYear} onChange={onChange} className={`${inputClass} appearance-none pr-10`}>
                          <option value="" className="bg-[#1e211e]">{t("prof.selectYear")}</option>
                          {GRAD_YEARS.map((y) => (
                            <option key={y} value={y} className="bg-[#1e211e]">{y}</option>
                          ))}
                        </select>
                        <svg viewBox="0 0 16 16" className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d6bd97]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#f4e6cd]/40">{t("prof.gradHint")}</p>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="studentId">{t("prof.studentId")}</label>
                      <input id="studentId" name="studentId" value={form.studentId} onChange={onChange} placeholder="e.g. 20/1234" className={inputClass} />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="group relative mt-7 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#8f774b] to-[#c9963f] px-6 py-3.5 text-base font-semibold tracking-[0.04em] text-[#f4e6cd] transition-all duration-300 hover:-translate-y-0.5 hover:from-[#9c8352] hover:to-[#d6a24a] hover:shadow-[0_6px_18px_rgba(143,119,75,0.3)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                >
                  <span className="relative z-10">{saving ? t("prof.saving") : t("prof.save")}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {popup.show && (
        <div className={`fixed top-6 right-6 z-50 w-72 max-w-[78vw] rounded-xl p-4 font-semibold text-white shadow-lg animate-slide-in ${popup.ok ? "bg-gradient-to-r from-[#8f774b] to-[#c9963f]" : "bg-gradient-to-r from-red-500 to-rose-500"}`}>
          {popup.textKey ? t(popup.textKey) : popup.text}
        </div>
      )}

      <style>
        {`
          @keyframes slide-in {
            0% { transform: translateX(120%); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
          }
          .animate-slide-in { animation: slide-in 0.45s ease-out forwards; }
          @media (prefers-reduced-motion: reduce) {
            .animate-slide-in { animation: none; }
          }
        `}
      </style>
    </div>
  );
}
