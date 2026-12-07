// Stage 19: the pixel-art English / Myanmar switch.
//   <LanguageToggle />                 two buttons (EN English | MM မြန်မာ)
//   <LanguageToggle size="lg" />       bigger, used under the mascot
//   <LanguageToggle compact />         one small button that flips the language
//                                      (collapsed sidebar)
// Keyboard: Tab to the switch, then the arrow keys.
import { useRef, useState } from "react";
import { useLang } from "../i18n/LanguageContext";

const LANG_OPTIONS = [
  { code: "en", tag: "EN", label: "English" },
  { code: "my", tag: "MM", label: "မြန်မာ" },
];

// A tiny pixel-art arrow, like the cursor in an old game menu.
export function PixelCursor() {
  return (
    <svg className="animate-pixel-blink h-[10px] w-[6px] shrink-0" viewBox="0 0 3 5" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="0" y="0" width="1" height="5" fill="currentColor" />
      <rect x="1" y="1" width="1" height="3" fill="currentColor" />
      <rect x="2" y="2" width="1" height="1" fill="currentColor" />
    </svg>
  );
}

// One pixel button: dark outline, face with a darker bottom edge, glint.
function PixelButton({ on, onClick, children, className = "", popKey, ...rest }) {
  return (
    <button type="button" data-on={on} onClick={onClick} className={`px-btn relative block outline-none ${className}`} {...rest}>
      <span aria-hidden="true" className="px-outline px-clip absolute inset-0" style={{ "--px": "3px" }} />
      <span
        key={popKey}
        className={`px-face px-clip absolute inset-[3px] flex items-center justify-center gap-2 pb-[4px] ${popKey ? "px-pop" : ""}`}
        style={{ "--px": "2px" }}
      >
        <span aria-hidden="true" className="px-glint absolute left-[6px] top-[5px] h-[3px] w-[10px]" />
        <span aria-hidden="true" className="px-glint absolute left-[6px] top-[8px] h-[3px] w-[3px] opacity-70" />
        {children}
      </span>
    </button>
  );
}

export default function LanguageToggle({ size = "sm", compact = false, labelledBy, className = "" }) {
  const { lang, setLang, t } = useLang();
  const btnRefs = useRef({});
  // Count language changes (from any switch on the page) to replay the
  // little "pop" on the chosen button. Done during render, not in an effect.
  const [lastLang, setLastLang] = useState(lang);
  const [pops, setPops] = useState(0);
  if (lastLang !== lang) {
    setLastLang(lang);
    setPops((n) => n + 1);
  }
  const pop = pops ? `p${pops}` : undefined;
  const other = lang === "en" ? "my" : "en";

  if (compact) {
    const cur = LANG_OPTIONS.find((o) => o.code === lang);
    return (
      <PixelButton
        on
        onClick={() => setLang(other)}
        popKey={pop}
        className={`h-[38px] w-[46px] ${className}`}
        aria-label={t("lang.switchTo")}
        title={t("lang.switchTo")}
      >
        <span lang="en" className="text-[11px] font-bold tracking-[0.1em]">{cur.tag}</span>
      </PixelButton>
    );
  }

  const big = size === "lg";
  const onKeyDown = (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      setLang(other);
      btnRefs.current[other]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={labelledBy ? undefined : t("lang.label")}
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      className={`grid grid-cols-2 ${big ? "gap-2.5" : "gap-1.5"} ${className}`}
    >
      {LANG_OPTIONS.map((o) => {
        const on = o.code === lang;
        return (
          <PixelButton
            key={o.code}
            ref={(el) => (btnRefs.current[o.code] = el)}
            on={on}
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => setLang(o.code)}
            popKey={on ? pop : undefined}
            className={big ? "h-[54px]" : "h-[38px]"}
          >
            {big && <span className={`w-[6px] ${on ? "" : "invisible"}`}>{on && <PixelCursor />}</span>}
            <span lang="en" className={`px-tag border-2 px-1 font-bold tracking-[0.14em] ${big ? "text-[10px] leading-[14px]" : "text-[9px] leading-[12px]"}`}>
              {o.tag}
            </span>
            <span className={`font-semibold ${big ? "text-[15px]" : "text-[13px]"}`} lang={o.code}>
              {o.label}
            </span>
          </PixelButton>
        );
      })}
    </div>
  );
}
