import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import "@astryxdesign/core/astryx.css";
import "../../styles/landing.css";
import BillFlowIcon from "../../components/icons/BillFlowIcon";
import Doors from "../../components/landing/Doors";
import Aisle from "../../components/landing/Aisle";
import { Cursor, Progress, Scribble, Showcase, useReveal } from "../../components/landing/Effects";
import { Compare, Ports, Price, Routes, Strokes } from "../../components/landing/Sections";

const API_REPO = "https://github.com/munawwar-ali/billing-api";
const WEB_REPO = "https://github.com/munawwar-ali/billing-dashboard";
const NAV = [["#how", "Steps"], ["#features", "Features"], ["#pricing", "Pricing"], ["#api", "API"], ["#faq", "Questions"]];
const FEATURES = [
  ["Metering", "Every request is counted against the tenant that made it."],
  ["Quotas", "Rate limit headers tell clients what is left and when it resets."],
  ["Bands", "A free allowance, then a lower rate as volume grows."],
  ["Invoices", "Admins raise this month’s invoice and keep the history."],
  ["History", "The last six months of calls, charted in the dashboard."],
  ["Isolation", "Queries are filtered by tenant, so one never reads another’s bill."],
];
const MONTHS = [["Jul", 12], ["Aug", 19], ["Sep", 27], ["Oct", 24], ["Nov", 38], ["Dec", 48]];
const FAQ = [
  ["What does it cost?", "The first 10,000 calls a month are free. Calls up to 100,000 cost $0.001 each, and calls above that cost $0.0005 each."],
  ["Does a higher band reprice earlier calls?", "No. Each rate applies only to the calls inside its band."],
  ["Are rejected calls billed?", "No. The quota is checked before a call is counted."],
  ["Will my card be charged?", "No. Payments are mocked."],
  ["Who can raise an invoice?", "Admins of the tenant."],
];

export default function LandingPage() {
  const fx = useReveal();
  return (
    <MotionConfig reducedMotion="user">
      <div className="landing" id="top" ref={fx}>
        <Progress />
        <Cursor />
        <Doors />
        <nav className="bar" aria-label="Main">
          <Link to="/" className="brand"><BillFlowIcon size={30} aria-hidden="true" />BillFlow</Link>
          <div className="bar-links">{NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</div>
          <Link to="/login" className="signin">Sign in</Link>
          <Link to="/register" className="btn sun">Create account</Link>
        </nav>

        <main>
          <Aisle />
          <Strokes />

          <section id="features" className="features">
            <div className="wrap">
              <h2 data-fx="sweep">What’s behind the doors</h2>
              <ul>{FEATURES.map(([t, d], i) => <li key={t} data-fx="sweep" style={{ "--i": i }}><h3>{t}</h3><p>{d}</p></li>)}</ul>
            </div>
          </section>

          <Showcase />
          <Ports />
          <Price />
          <Compare />
          <Routes repo={API_REPO} />

          <section className="dash">
            <div className="wrap two">
              <div>
                <h2 data-fx="sweep">Your side of the aisle</h2>
                <p className="lede">A dashboard for this month, a usage page that looks six months back, and a billing page with every invoice.</p>
                <Link className="btn dark" to="/login">Sign in</Link>
              </div>
              <figure className="chart" data-fx="bars">
                <ul>{MONTHS.map(([m, v], i) => <li key={m} style={{ "--i": i }}><b style={{ transform: `scaleY(${v / 48})` }} /><span>{m}</span></li>)}</ul>
                <figcaption>Example data: thousands of calls a month, 12 to 48.</figcaption>
              </figure>
            </div>
          </section>

          <section id="faq" className="faq">
            <div className="wrap">
              <h2 data-fx="sweep">Questions</h2>
              {FAQ.map(([q, a]) => <Collapsible key={q} trigger={q} defaultIsOpen={false}><p>{a}</p></Collapsible>)}
            </div>
          </section>
        </main>

        <footer className="foot" data-fx="diagonal">
          <div className="wrap">
            <h2>Open a tenant. Make a call. <span className="mark">Read the bill.<Scribble /></span></h2>
            <Link to="/register" className="btn dark">Create an account</Link>
            <div className="cols">
              <p>Built by Munawwar Ali. Payments are mocked: no card is charged.</p>
              <nav aria-label="Account"><Link to="/register">Create account</Link><Link to="/login">Sign in</Link></nav>
              <nav aria-label="Source code"><a href={WEB_REPO}>Dashboard source</a><a href={API_REPO}>API source</a></nav>
              <p>Photo: <a href="https://commons.wikimedia.org/wiki/File:Racks_Amravati_Data_Center.jpg">PiDatacenters, CC BY-SA 4.0</a>, cropped. <a href="#top">Back to top</a></p>
            </div>
            <p className="wordmark" aria-hidden="true"><BillFlowIcon size="1em" />BillFlow</p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
