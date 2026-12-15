import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../api";
import { usePageTitle } from "../components/Layout";
import Drawing from "../components/Drawing";
import { Media } from "../components/Art";
import { EnquiryForm, ErrorState, Loading, PageHero, ProductCard, SectionHead } from "../components/ui";

const LINE_DRAWING = { windows: "casement", doors: "slide-fold", "partitions-enclosures": "partition", facade: "facade", protec: "mesh", accessories: "handle" };

export function LinePage() {
  const { line } = useParams();
  const { data, error, loading } = useApi(`/lines/${line}`);
  const [mat, setMat] = useState("all");
  usePageTitle(data?.name, data?.tagline);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  const materials = [...new Set(data.categories.map((c) => c.material).filter(Boolean))];
  const cats = data.categories.filter((c) => mat === "all" || c.material === mat);
  return (
    <>
      <PageHero crumbs={[["Our collection"], [data.name]]} kicker={`§ Collection — ${data.categories.length} ranges`} title={data.name}
        drawing={LINE_DRAWING[line] || "casement"}>
        <p>{data.description}</p>
      </PageHero>
      {materials.length > 1 && (
        <div className="wrap filter-bar">
          <span className="mono">Filter by material</span>
          <div className="tabs">
            {["all", ...materials].map((m) => (
              <button key={m} className={mat === m ? "is-on" : ""} onClick={() => setMat(m)}>{m === "all" ? "All" : m}</button>
            ))}
          </div>
        </div>
      )}
      {cats.map((c, ci) => (
        <section key={c.slug} className={`section ${ci % 2 ? "tint" : ""}`}>
          <div className="wrap">
            <div className="head-row">
              <SectionHead index={String(ci + 1).padStart(2, "0")} kicker={c.material} title={c.name}>{c.tagline}</SectionHead>
              <Link to={`/collection/${line}/${c.slug}`} className="link-arrow">Explore {c.name} →</Link>
            </div>
            <div className="pgrid">{c.products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
          </div>
        </section>
      ))}
      <ConsultBand interest={data.name} />
    </>
  );
}

export function CategoryPage() {
  const { line, category } = useParams();
  const { data, error, loading } = useApi(`/categories/${category}`);
  const lineData = useApi(`/lines/${line}`).data;
  usePageTitle(data?.name, data?.tagline);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  const siblings = lineData?.categories.filter((c) => c.slug !== category) || [];
  return (
    <>
      <PageHero crumbs={[[lineData?.name || line, `/collection/${line}`], [data.name]]} kicker={`§ ${data.material || "Range"} — ${data.products.length} styles`}
        title={data.name} drawing={data.products[0]?.drawing}>
        <p>{data.description}</p>
      </PageHero>
      <section className="section">
        <div className="wrap">
          <div className="pgrid">{data.products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        </div>
      </section>
      {siblings.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <SectionHead kicker="Also in this collection" title={`More ${lineData.name.toLowerCase()}`} />
            <div className="chips-row">
              {siblings.map((c) => <Link key={c.slug} to={`/collection/${line}/${c.slug}`} className="chip-link">{c.name} →</Link>)}
            </div>
          </div>
        </section>
      )}
      <ConsultBand interest={data.name} />
    </>
  );
}

export function ProductPage() {
  const { slug } = useParams();
  const { data: p, error, loading } = useApi(`/products/${slug}`);
  const [shot, setShot] = useState(0);
  const [colour, setColour] = useState(0);
  usePageTitle(p?.seo_title?.replace(" | AnnE Enterprises", "") || p?.name, p?.seo_description);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  const images = [p.image_url, ...(p.gallery || [])].filter(Boolean);
  const specs = Object.entries(p.specs || {});
  return (
    <>
      <section className="product-hero blueprint">
        <div className="wrap">
          <nav className="crumbs mono" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <Link to={`/collection/${p.line_slug}`}>{p.line_name}</Link> /{" "}
            <Link to={`/collection/${p.line_slug}/${p.category.slug}`}>{p.category.name}</Link> / <span>{p.name}</span>
          </nav>
          <div className="product-grid">
            <div className="product-visual">
              <div className="sheet big">
                <div className="sheet-head mono"><span>{p.category.material}</span><span>{p.name.toUpperCase()}</span><span>ELEV.</span></div>
                {images.length ? (
                  <Media src={images[shot]} alt={p.name} className="product-photo" />
                ) : (
                  <Drawing type={p.drawing} dims className="is-animated" />
                )}
              </div>
              {images.length > 1 && (
                <div className="thumbs">
                  {images.map((src, i) => (
                    <button key={src} className={i === shot ? "is-on" : ""} onClick={() => setShot(i)} aria-label={`Image ${i + 1}`}>
                      <Media src={src} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="product-info">
              <span className="mono kicker">§ {p.category.name}</span>
              <h1 className="display xl">{p.name}</h1>
              <p className="lede">{p.tagline}</p>
              <p>{p.description}</p>
              {p.colours?.length > 0 && (
                <div className="swatches">
                  <span className="mono">Finish: {p.colours[colour]?.name}</span>
                  <div>
                    {p.colours.map((c, i) => (
                      <button key={c.name} title={c.name} aria-label={c.name} className={i === colour ? "is-on" : ""}
                        style={{ "--sw": c.hex }} onClick={() => setColour(i)} />
                    ))}
                  </div>
                </div>
              )}
              {p.rooms.length > 0 && (
                <p className="rooms-line"><span className="mono">Ideal for</span>
                  {p.rooms.map((r) => <Link key={r.slug} to={`/by-room/${r.slug}`} className="chip-link sm">{r.name}</Link>)}
                </p>
              )}
              <div className="hero-ctas">
                <a href="#enquire" className="btn btn-blue">Enquire about this</a>
                <Link to={`/enquire-now?tab=estimate&product=${p.slug}`} className="btn btn-line">Estimate price</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {p.features?.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead index="01" kicker="Features" title="Why you'll like it" />
            <div className="features">
              {p.features.map((f, i) => (
                <div key={i} className="feature">
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {specs.length > 0 && (
        <section className="section tint">
          <div className="wrap spec-wrap">
            <SectionHead index="02" kicker="Specifications" title="Technical details">
              Indicative values — your survey confirms exact sizes, glass and hardware.
            </SectionHead>
            <table className="spec-table">
              <tbody>{specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{String(v)}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      <section className="section" id="enquire">
        <div className="wrap enquire-split">
          <div>
            <SectionHead index="03" kicker="Enquire" title={`Interested in ${p.name.toLowerCase()}?`}>
              Leave your number and a specialist will call to understand your openings and book a free site measurement.
            </SectionHead>
            <Drawing type={p.drawing} />
          </div>
          <EnquiryForm interest={p.name} />
        </div>
      </section>

      {p.related.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <SectionHead kicker="You may also like" title={`More from ${p.category.name}`} />
            <div className="pgrid">{p.related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}

export function RoomPage() {
  const { slug } = useParams();
  const { data, error, loading } = useApi(`/rooms/${slug}`);
  const rooms = useApi("/rooms").data || [];
  usePageTitle(data ? `${data.name} windows & doors` : null, data?.description);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  return (
    <>
      <PageHero crumbs={[["By room"], [data.name]]} kicker="§ Shop by room" title={data.name}
        aside={data.image_url && <Media src={data.image_url} alt={data.name} className="page-hero-photo" />}
        drawing={data.image_url ? null : (data.products[0]?.drawing || "casement")}>
        <p className="h-sub">{data.headline}</p>
        <p>{data.description}</p>
      </PageHero>
      <div className="wrap room-tabs">
        {rooms.map((r) => <Link key={r.slug} to={`/by-room/${r.slug}`} className={`chip-link ${r.slug === slug ? "is-on" : ""}`}>{r.name}</Link>)}
      </div>
      {data.tips?.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead index="01" kicker="Planning tips" title={`Getting the ${data.name.toLowerCase()} right`} />
            <div className="features">
              {data.tips.map((t, i) => (
                <div key={i} className="feature"><span className="mono">{String(i + 1).padStart(2, "0")}</span><p>{t}</p></div>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="section tint">
        <div className="wrap">
          <SectionHead index="02" kicker="Recommended" title={`Products for your ${data.name.toLowerCase()}`} />
          <div className="pgrid">{data.products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        </div>
      </section>
      <ConsultBand interest={`${data.name} windows & doors`} />
    </>
  );
}

export function ConsultBand({ interest }) {
  return (
    <section className="section consult-band">
      <div className="wrap enquire-split">
        <div>
          <SectionHead kicker="Free consultation" title="Not sure what fits? Ask us." light>
            We'll visit, measure and recommend what suits your space and budget.
          </SectionHead>
        </div>
        <EnquiryForm interest={interest} compact />
      </div>
    </section>
  );
}
