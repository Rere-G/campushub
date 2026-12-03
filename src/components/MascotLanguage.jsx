// Stage 19: the mascot plus the language switch that stands under its feet
// (Log in and Sign up). Switching makes the mascot hop and say hello in the
// new language. Keyboard: Tab to the switch, then the arrow keys.
import { useEffect, useRef, useState } from "react";
import mascotGif from "../assets/TS.webp";
import { useLang } from "../i18n/LanguageContext";

const OPTIONS = [
  { code: "en", tag: "EN", label: "English" },
  { code: "my", tag: "MM", label: "မြန်မာ" },
];

// A tiny pixel-art arrow, like the cursor in an old game menu.
function PixelCursor() {
  return (
    <svg className="animate-pixel-blink h-[10px] w-[6px] shrink-0" viewBox="0 0 3 5" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="0" y="0" width="1" height="5" fill="currentColor" />
      <rect x="1" y="1" width="1" height="3" fill="currentColor" />
      <rect x="2" y="2" width="1" height="1" fill="currentColor" />
    </svg>
  );
}

const Rivet = ({ className }) => (
  <span aria-hidden="true" className={`absolute h-[4px] w-[4px] bg-[#c9963f]/70 ${className}`} />
);

export default function MascotLanguage() {
  const { lang, setLang, t } = useLang();
  const [hop, setHop] = useState(0); // bumps on each switch to replay the animations
  const btnRefs = useRef({});
  const timer = useRef(0);
  const [bubble, setBubble] = useState(false);

  // The mascot also greets visitors once, just after it walks in.
  useEffect(() => {
    const show = setTimeout(() => {
      setBubble(true);
      timer.current = setTimeout(() => setBubble(false), 2400);
    }, 1200);
    return () => {
      clearTimeout(show);
      clearTimeout(timer.current);
    };
  }, []);

  const choose = (code, focus = false) => {
    if (focus) btnRefs.current[code]?.focus();
    if (code === lang) return;
    setLang(code);
    setHop((n) => n + 1);
    setBubble(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setBubble(false), 1800);
  };

  const onKeyDown = (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      choose(lang === "en" ? "my" : "en", true);
    }
  };

  return (
    <>
      {/* Speech bubble: says hello in the language just picked */}
      {bubble && (
        <div
          key={`b${hop}`}
          role="status"
          className="animate-bubble-pop absolute right-[4%] top-[6%] z-20 origin-bottom-left whitespace-nowrap border-[3px] border-[#0d0b07] bg-[#f4e6cd] px-3 py-1.5 text-sm font-semibold text-[#1a1408] shadow-[4px_4px_0_#0d0b07] sm:text-base"
        >
          {t("lang.hello")}
          <span aria-hidden="true" className="absolute -bottom-[9px] left-4 h-[9px] w-[9px] border-b-[3px] border-l-[3px] border-[#0d0b07] bg-[#f4e6cd]" style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }} />
        </div>
      )}

      <div key={`h${hop}`} className={hop ? "animate-mascot-hop" : undefined}>
        <img
          src={mascotGif}
          alt="CampusHub mascot"
          className="animate-mascot-bob relative z-10 w-full drop-shadow-[0_24px_55px_rgba(0,0,0,0.55)]"
        />
      </div>
      {/* The language plate: pixel-art frame, frosted inside */}
      <div
        className="relative left-1/2 z-10 w-[min(340px,calc(100vw-32px))] -translate-x-1/2"
        style={{ marginTop: "-17%" }} // the mascot image has empty space under its feet
      >
        {/* The mascot's shadow falls on the plate */}
        <span
          aria-hidden="true"
          className="animate-shadow-pulse pointer-events-none absolute -top-[9px] left-1/2 z-10 h-[16px] w-[50%] -translate-x-1/2 rounded-[50%]"
          style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.25) 45%, transparent 72%)" }}
        />
        <div className="px-clip bg-[#0d0b07] p-[3px]" style={{ "--px": "5px" }}>
          <div
            className="px-clip relative bg-[#1d1910]/75 px-2.5 pb-3 pt-7 shadow-[inset_0_3px_0_rgba(255,255,255,0.08),inset_0_-5px_0_rgba(0,0,0,0.35)] backdrop-blur-xl"
            style={{ "--px": "4px" }}
          >
            <Rivet className="left-2.5 top-2.5" />
            <Rivet className="right-2.5 top-2.5" />

            <p id="lang-label" className="absolute inset-x-0 top-2 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#d6bd97]/80">
              <span aria-hidden="true" className="h-[4px] w-[4px] bg-[#c9963f]" />
              <span lang="en" className="tracking-[0.32em]">Language</span> <span className="text-[11px] normal-case tracking-normal text-[#d6bd97]/70" lang="my">· ဘာသာစကား</span>
              <span aria-hidden="true" className="h-[4px] w-[4px] bg-[#c9963f]" />
            </p>

            <div role="radiogroup" aria-labelledby="lang-label" onKeyDown={onKeyDown} className="grid grid-cols-2 gap-2.5">
              {OPTIONS.map((o) => {
                const on = o.code === lang;
                return (
                  <button
                    key={o.code}
                    ref={(el) => (btnRefs.current[o.code] = el)}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    onClick={() => choose(o.code)}
                    data-on={on}
                    className="px-btn relative block h-[54px] outline-none"
                  >
                    {/* dark pixel outline */}
                    <span aria-hidden="true" className="px-outline px-clip absolute inset-0" style={{ "--px": "3px" }} />
                    {/* the button face, with a darker bottom edge for depth */}
                    <span
                      key={on ? `on${hop}` : "off"}
                      className={`px-face px-clip absolute inset-[3px] flex items-center justify-center gap-2 pb-[4px] ${on && hop ? "px-pop" : ""}`}
                      style={{ "--px": "2px" }}
                    >
                      {/* pixel glint, top left */}
                      <span aria-hidden="true" className="px-glint absolute left-[6px] top-[5px] h-[3px] w-[12px]" />
                      <span aria-hidden="true" className="px-glint absolute left-[6px] top-[8px] h-[3px] w-[3px] opacity-70" />

                      <span className={`w-[6px] ${on ? "" : "invisible"}`}>{on && <PixelCursor />}</span>
                      <span lang="en" className="px-tag border-2 px-1 text-[10px] font-bold leading-[14px] tracking-[0.14em]">{o.tag}</span>
                      <span className="text-[15px] font-semibold" lang={o.code}>
                        {o.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
