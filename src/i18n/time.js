// Stage 19-2a: "5m ago"-style times in the current language.
// Pass the t function from useLang(): timeAgo(date, t).
export function timeAgo(date, t) {
  if (!date) return "";
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return t("time.justNow");
  const mins = Math.floor(secs / 60);
  if (mins < 60) return t("time.min", { n: mins });
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t("time.hour", { n: hrs });
  const days = Math.floor(hrs / 24);
  if (days < 30) return t("time.day", { n: days });
  const months = Math.floor(days / 30);
  if (months < 12) return t("time.month", { n: months });
  return t("time.year", { n: Math.floor(months / 12) });
}
