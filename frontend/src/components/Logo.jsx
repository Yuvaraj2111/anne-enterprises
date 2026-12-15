/**
 * AnnE Enterprises logo, rebuilt from the supplied Illustrator SVG so it can recolour
 * (inverse = for dark backgrounds). The original uses Heavitas / Glacial Indifference;
 * textLength keeps the letters in the original positions when those fonts are absent.
 * For a pixel-exact logo, export the SVG with text converted to outlines and drop it in /public.
 */
export default function Logo({ inverse = false, showTagline = true, className = "", title = "AnnE Enterprises" }) {
  const blue = inverse ? "#FFFFFF" : "#174A9C";
  const amber = "#FFBF00";
  const cut = inverse ? "#0B1D3F" : "#FFFFFF";
  const nPath =
    "c0,0.3-0.1,0.6-0.3,0.8c-0.2,0.2-0.5,0.3-0.8,0.3h-7.1c-0.3,0-0.7-0.1-1-0.3s-0.6-0.4-0.8-0.7l-12.5-17.7c-0.2-0.3-0.4-0.4-0.6-0.3c-0.2,0-0.3,0.2-0.3,0.6v17.2c0,0.3-0.1,0.6-0.3,0.8c-0.2,0.2-0.5,0.3-0.8,0.3h-7.2c-0.3,0-0.6-0.1-0.8-0.3c-0.2-0.2-0.3-0.5-0.3-0.8v-33c0-0.3,0.1-0.6,0.3-0.8c0.2-0.2,0.5-0.3,0.8-0.3h7.2c0.3,0,0.7,0.1,1,0.3c0.4,0.2,0.6,0.4,0.8,0.7l12.5,17.7c0.2,0.3,0.4,0.4,0.6,0.3c0.2,0,0.3-0.2,0.3-0.5V43.1c0-0.3,0.1-0.6,0.3-0.8c0.2-0.2,0.5-0.3,0.8-0.3h7.1c0.3,0,0.6,0.1,0.8,0.3c0.2,0.2,0.3,0.5,0.3,0.8z";
  return (
    <svg
      className={`logo ${className}`}
      viewBox={showTagline ? "68 36 110 72" : "68 36 110 61"}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <text x="73.8" y="77.2" fill={blue} fontFamily="Heavitas, Archivo, 'Archivo Black', sans-serif"
        fontWeight="900" fontSize="48.2" textLength="36.6" lengthAdjust="spacingAndGlyphs"
        style={{ fontStretch: "125%" }}>A</text>
      <rect x="95.4" y="42" width="10.6" height="15.9" fill={blue} />
      <line x1="110.5" y1="77.1" x2="93.1" y2="41.9" stroke={cut} strokeWidth="1" />
      <path d={`M134.8,43.1v33${nPath}`} fill={blue} />
      <rect x="128.9" y="41.9" width="1" height="35.3" fill={cut} />
      <path d={`M158.8,43.2v33${nPath}`} fill={amber} />
      <text x="160.2" y="77.6" fill={amber} fontFamily="Heavitas, Archivo, 'Archivo Black', sans-serif"
        fontWeight="900" fontSize="34" textLength="15.6" lengthAdjust="spacingAndGlyphs"
        style={{ fontStretch: "125%" }}>E</text>
      <text x="71.6" y="93.3" fill={blue} fontFamily="'Glacial Indifference', Manrope, sans-serif"
        fontWeight="500" fontSize="16.4" textLength="104" lengthAdjust="spacingAndGlyphs">ENTERPRISES</text>
      {showTagline && (
        <>
          <rect x="81.3" y="102.7" width="10" height="0.9" fill={blue} />
          <text x="93" y="104.5" fill={blue} fontFamily="Manrope, sans-serif" fontWeight="600" fontSize="5.6"
            textLength="65.5" lengthAdjust="spacingAndGlyphs">upvc windows &amp; doors</text>
          <rect x="159.7" y="102.7" width="10" height="0.9" fill={blue} />
        </>
      )}
    </svg>
  );
}
