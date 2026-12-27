import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { priceCalls } from "../../utils/pricing.mjs";

const usd = (v) => v.toLocaleString("en-US", { style: "currency", currency: "USD" });
const STEP = 1000, EVERY = 900, WALK = 3600;

// Hero: calls walk down the aisle floor; each arrival is counted and priced.
export default function Aisle() {
  const calm = useReducedMotion();
  const ref = useRef(null);
  const [calls, setCalls] = useState(calm ? 48_000 : 0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, calm ? 1 : 1.5]);

  useEffect(() => {
    if (calm) return;
    let tick;
    // the first square reaches the front after one walk
    const first = setTimeout(() => {
      tick = setInterval(() => setCalls((c) => (c >= 250_000 ? 0 : c + STEP)), EVERY);
    }, WALK - EVERY);
    return () => { clearTimeout(first); clearInterval(tick); };
  }, [calm]);

  return (
    <section className="aisle" ref={ref}>
      <motion.div className="aisle-view" style={{ scale }}>
        <img src="/images/aisle-hero.webp" alt="An aisle of white perforated server cabinets under a yellow cable tray" fetchPriority="high" />
        {!calm && (
          <div className="walk" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: `${(i * EVERY) / 1000}s` }} />)}
          </div>
        )}
      </motion.div>
      <div className="aisle-copy">
        <div className="slab">
          <h1>Count every call.</h1>
          <p>BillFlow meters each tenant’s API traffic and writes the invoice.</p>
          <div className="actions">
            <Link to="/register" className="btn dark">Create an account</Link>
            <a href="#pricing" className="btn">Price your traffic</a>
          </div>
        </div>
        <dl className="meter">
          <dt>Calls counted</dt><dd>{calls.toLocaleString("en-US")}</dd>
          <dt>Invoice so far</dt><dd>{usd(priceCalls(calls).total)}</dd>
          <p>Simulation: each square on the floor is 1,000 calls.</p>
        </dl>
      </div>
    </section>
  );
}
