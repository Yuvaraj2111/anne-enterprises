/**
 * Pictures and short copy for the collection pages.
 * A photo set in the admin (Image url) always wins over the pictures listed here.
 * A product without either shows its line drawing.
 */
const DIR = "/images/collection/";
const PHOTO_SLUGS = new Set([
  "upvc-slider-windows", "upvc-casement-windows", "upvc-villa-windows", "upvc-tilt-and-turn-windows",
  "upvc-fixed-windows", "upvc-combination-windows", "upvc-glass-to-glass-windows",
]);
const HERO = {
  windows: "windows-hero",
  "upvc-windows": "windows-hero",
  "aluminium-windows": "aluminium-windows-hero",
  doors: "living-room",
  "upvc-doors": "living-room",
};
export const ROOM_PHOTO = `${DIR}living-room.webp`;
export const HOME_PHOTO = `${DIR}windows-hero.webp`;

export const productPhoto = (p) => p.image_url || (PHOTO_SLUGS.has(p.slug) ? `${DIR}${p.slug}.webp` : null);
/** For a product line or a category. */
export const heroPhoto = (x) => x.image_url || (HERO[x.slug] ? `${DIR}${HERO[x.slug]}.webp` : null);

export const LINE_DRAWING = {
  windows: "casement", doors: "slide-fold", "partitions-enclosures": "partition",
  facade: "facade", protec: "mesh", accessories: "handle",
};

/** The four points under a collection heading: [icon, first line, second line]. */
const BENEFITS = {
  upvc: [["leaf", "Energy", "Efficient"], ["mute", "Noise", "Reduction"], ["shield", "Durable &", "Low Maintenance"], ["home", "Weather", "Resistant"]],
  aluminium: [["frame", "Slim", "Frames"], ["span", "Large", "Spans"], ["shield", "Lasting", "Finishes"], ["leaf", "Thermal-break", "Option"]],
  wood: [["home", "Warm,", "Solid Feel"], ["shield", "Stable in", "Humidity"], ["span", "Made to", "Your Design"]],
  glass: [["shield", "Toughened", "Safety Glass"], ["mute", "Smooth,", "Quiet Tracks"], ["frame", "Frameless", "Look"]],
};
export const benefitsFor = (material) => BENEFITS[(material || "").toLowerCase()] || BENEFITS.upvc;

export const exploreLabel = (slug = "") =>
  /windows$/.test(slug) ? "Explore Windows" : /doors$/.test(slug) ? "Explore Doors" : "View Details";
export const nounFor = (line) => ({ windows: "Window", doors: "Door" }[line]);
