import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../api";
import { usePageTitle, useSite } from "../components/Layout";
import Drawing from "../components/Drawing";
import { Media } from "../components/Art";
import { Benefits, EnquiryForm, ErrorState, Kicker, Loading, PageHero, ProductCard, SectionHead, SlantArt, Ticks, WideCard } from "../components/ui";
import { benefitsFor, heroPhoto, HOME_PHOTO, LINE_DRAWING, nounFor, productPhoto, ROOM_PHOTO } from "../collection";

/** How many cards go in the first row, so the second row never holds a single card. */
const firstRow = (n) => (n <= 4 ? n : n <= 6 ? 3 : 4);

function Showcase({ products, more }) {
  const n = firstRow(products.length);
  const rest = products.slice(n);
  return (
    <>
      <div className="wrap"><div className={`pgrid cols-${n}`}>{products.slice(0, n).map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div></div>
      {rest.length > 0 && (
        <div className="wrap more-designs">
          {more && (
            <SectionHead align="center" kicker={`${more}s collection`} title="More Designs for" accent="Every Space">
              {`Explore a wider range of ${more} designs, crafted for different functions, styles and architectural needs.`}
            </SectionHead>
          )}
          <div className={`pgrid cols-${rest.length % 3 === 1 ? 2 : Math.min(rest.length, 3)}`}>
            {rest.map((p, i) => <WideCard key={p.id} p={p} index={n + i} />)}
          </div>
        </div>
      )}
    </>
  );
}

function DiscoverBand({ kicker, name, text, to, photo, drawing }) {
  return (
    <div className="wrap">
      <section className="discover">
        <div className="discover-copy">
          <Kicker>{kicker}</Kicker>
          <h2 className="display">Discover <em>{name}</em></h2>
          <p>{text}</p>
          <Link to={to} className="btn btn-line">Explore {name} →</Link>
        </div>
        <SlantArt photo={photo} drawing={drawing} />
      </section>
    </div>
  );
}

const nextLine = (nav, slug) => nav[(nav.findIndex((l) => l.slug === slug) + 1) % (nav.length || 1)];
function DiscoverLine({ after }) {
  const { nav } = useSite();
  const l = nextLine(nav, after);
  if (!l || l.slug === after) return null;
  return <DiscoverBand kicker="Explore more collections" name={l.name} text={l.tagline} to={`/collection/${l.slug}`}
    photo={heroPhoto(l)} drawing={LINE_DRAWING[l.slug]} />;
}

export function CollectionIndex() {
  const { nav } = useSite();
  usePageTitle("Our collection", "Windows, doors, partitions, facades and accessories from AnnE Enterprises.");
  return (
    <>
      <PageHero crumbs={[["Our Collection"]]} kicker="Our collection" title="Explore Our Premium" accent="Windows & Doors" photo={HOME_PHOTO}>
        <p>Made to measure for your home or project, and installed by our own team.</p>
        <Benefits items={benefitsFor("upvc")} />
      </PageHero>
      <section className="section collection">
        <div className="wrap line-grid">
          {nav.map((l) => (
            <article key={l.slug} className="line-card">
              <Link to={`/collection/${l.slug}`} className="line-art" aria-label={l.name}>
                <Media src={heroPhoto(l)} alt="" fallback={<Drawing type={LINE_DRAWING[l.slug]} />} />
              </Link>
              <div className="line-body">
                <h2><Link to={`/collection/${l.slug}`}>{l.name}</Link></h2>
                <p>{l.tagline}</p>
                <div className="chips-row">
                  {l.categories.map((c) => <Link key={c.slug} to={`/collection/${l.slug}/${c.slug}`} className="chip-link sm">{c.name}</Link>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <ConsultBand interest="Windows & doors" />
    </>
  );
}

export function LinePage() {
  const { line } = useParams();
  const { data, error, loading } = useApi(`/lines/${line}`);
  const [mat, setMat] = useState("all");
  useEffect(() => setMat("all"), [line]);
  usePageTitle(data?.name, data?.tagline);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  const materials = [...new Set(data.categories.map((c) => c.material).filter(Boolean))];
  const cats = data.categories.filter((c) => mat === "all" || c.material === mat);
  return (
    <>
      <PageHero crumbs={[["Our Collection", "/collection"], [data.name]]} kicker={`${data.name} collection`} title="Explore Our Premium"
        accent={data.name} photo={heroPhoto(data)} drawing={LINE_DRAWING[line] || "casement"}>
        <p>{data.description}</p>
        <Benefits items={benefitsFor(materials[0])} />
      </PageHero>
      {materials.length > 1 && (
        <div className="wrap filter-bar">
          <div className="tabs">
            {["all", ...materials].map((m) => (
              <button key={m} className={mat === m ? "is-on" : ""} aria-pressed={mat === m} onClick={() => setMat(m)}>{m === "all" ? `All ${data.name}` : m}</button>
            ))}
          </div>
        </div>
      )}
      {cats.map((c) => (
        <section key={c.slug} className="section collection">
          <div className="wrap head-row">
            <SectionHead kicker={`${c.products.length} ${c.products.length === 1 ? "style" : "styles"}`} title={c.name}>{c.tagline}</SectionHead>
            <Link to={`/collection/${line}/${c.slug}`} className="btn btn-line">Explore {c.name} →</Link>
          </div>
          <Showcase products={c.products} />
        </section>
      ))}
      <DiscoverLine after={line} />
      <ConsultBand interest={data.name} noun={nounFor(line)} />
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
  const all = lineData?.categories || [];
  const at = all.findIndex((c) => c.slug === category);
  const siblings = [...all.slice(at + 1), ...all.slice(0, Math.max(at, 0))];
  const next = siblings[0];
  return (
    <>
      <PageHero crumbs={[["Our Collection", "/collection"], [lineData?.name || line, `/collection/${line}`], [data.name]]} kicker={`${data.name} collection`}
        title="Explore Our Premium" accent={data.name} photo={heroPhoto(data)} drawing={data.products[0]?.drawing || LINE_DRAWING[line]}>
        <p>{data.description}</p>
        <Benefits items={benefitsFor(data.material)} />
      </PageHero>
      <section className="section collection first">
        <Showcase products={data.products} more={data.name.replace(/s$/, "").replace(/ (Window|Door)$/, (x) => x.toLowerCase())} />
      </section>
      {next ? (
        <DiscoverBand kicker={`Explore more ${lineData.name.toLowerCase().replace(/s$/, "")} collections`} name={next.name} text={next.tagline}
          to={`/collection/${line}/${next.slug}`} photo={heroPhoto(next)} drawing={next.products[0]?.drawing} />
      ) : <DiscoverLine after={line} />}
      {siblings.length > 1 && (
        <div className="wrap chips-row more-chips">
          {siblings.slice(1).map((c) => <Link key={c.slug} to={`/collection/${line}/${c.slug}`} className="chip-link">{c.name} →</Link>)}
          <Link to={`/collection/${line}`} className="chip-link">All {lineData.name.toLowerCase()} →</Link>
        </div>
      )}
      <ConsultBand interest={data.name} noun={nounFor(line)} />
    </>
  );
}

export function ProductPage() {
  const { slug } = useParams();
  const { data: p, error, loading } = useApi(`/products/${slug}`);
  const [shot, setShot] = useState(0);
  const [colour, setColour] = useState(0);
  useEffect(() => { setShot(0); setColour(0); }, [slug]);
  usePageTitle(p?.seo_title?.replace(" | AnnE Enterprises", "") || p?.name, p?.seo_description);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  const images = [productPhoto(p), ...(p.gallery || [])].filter(Boolean);
  const points = (p.features || []).filter((f) => f.highlight).slice(0, 3);
  const specs = Object.entries(p.specs || {});
  return (
    <>
      <section className="product-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <Link to="/collection">Our Collection</Link> / <Link to={`/collection/${p.line_slug}`}>{p.line_name}</Link> /{" "}
            <Link to={`/collection/${p.line_slug}/${p.category.slug}`}>{p.category.name}</Link> / <span>{p.name}</span>
          </nav>
          <div className="product-grid">
            <div className="product-visual">
              <div className={`product-frame ${images.length ? "" : "is-drawing"}`}>
                {p.category.material && <span className="chip">{p.category.material}</span>}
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
              <Kicker>{p.category.name}</Kicker>
              <h1 className="display xl">{p.name}</h1>
              <p className="lede">{p.tagline}</p>
              <p>{p.description}</p>
              {points.length > 0 && (
                <div className="product-points">
                  {images.length > 0 && <Drawing type={p.drawing} />}
                  <Ticks items={points.map((f) => f.title)} />
                </div>
              )}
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
                <a href="#enquire" className="btn btn-navy">Enquire about this</a>
                <Link to={`/enquire-now?tab=estimate&product=${p.slug}`} className="btn btn-line">Estimate price</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {p.features?.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead kicker="Features" title="Why you'll like it" />
            <div className={`features ${p.features.length % 4 ? "" : "four"}`}>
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
            <SectionHead kicker="Specifications" title="Technical details">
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
            <SectionHead kicker="Enquire" title={`Interested in ${p.name.toLowerCase().replace("upvc", "uPVC")}?`}>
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
            <div className="pgrid">{p.related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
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
      <PageHero crumbs={[["By room"], [data.name]]} kicker="Shop by room" title={data.name}
        photo={data.image_url} alt={data.name} drawing={data.products[0]?.drawing || "casement"}>
        <p className="h-sub">{data.headline}</p>
        <p>{data.description}</p>
      </PageHero>
      <div className="wrap room-tabs">
        {rooms.map((r) => <Link key={r.slug} to={`/by-room/${r.slug}`} className={`chip-link ${r.slug === slug ? "is-on" : ""}`}>{r.name}</Link>)}
      </div>
      {data.tips?.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead kicker="Planning tips" title={`Getting the ${data.name.toLowerCase()} right`} />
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
          <SectionHead kicker="Recommended" title={`Products for your ${data.name.toLowerCase()}`} />
          <div className="pgrid">{data.products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </div>
      </section>
      <ConsultBand interest={`${data.name} windows & doors`} />
    </>
  );
}

const HELP = [["headset", "Expert", "Advice"], ["tape", "On-site", "Measurement"], ["doc", "Tailored", "Quotation"]];

export function ConsultBand({ interest, noun }) {
  return (
    <section className="consult-band">
      <img className="consult-photo" src={ROOM_PHOTO} alt="" loading="lazy" />
      <div className="wrap consult-in">
        <div className="consult-copy">
          <h2 className="display">{noun ? <>Not Sure Which<br />{noun} Fits?</> : "Not Sure What Fits?"}<br />We Can Help.</h2>
          <p>Book a free consultation and get advice for your space.</p>
          <Benefits items={HELP} />
        </div>
        <EnquiryForm interest={interest} compact strict />
      </div>
    </section>
  );
}
