import { createContext, useContext, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useApi } from "../api";
import Logo from "./Logo";
import Drawing from "./Drawing";

const SiteCtx = createContext({ settings: {}, nav: [] });
export const useSite = () => useContext(SiteCtx);

export function usePageTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} · AnnE Enterprises` : "AnnE Enterprises · uPVC & Aluminium Windows and Doors";
    if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}

export const telHref = (p) => `tel:${(p || "").replace(/[^\d+]/g, "")}`;

const ICONS = {
  consult: <path d="M4 5h16v11H8l-4 4zM8 9h8M8 12h5" />,
  pin: <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  doc: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6M12 9v6m-3-3 3 3 3-3" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  calc: <path d="M6 3h12v18H6zM9 7h6M9 11h1m2 0h1m2 0h0M9 15h1m2 0h1m2 0v3" />,
};
export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
);

const MENU = [
  { key: "collection", label: "Our Collection" },
  { key: "about", label: "Who We Are" },
  { key: "difference", label: "The AnnE Difference", to: "/the-anne-difference" },
  { key: "stories", label: "Projects & Stories" },
  { key: "contact", label: "Contact" },
];

function MegaMenu({ which, nav, close }) {
  const rooms = useApi("/rooms").data || [];
  if (which === "collection") {
    const main = nav.filter((l) => ["windows", "doors"].includes(l.slug));
    const rest = nav.filter((l) => !["windows", "doors"].includes(l.slug));
    return (
      <div className="mega-grid">
        {main.map((line) => (
          <div key={line.slug} className="mega-col">
            <Link to={`/collection/${line.slug}`} className="mega-head" onClick={close}>
              <span className="mono">{line.slug === "windows" ? "01" : "02"}</span> {line.name} →
            </Link>
            {line.categories.map((c) => (
              <Link key={c.slug} to={`/collection/${line.slug}/${c.slug}`} onClick={close}>{c.name}</Link>
            ))}
          </div>
        ))}
        <div className="mega-col">
          <span className="mega-head"><span className="mono">03</span> More systems</span>
          {rest.map((l) => <Link key={l.slug} to={`/collection/${l.slug}`} onClick={close}>{l.name}</Link>)}
        </div>
        <div className="mega-col">
          <span className="mega-head"><span className="mono">04</span> Shop by room</span>
          {rooms.map((r) => <Link key={r.slug} to={`/by-room/${r.slug}`} onClick={close}>{r.name}</Link>)}
        </div>
        <Link to="/enquire-now?tab=estimate" className="mega-card" onClick={close}>
          <Drawing type="slider" />
          <strong>Get a quick estimate</strong>
          <span>Enter sizes, get a price range in seconds.</span>
        </Link>
      </div>
    );
  }
  const simple = {
    about: [["Overview", "/who-we-are"], ["Our presence", "/who-we-are#presence"], ["Awards & certifications", "/who-we-are#awards"], ["Sustainability", "/who-we-are#sustainability"], ["Careers", "/careers"]],
    stories: [["Projects", "/projects-stories"], ["Customer stories", "/projects-stories#stories"], ["Blog", "/blog"], ["For architects", "/for/architect"], ["For builders", "/for/builder"]],
    contact: [["Book a consultation", "/enquire-now"], ["Quick estimate", "/enquire-now?tab=estimate"], ["Locate us", "/locate-us"], ["Download brochure", "/download-brochure"], ["Careers", "/careers"]],
  }[which] || [];
  return (
    <div className="mega-list">
      {simple.map(([label, to], i) => (
        <Link key={to} to={to} onClick={close}><span className="mono">0{i + 1}</span>{label}</Link>
      ))}
    </div>
  );
}

function Header() {
  const { nav, settings } = useSite();
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  useEffect(() => { setOpen(null); setMobile(false); }, [loc.pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${open ? "has-mega" : ""}`} onMouseLeave={() => setOpen(null)}>
      <div className="topline">
        <span className="mono">Made to measure · Installed by our own team</span>
        <span className="topline-r">
          <a href={telHref(settings.phone)}>{settings.phone}</a>
          <span className="sep">/</span>
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
        </span>
      </div>
      <div className="bar">
        <Link to="/" className="brand" aria-label="AnnE Enterprises home"><Logo /></Link>
        <nav className={`primary ${mobile ? "is-open" : ""}`} aria-label="Main">
          {MENU.map((item, idx) =>
            item.to ? (
              <NavLink key={item.key} to={item.to} className="nav-link" style={{ order: idx * 2 }}>{item.label}</NavLink>
            ) : (
              <button key={item.key} style={{ order: idx * 2 }} className={`nav-link ${open === item.key ? "is-active" : ""}`}
                aria-expanded={open === item.key}
                onMouseEnter={() => window.innerWidth > 1080 && setOpen(item.key)}
                onClick={() => setOpen(open === item.key ? null : item.key)}>
                {item.label}<span className="caret" />
              </button>
            )
          )}
          {open && (
            <div className="mega" style={{ order: MENU.findIndex((m) => m.key === open) * 2 + 1 }}>
              <MegaMenu which={open} nav={nav} close={() => { setOpen(null); setMobile(false); }} />
            </div>
          )}
        </nav>
        <div className="bar-actions">
          <Link to="/enquire-now" className="btn btn-amber btn-sm">Book a consultation</Link>
          <button className={`burger ${mobile ? "is-open" : ""}`} aria-label="Menu" aria-expanded={mobile}
            onClick={() => { setMobile(!mobile); setOpen(mobile ? null : "collection"); }}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}

function ActionRail() {
  const { settings } = useSite();
  return (
    <aside className="rail" aria-label="Quick actions">
      <Link to="/enquire-now"><Icon name="consult" /><span>Consultation</span></Link>
      <Link to="/enquire-now?tab=estimate"><Icon name="calc" /><span>Estimate</span></Link>
      <Link to="/locate-us"><Icon name="pin" /><span>Locate us</span></Link>
      <Link to="/download-brochure"><Icon name="doc" /><span>Brochure</span></Link>
      <a href={telHref(settings.phone)}><Icon name="phone" /><span>Call</span></a>
      {settings.whatsapp && (
        <a className="rail-wa" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent("Hi AnnE Enterprises, I'd like to know more about your windows and doors.")}`}
          target="_blank" rel="noreferrer" aria-label="WhatsApp">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" /></svg>
          <span>WhatsApp</span>
        </a>
      )}
    </aside>
  );
}

function Footer() {
  const { nav, settings } = useSite();
  const social = ["instagram", "facebook", "youtube", "linkedin"].filter((k) => settings[k]);
  return (
    <footer className="site-footer">
      <div className="footer-cta">
        <div>
          <span className="mono amber">§ Next step</span>
          <h2 className="display">Let's measure your openings.</h2>
          <p>A free site visit, honest advice and a written quote. No obligation.</p>
        </div>
        <div className="footer-cta-btns">
          <Link className="btn btn-amber" to="/enquire-now">Book a consultation</Link>
          <a className="btn btn-ghost-light" href={telHref(settings.phone)}>Call {settings.phone}</a>
        </div>
      </div>
      <div className="footer-grid">
        <div className="footer-brand">
          <Logo inverse />
          <p>{settings.address}</p>
          <p>{settings.hours}</p>
          {social.length > 0 && (
            <p className="social">{social.map((k) => <a key={k} href={settings[k]} target="_blank" rel="noreferrer">{k}</a>)}</p>
          )}
        </div>
        {nav.slice(0, 2).map((line) => (
          <div key={line.slug}>
            <h4>{line.name}</h4>
            {line.categories.map((c) => <Link key={c.slug} to={`/collection/${line.slug}/${c.slug}`}>{c.name}</Link>)}
            {nav.slice(2).length > 0 && line.slug === "doors" &&
              nav.slice(2).map((l) => <Link key={l.slug} to={`/collection/${l.slug}`}>{l.name}</Link>)}
          </div>
        ))}
        <div>
          <h4>Company</h4>
          <Link to="/who-we-are">Who we are</Link>
          <Link to="/the-anne-difference">The AnnE difference</Link>
          <Link to="/projects-stories">Projects & stories</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/careers">Careers</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/enquire-now">Book a consultation</Link>
          <Link to="/enquire-now?tab=estimate">Quick estimate</Link>
          <Link to="/locate-us">Locate us</Link>
          <Link to="/download-brochure">Download brochure</Link>
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
        </div>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} {settings.company_name || "AnnE Enterprises"}. All rights reserved.</span>
        <span><Link to="/privacy-policy">Privacy policy</Link></span>
      </div>
    </footer>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 60); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function Layout() {
  const settings = useApi("/settings").data || {};
  const nav = useApi("/nav").data || [];
  return (
    <SiteCtx.Provider value={{ settings, nav }}>
      <ScrollManager />
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main"><Outlet /></main>
      <ActionRail />
      <Footer />
    </SiteCtx.Provider>
  );
}
