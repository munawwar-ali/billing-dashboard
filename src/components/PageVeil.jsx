import { useEffect, useState } from "react";
import { Routes, useLocation } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import BillFlowIcon from "./icons/BillFlowIcon";
import "../styles/effects.css";

// Matches the `stack` keyframes: all three layers cover the screen at SWAP.
const SWAP = 600, DONE = 1350;

// Page transition: a colour stack rises, the logo covers the screen, the next page is swapped in underneath.
export default function VeiledRoutes({ children }) {
  const location = useLocation();
  const calm = useReducedMotion();
  const [shown, setShown] = useState(location);
  const [veil, setVeil] = useState(null);

  useEffect(() => {
    if (calm || location.pathname === shown.pathname) { setShown(location); return; }
    setVeil(location.key);
    const swap = setTimeout(() => { setShown(location); window.scrollTo({ top: 0, behavior: "instant" }); }, SWAP);
    return () => clearTimeout(swap);
  }, [location]);
  useEffect(() => {
    if (!veil) return;
    const done = setTimeout(() => setVeil(null), DONE);
    return () => clearTimeout(done);
  }, [veil]);

  return (
    <>
      <Routes location={shown}>{children}</Routes>
      {veil && (
        <div key={veil} className="veil" aria-hidden="true">
          <i /><i /><i><BillFlowIcon size={120} /></i>
        </div>
      )}
    </>
  );
}
