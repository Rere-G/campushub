// Stage 19: checks the English and Myanmar word lists match.
//   npm run check:i18n
// Fails (exit 1) if a key is missing from either list, a "{placeholder}"
// differs between the two, or a key used in src/ with t("...") is not in the list.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { STRINGS } from "../src/i18n/strings.js";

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

const total = Object.keys(en).length;
if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s). ${total} English keys.`);
  process.exit(1);
}
console.log(`OK: ${total} keys, English and Myanmar match, every key used in src/ exists.`);
