import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../api";
import { usePageTitle, useSite } from "../components/Layout";
import Drawing from "../components/Drawing";
import { BuildingArt, Media } from "../components/Art";
import { EnquiryForm, ErrorState, Faqs, Loading, PageHero, RichText, SectionHead } from "../components/ui";
import { BlogStrip, PostCard, PROCESS, ProjectsStrip, Testimonials } from "./Home";

export function About() {
  const { settings } = useSite();
  const awards = useApi("/awards").data || [];
  const cities = useApi("/showrooms/cities").data || [];
  usePageTitle("Who we are");
  return (
    <>
      <PageHero crumbs={[["Who we are"]]} kicker="About AnnE Enterprises" title="We make openings work better" drawing="villa">
        <p>AnnE Enterprises designs, fabricates and installs uPVC and aluminium windows, doors, partitions and enclosures for homes and businesses. We handle every step ourselves — from the first measurement to the final clean-up — so you deal with one accountable team.</p>
      </PageHero>
      <section className="section">
        <div className="wrap stat-band">
          {[["stat_years", "Years of experience"], ["stat_homes", "Homes fitted"], ["stat_cities", "Cities served"]].map(([k, l]) => (
            <div key={k}><b className="display">{settings[k]}</b><span className="mono">{l}</span></div>
          ))}
        </div>
      </section>
      <section className="section tint">
        <div className="wrap two-col">
          <SectionHead kicker="What we believe" title="Good windows should go unnoticed" />
          <div className="prose">
            <p>The best window is one you never think about: it opens easily, closes tight, keeps out the rain, the dust and the noise, and looks as good in ten years as it did on day one.</p>
            <p>That's why we focus on the unglamorous details — accurate surveys, reinforced profiles, proper seals and careful installation — and explain every choice in plain language.</p>
          </div>
        </div>
      </section>
      <section className="section" id="presence">
        <div className="wrap two-col">
          <SectionHead kicker="Our presence" title="Where we work">
            Based in {settings.address || "Tamil Nadu"}, serving homeowners, architects and builders across the region.
          </SectionHead>
          <div>
            <div className="chips-row">{cities.map((c) => <Link key={c} to="/locate-us" className="chip-link">{c}</Link>)}</div>
            <p className="fine">Don't see your city? <Link to="/enquire-now">Ask us</Link> — we often travel for projects.</p>
          </div>
        </div>
      </section>
      {awards.length > 0 && (
        <section className="section tint" id="awards">
          <div className="wrap">
            <SectionHead kicker="Recognition" title="Awards & certifications" />
            <div className="awards">{awards.map((a) => (
              <div key={a.id} className="award"><span className="mono">{a.year}</span><b>{a.title}</b><span>{a.issuer}</span></div>
            ))}</div>
          </div>
        </section>
      )}
      <section className="section" id="sustainability">
        <div className="wrap two-col">
          <SectionHead kicker="Sustainability" title="Built to last, built to save" />
          <div className="features">
            {[["Lower energy use", "Tight seals and insulated glass reduce air-conditioning load."], ["Long service life", "Frames that don't rot, rust or need repainting means fewer replacements."], ["Recyclable materials", "uPVC and aluminium offcuts are collected and sent for recycling."], ["Lead-free profiles", "We use lead-free uPVC formulations."]].map(([t, d], i) => (
              <div key={t} className="feature"><span className="mono">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function Difference() {
  usePageTitle("The AnnE difference");
  const pillars = [
    ["Precision survey", "Laser measurement of every opening, with notes on plaster, sill levels and access, so frames fit first time.", "fixed"],
    ["Engineered profiles", "Multi-chamber uPVC with steel reinforcement, and aluminium systems sized for the span — never one-size-fits-all.", "casement"],
    ["Right glass, right room", "We match glass to the problem: toughened for safety, laminated for noise, DGU for heat.", "tilt-turn"],
    ["Hardware that lasts", "Multi-point locks, stainless fittings and rollers rated for years of daily use.", "lift-slide"],
    ["Our own installers", "Trained, employed fitters — not day labour — who clean up after themselves.", "slide-fold"],
    ["Service after the sale", "Adjustments, spares and support whenever you need them.", "slider"],
  ];
  return (
    <>
      <PageHero crumbs={[["The AnnE difference"]]} kicker="What sets us apart" title="The AnnE difference" drawing="tilt-turn">
        <p>Plenty of companies sell windows. Here is what we do differently, and why it matters once the frames are on your wall.</p>
      </PageHero>
      <section className="section">
        <div className="wrap pillars">
          {pillars.map(([t, d, dr], i) => (
            <div key={t} className="pillar ticks">
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              <Drawing type={dr} />
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section dark">
        <div className="wrap">
          <SectionHead kicker="Our process" title="Eight steps, one team" light />
          <ol className="timeline">
            {PROCESS.map(([t, d], i) => <li key={t}><span className="mono">{String(i + 1).padStart(2, "0")}</span><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="section">
        <div className="wrap center">
          <Link to="/enquire-now" className="btn btn-navy">Book a consultation</Link>
        </div>
      </section>
    </>
  );
}

/** Hidden until show_projects_stories is "true" in the admin (Site settings). */
export function Projects() {
  const { ready, showStories } = useSite();
  if (!ready) return <Loading />;
  return showStories ? <ProjectsPage /> : <NotFound />;
}

function ProjectsPage() {
  const projects = useApi("/projects").data || [];
  const [seg, setSeg] = useState("All");
  const segments = ["All", ...new Set(projects.map((p) => p.segment).filter(Boolean))];
  usePageTitle("Projects & stories");
  const list = projects.filter((p) => seg === "All" || p.segment === seg);
  return (
    <>
      <PageHero crumbs={[["Projects & stories"]]} kicker="Inspiration" title="Projects & stories">
        <p>Homes, resorts and workplaces where our windows and doors are part of the everyday.</p>
        <div className="tabs">{segments.map((s) => <button key={s} className={seg === s ? "is-on" : ""} onClick={() => setSeg(s)}>{s}</button>)}</div>
      </PageHero>
      <section className="section">
        <div className="wrap project-grid">
          {list.map((p) => (
            <article key={p.id} className="project-card">
              <Media src={p.image_url} alt={p.title} fallback={<BuildingArt seed={p.id} segment={p.segment} />} className="project-art" />
              <span className="mono">{p.location} · {p.segment}{p.year ? ` · ${p.year}` : ""}</span>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              {p.products_used && <p className="used"><b>Products:</b> {p.products_used}</p>}
            </article>
          ))}
        </div>
      </section>
      <Testimonials />
      <BlogStrip title="From the blog" />
    </>
  );
}

export function Blog() {
  const posts = useApi("/blog?limit=100").data || [];
  const [tag, setTag] = useState("All");
  const tags = ["All", ...new Set(posts.map((p) => p.tag).filter(Boolean))];
  usePageTitle("Blog", "Guides and ideas for choosing windows and doors.");
  return (
    <>
      <PageHero crumbs={[["Blog"]]} kicker="The AnnE edit" title="Ideas, guides & care">
        <p>Practical advice for choosing, using and caring for your windows and doors.</p>
        <div className="tabs">{tags.map((t) => <button key={t} className={tag === t ? "is-on" : ""} onClick={() => setTag(t)}>{t}</button>)}</div>
      </PageHero>
      <section className="section">
        <div className="wrap post-grid">
          {posts.filter((p) => tag === "All" || p.tag === tag).map((p, i) => <PostCard key={p.id} p={p} i={i} />)}
        </div>
      </section>
    </>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const { data: p, error, loading } = useApi(`/blog/${slug}`);
  usePageTitle(p?.title, p?.excerpt);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  return (
    <>
      <article className="article">
        <header className="wrap narrow">
          <nav className="crumbs mono"><Link to="/">Home</Link> / <Link to="/blog">Blog</Link> / <span>{p.tag}</span></nav>
          <span className="mono kicker">{p.tag} · {p.published_on && new Date(p.published_on).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}{p.author && ` · ${p.author}`}</span>
          <h1 className="display xl">{p.title}</h1>
          <p className="lede">{p.excerpt}</p>
        </header>
        {p.cover_url && <Media src={p.cover_url} alt={p.title} className="wrap article-cover" />}
        <div className="wrap narrow"><RichText text={p.body || ""} /></div>
      </article>
      <section className="section tint">
        <div className="wrap enquire-split">
          <SectionHead kicker="Need advice?" title="Talk to a specialist">We'll help you pick the right style, glass and finish.</SectionHead>
          <EnquiryForm compact interest={`Blog: ${p.title}`} />
        </div>
      </section>
    </>
  );
}

export function Careers() {
  const jobs = useApi("/jobs").data || [];
  const [job, setJob] = useState("");
  usePageTitle("Careers");
  return (
    <>
      <PageHero crumbs={[["Careers"]]} kicker="Join us" title="Build a career with AnnE" drawing="swing">
        <p>We're always looking for surveyors, fabricators, installers and sales consultants who take pride in careful work.</p>
      </PageHero>
      <section className="section">
        <div className="wrap enquire-split">
          <div>
            <SectionHead kicker="Open roles" title={jobs.length ? "Current openings" : "No open roles right now"}>
              {jobs.length ? "Pick a role, or send a general application." : "Send us your details anyway — we'll reach out when something fits."}
            </SectionHead>
            <div className="jobs">
              {jobs.map((j) => (
                <button key={j.id} className={`job ${job === j.title ? "is-on" : ""}`} onClick={() => setJob(j.title)}>
                  <span className="mono">{j.department} · {j.location} · {j.employment_type}</span>
                  <b>{j.title}</b>
                  <span>{j.description}</span>
                </button>
              ))}
            </div>
          </div>
          <EnquiryForm kind="career" persona="other" interest={job ? `Application: ${job}` : "General application"}
            title={job ? `Apply: ${job}` : "General application"} cta="Send application" />
        </div>
      </section>
    </>
  );
}

const PERSONA_COPY = {
  architect: {
    title: "For architects & designers",
    intro: "Specify with confidence. We provide drawings, performance data and samples, and coordinate closely with your site team.",
    points: [["Technical support", "Section drawings, glass recommendations and hardware schedules for your specs."], ["Custom sizes & shapes", "Large spans, corner glazing, arches and combinations engineered to your design."], ["Finish library", "Colour and wood-grain samples to match your palette."], ["Site coordination", "We work to your programme and keep you updated at every stage."]],
    drawing: "glass-corner",
  },
  homeowner: {
    title: "For homeowners",
    intro: "New home or renovation, we'll help you choose what works for each room, explain the options simply, and handle everything from measurement to installation.",
    points: [["Free site visit", "We measure every opening and look at how you use each room."], ["Honest advice", "We'll tell you where uPVC, aluminium or wood works best — and where you can save."], ["Clean installation", "Our own team fits, seals and cleans up, usually in one to three days."], ["Support afterwards", "Service and adjustments whenever you need them."]],
    drawing: "villa",
  },
  builder: {
    title: "For builders & developers",
    intro: "Reliable supply and installation for apartments, villas and commercial projects, with pricing and schedules that fit your programme.",
    points: [["Project pricing", "Volume pricing with clear, itemised BOQs."], ["Phased delivery", "Fabrication and installation planned floor by floor."], ["Consistent quality", "Every unit checked before dispatch and after installation."], ["Single point of contact", "One project manager from order to handover."]],
    drawing: "facade",
  },
};

export function Persona() {
  const { persona } = useParams();
  const c = PERSONA_COPY[persona];
  const { showStories } = useSite();
  usePageTitle(c?.title);
  if (!c) return <ErrorState error={{ status: 404 }} />;
  return (
    <>
      <PageHero crumbs={[[c.title]]} kicker="Begin your journey" title={c.title} drawing={c.drawing}><p>{c.intro}</p></PageHero>
      <section className="section">
        <div className="wrap features four">
          {c.points.map(([t, d], i) => <div key={t} className="feature"><span className="mono">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>
      {showStories && <ProjectsStrip />}
      <section className="section tint">
        <div className="wrap enquire-split">
          <SectionHead kicker="Get in touch" title="Let's talk about your project" />
          <EnquiryForm persona={persona} interest={c.title} />
        </div>
      </section>
    </>
  );
}

export function Privacy() {
  const { settings } = useSite();
  usePageTitle("Privacy policy");
  return (
    <>
      <PageHero crumbs={[["Privacy policy"]]} title="Privacy policy" />
      <section className="section">
        <div className="wrap narrow">
          <RichText text={`We collect the details you share in our forms (name, phone, email, city and project details) only to respond to your enquiry, prepare quotes and provide service.

## How we use your information
- To call or message you about your enquiry.
- To schedule site visits and installations.
- To send brochures or estimates you request.

## What we don't do
We do not sell your personal information. We share it only with staff and service partners who need it to serve you.

## Your choices
You can ask us to update or delete your details at any time by writing to ${settings.email || "our team"}.

## Updates
We may update this policy from time to time.`} />
        </div>
      </section>
    </>
  );
}

export function Terms() {
  const { settings } = useSite();
  usePageTitle("Terms of use");
  return (
    <>
      <PageHero crumbs={[["Terms of use"]]} title="Terms of use" />
      <section className="section">
        <div className="wrap narrow">
          <RichText text={`These terms cover your use of the ${settings.company_name || "AnnE Enterprises"} website.

## Product information
Pictures, drawings, colours and specifications are for guidance. Sizes, glass, hardware and finish are confirmed after a site measurement.

## Estimates
Prices shown by the quick estimate tool are indicative and are not an offer. The price that applies is the one in your written quotation.

## Website content
Please do not copy or reuse the text, pictures or logo on this website without our permission.

## Contact
Questions about these terms can be sent to ${settings.email || "our team"}.`} />
        </div>
      </section>
    </>
  );
}

export function NotFound() {
  usePageTitle("Page not found");
  return (
    <section className="section">
      <div className="wrap center notfound">
        <Drawing type="swing" dims />
        <h1 className="display xl">404</h1>
        <p>This door doesn't lead anywhere. <Link to="/">Back to the home page</Link>.</p>
      </div>
    </section>
  );
}

export { Faqs };
