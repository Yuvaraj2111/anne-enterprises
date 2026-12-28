/**
 * Home page opening: a closed sliding glass door fills the first screen. Clicking (or scrolling on)
 * turns the handles and slides both leaves aside to show the headline and buttons behind it.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "./Layout";
import { Kicker } from "./ui";
import { Icon } from "./Icon";
import { HOME_PHOTO } from "../collection";

let openedThisVisit = false; // coming back from another page finds the door still open; a reload closes it

function Leaf({ side }) {
  return (
    <span className={`leaf leaf-${side}`}>
      <span className="leaf-glass"><span className="leaf-shine" /></span>
      <span className="leaf-lock"><span className="leaf-lever" /></span>
    </span>
  );
}

export default function DoorHero() {
  const { settings } = useSite();
  const [open, setOpen] = useState(openedThisVisit);
  const primary = useRef(null);
  const door = useRef(null);

  const change = (next) => { openedThisVisit = next; setOpen(next); };
  useEffect(() => {
    if (open) return;
    const onScroll = () => window.scrollY > 160 && change(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  return (
    <section className={`door-hero ${open ? "is-open" : ""}`} aria-label="Welcome">
      <img className="door-scene" src={HOME_PHOTO} alt="" fetchpriority="high" />
      <div className="door-shade" />
      <div className="wrap door-content" ref={(el) => el && (el.inert = !open)}>
        <Kicker>uPVC & aluminium windows and doors</Kicker>
        <h1 className="display hero-title">{settings.hero_title || "Light in. Weather out."}</h1>
        <p className="lede">{settings.hero_subtitle}</p>
        <div className="hero-ctas">
          <Link ref={primary} to="/enquire-now" className="btn btn-amber"><Icon name="calendar" /> Book a free consultation</Link>
          <Link to="/collection" className="btn btn-ghost-light">Explore our collection →</Link>
        </div>
        {settings.stat_years && (
          <dl className="stats">
            <div><dt>{settings.stat_years}</dt><dd>years of experience</dd></div>
            <div><dt>{settings.stat_homes}</dt><dd>homes fitted</dd></div>
            <div><dt>{settings.stat_cities}</dt><dd>cities served</dd></div>
          </dl>
        )}
      </div>
      <button ref={door} type="button" className="door" disabled={open} aria-label="Open the door to see what we do"
        onClick={() => { change(true); setTimeout(() => primary.current?.focus({ preventScroll: true }), 1900); }}>
        <Leaf side="l" />
        <Leaf side="r" />
        <span className="door-rail" />
        <span className="door-sill" />
        <span className="door-cue"><Icon name="slide" size={24} /> Click to open</span>
      </button>
      {open && (
        <button type="button" className="door-close"
          onClick={() => { window.scrollTo({ top: 0 }); change(false); setTimeout(() => door.current?.focus({ preventScroll: true }), 50); }}>
          <Icon name="slide" size={16} /> Close the door
        </button>
      )}
    </section>
  );
}
