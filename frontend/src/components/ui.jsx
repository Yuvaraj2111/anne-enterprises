import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api";
import Drawing from "./Drawing";
import { Media } from "./Art";

export function SectionHead({ index, kicker, title, children, align = "left", light = false }) {
  return (
    <div className={`section-head align-${align} ${light ? "is-light" : ""}`}>
      <span className="mono kicker">{index && <b>§ {index}</b>} {kicker}</span>
      <h2 className="display">{title}</h2>
      {children && <p className="lede">{children}</p>}
    </div>
  );
}

export function PageHero({ crumbs = [], kicker, title, children, drawing, aside }) {
  return (
    <section className="page-hero blueprint">
      <div className="wrap page-hero-inner">
        <div>
          {crumbs.length > 0 && (
            <nav className="crumbs mono" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              {crumbs.map(([label, to]) => (
                <span key={label}> / {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}</span>
              ))}
            </nav>
          )}
          {kicker && <span className="mono kicker">{kicker}</span>}
          <h1 className="display xl">{title}</h1>
          {children && <div className="lede">{children}</div>}
        </div>
        {drawing && <div className="page-hero-art"><Drawing type={drawing} dims /></div>}
        {aside}
      </div>
    </section>
  );
}

export function ProductCard({ p, index }) {
  return (
    <Link to={`/product/${p.slug}`} className="pcard">
      <div className="pcard-art ticks">
        <Media src={p.image_url} alt={p.name} fallback={<Drawing type={p.drawing} />} />
        {p.material && <span className="chip">{p.material}</span>}
      </div>
      <div className="pcard-body">
        {index !== undefined && <span className="mono idx">{String(index + 1).padStart(2, "0")}</span>}
        <h3>{p.name}</h3>
        <p>{p.tagline}</p>
        <span className="more">View details <span aria-hidden>→</span></span>
      </div>
    </Link>
  );
}

export function Loading({ label = "Loading" }) {
  return <div className="state"><span className="spinner" />{label}…</div>;
}

export function ErrorState({ error }) {
  if (error?.status === 404) {
    return (
      <div className="state wrap">
        <h2 className="display">Not found</h2>
        <p>We couldn't find that page. <Link to="/">Go back home</Link>.</p>
      </div>
    );
  }
  return <div className="state wrap">Couldn't load this right now. Please refresh in a moment.</div>;
}

export function Faqs({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faqs">
      {items.map((f, i) => (
        <div key={f.id} className={`faq ${open === i ? "is-open" : ""}`}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span className="mono">{String(i + 1).padStart(2, "0")}</span>
            <span>{f.question}</span>
            <span className="plus" aria-hidden />
          </button>
          <div className="faq-a"><p>{f.answer}</p></div>
        </div>
      ))}
    </div>
  );
}

/** Very small markdown subset: "## " headings, "- " bullets, blank-line paragraphs. */
export function RichText({ text = "" }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className="rich">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (b.startsWith("## ") && lines.length === 1) return <h2 key={i}>{b.slice(3)}</h2>;
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>;
        }
        if (lines[0].startsWith("## ")) {
          return (
            <div key={i}>
              <h2>{lines[0].slice(3)}</h2>
              {lines.slice(1).every((l) => l.trim().startsWith("- "))
                ? <ul>{lines.slice(1).map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>
                : <p>{lines.slice(1).join(" ")}</p>}
            </div>
          );
        }
        return <p key={i}>{lines.join(" ")}</p>;
      })}
    </div>
  );
}

const PERSONAS = [
  ["homeowner", "Homeowner"],
  ["architect", "Architect / designer"],
  ["builder", "Builder / developer"],
  ["other", "Other"],
];

/** Generic lead form posting to /api/enquiries. */
export function EnquiryForm({ kind = "consultation", interest, title, compact = false, persona, cta = "Request a call back", onDone }) {
  const loc = useLocation();
  const [status, setStatus] = useState({ state: "idle" });
  async function submit(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    setStatus({ state: "sending" });
    try {
      const res = await api("/enquiries", {
        method: "POST",
        body: {
          kind,
          name: fd.name,
          phone: fd.phone,
          email: fd.email || null,
          city: fd.city || null,
          pincode: fd.pincode || null,
          persona: fd.persona || persona || null,
          interest: fd.interest || interest || null,
          message: fd.message || null,
          source_page: loc.pathname,
          website: fd.website || null,
        },
      });
      setStatus({ state: "done", message: res.message });
      onDone?.(res);
    } catch (err) {
      setStatus({ state: "error", message: err.message });
    }
  }
  if (status.state === "done") {
    return (
      <div className="form-done">
        <Drawing type="casement" />
        <h3>Request received</h3>
        <p>{status.message}</p>
      </div>
    );
  }
  return (
    <form className={`form ${compact ? "is-compact" : ""}`} onSubmit={submit}>
      {title && <h3 className="form-title">{title}</h3>}
      <div className="fields">
        <label><span>Full name *</span><input name="name" required minLength={2} autoComplete="name" /></label>
        <label><span>Mobile number *</span><input name="phone" required inputMode="tel" pattern="[0-9+ \-]{8,16}" autoComplete="tel" /></label>
        <label><span>Email</span><input name="email" type="email" autoComplete="email" /></label>
        <label><span>City</span><input name="city" autoComplete="address-level2" /></label>
        {!compact && <label><span>Pincode</span><input name="pincode" inputMode="numeric" maxLength={6} /></label>}
        {!persona && (
          <label><span>I am a</span>
            <select name="persona" defaultValue="homeowner">
              {PERSONAS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        )}
        {!compact && (
          <label className="span-2"><span>What are you looking for?</span>
            <textarea name="message" rows={3} placeholder="e.g. 6 sliding windows and a balcony door for a new flat" />
          </label>
        )}
        <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>
      {status.state === "error" && <p className="form-error" role="alert">{status.message}</p>}
      <button className="btn btn-blue" disabled={status.state === "sending"}>
        {status.state === "sending" ? "Sending…" : cta}
      </button>
      <p className="fine">By submitting, you agree to be contacted by AnnE Enterprises about your enquiry.</p>
    </form>
  );
}
