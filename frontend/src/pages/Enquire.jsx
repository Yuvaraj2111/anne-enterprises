import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { api, mediaUrl, useApi } from "../api";
import { usePageTitle, useSite, telHref } from "../components/Layout";
import Drawing from "../components/Drawing";
import { EnquiryForm, PageHero, SectionHead } from "../components/ui";
import { PROCESS } from "./Home";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const GLASS = [["single", "5 mm clear"], ["toughened", "Toughened"], ["laminated", "Laminated"], ["dgu", "Double glazed (DGU)"]];

function Estimator() {
  const [params] = useSearchParams();
  const loc = useLocation();
  const products = (useApi("/products?limit=200").data || []).filter((p) => !["handle", "facade"].includes(p.drawing));
  const groups = useMemo(() => {
    const g = {};
    products.forEach((p) => { (g[p.category_name] ||= []).push(p); });
    return g;
  }, [products]);
  const [rows, setRows] = useState([{ product_slug: "", width_mm: 1200, height_mm: 1200, quantity: 1 }]);
  const [glass, setGlass] = useState("single");
  const [mesh, setMesh] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(null);

  useEffect(() => {
    if (!products.length) return;
    const pre = params.get("product");
    setRows((r) => r.map((row, i) => (row.product_slug ? row : { ...row, product_slug: (i === 0 && pre && products.some((p) => p.slug === pre)) ? pre : products[0].slug })));
  }, [products.length]); // eslint-disable-line

  const update = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const valid = rows.every((r) => r.product_slug && r.width_mm > 200 && r.height_mm > 200 && r.quantity >= 1);

  useEffect(() => {
    if (!valid) return;
    const t = setTimeout(() => {
      api("/estimate", { method: "POST", body: { items: rows.map((r) => ({ ...r, width_mm: +r.width_mm, height_mm: +r.height_mm, quantity: +r.quantity })), glass, mesh } })
        .then((r) => { setResult(r); setErr(null); })
        .catch((e) => setErr(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [JSON.stringify(rows), glass, mesh, valid]); // eslint-disable-line

  async function sendEstimate(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await api("/estimate", {
        method: "POST",
        body: {
          items: rows.map((r) => ({ ...r, width_mm: +r.width_mm, height_mm: +r.height_mm, quantity: +r.quantity })), glass, mesh,
          contact: { kind: "estimate", name: fd.name, phone: fd.phone, email: fd.email || null, city: fd.city || null, source_page: loc.pathname + loc.search, website: fd.website || null },
        },
      });
      setSent(r.enquiry_id);
    } catch (e2) { setErr(e2.message); }
  }

  const current = products.find((p) => p.slug === rows[0]?.product_slug);
  return (
    <div className="estimator">
      <div className="est-form">
        <h3 className="form-title">1 · Your openings</h3>
        {rows.map((r, i) => (
          <div key={i} className="est-row">
            <span className="mono">{String(i + 1).padStart(2, "0")}</span>
            <label className="grow"><span>Product</span>
              <select value={r.product_slug} onChange={(e) => update(i, "product_slug", e.target.value)}>
                {Object.entries(groups).map(([g, list]) => (
                  <optgroup key={g} label={g}>{list.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</optgroup>
                ))}
              </select>
            </label>
            <label><span>Width (mm)</span><input type="number" min="300" max="8000" step="10" value={r.width_mm} onChange={(e) => update(i, "width_mm", e.target.value)} /></label>
            <label><span>Height (mm)</span><input type="number" min="300" max="6000" step="10" value={r.height_mm} onChange={(e) => update(i, "height_mm", e.target.value)} /></label>
            <label className="qty"><span>Qty</span><input type="number" min="1" max="200" value={r.quantity} onChange={(e) => update(i, "quantity", e.target.value)} /></label>
            {rows.length > 1 && <button type="button" className="icon-btn" aria-label="Remove" onClick={() => setRows(rows.filter((_, j) => j !== i))}>×</button>}
          </div>
        ))}
        <button type="button" className="btn btn-line btn-sm" onClick={() => setRows([...rows, { ...rows[rows.length - 1] }])}>+ Add another opening</button>

        <h3 className="form-title">2 · Glass & extras</h3>
        <div className="seg">
          {GLASS.map(([v, l]) => (
            <button type="button" key={v} className={glass === v ? "is-on" : ""} onClick={() => setGlass(v)}>{l}</button>
          ))}
        </div>
        <label className="check"><input type="checkbox" checked={mesh} onChange={(e) => setMesh(e.target.checked)} /> Add insect mesh</label>
      </div>

      <aside className="est-result">
        <div className="sheet">
          <div className="sheet-head mono"><span>ESTIMATE</span><span>{result ? `${result.total_area_sqft} SQ FT` : "—"}</span></div>
          {current && <Drawing type={current.drawing} dims />}
          {err && <p className="form-error">{err}</p>}
          {result && (
            <>
              <p className="mono">Indicative range</p>
              <p className="est-total">{inr(result.low)} – {inr(result.high)}</p>
              <table className="est-lines">
                <tbody>{result.lines.map((l, i) => (
                  <tr key={i}><td>{l.quantity}× {l.product}<small>{l.area_sqft} sq ft</small></td><td>{inr(l.low)}–{inr(l.high)}</td></tr>
                ))}</tbody>
              </table>
              <p className="fine">{result.note}</p>
            </>
          )}
        </div>
        {sent ? (
          <div className="form-done small"><h3>Estimate sent</h3><p>Reference #{sent}. We'll call to book your free measurement.</p></div>
        ) : (
          <form className="form is-compact" onSubmit={sendEstimate}>
            <h3 className="form-title">3 · Get an exact quote</h3>
            <div className="fields">
              <label><span>Name *</span><input name="name" required minLength={2} /></label>
              <label><span>Mobile *</span><input name="phone" required inputMode="tel" pattern="[0-9+ \-]{8,16}" /></label>
              <label><span>Email</span><input name="email" type="email" /></label>
              <label><span>City</span><input name="city" /></label>
              <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            </div>
            <button className="btn btn-blue" disabled={!result}>Send me this estimate</button>
          </form>
        )}
      </aside>
    </div>
  );
}

export default function Enquire() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "estimate" ? "estimate" : "consult";
  const { settings } = useSite();
  usePageTitle(tab === "estimate" ? "Quick estimate" : "Book a consultation");
  return (
    <>
      <PageHero crumbs={[["Contact"], [tab === "estimate" ? "Quick estimate" : "Book a consultation"]]} kicker="§ Talk to our team"
        title={tab === "estimate" ? "Get a quick estimate" : "Book a free consultation"}>
        <p>{tab === "estimate"
          ? "Enter your opening sizes for an indicative price range. Final pricing follows a free site measurement."
          : "Tell us a little about your project. A specialist will call within one working day to plan a site visit."}</p>
        <div className="tabs big">
          <button className={tab === "consult" ? "is-on" : ""} onClick={() => setParams({})}>Consultation</button>
          <button className={tab === "estimate" ? "is-on" : ""} onClick={() => setParams({ tab: "estimate" })}>Quick estimate</button>
        </div>
      </PageHero>
      <section className="section">
        <div className="wrap">
          {tab === "estimate" ? <Estimator /> : (
            <div className="enquire-split">
              <EnquiryForm title="Your details" cta="Book my consultation" />
              <div className="contact-side">
                <h3>Prefer to talk now?</h3>
                <p><a className="big-link" href={telHref(settings.phone)}>{settings.phone}</a></p>
                <p><a href={`mailto:${settings.email}`}>{settings.email}</a></p>
                <p>{settings.hours}</p>
                <h3>What happens next</h3>
                <ol className="mini-steps">
                  {PROCESS.slice(0, 4).map(([t, d], i) => <li key={t}><span className="mono">0{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}
                </ol>
                <Link to="/locate-us" className="link-arrow">Or visit our experience studio →</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function Brochures() {
  const items = useApi("/brochures").data || [];
  const loc = useLocation();
  const [picked, setPicked] = useState([]);
  const [files, setFiles] = useState(null);
  const [err, setErr] = useState(null);
  usePageTitle("Download brochure");
  useEffect(() => { if (items.length && !picked.length) setPicked(items.map((b) => b.id)); }, [items.length]); // eslint-disable-line
  async function submit(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await api("/brochures/request", {
        method: "POST",
        body: { brochure_ids: picked, contact: { kind: "brochure", name: fd.name, phone: fd.phone, email: fd.email || null, city: fd.city || null, source_page: loc.pathname, website: fd.website || null } },
      });
      setFiles(r.files);
    } catch (e2) { setErr(e2.message); }
  }
  return (
    <>
      <PageHero crumbs={[["Download brochure"]]} kicker="§ Resources" title="Download our brochure" drawing="combination">
        <p>Everything in our range in one place: styles, materials, glass, colours and hardware.</p>
      </PageHero>
      <section className="section">
        <div className="wrap enquire-split">
          <div className="brochure-list">
            {items.map((b) => (
              <label key={b.id} className={`brochure ${picked.includes(b.id) ? "is-on" : ""}`}>
                <input type="checkbox" checked={picked.includes(b.id)}
                  onChange={(e) => setPicked(e.target.checked ? [...picked, b.id] : picked.filter((x) => x !== b.id))} />
                <span className="doc-icon">PDF</span>
                <span><b>{b.title}</b><small>{b.description}</small></span>
              </label>
            ))}
            {!items.length && <p>Brochures will be available here soon.</p>}
          </div>
          {files ? (
            <div className="form-done">
              <h3>Your downloads are ready</h3>
              {files.map((f) => <p key={f.url}><a className="btn btn-blue" href={mediaUrl(f.url)} target="_blank" rel="noreferrer">Download {f.title}</a></p>)}
            </div>
          ) : (
            <form className="form" onSubmit={submit}>
              <h3 className="form-title">Where should we send updates?</h3>
              <div className="fields">
                <label><span>Name *</span><input name="name" required minLength={2} /></label>
                <label><span>Mobile *</span><input name="phone" required inputMode="tel" pattern="[0-9+ \-]{8,16}" /></label>
                <label><span>Email</span><input name="email" type="email" /></label>
                <label><span>City</span><input name="city" /></label>
                <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </div>
              {err && <p className="form-error">{err}</p>}
              <button className="btn btn-blue" disabled={!picked.length}>Get the brochure</button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

export function LocateUs() {
  const cities = useApi("/showrooms/cities").data || [];
  const [city, setCity] = useState("");
  const list = useApi(`/showrooms${city ? `?city=${encodeURIComponent(city)}` : ""}`).data || [];
  const [sel, setSel] = useState(0);
  usePageTitle("Locate us", "Find an AnnE Enterprises experience studio or dealer near you.");
  const s = list[sel] || list[0];
  const mapSrc = s?.latitude
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${s.longitude - 0.02},${s.latitude - 0.012},${s.longitude + 0.02},${s.latitude + 0.012}&layer=mapnik&marker=${s.latitude},${s.longitude}`
    : null;
  return (
    <>
      <PageHero crumbs={[["Locate us"]]} kicker="§ Find us" title="Visit a studio near you">
        <p>See the products in person, try the hardware and talk to our specialists.</p>
        <div className="filter-inline">
          <label><span className="mono">City</span>
            <select value={city} onChange={(e) => { setCity(e.target.value); setSel(0); }}>
              <option value="">All cities</option>
              {cities.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </PageHero>
      <section className="section">
        <div className="wrap locate">
          <div className="loc-list">
            {list.map((x, i) => (
              <button key={x.id} className={`loc ${s?.id === x.id ? "is-on" : ""}`} onClick={() => setSel(i)}>
                <span className="mono">{x.kind} · {x.city}</span>
                <b>{x.name}</b>
                <span>{x.address}</span>
                {x.hours && <small>{x.hours}</small>}
                <span className="loc-actions">
                  {x.phone && <a href={telHref(x.phone)} onClick={(e) => e.stopPropagation()}>Call</a>}
                  {x.latitude && <a href={`https://www.google.com/maps/dir/?api=1&destination=${x.latitude},${x.longitude}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Directions</a>}
                </span>
              </button>
            ))}
            {!list.length && <p>No locations in this city yet — <Link to="/enquire-now">ask us</Link>, we may still serve your area.</p>}
          </div>
          <div className="loc-map ticks">
            {mapSrc ? <iframe title="Map" src={mapSrc} loading="lazy" /> : <Drawing type="facade" />}
          </div>
        </div>
      </section>
      <section className="section tint">
        <div className="wrap enquire-split">
          <SectionHead kicker="Book a visit" title="Plan your studio visit">Pick a time that suits you and we'll have a specialist ready.</SectionHead>
          <EnquiryForm kind="visit" interest={s ? `Studio visit: ${s.name}` : "Studio visit"} compact cta="Book my visit" />
        </div>
      </section>
    </>
  );
}
