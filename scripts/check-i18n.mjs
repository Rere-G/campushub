// Stage 19: checks the English and Myanmar word lists match.
//   npm run check:i18n
// Fails (exit 1) if a key is missing from either list, a "{placeholder}"
// differs between the two, or a key used in src/ with t("...") is not in the list.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { STRINGS } from "../src/i18n/strings.js";
import { CATEGORIES } from "../src/constants/categories.js";
import { SERVICE_CATEGORIES } from "../src/constants/serviceCategories.js";
import { CONDITIONS, POST_MEETUP_SPOTS } from "../src/utils/postDetails.js";

// adminLog.js loads Firebase, so read its REVIEW_REASONS list as text instead of importing it.
const REVIEW_REASONS = (/REVIEW_REASONS = \[([\s\S]*?)\];/.exec(readFileSync("src/utils/adminLog.js", "utf8"))?.[1] || "")
  .split("\n")
  .filter((line) => /^\s*"/.test(line));

const en = STRINGS.en;
const my = STRINGS.my;
const problems = [];
const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");

for (const k of Object.keys(en)) {
  if (!(k in my)) problems.push(`Missing in Myanmar: ${k}`);
  else if (vars(en[k]) !== vars(my[k])) problems.push(`Placeholders differ: ${k}  (en: ${vars(en[k]) || "none"}, my: ${vars(my[k]) || "none"})`);
}
for (const k of Object.keys(my)) if (!(k in en)) problems.push(`Only in Myanmar (unused?): ${k}`);

// Every t("key") / t('key') in the source must exist.
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) walk(p);
  else if (/\.(jsx?|mjs)$/.test(f)) files.push(p);
});
walk("src");
for (const f of files) {
  for (const m of readFileSync(f, "utf8").matchAll(/\bt\(\s*["']([\w.]+)["']/g)) {
    if (!(m[1] in en)) problems.push(`Unknown key t("${m[1]}") in ${f}`);
  }
}

// Keys built in code from data (categories, conditions, spots, report reasons).
const dynamic = [
  ...CATEGORIES.map((c) => `cat.${c.key}`),
  ...SERVICE_CATEGORIES.map((c) => `scat.${c.key}`),
  ...CONDITIONS.map((c) => `cond.${c.key}`),
  ...POST_MEETUP_SPOTS.map((s) => `spot.${s.key}`),
  ...["scam", "prohibited", "offensive", "spam", "other"].flatMap((r) => [`report.r.${r}`, `report.r.${r}.hint`]),
  // removal reasons on the student's Activity (19-2d) and ready-made review notes (19-3)
  ...["scam", "prohibited", "offensive", "spam", "other"].map((r) => `reason.${r}`),
  ...REVIEW_REASONS.map((_, i) => `review.n${i + 1}`),
];
for (const k of dynamic) if (!(k in en)) problems.push(`Missing key for data value: ${k}`);

const total = Object.keys(en).length;
if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s). ${total} English keys.`);
  process.exit(1);
}
console.log(`OK: ${total} keys, English and Myanmar match, every key used in src/ exists.`);
