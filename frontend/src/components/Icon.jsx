const ICONS = {
  consult: <path d="M4 5h16v11H8l-4 4zM8 9h8M8 12h5" />,
  pin: <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  doc: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6M12 9v6m-3-3 3 3 3-3" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  calc: <path d="M6 3h12v18H6zM9 7h6M9 11h1m2 0h1m2 0h0M9 15h1m2 0h1m2 0v3" />,
  calendar: <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2M8 17h2" />,
  mail: <path d="M3 6h18v13H3zM3 7l9 7 9-7" />,
  user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6" />,
  users: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M17.5 14.8c2.5.5 4 2.3 4 5.2" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2" />,
  headset: <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1zM19 19c0 1.5-2 2.5-5 2.5" />,
  tape: <path d="M3 17V9.5A5.5 5.5 0 0 1 8.5 4 5.5 5.5 0 0 1 14 9.5V15h8v4H5a2 2 0 0 1-2-2zM8.5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17 15v2M20 15v2" />,
  leaf: <path d="M20 4C10 4 4 8 4 14.5 4 18 6.5 20 9.5 20 17 20 20 13 20 4zM4 21c2-6 6-9.5 11-11.5" />,
  mute: <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11M4 3.5l16 17" />,
  shield: <path d="M12 3l8 3v6c0 4.5-3.3 7.7-8 9-4.7-1.3-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" />,
  home: <path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-5.5h4V20" />,
  frame: <path d="M4 4h16v16H4zM7 7h10v10H7z" />,
  span: <path d="M3 5v14M21 5v14M6 12h12M8.5 9 5.5 12l3 3M15.5 9l3 3-3 3" />,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  slide: <path d="M12 4v16M8 8l-4 4 4 4M16 8l4 4-4 4" />,
};

export const Icon = ({ name, size = 20, stroke = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
);
