import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api, mediaUrl } from "../api";
import { exploreLabel, productPhoto } from "../collection";
import Drawing from "./Drawing";
import { Icon } from "./Icon";
import { Media } from "./Art";

/** Small capitals line above a heading. Keeps the lower-case "u" in uPVC. */
export function Kicker({ children }) {
  const parts = String(children).split("uPVC");
  return <span className="mono kicker"><span>{parts.map((t, i) => <span key={i}>{i > 0 && <><i>u</i>PVC</>}{t}</span>)}</span></span>;
}

export function SectionHead({ kicker, title, accent, children, align = "left", light = false }) {
  return (
    <div className={`section-head align-${align} ${light ? "is-light" : ""}`}>
      {kicker && <Kicker>{kicker}</Kicker>}
      <h2 className="display">{title}{accent && <> <em>{accent}</em></>}</h2>
      {children && <p className="lede">{children}</p>}
    </div>
  );
}

export function Benefits({ items }) {
  return (
    <ul className="benefits">
      {items.map(([icon, a, b]) => <li key={a + b}><Icon name={icon} size={34} stroke={1.5} /><span>{a}<br />{b}</span></li>)}
    </ul>
  );
}

/** Page header. With a photo or drawing it gets the slanted picture panel on the right. */
export function PageHero({ crumbs = [], kicker, title, accent, children, drawing, photo, alt = "" }) {
  return (
    <section className={`page-hero ${photo || drawing ? "has-art" : ""}`}>
      <div className="wrap">
        <div className="page-hero-copy">
          {crumbs.length > 0 && (
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              {crumbs.map(([label, to]) => (
                <span key={label}> / {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}</span>
              ))}
            </nav>
          )}
          {kicker && <Kicker>{kicker}</Kicker>}
          <h1 className="display xl">{title}{accent && <> <em>{accent}</em></>}</h1>
          {children && <div className="lede">{children}</div>}
        </div>
      </div>
      {(photo || drawing) && <SlantArt photo={photo} drawing={drawing} alt={alt} />}
    </section>
  );
}

export function SlantArt({ photo, drawing, alt = "" }) {
  return (
    <div className="slant">
      <div className="slant-in">{photo ? <img src={mediaUrl(photo)} alt={alt} /> : <Drawing type={drawing} />}</div>
    </div>
  );
}

const two = (n) => String(n).padStart(2, "0");

export const Ticks = ({ items = [] }) => (
  <ul className="ticklist">{items.map((t) => <li key={t}><Icon name="check" size={16} stroke={2.6} />{t}</li>)}</ul>
);

/** Collection card: photo, name, line drawing and three ticked points. */
export function ProductCard({ p, index }) {
  const photo = productPhoto(p);
  return (
    <Link to={`/product/${p.slug}`} className="pcard">
      <div className="pcard-art">
        <Media src={photo} alt={p.name} fallback={<Drawing type={p.drawing} />} />
        {index !== undefined && <span className="pcard-num">{two(index + 1)}</span>}
        {p.material && <span className="chip">{p.material}</span>}
      </div>
      <div className="pcard-body">
        <h3>{p.name}</h3>
        <p>{p.tagline}</p>
        <div className="pcard-info">
          {photo && <Drawing type={p.drawing} />}
          <Ticks items={p.highlights} />
        </div>
        <span className="btn btn-navy">{exploreLabel(p.category_slug)} →</span>
      </div>
    </Link>
  );
}

/** Wider card used for the second row of a collection. */
export function WideCard({ p, index }) {
  const photo = productPhoto(p);
  return (
    <Link to={`/product/${p.slug}`} className="pcard wcard">
      <div className="pcard-art">
        <Media src={photo} alt={p.name} fallback={<Drawing type={p.drawing} />} />
        <span className="wcard-corner" />
      </div>
      <div className="wcard-body">
        <div>
          <span className="wcard-num">{two(index + 1)}</span>
          <h3>{p.name}</h3>
          <p>{p.tagline}</p>
          <span className="btn btn-navy">{exploreLabel(p.category_slug)} →</span>
        </div>
        {photo ? <Drawing type={p.drawing} /> : <Ticks items={p.highlights} />}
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
        <h2 className="display">Page not found</h2>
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
            <span className="mono">{two(i + 1)}</span>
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

function Field({ label, icon, required, children }) {
  return (
    <label className="field">
      <span>{label}{required && <b className="req"> *</b>}</span>
      <span className="field-in"><Icon name={icon} size={19} />{children}</span>
    </label>
  );
}

/** Generic lead form posting to /api/enquiries. `strict` also asks for email, city and consent. */
export function EnquiryForm({ kind = "consultation", interest, title, compact = false, strict = false, persona, cta = "Request a Callback", onDone }) {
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
        <Field label="Full Name" icon="user" required><input name="name" required minLength={2} autoComplete="name" placeholder="Enter your full name" /></Field>
        <Field label="Mobile Number" icon="phone" required><input name="phone" required inputMode="tel" pattern="[0-9+ \-]{8,16}" autoComplete="tel" placeholder="Enter mobile number" /></Field>
        <Field label="Email" icon="mail" required={strict}><input name="email" type="email" required={strict} autoComplete="email" placeholder="Enter your email" /></Field>
        <Field label="City" icon="pin" required={strict}><input name="city" required={strict} autoComplete="address-level2" placeholder="Enter your city" /></Field>
        {!compact && <Field label="Pincode" icon="pin"><input name="pincode" inputMode="numeric" maxLength={6} placeholder="Enter pincode" /></Field>}
        {!persona && (
          <div className={compact ? "span-2" : ""}>
            <Field label="I Am A" icon="users" required={strict}>
              <select name="persona" defaultValue="homeowner">
                {PERSONAS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
          </div>
        )}
        {!compact && (
          <label className="span-2"><span>What are you looking for?</span>
            <textarea name="message" rows={3} placeholder="e.g. 6 sliding windows and a balcony door for a new flat" />
          </label>
        )}
        <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>
      {status.state === "error" && <p className="form-error" role="alert">{status.message}</p>}
      <button className="btn btn-navy btn-wide" disabled={status.state === "sending"}>
        {status.state === "sending" ? "Sending…" : <><Icon name="phone" /> {cta} →</>}
      </button>
      {strict ? (
        <label className="consent"><input type="checkbox" required /> I agree to be contacted by AnnE Enterprises about my enquiry.</label>
      ) : (
        <p className="fine">By submitting, you agree to be contacted by AnnE Enterprises about your enquiry.</p>
      )}
    </form>
  );
}
