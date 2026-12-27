import { useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import "../../styles/landing.css";
import "../../styles/auth.css";
import BillFlowIcon from "../icons/BillFlowIcon";

// The aisle on one side, the form on the other.
export default function AuthShell({ headline, text, children }) {
  return (
    <MotionConfig reducedMotion="user">
      <main className="landing auth">
        <aside>
          <img src="/images/aisle-hero.webp" alt="" />
          <div className="walk" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: `${i * 0.9}s` }} />)}
          </div>
          <div className="slab">
            <h1>{headline}</h1>
            <p>{text}</p>
          </div>
        </aside>
        <section>
          <div className="sheet">
            <Link to="/" className="home"><BillFlowIcon size={34} aria-hidden="true" />BillFlow</Link>
            {children}
          </div>
          <p className="credit">Photo: <a href="https://commons.wikimedia.org/wiki/File:Racks_Amravati_Data_Center.jpg">PiDatacenters, CC BY-SA 4.0</a>, cropped.</p>
        </section>
      </main>
    </MotionConfig>
  );
}

export function Field({ id, label, error, aside, ...input }) {
  const [shown, setShown] = useState(false);
  const secret = input.type === "password";
  return (
    <div className="field">
      <div className="field-head"><label htmlFor={id}>{label}</label>{aside}</div>
      <div className="field-box">
        <input id={id} {...input} type={secret && shown ? "text" : input.type} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
        {secret && <button type="button" onClick={() => setShown((v) => !v)} aria-pressed={shown} aria-label={`Show ${label.toLowerCase()}`}>{shown ? "Hide" : "Show"}</button>}
      </div>
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
