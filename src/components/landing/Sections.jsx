import { useState } from "react";
import { motion } from "framer-motion";
import { Slider } from "@astryxdesign/core/Slider";
import { Table } from "@astryxdesign/core/Table";
import { priceCalls } from "../../utils/pricing.mjs";
import Figure from "./Figure";
import { Scribble } from "./Effects";
import tally from "./figures/tally";
import rack from "./figures/rack";

const n = (v) => v.toLocaleString("en-US");
const usd = (v) => v.toLocaleString("en-US", { style: "currency", currency: "USD" });

const STEPS = [
  ["A call arrives", "Your customer’s request reaches the API with a token that names their tenant."],
  ["The token is checked", "The token decides which tenant the request belongs to."],
  ["The quota is checked", "Over quota, the answer is 429 and nothing is counted."],
  ["The call is counted", "Accepted calls add to that tenant’s total for the month."],
  ["The invoice is raised", "An admin turns the month’s count into an invoice, band by band."],
];

export function Strokes() {
  const [step, setStep] = useState(-1);
  return (
    <section id="how" className="strokes">
      <div className="wrap two">
        <div className="pinned">
          <h2>Five strokes to an invoice</h2>
          <Figure figure={tally} pick={step} label="A five-stroke tally that follows the steps" />
        </div>
        <ol>
          {STEPS.map(([title, text], i) => (
            <motion.li key={title} className={i === step ? "on" : ""} onViewportEnter={() => setStep(i)} viewport={{ margin: "-45% 0px -45% 0px" }}>
              <h3>{title}</h3>
              <p>{text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const LIMIT = 8;

// Same status, headers and message as billing-api's rateLimiter.js, simulated in the browser.
export function Ports() {
  const [used, setUsed] = useState(0);
  const blocked = used > LIMIT;
  const now = new Date();
  const reset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
  return (
    <section id="limits" className="ports">
      <div className="wrap">
        <h2 data-fx="sweep">Eight ports. Try for a ninth.</h2>
        <p className="lede">The quota is checked before a call is counted, so a rejected request never reaches the invoice. Here the quota is set to {LIMIT}, and nothing leaves your browser.</p>
        <ol className={blocked ? "switch blocked" : "switch"} aria-label={`${Math.min(used, LIMIT)} of ${LIMIT} calls used`}>
          {Array.from({ length: LIMIT }, (_, i) => <li key={i} className={i < used ? "live" : ""} />)}
        </ol>
        <div className="actions">
          <button type="button" className="btn sun" onClick={() => setUsed((u) => Math.min(u + 1, LIMIT + 1))}>Send a request</button>
          <button type="button" className="btn" onClick={() => setUsed(0)}>Unplug all</button>
        </div>
        <pre className={blocked ? "wire blocked" : "wire"} aria-live="polite">
          {used === 0 ? "GET /api/demo/data\nWaiting for a request" : blocked
            ? `429 Too Many Requests\nX-RateLimit-Limit: ${LIMIT}\nX-RateLimit-Remaining: 0\nX-RateLimit-Reset: ${reset}\nAPI call limit exceeded. Limit resets on ${reset.slice(0, 10)}`
            : `200 OK\nX-RateLimit-Limit: ${LIMIT}\nX-RateLimit-Remaining: ${LIMIT - used}`}
        </pre>
      </div>
    </section>
  );
}

const text = (key, header, align) => ({ key, header, align, renderCell: (r) => r[key] });

export function Price() {
  const [calls, setCalls] = useState(48_200);
  const { lines, total } = priceCalls(calls);
  const rows = lines.map((l) => ({ band: l.label, rate: l.rate ? `$${l.rate}` : "Free", calls: n(l.qty), amount: usd(l.qty * l.rate) }));
  return (
    <section id="pricing" className="price">
      <div className="wrap">
        <h2>10,000 calls free. <span className="mark">Then per call.<Scribble /></span></h2>
        <p className="total"><output aria-live="polite">{usd(total)}</output> for {n(calls)} calls in a month</p>
        <Slider label="Calls in a month" isLabelHidden min={0} max={250_000} step={100} value={calls} onChange={setCalls} valueDisplay="none" formatValue={(v) => `${n(v)} calls`} width="100%" />
        <Table data={rows} idKey="band" density="spacious" textOverflow="wrap" columns={[text("band", "Band"), text("rate", "Rate", "end"), text("calls", "Calls", "end"), text("amount", "Amount", "end")]} />
        <p className="note">Each rate applies only to the calls inside its band, so crossing a line never reprices what came before.</p>
      </div>
    </section>
  );
}

const GOOGLE = [["First 2 million", "$0.00"], ["2 million to 1 billion", "$3.00"], ["Above 1 billion", "$1.50"]];
const OURS = [["First 10,000", "$0.00"], ["10,001 to 100,000", "$0.001"], ["Above 100,000", "$0.0005"]];
const bands = (list) => list.map(([band, rate]) => ({ band, rate }));

export function Compare() {
  return (
    <section className="compare" data-fx="diagonal">
      <div className="wrap">
        <h2>Banded, the way Google prices its gateway</h2>
        <div className="two">
          <div><h3>Google Cloud API Gateway, per million calls</h3><Table data={bands(GOOGLE)} idKey="band" columns={[text("band", "Band"), text("rate", "Price", "end")]} /></div>
          <div><h3>BillFlow, per call</h3><Table data={bands(OURS)} idKey="band" columns={[text("band", "Band"), text("rate", "Price", "end")]} /></div>
        </div>
        <p className="note"><a href="https://cloud.google.com/api-gateway/pricing">Google’s published price</a>, read 27 December 2026. BillFlow is not affiliated with Google.</p>
      </div>
    </section>
  );
}

// Listed top to bottom to match the trays in the rack figure.
const ROUTES = [["POST", "/api/auth/register", "Create a tenant and its admin"], ["POST", "/api/auth/login", "Get a token"], ["GET", "/api/usage", "This month’s calls"], ["GET", "/api/usage/history", "The last six months"], ["POST", "/api/billing/calculate", "Raise this month’s invoice (admins)"], ["GET", "/api/billing/invoices", "Every invoice for your tenant"]];

export function Routes({ repo }) {
  const [tray, setTray] = useState(-1);
  return (
    <section id="api" className="routes">
      <div className="wrap two">
        <div>
          <h2 data-fx="sweep">Six routes in the rack</h2>
          <Figure figure={rack} pick={tray} label="A rack of six trays, one for each route" />
        </div>
        <div>
          <ul onPointerLeave={() => setTray(-1)}>
            {ROUTES.map(([method, path, what], i) => (
              <li key={path} tabIndex={0} onPointerEnter={() => setTray(5 - i)} onFocus={() => setTray(5 - i)} onBlur={() => setTray(-1)}>
                <code><b>{method}</b> {path}</code><span>{what}</span>
              </li>
            ))}
          </ul>
          <p className="note">Plain REST with a JSON Web Token that names the tenant.</p>
          <a className="btn dark" href={repo}>Read the API source</a>
        </div>
      </div>
    </section>
  );
}
