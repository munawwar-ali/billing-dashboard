import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const STROKES = ["M12 9v30", "M20 9v30", "M28 9v30", "M36 9v30", "M5 33 43 15"];
const OPEN_AT = 2100, SLIDE = 900;
let seen = false;

// Loading screen: the tally is struck on two perforated rack doors, then they open. Click to skip.
export default function Doors() {
  const calm = useReducedMotion();
  const [phase, setPhase] = useState(seen ? "gone" : "shut");
  useEffect(() => {
    if (calm || seen) return;
    const skip = () => setPhase("open");
    const open = setTimeout(skip, OPEN_AT);
    window.addEventListener("keydown", skip);
    return () => { clearTimeout(open); window.removeEventListener("keydown", skip); };
  }, [calm]);
  // unmount on a timer, not on an animation callback, so the page can never stay covered
  useEffect(() => {
    if (phase !== "open") return;
    const gone = setTimeout(() => { seen = true; setPhase("gone"); }, SLIDE);
    return () => clearTimeout(gone);
  }, [phase]);
  if (calm || phase === "gone") return null;
  const open = phase === "open";
  const slide = (x) => ({ initial: false, animate: { x: open ? x : "0%" }, transition: { duration: SLIDE / 1000, ease: [0.76, 0, 0.24, 1] } });
  return (
    <button type="button" className={open ? "doors open" : "doors"} onClick={() => setPhase("open")} aria-label="Skip the BillFlow loading screen">
      <motion.i className="door left" {...slide("-100%")} />
      <motion.i className="door right" {...slide("100%")} />
      <span className="doors-mark">
        <svg viewBox="0 0 48 48" width="140" height="140" aria-hidden="true">
          {STROKES.map((d, i) => (
            <motion.path key={d} d={d} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 0.2 + i * 0.26, duration: 0.24 }} />
          ))}
        </svg>
      </span>
    </button>
  );
}
