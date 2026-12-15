import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../api";
import { usePageTitle, useSite } from "../components/Layout";
import Drawing from "../components/Drawing";
import { BuildingArt, Media } from "../components/Art";
import { Faqs, ProductCard, SectionHead } from "../components/ui";

export const PROCESS = [
  ["Consultation", "We listen first: how you live, what bothers you about your current windows, and the look you want."],
  ["Site measurement", "Our surveyor measures every opening with laser tools and notes wall, sill and access conditions."],
  ["Design & quote", "You get drawings, glass and colour options, and a clear written quote with no hidden extras."],
  ["Fabrication", "Frames are cut, welded and assembled to the millimetre for your openings."],
  ["Quality check", "Each unit is checked for squareness, seals, hardware and finish before it leaves."],
  ["Delivery & installation", "Our own trained team removes old frames if needed and installs the new ones."],
  ["Cleaning & handover", "We seal, clean and walk you through operation and care before we leave."],
  ["After-sales support", "Adjustments, spares and service calls are a phone call away."],
];

const PERSONA_CARDS = [
  ["architect", "I'm an architect", "Specs, drawings and samples for your projects", "fixed"],
  ["homeowner", "I'm a homeowner", "Help choosing, a free measurement and a clear quote", "casement"],
  ["builder", "I'm a builder", "Project pricing, schedules and site coordination", "facade"],
  ["explore", "Just exploring", "Browse windows and doors by room or by style", "slider"],
];

function Hero() {
  const { settings } = useSite();
  const words = (settings.hero_title || "Light in. Weather out.").split(" ");
  return (
    <section className="hero blueprint">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="mono kicker">§ 00 — uPVC & aluminium windows and doors</span>
          <h1 className="display hero-title">
            {words.map((w, i) => <span key={i}><span className="w" style={{ animationDelay: `${i * 90}ms` }}>{w}</span>{" "}</span>)}
          </h1>
          <p className="lede">{settings.hero_subtitle}</p>
          <div className="hero-ctas">
            <Link to="/enquire-now" className="btn btn-blue">Book a free consultation</Link>
            <Link to="/enquire-now?tab=estimate" className="btn btn-line">Get a quick estimate</Link>
          </div>
          <dl className="stats">
            <div><dt>{settings.stat_years}</dt><dd>years of experience</dd></div>
            <div><dt>{settings.stat_homes}</dt><dd>homes fitted</dd></div>
            <div><dt>{settings.stat_cities}</dt><dd>cities served</dd></div>
          </dl>
        </div>
        <div className="hero-art">
          <div className="sheet">
            <div className="sheet-head mono"><span>DWG A-101</span><span>SLIDER · ELEVATION</span><span>1:20</span></div>
            <Drawing type="slider" dims className="hero-drawing is-animated" />
            <div className="callout c1"><b>01</b> Multi-chamber profile</div>
            <div className="callout c2"><b>02</b> EPDM weather seal</div>
            <div className="callout c3"><b>03</b> Steel-reinforced sash</div>
            <div className="sheet-foot mono"><span>AnnE Enterprises</span><span>Made to measure</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Personas() {
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead index="01" kicker="Start here" title="Begin your journey with AnnE">
          Tell us who you are and we'll guide you from there.
        </SectionHead>
        <div className="persona-grid">
          {PERSONA_CARDS.map(([key, title, text, d], i) => (
            <Link key={key} to={key === "explore" ? "#browse" : `/for/${key}`} className="persona"
              onClick={(e) => { if (key === "explore") { e.preventDefault(); document.getElementById("browse")?.scrollIntoView({ behavior: "smooth" }); } }}>
              <span className="mono">0{i + 1}</span>
              <Drawing type={d} />
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="arrow" aria-hidden>→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Browse() {
  const [tab, setTab] = useState("space");
  const rooms = useApi("/rooms").data || [];
  const { nav } = useSite();
  const roomDrawing = { "living-room": "slide-fold", bedroom: "tilt-turn", kitchen: "slider", bathroom: "louver", "study-room": "fixed", balcony: "lift-slide" };
  const items = tab === "space"
    ? rooms.map((r) => ({ key: r.slug, to: `/by-room/${r.slug}`, title: r.name, sub: r.headline, img: r.image_url, d: roomDrawing[r.slug] || "casement" }))
    : nav.flatMap((l) => l.categories.map((c) => ({ key: c.slug, to: `/collection/${l.slug}/${c.slug}`, title: c.name, sub: c.tagline, img: c.image_url, d: l.slug === "doors" ? (c.material === "Wood" ? "panel" : "slider") : l.slug === "windows" ? "casement" : l.slug === "facade" ? "facade" : l.slug === "accessories" ? "handle" : l.slug === "protec" ? "mesh" : "partition" })));
  return (
    <section className="section tint" id="browse">
      <div className="wrap">
        <div className="head-row">
          <SectionHead index="02" kicker="Browse" title="Find your perfect fit" />
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === "space"} className={tab === "space" ? "is-on" : ""} onClick={() => setTab("space")}>By space</button>
            <button role="tab" aria-selected={tab === "collection"} className={tab === "collection" ? "is-on" : ""} onClick={() => setTab("collection")}>By collection</button>
          </div>
        </div>
        <div className="scroller" key={tab}>
          {items.map((it, i) => (
            <Link key={it.key} to={it.to} className="tile" style={{ animationDelay: `${i * 40}ms` }}>
              <Media src={it.img} alt={it.title} fallback={<Drawing type={it.d} />} className="tile-art ticks" />
              <div className="tile-body">
                <h3>{it.title}</h3>
                <p>{it.sub}</p>
              </div>
              <span className="tile-go" aria-hidden>→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Featured() {
  const products = (useApi("/products?featured=true&limit=8").data || []).slice(0, 8);
  return (
    <section className="section">
      <div className="wrap">
        <div className="head-row">
          <SectionHead index="03" kicker="Most chosen" title="Favourites in Tamil Nadu homes" />
          <Link to="/collection/windows" className="link-arrow">See all windows →</Link>
        </div>
        <div className="pgrid">
          {products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}

function Process() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((a) => (a + 1) % PROCESS.length), 4200);
    return () => clearInterval(t);
  }, [paused]);
  return (
    <section className="section process-sec blueprint-dark">
      <div className="wrap">
        <SectionHead index="04" kicker="How we work" title="From first visit to final fit, we handle it all" light />
        <div className="process" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <ol className="process-steps">
            {PROCESS.map(([t], i) => (
              <li key={t}>
                <button className={i === active ? "is-on" : ""} onClick={() => setActive(i)}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>{t}
                  {i === active && !paused && <span className="bar-fill" />}
                </button>
              </li>
            ))}
          </ol>
          <div className="process-card" key={active}>
            <span className="big-num">{String(active + 1).padStart(2, "0")}</span>
            <h3>{PROCESS[active][0]}</h3>
            <p>{PROCESS[active][1]}</p>
            <Link to="/enquire-now" className="btn btn-amber btn-sm">Start with a consultation</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProjectsStrip({ index = "05" }) {
  const projects = useApi("/projects?featured=true").data || [];
  const [i, setI] = useState(0);
  if (!projects.length) return null;
  const p = projects[i % projects.length];
  return (
    <section className="section">
      <div className="wrap">
        <div className="head-row">
          <SectionHead index={index} kicker="Our work" title="Projects we're proud of">
            From family homes to resorts and offices, see how our clients brought their plans to life.
          </SectionHead>
          <div className="pager mono">
            <button onClick={() => setI((i - 1 + projects.length) % projects.length)} aria-label="Previous">←</button>
            {String((i % projects.length) + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            <button onClick={() => setI((i + 1) % projects.length)} aria-label="Next">→</button>
          </div>
        </div>
        <article className="project-feature" key={p.id}>
          <Media src={p.image_url} alt={p.title} fallback={<BuildingArt seed={p.id} segment={p.segment} />} className="project-art" />
          <div className="project-info">
            <span className="mono">{p.location} · {p.segment}{p.year ? ` · ${p.year}` : ""}</span>
            <h3 className="display">{p.title}</h3>
            <p>{p.summary}</p>
            {p.products_used && <p className="used"><b>Products:</b> {p.products_used}</p>}
            <Link to="/projects-stories" className="link-arrow">All projects →</Link>
          </div>
        </article>
      </div>
    </section>
  );
}

function Difference() {
  const pts = [
    ["Measured, not guessed", "Every opening is surveyed by our team before fabrication."],
    ["One team, start to finish", "Our own staff design, fabricate and install, so nothing gets lost between contractors."],
    ["Built for our climate", "Profiles, seals and glass chosen for heat, humidity, monsoon and salt air."],
    ["Clear, written quotes", "Itemised pricing with glass, hardware and installation spelled out."],
  ];
  return (
    <section className="section difference">
      <div className="wrap diff-grid">
        <div>
          <SectionHead index="06" kicker="Why AnnE" title="The AnnE difference" light />
          <Link to="/the-anne-difference" className="btn btn-amber">See what sets us apart</Link>
        </div>
        <ul className="diff-list">
          {pts.map(([t, d], i) => (
            <li key={t}><span className="mono">{String(i + 1).padStart(2, "0")}</span><div><h3>{t}</h3><p>{d}</p></div></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Testimonials() {
  const items = useApi("/testimonials").data || [];
  if (!items.length) return null;
  return (
    <section className="section tint" id="stories">
      <div className="wrap">
        <SectionHead kicker="In their words" title="Customer stories" />
        <div className="quotes">
          {items.map((t) => (
            <figure key={t.id} className="quote">
              <span className="stars" aria-label={`${t.rating} out of 5`}>{"★".repeat(t.rating)}</span>
              <blockquote>“{t.quote}”</blockquote>
              <figcaption><b>{t.name}</b>{t.location && <span> · {t.location}</span>}</figcaption>
              {t.video_url && <a href={t.video_url} target="_blank" rel="noreferrer" className="link-arrow">Watch video →</a>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Ctas() {
  return (
    <section className="section">
      <div className="wrap cta-pair">
        <Link to="/locate-us" className="cta-card cta-studio">
          <span className="mono">§ Visit</span>
          <h3 className="display">See it, touch it, open it</h3>
          <p>Visit our experience studio to try the hardware, compare finishes and feel the quiet for yourself.</p>
          <span className="btn btn-amber btn-sm">Book a visit</span>
          <Drawing type="lift-slide" />
        </Link>
        <Link to="/enquire-now?tab=estimate" className="cta-card cta-estimate">
          <span className="mono">§ Estimate</span>
          <h3 className="display">Get a quick estimate</h3>
          <p>Enter your window sizes and get an indicative price range in under a minute.</p>
          <span className="btn btn-blue btn-sm">Get started</span>
          <Drawing type="combination" dims />
        </Link>
      </div>
    </section>
  );
}

export function BlogStrip({ title = "The AnnE edit", index = "07" }) {
  const posts = (useApi("/blog?limit=3").data || []).slice(0, 3);
  if (!posts.length) return null;
  return (
    <section className="section tint">
      <div className="wrap">
        <div className="head-row">
          <SectionHead index={index} kicker="Ideas & advice" title={title} />
          <Link to="/blog" className="link-arrow">Read the blog →</Link>
        </div>
        <div className="post-grid">{posts.map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
      </div>
    </section>
  );
}

const POST_D = ["casement", "slider", "louver", "tilt-turn", "villa", "fixed"];
export function PostCard({ p, i = 0 }) {
  return (
    <Link to={`/blog/${p.slug}`} className="post">
      <Media src={p.cover_url} alt={p.title} className="post-art"
        fallback={<div className={`post-fallback v${i % 3}`}><Drawing type={POST_D[p.id % POST_D.length]} /></div>} />
      <span className="mono">{p.tag} · {p.published_on && new Date(p.published_on).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
      <h3>{p.title}</h3>
      <p>{p.excerpt}</p>
    </Link>
  );
}

function FaqSection() {
  const faqs = useApi("/faqs").data || [];
  if (!faqs.length) return null;
  return (
    <section className="section">
      <div className="wrap faq-wrap">
        <SectionHead index="08" kicker="Questions" title="Good to know">
          Still unsure? <Link to="/enquire-now">Ask our team</Link> — we're happy to help.
        </SectionHead>
        <Faqs items={faqs.slice(0, 6)} />
      </div>
    </section>
  );
}

export default function Home() {
  usePageTitle(null);
  return (
    <>
      <Hero />
      <Personas />
      <Browse />
      <Featured />
      <Process />
      <ProjectsStrip />
      <Difference />
      <Testimonials />
      <Ctas />
      <BlogStrip />
      <FaqSection />
    </>
  );
}
