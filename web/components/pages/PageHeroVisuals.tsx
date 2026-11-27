import type { ReactNode } from "react";

interface MiniRegionPath {
  readonly d: string;
  readonly fill: string;
}

/**
 * Simplified silhouette of Provinsi Lampung's 15 kabupaten/kota derived from
 * authoritative BPS Wilkerstat 2025 geometry (viewBox 0 0 240 200).
 * Used purely as a compact geographic identity emblem on the Peta Interaktif header;
 * actual map interactivity & precision remain in InteractiveMapExplorer (Leaflet).
 */
const LAMPUNG_SILHOUETTE_PATHS: readonly MiniRegionPath[] = [
  { d: "M89,90L85,94L80,96L75,98L69,97L63,97L58,99L58,93L54,97L58,101L63,103L68,105L70,110L74,115L79,118L84,121L87,126L92,128L97,126L95,121L97,116L102,113L107,110L104,103L100,99L96,95L90,95L89,90Z", fill: "#2E6F9E" },
  { d: "M105,110L101,114L96,116L96,122L94,127L92,132L96,136L98,141L103,144L107,148L111,152L112,158L114,163L116,168L117,162L113,157L112,151L108,147L105,142L110,139L116,140L120,144L125,147L130,150L134,154L140,155L145,158L150,160L145,157L144,151L139,147L134,144L130,140L129,134L128,128L124,124L122,119L120,114L115,116L109,114L105,110L105,110Z", fill: "#3D86B8" },
  { d: "M157,116L151,117L149,122L150,128L156,127L160,131L160,137L163,142L166,147L171,150L177,151L179,156L179,162L185,163L188,168L191,163L193,158L194,152L195,146L189,146L184,143L182,138L177,135L174,130L172,125L168,121L163,119L157,118L157,116Z", fill: "#174A78" },
  { d: "M197,78L195,83L190,85L185,87L182,92L178,96L172,97L166,97L164,102L162,107L160,112L157,117L162,120L168,120L170,125L175,127L174,133L179,136L184,139L186,144L191,146L195,142L195,136L195,130L197,125L198,119L198,113L198,107L199,101L199,95L198,89L199,83L197,78L197,78Z", fill: "#1D5A8A" },
  { d: "M183,67L179,71L174,69L168,69L163,71L159,75L154,78L149,76L147,81L146,87L144,92L141,97L136,99L131,101L126,103L122,107L117,109L111,111L106,108L109,113L114,116L119,113L124,116L128,120L133,122L138,120L141,115L147,115L152,113L157,116L156,110L161,107L162,101L166,97L172,96L178,95L182,91L185,86L191,85L195,81L192,76L191,70L186,68L183,67Z", fill: "#5D9CC8" },
  { d: "M135,71L129,72L124,75L119,73L114,76L110,80L111,86L109,91L105,95L103,100L107,105L111,109L117,108L122,106L126,102L131,100L136,98L141,96L144,91L146,86L142,82L137,79L136,73L135,71Z", fill: "#102B4E" },
  { d: "M132,47L127,50L122,52L116,52L111,50L106,52L101,54L96,56L93,61L90,66L90,72L90,78L87,83L90,88L92,93L97,95L99,100L104,98L106,93L111,91L111,85L112,79L116,75L122,74L127,72L133,71L135,66L141,66L137,62L137,56L135,51L132,47Z", fill: "#4B8FC0" },
  { d: "M195,43L190,45L185,47L180,49L175,45L170,43L164,43L159,45L154,47L151,52L151,58L154,63L151,68L149,73L152,78L158,77L161,72L166,70L171,68L176,70L182,68L187,70L192,72L192,78L198,78L200,73L201,67L198,62L195,57L195,51L195,45L195,43Z", fill: "#84B5D7" },
  { d: "M150,113L145,115L140,117L140,123L142,128L138,132L134,136L134,142L138,146L142,150L144,155L148,159L150,154L152,149L155,144L155,138L151,134L152,128L147,126L149,121L154,117L150,113L150,113Z", fill: "#286A9B" },
  { d: "M123,116L122,122L126,126L129,131L131,136L130,142L135,144L133,139L135,134L140,131L142,126L142,120L136,121L130,121L125,118L123,116Z", fill: "#76A9CE" },
  { d: "M162,19L160,14L158,19L157,25L151,26L147,30L145,35L143,40L141,45L145,49L150,47L156,47L161,45L166,42L172,43L177,46L182,49L187,47L191,43L186,40L182,36L180,31L178,26L173,24L168,21L163,19L162,19Z", fill: "#BBD5E8" },
  { d: "M141,43L136,46L136,52L137,58L141,62L137,66L134,71L137,76L140,81L145,84L149,80L152,75L150,70L153,65L152,59L150,54L152,49L146,49L141,45L141,43Z", fill: "#A3C6DF" },
  { d: "M51,89L46,91L41,93L38,98L43,100L48,102L50,107L56,108L60,112L62,117L65,122L67,127L71,131L75,135L80,138L84,142L89,145L91,150L96,153L99,158L103,162L107,166L111,170L116,168L114,163L112,158L111,152L107,148L103,144L98,141L96,136L92,132L89,127L85,123L82,118L76,117L73,112L68,109L66,104L61,102L56,99L55,91L51,89Z", fill: "#1F5E8E" },
  { d: "M155,127L151,131L153,136L159,136L163,140L160,135L159,129L155,127Z", fill: "#97BEDB" },
  { d: "M160,108L157,113L162,111L160,108Z", fill: "#97BEDB" },
];

/**
 * Compact geographical visual emblem for Peta Interaktif header.
 * Keeps vertical height minimal so the live Leaflet map remains above the fold.
 */
export function LampungGeoHeroVisual(): ReactNode {
  return (
    <div
      aria-hidden="true"
      className="relative hidden w-64 shrink-0 overflow-hidden rounded-2xl border border-li-border bg-gradient-to-br from-[#F4F9FE] via-[#EAF3FB] to-[#DDEBF7] p-2.5 shadow-li-1 lg:block xl:w-72"
    >
      <svg
        viewBox="0 0 280 124"
        fill="none"
        className="h-24 w-full xl:h-26"
        role="presentation"
      >
        <defs>
          <radialGradient id="geoGlow" cx="55%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#CFE3F4" stopOpacity="0.15" />
          </radialGradient>
        </defs>
        <rect width="280" height="124" rx="10" fill="url(#geoGlow)" />
        {/* Topographic contour arcs */}
        <ellipse cx="148" cy="66" rx="108" ry="50" stroke="#B6D2E8" strokeWidth="0.9" strokeDasharray="3 4" />
        <ellipse cx="148" cy="66" rx="76" ry="35" stroke="#B6D2E8" strokeWidth="0.9" strokeOpacity="0.7" />
        {/* Real 15-kabupaten Lampung silhouette with subtle isometric depth extrusion */}
        <g transform="translate(56, 2) scale(0.62)">
          <g transform="translate(3, 6)" opacity="0.22">
            {LAMPUNG_SILHOUETTE_PATHS.map((p, idx) => (
              <path key={`s-${idx}`} d={p.d} fill="#102B4E" />
            ))}
          </g>
          {LAMPUNG_SILHOUETTE_PATHS.map((p, idx) => (
            <path
              key={`r-${idx}`}
              d={p.d}
              fill={p.fill}
              stroke="#FFFFFF"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          ))}
        </g>
        {/* Micro editorial choropleth scale pill */}
        <g transform="translate(10, 12)">
          <rect width="68" height="44" rx="8" fill="#FFFFFF" fillOpacity="0.92" stroke="#DCE5EE" strokeWidth="1" />
          <text x="8" y="15" fill="#102B4E" fontSize="7.5" fontWeight="700" fontFamily="sans-serif">
            5 Kelas
          </text>
          <rect x="8" y="21" width="9" height="6" rx="1.5" fill="#DCEBF7" />
          <rect x="19" y="21" width="9" height="6" rx="1.5" fill="#8CC0E3" />
          <rect x="30" y="21" width="9" height="6" rx="1.5" fill="#3D86B8" />
          <rect x="41" y="21" width="9" height="6" rx="1.5" fill="#1D5A8A" />
          <rect x="52" y="21" width="8" height="6" rx="1.5" fill="#102B4E" />
          <text x="8" y="36" fill="#53667A" fontSize="6.5" fontFamily="sans-serif">
            Fisher–Jenks
          </text>
        </g>
        {/* Micro elevation/indicator bar accent */}
        <g transform="translate(216, 68)">
          <rect width="54" height="44" rx="8" fill="#FFFFFF" fillOpacity="0.92" stroke="#DCE5EE" strokeWidth="1" />
          <rect x="8" y="25" width="6" height="11" rx="2" fill="#BBD5E8" />
          <rect x="17" y="19" width="6" height="17" rx="2" fill="#76A9CE" />
          <rect x="26" y="14" width="6" height="22" rx="2" fill="#286A9B" />
          <rect x="35" y="9" width="6" height="27" rx="2" fill="#102B4E" />
          <path d="M9 22L19 16L28 13L38 8" stroke="#27856A" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Editorial statistical visualization illustration for Analisis Data hero.
 * Layered translucent glassmorphic cards with trend curve, column bars, and donut chart.
 */
export function AnalysisHeroVisual(): ReactNode {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-li-border bg-gradient-to-br from-[#F4F9FE] via-[#EAF2FA] to-[#DDEAF6] p-4 shadow-li-2 sm:p-5"
    >
      <svg
        viewBox="0 0 420 236"
        fill="none"
        className="h-auto w-full"
        role="presentation"
      >
        <defs>
          <linearGradient id="anaArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#286A9B" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#286A9B" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="anaBgWave" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#DCEBF8" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* Subtle geometric contour waves */}
        <path
          d="M0 170C80 135 160 210 260 170C330 142 380 154 420 132V236H0V170Z"
          fill="url(#anaBgWave)"
        />
        <circle cx="360" cy="40" r="64" fill="#CBE0F3" fillOpacity="0.32" />

        {/* Back shadow frame */}
        <rect x="26" y="14" width="290" height="148" rx="14" fill="#FFFFFF" fillOpacity="0.58" stroke="#D5E3F0" />

        {/* Main layered analytical trend card */}
        <rect x="40" y="24" width="332" height="140" rx="14" fill="#FFFFFF" fillOpacity="0.96" stroke="#DCE5EE" strokeWidth="1.2" />
        {/* Window header dots & subtle tag */}
        <circle cx="58" cy="40" r="3.5" fill="#BBD5E8" />
        <circle cx="70" cy="40" r="3.5" fill="#84B5D7" />
        <circle cx="82" cy="40" r="3.5" fill="#286A9B" />
        <rect x="292" y="34" width="64" height="12" rx="6" fill="#EAF2F9" />
        <rect x="302" y="38.5" width="44" height="3" rx="1.5" fill="#286A9B" fillOpacity="0.65" />

        {/* Horizontal gridlines */}
        <line x1="58" y1="68" x2="354" y2="68" stroke="#E8EEF4" strokeWidth="1" />
        <line x1="58" y1="96" x2="354" y2="96" stroke="#E8EEF4" strokeWidth="1" />
        <line x1="58" y1="124" x2="354" y2="124" stroke="#E8EEF4" strokeWidth="1" />
        <line x1="58" y1="148" x2="354" y2="148" stroke="#DCE5EE" strokeWidth="1" />

        {/* Area & dual analytical series */}
        <path
          d="M62 128L118 110L176 116L234 84L292 92L350 58V148H62V128Z"
          fill="url(#anaArea)"
        />
        <path
          d="M62 128L118 110L176 116L234 84L292 92L350 58"
          stroke="#174A78"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M62 138L118 130L176 122L234 114L292 104L350 96"
          stroke="#27856A"
          strokeWidth="2.2"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
        {[
          [62, 128],
          [118, 110],
          [176, 116],
          [234, 84],
          [292, 92],
          [350, 58],
        ].map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="4.8"
            fill="#FFFFFF"
            stroke="#102B4E"
            strokeWidth="2.4"
          />
        ))}

        {/* Bottom-left bar chart card */}
        <rect x="20" y="138" width="212" height="84" rx="14" fill="#FFFFFF" fillOpacity="0.97" stroke="#DCE5EE" strokeWidth="1.2" />
        <rect x="38" y="154" width="66" height="6" rx="3" fill="#102B4E" fillOpacity="0.82" />
        <rect x="38" y="165" width="44" height="4" rx="2" fill="#8998A8" fillOpacity="0.6" />
        {[
          { x: 38, h: 24, fill: "#BBD5E8" },
          { x: 56, h: 34, fill: "#76A9CE" },
          { x: 74, h: 28, fill: "#3D86B8" },
          { x: 92, h: 42, fill: "#174A78" },
          { x: 110, h: 32, fill: "#286A9B" },
          { x: 128, h: 48, fill: "#102B4E" },
          { x: 146, h: 36, fill: "#27856A" },
          { x: 164, h: 44, fill: "#286A9B" },
          { x: 182, h: 30, fill: "#76A9CE" },
          { x: 200, h: 38, fill: "#174A78" },
        ].map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={208 - bar.h}
            width="12"
            height={bar.h}
            rx="3"
            fill={bar.fill}
          />
        ))}

        {/* Bottom-right donut distribution card */}
        <rect x="248" y="130" width="152" height="92" rx="14" fill="#FFFFFF" fillOpacity="0.97" stroke="#DCE5EE" strokeWidth="1.2" />
        <g transform="translate(292, 176)">
          <circle r="26" stroke="#EAF2F9" strokeWidth="11" />
          <circle
            r="26"
            stroke="#174A78"
            strokeWidth="11"
            strokeDasharray="88 164"
            strokeLinecap="round"
            transform="rotate(-90)"
          />
          <circle
            r="26"
            stroke="#3D86B8"
            strokeWidth="11"
            strokeDasharray="44 164"
            strokeDashoffset="-94"
            strokeLinecap="round"
            transform="rotate(-90)"
          />
          <circle
            r="26"
            stroke="#D69A37"
            strokeWidth="11"
            strokeDasharray="20 164"
            strokeDashoffset="-142"
            strokeLinecap="round"
            transform="rotate(-90)"
          />
        </g>
        <g transform="translate(332, 152)">
          <circle cx="4" cy="6" r="3.5" fill="#174A78" />
          <rect x="13" y="3.5" width="42" height="5" rx="2.5" fill="#53667A" fillOpacity="0.7" />
          <circle cx="4" cy="22" r="3.5" fill="#3D86B8" />
          <rect x="13" y="19.5" width="36" height="5" rx="2.5" fill="#53667A" fillOpacity="0.55" />
          <circle cx="4" cy="38" r="3.5" fill="#D69A37" />
          <rect x="13" y="35.5" width="30" height="5" rx="2.5" fill="#53667A" fillOpacity="0.45" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Informative research, document verification & statistical process illustration
 * for Metodologi hero. Pure lightweight SVG (0 KB ECharts / 0 KB Leaflet).
 */
export function MethodologyHeroVisual(): ReactNode {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-li-border bg-gradient-to-br from-[#F4F9FE] via-[#EAF2FA] to-[#DCEBF8] p-4 shadow-li-2 sm:p-5"
    >
      <svg
        viewBox="0 0 420 236"
        fill="none"
        className="h-auto w-full"
        role="presentation"
      >
        <defs>
          <linearGradient id="methLens" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#BBD5E8" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        {/* Soft ambient backdrop accents */}
        <circle cx="330" cy="56" r="76" fill="#FFFFFF" fillOpacity="0.55" />
        <ellipse cx="210" cy="212" rx="164" ry="12" fill="#102B4E" fillOpacity="0.08" />

        {/* Back document sheet (metadata / provenance) */}
        <g transform="rotate(-4 170 118)">
          <rect x="64" y="22" width="176" height="176" rx="14" fill="#E3EFF9" stroke="#C5DCF0" strokeWidth="1.2" />
        </g>

        {/* Primary statistical report document */}
        <rect x="86" y="24" width="188" height="184" rx="14" fill="#FFFFFF" stroke="#DCE5EE" strokeWidth="1.4" />
        {/* Document header band */}
        <rect x="106" y="42" width="76" height="8" rx="4" fill="#102B4E" />
        <rect x="106" y="56" width="120" height="5" rx="2.5" fill="#8998A8" fillOpacity="0.55" />
        <rect x="106" y="66" width="96" height="5" rx="2.5" fill="#8998A8" fillOpacity="0.4" />

        {/* Embedded validated chart block inside document */}
        <rect x="106" y="84" width="148" height="72" rx="10" fill="#F5F8FC" stroke="#E8EEF4" />
        <line x1="118" y1="104" x2="242" y2="104" stroke="#E3EAF1" strokeWidth="1" />
        <line x1="118" y1="124" x2="242" y2="124" stroke="#E3EAF1" strokeWidth="1" />
        <line x1="118" y1="144" x2="242" y2="144" stroke="#DCE5EE" strokeWidth="1" />
        <rect x="124" y="122" width="14" height="22" rx="3" fill="#97BEDB" />
        <rect x="146" y="112" width="14" height="32" rx="3" fill="#5D9CC8" />
        <rect x="168" y="102" width="14" height="42" rx="3" fill="#286A9B" />
        <rect x="190" y="96" width="14" height="48" rx="3" fill="#174A78" />
        <rect x="212" y="108" width="14" height="36" rx="3" fill="#102B4E" />

        {/* Document verification checklist rows */}
        <circle cx="112" cy="174" r="5" fill="#E8F6F1" stroke="#27856A" strokeWidth="1.5" />
        <path d="M109.5 174L111.2 175.8L114.6 172.2" stroke="#27856A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="124" y="171.5" width="74" height="5" rx="2.5" fill="#53667A" fillOpacity="0.65" />

        <circle cx="112" cy="190" r="5" fill="#E8F6F1" stroke="#27856A" strokeWidth="1.5" />
        <path d="M109.5 190L111.2 191.8L114.6 188.2" stroke="#27856A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="124" y="187.5" width="96" height="5" rx="2.5" fill="#53667A" fillOpacity="0.5" />

        {/* Top-right floating 8-Gate validation card */}
        <rect x="256" y="34" width="136" height="62" rx="12" fill="#FFFFFF" fillOpacity="0.96" stroke="#DCE5EE" strokeWidth="1.2" />
        <rect x="270" y="47" width="24" height="24" rx="7" fill="#E8F6F1" />
        <path d="M277 59L280.5 62.5L287.5 55.5" stroke="#166B52" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="302" y="50" width="74" height="6" rx="3" fill="#102B4E" />
        <rect x="302" y="62" width="56" height="4.5" rx="2.2" fill="#53667A" fillOpacity="0.6" />
        <rect x="270" y="79" width="106" height="6" rx="3" fill="#EAF2F9" />
        <rect x="270" y="79" width="106" height="6" rx="3" fill="#27856A" fillOpacity="0.85" />

        {/* Stacked methodology reference books bottom-right */}
        <g transform="translate(274, 152)">
          <rect x="4" y="34" width="114" height="16" rx="4" fill="#174A78" />
          <rect x="10" y="38" width="98" height="8" rx="2" fill="#FFFFFF" fillOpacity="0.85" />
          <rect x="0" y="18" width="112" height="16" rx="4" fill="#286A9B" />
          <rect x="6" y="22" width="96" height="8" rx="2" fill="#EAF2F9" />
          <rect x="8" y="2" width="106" height="16" rx="4" fill="#102B4E" />
          <rect x="14" y="6" width="90" height="8" rx="2" fill="#FFFFFF" fillOpacity="0.9" />
        </g>

        {/* Sleek inspection magnifying glass overlapping document chart */}
        <g transform="translate(206, 92)">
          <line x1="68" y1="68" x2="96" y2="96" stroke="#102B4E" strokeWidth="10" strokeLinecap="round" />
          <line x1="68" y1="68" x2="96" y2="96" stroke="#286A9B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="44" cy="44" r="36" fill="url(#methLens)" stroke="#102B4E" strokeWidth="5.5" />
          <path d="M24 32C28 24 36 20 45 20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.9" />
          {/* Magnified crisp bars inside lens */}
          <rect x="29" y="45" width="7" height="14" rx="2" fill="#286A9B" />
          <rect x="40" y="36" width="7" height="23" rx="2" fill="#174A78" />
          <rect x="51" y="30" width="7" height="29" rx="2" fill="#102B4E" />
        </g>
      </svg>
    </div>
  );
}
