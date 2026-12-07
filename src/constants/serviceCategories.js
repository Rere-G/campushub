// Shared category list for Services — mirrors categories.js's role for
// Marketplace listings. Keeping this in its own file (rather than folding
// into categories.js) keeps the two concepts separate, matching firestore.rules'
// separate category enum for /services vs /listings.
export const SERVICE_CATEGORIES = [
  { key: "tutoring", label: "📚 Tutoring & Academic" },
  { key: "tech", label: "💻 Tech & Repair" },
  { key: "design", label: "🎨 Design & Creative" },
  { key: "writing", label: "✍️ Writing & Editing" },
  { key: "events", label: "📸 Events & Photography" },
  { key: "other", label: "✨ Other" },
];

// Pass t (from useLang) for the current language; without it, English.
export const serviceCategoryLabel = (key, t) =>
  t && SERVICE_CATEGORIES.some((c) => c.key === key)
    ? t(`scat.${key}`)
    : SERVICE_CATEGORIES.find((c) => c.key === key)?.label || key;

// The leading emoji of a category's label ("📚 Tutoring & Academic" -> "📚").
// Used as the big placeholder art on service cards that have no photo.
export const serviceCategoryEmoji = (key) => {
  const label = SERVICE_CATEGORIES.find((c) => c.key === key)?.label || "";
  return label.split(" ")[0] || "✨";
};
