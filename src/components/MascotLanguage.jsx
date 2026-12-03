// Stage 19: the mascot plus the language switch that stands under its feet
// (Log in and Sign up). Switching makes the mascot hop and say hello in the
// new language. The buttons themselves are <LanguageToggle size="lg" />.
import { useEffect, useState } from "react";
import mascotGif from "../assets/TS.webp";
import { useLang } from "../i18n/LanguageContext";
import LanguageToggle from "./LanguageToggle";

const Rivet = ({ className }) => (
  <span aria-hidden="true" className={`absolute h-[4px] w-[4px] bg-[#c9963f]/70 ${className}`} />
);

export default function MascotLanguage() {
  const { lang, t } = useLang();
  const [hop, setHop] = useState(0); // bumps on each switch to replay the animations
  const [bubble, setBubble] = useState(false);

  // Any language change (this switch or another one on the page) makes the
  // mascot hop and say hello. Done during render, not in an effect.
  const [lastLang, setLastLang] = useState(lang);
  if (lastLang !== lang) {
    setLastLang(lang);
    setHop((n) => n + 1);
    setBubble(true);
  }

  // The mascot greets visitors once, just after it walks in.
  useEffect(() => {
    const show = setTimeout(() => setBubble(true), 1200);
    return () => clearTimeout(show);
  }, []);

  // Hide the bubble again after a moment.
  useEffect(() => {
    if (!bubble) return undefined;
    const hide = setTimeout(() => setBubble(false), hop ? 1800 : 2400);
    return () => clearTimeout(hide);
  }, [bubble, hop]);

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

            <LanguageToggle size="lg" labelledBy="lang-label" />
          </div>
        </div>
      </div>
    </>
  );
}
