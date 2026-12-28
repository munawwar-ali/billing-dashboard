import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";

// Adds `.in` to each [data-fx] element as it scrolls into view. Content stays visible if this never runs.
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = ref.current;
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      seen.unobserve(e.target);
    }), { rootMargin: "0px 0px -12% 0px" });
    root.querySelectorAll("[data-fx]").forEach((el) => seen.observe(el));
    root.classList.add("fx");
    return () => seen.disconnect();
  }, []);
  return ref;
}

export function Progress() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />;
}

// A square that trails the pointer and opens over anything clickable; buttons lean toward the pointer.
export function Cursor() {
  const calm = useReducedMotion();
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 });
  const dot = useRef(null);
  useEffect(() => {
    if (calm || !matchMedia("(pointer: fine)").matches) return;
    let pulled;
    const move = (e) => {
      x.set(e.clientX); y.set(e.clientY);
      const hit = e.target.closest?.("a, button, [tabindex], [role=slider], .bend");
      dot.current?.classList.toggle("over", !!hit);
      const btn = e.target.closest?.(".btn");
      if (pulled && pulled !== btn) pulled.style.translate = "";
      pulled = btn;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.16}px ${(e.clientY - r.top - r.height / 2) * 0.28}px`;
    };
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("pointermove", move); if (pulled) pulled.style.translate = ""; };
  }, [calm]);
  if (calm) return null;
  return <motion.div className="cursor" style={{ x: sx, y: sy }} aria-hidden="true"><i ref={dot} /></motion.div>;
}

export function Scribble({ delay = 0 }) {
  return (
    <svg className="scribble" viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true">
      <motion.path
        d="M4 22C60 8 150 6 290 12C210 14 110 20 40 30C120 24 200 22 262 26"
        initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }}
        transition={{ pathLength: { delay, duration: 0.9, ease: "easeInOut" }, opacity: { delay, duration: 0.01 } }}
      />
    </svg>
  );
}

const SLICES = 16;
// Three crops of the one photograph: [zoom, focus x, focus y]
const SHOTS = [
  ["Cable tray", "Above the aisle", 2.4, 0.55, 0.12, 90],
  ["Cabinet doors", "Perforated steel, row after row", 2.2, 0.08, 0.5, -60],
  ["Raised floor", "Where the yellow squares walk", 2.2, 0.5, 0.96, 150],
];

// An image cut into slices whose offsets follow a curve, so it bends with scroll speed and pointer.
function Bend({ title, note, zoom, fx, fy, drift }) {
  const calm = useReducedMotion();
  const ref = useRef(null);
  const { scrollY, scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const pull = useMotionValue(0);
  const speed = useVelocity(scrollY);
  const bend = useSpring(useTransform([speed, pull], ([v, p]) => (calm ? 0 : Math.max(-44, Math.min(44, v / 40)) + p)), { stiffness: 180, damping: 18 });
  const y = useTransform(scrollYProgress, [0, 1], calm ? [0, 0] : [drift, -drift]);
  return (
    <motion.figure ref={ref} style={{ y }} data-fx="clip">
      <div
        className="bend" role="img" aria-label={`${title}, a close view of the server aisle`}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); pull.set(((e.clientY - r.top) / r.height - 0.5) * 70); }}
        onPointerLeave={() => pull.set(0)}
      >
        {Array.from({ length: SLICES }, (_, i) => <Slice key={i} i={i} bend={bend} zoom={zoom} fx={fx} fy={fy} />)}
      </div>
      <figcaption><b>{title}</b>{note}</figcaption>
    </motion.figure>
  );
}

function Slice({ i, bend, zoom, fx, fy }) {
  const y = useTransform(bend, (b) => b * Math.sin((Math.PI * (i + 0.5)) / SLICES));
  return (
    <motion.span style={{ y }}>
      <img src="/images/aisle-hero.webp" alt="" loading="lazy" style={{
        width: `${SLICES * zoom * 100}%`, height: `${zoom * 100}%`,
        left: `${-(i + (zoom - 1) * SLICES * fx) * 100}%`, top: `${-(zoom - 1) * fy * 100}%`,
      }} />
    </motion.span>
  );
}

export function Showcase() {
  return (
    <section className="showcase">
      <div className="wrap">
        <h2 data-fx="sweep">Look down the aisle</h2>
        <div className="shots">
          {SHOTS.map(([title, note, zoom, fx, fy, drift]) => <Bend key={title} {...{ title, note, zoom, fx, fy, drift }} />)}
        </div>
      </div>
    </section>
  );
}
