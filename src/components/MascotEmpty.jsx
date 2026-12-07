// Stage 19-2a+: empty states with the mascot and a pixel speech bubble,
// instead of a plain icon. children: the heading, text and button below.
import mascot from "../assets/TS.webp";

export default function MascotEmpty({ bubble, children }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-1 h-[150px] w-[240px]">
        <img
          src={mascot}
          alt=""
          aria-hidden="true"
          className="animate-mascot-bob absolute -bottom-3 left-0 w-[150px] drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
          style={{ imageRendering: "pixelated" }}
        />
        <p
          className="absolute right-0 top-2 z-10 max-w-[120px] border-[3px] border-[#0d0b07] bg-[#f4e6cd] px-2 py-1 text-left text-[11px] font-semibold leading-snug text-[#1a1408] shadow-[3px_3px_0_#0d0b07]"
        >
          {bubble}
          <span
            aria-hidden="true"
            className="absolute -bottom-[8px] left-3 h-[8px] w-[8px] border-b-[3px] border-l-[3px] border-[#0d0b07] bg-[#f4e6cd]"
            style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
          />
        </p>
      </div>
      {children}
    </div>
  );
}
