// Stage 19-1c: the CampusHub mark. A chunky pixel-art "C" (Campus) around a
// small cream square (the Hub), lit from the top like the mascot and the
// pixel buttons. Drawn on a 14 x 14 pixel grid, so it stays sharp at any size.
//   <BrandMark />             36 px, on a pixel tile (sidebar)
//   <BrandMark size={64} />
//   <BrandMark tile={false} /> just the C
const PIXELS = {
  light: "M4 0h6v1h-6zM2 1h2v1h-2zM10 1h2v1h-2zM1 2h1v1h-1z",
  gold: "M4 1h6v1h-6zM2 2h10v1h-10zM1 3h4v1h-4zM9 3h3v1h-3zM0 4h4v1h-4zM0 5h3v1h-3zM0 6h3v1h-3zM0 7h3v1h-3zM0 8h3v1h-3zM0 9h4v1h-4z",
  shade: "M1 10h4v1h-4zM9 10h3v1h-3zM1 11h11v1h-11zM2 12h10v1h-10zM4 13h6v1h-6z",
  hub: "M7 6h1v1h-1zM7 7h2v1h-2z",
  spark: "M8 6h1v1h-1z",
};

function Glyph({ size }) {
  return (
    <svg width={size} height={size} viewBox="-1 0 14 14" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path d={PIXELS.light} fill="#ecc97f" />
      <path d={PIXELS.gold} fill="#c9963f" />
      <path d={PIXELS.shade} fill="#8a672c" />
      <path d={PIXELS.hub} fill="#f4e6cd" />
      <path d={PIXELS.spark} fill="#ffffff" />
    </svg>
  );
}

export default function BrandMark({ size = 36, tile = true, className = "" }) {
  if (!tile) return <span className={`inline-flex ${className}`}><Glyph size={size} /></span>;
  const step = Math.max(2, Math.round(size / 12));
  return (
    <span
      className={`px-clip relative inline-flex shrink-0 bg-[#0d0b07] ${className}`}
      style={{ width: size, height: size, padding: Math.max(2, Math.round(size / 18)), "--px": `${step}px` }}
    >
      <span
        className="px-clip flex h-full w-full items-center justify-center bg-[#221b11] shadow-[inset_0_-3px_0_#15110a,inset_0_2px_0_rgba(255,255,255,0.07)]"
        style={{ "--px": `${Math.max(1, step - 1)}px` }}
      >
        <Glyph size={Math.round(size * 0.62)} />
      </span>
    </span>
  );
}
