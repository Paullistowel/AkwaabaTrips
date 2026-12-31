const gold = "#e9b94b", pale = "#f6d58a", green = "#1d7a4c", red = "#b3322b", navy = "#0a2042";
/** Weft blocks on a 6px grid; each character is one square. */
const diamond = ["....gg....", "..ggrrgg..", "ggrrkkrrgg", "..ggrrgg..", "....gg...."];
const steps = ["g....ww....g", "gg..wwww..gg", "ggggwwwwgggg", "gg..wwww..gg", "g....ww....g"];
const ink: Record<string, string> = { g: gold, r: red, k: navy, w: pale };
const cells = (rows: string[], x0: number) => rows.flatMap((row, y) => [...row].flatMap((c, x) => (ink[c] ? [<rect key={`${x0}-${x}-${y}`} x={x0 + x * 6} y={y * 6} width="6.1" height="6.1" fill={ink[c]} />] : [])));

/** One strip of kente: striped warp blocks between stepped weft motifs, in gold, green, red and midnight. */
function Tile() {
  return (
    <>
      <rect width="288" height="30" fill={navy} />
      {[gold, green, gold, red, gold].map((c, i) => <rect key={i} y={i * 6 + 1} width="60" height="4" fill={c} />)}
      <rect x="60" width="60" height="30" fill={green} />
      {cells(diamond, 60)}
      {[gold, red, gold, green, gold, red, gold, green].map((c, i) => <rect key={i} x={124 + i * 9} width="5" height="30" fill={c} />)}
      <rect x="204" width="72" height="30" fill={red} />
      {cells(steps, 204)}
      <rect x="276" width="12" height="30" fill={pale} />
    </>
  );
}

/** A narrow kente border. */
export function Weave({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden data-motion="weave" className={`h-3 ${className}`}>
      <svg width="100%" height="12" className="block">
        <defs><pattern id="kente" width="288" height="30" patternUnits="userSpaceOnUse" patternTransform="scale(0.4)"><Tile /></pattern></defs>
        <rect width="100%" height="12" fill="url(#kente)" />
      </svg>
    </div>
  );
}

/** Strips sewn edge to edge, as kente cloth is made. They slide against each other as the page scrolls. */
export function KenteCloth({ strips = 3, className = "" }: { strips?: number; className?: string }) {
  return (
    <div aria-hidden className={`overflow-hidden ${className}`}>
      {Array.from({ length: strips }, (_, i) => (
        <svg key={i} height="30" className={`-ml-72 block w-[calc(100%+36rem)] ${i % 2 ? "loom-back" : "loom"}`}>
          <defs><pattern id={`cloth${i}`} width="288" height="30" patternUnits="userSpaceOnUse" x={i * 144}><Tile /></pattern></defs>
          <rect width="100%" height="30" fill={`url(#cloth${i})`} />
        </svg>
      ))}
    </div>
  );
}
