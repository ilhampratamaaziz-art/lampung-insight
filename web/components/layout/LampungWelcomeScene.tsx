/**
 * Layered cinematic SVG + CSS Lampung cultural landscape backdrop for the
 * Opening Welcome experience.
 *
 * Depth Layers (back to front):
 * 1. Morning Lampung sky gradient (deep blue -> cyan -> warm golden horizon) + subtle light rays
 * 2. Slow-drifting translucent clouds
 * 3. Distant Gunung Betung volcanic ridge silhouettes
 * 4. Teluk Lampung bay with calm shimmering golden-cyan water waves
 * 5. Iconic Menara Siger headland overlooking Teluk Lampung
 * 6. Translucent Lampung Kain Tapis geometric filigree frame (pucuk rebung)
 * 7. Restrained floating golden light particles (10 GPU-composited motes)
 */
const GOLDEN_PARTICLES = [
  { left: "14%", top: "24%", size: 4, delay: "0.3s", dur: "3.2s" },
  { left: "26%", top: "62%", size: 5, delay: "0.9s", dur: "3.6s" },
  { left: "34%", top: "18%", size: 3, delay: "1.4s", dur: "2.9s" },
  { left: "44%", top: "74%", size: 4, delay: "0.6s", dur: "3.4s" },
  { left: "58%", top: "20%", size: 4, delay: "1.1s", dur: "3.1s" },
  { left: "68%", top: "66%", size: 5, delay: "0.4s", dur: "3.7s" },
  { left: "77%", top: "28%", size: 3.5, delay: "1.3s", dur: "2.8s" },
  { left: "86%", top: "54%", size: 4.5, delay: "0.8s", dur: "3.5s" },
  { left: "20%", top: "44%", size: 3, delay: "1.6s", dur: "3.0s" },
  { left: "82%", top: "16%", size: 3.5, delay: "0.5s", dur: "3.3s" },
] as const;

export function LampungWelcomeScene() {
  return (
    <div aria-hidden="true" className="li-welcome-scene">
      {/* Layer 1: Sky Gradient & Warm Sun Glow */}
      <div className="li-welcome-sky" />
      <div className="li-welcome-sun-glow" />
      <div className="li-welcome-light-rays" />

      {/* Layer 2–5: Panoramic Lampung Landscape SVG (Gunung Betung, Teluk Lampung, Menara Siger) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="li-welcome-landscape-svg"
      >
        <defs>
          <linearGradient id="liSceneMountainFar" x1="720" y1="360" x2="720" y2="660" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2A6192" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#1B4670" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="liSceneMountainNear" x1="420" y1="420" x2="420" y2="690" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1C4B76" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#102B4E" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id="liSceneBayWater" x1="720" y1="615" x2="720" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4A92C2" stopOpacity="0.36" />
            <stop offset="45%" stopColor="#2A6E9E" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#EAF2F9" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="liSceneSigerGold" x1="1120" y1="455" x2="1280" y2="545" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF2BF" />
            <stop offset="45%" stopColor="#EBC066" />
            <stop offset="100%" stopColor="#B87A18" />
          </linearGradient>
          <linearGradient id="liSceneHeadland" x1="1200" y1="530" x2="1200" y2="710" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#18436A" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#102B4E" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="liSceneSunReflect" x1="720" y1="620" x2="720" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0B8" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#FFF0B8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 2: Soft Drifting Clouds */}
        <g className="li-welcome-cloud-a" opacity="0.55">
          <path
            d="M150 206 C172 178, 224 176, 250 198 C272 184, 316 190, 326 212 C348 214, 360 228, 344 238 L138 238 C118 234, 126 210, 150 206 Z"
            fill="#FFFFFF"
          />
          <path
            d="M980 162 C1002 138, 1054 138, 1076 158 C1098 148, 1134 156, 1142 176 L962 176 C948 172, 958 164, 980 162 Z"
            fill="#FFFFFF"
            opacity="0.82"
          />
        </g>
        <g className="li-welcome-cloud-b" opacity="0.42">
          <path
            d="M540 132 C562 110, 616 110, 640 130 C662 120, 702 128, 708 146 L524 146 C512 142, 520 134, 540 132 Z"
            fill="#FFFDF5"
          />
          <path
            d="M1210 248 C1230 228, 1272 228, 1292 246 C1310 238, 1342 244, 1348 260 L1194 260 C1182 256, 1192 250, 1210 248 Z"
            fill="#FFFFFF"
          />
        </g>

        {/* Layer 3: Distant Gunung Betung Silhouette (framed so peak stays visible on desktop, tablet, and mobile) */}
        <g className="li-welcome-layer-mountains">
          {/* Far range */}
          <path
            d="M-40 645 L140 538 C230 492, 340 468, 445 456 C520 448, 585 486, 650 526 L770 578 C850 536, 945 504, 1045 524 L1260 584 L1480 638 L1480 680 L-40 680 Z"
            fill="url(#liSceneMountainFar)"
          />
          {/* Prominent Gunung Betung peak visible on left-center across all viewports */}
          <path
            d="M-40 662 L180 586 C310 542, 445 456, 536 428 C562 418, 584 422, 610 440 C662 478, 718 558, 796 624 L880 662 Z"
            fill="url(#liSceneMountainNear)"
          />
          {/* Subtle golden sunrise rim along Gunung Betung eastern ridge */}
          <path
            d="M536 428 C562 418, 584 422, 610 440 C652 472, 698 534, 758 588"
            stroke="#F6D88C"
            strokeOpacity="0.48"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* Layer 4: Teluk Lampung Bay & Calm Shimmering Waves */}
        <g className="li-welcome-layer-bay">
          <rect x="0" y="618" width="1440" height="282" fill="url(#liSceneBayWater)" />
          {/* Golden sunrise reflection path on water */}
          <ellipse cx="720" cy="656" rx="340" ry="38" fill="url(#liSceneSunReflect)" />

          {/* Gentle Animated Water Shimmer Lines */}
          <g className="li-welcome-water-a" stroke="#FFFFFF" strokeLinecap="round">
            <line x1="160" y1="654" x2="310" y2="654" strokeOpacity="0.42" strokeWidth="2" />
            <line x1="560" y1="646" x2="770" y2="646" strokeOpacity="0.56" strokeWidth="2.4" />
            <line x1="880" y1="664" x2="1050" y2="664" strokeOpacity="0.38" strokeWidth="2" />
            <line x1="390" y1="692" x2="610" y2="692" strokeOpacity="0.34" strokeWidth="2" />
            <line x1="760" y1="712" x2="960" y2="712" strokeOpacity="0.30" strokeWidth="1.8" />
          </g>
          <g className="li-welcome-water-b" stroke="#FFF0B8" strokeLinecap="round">
            <line x1="620" y1="662" x2="820" y2="662" strokeOpacity="0.55" strokeWidth="2.2" />
            <line x1="500" y1="680" x2="720" y2="680" strokeOpacity="0.42" strokeWidth="2" />
            <line x1="650" y1="704" x2="830" y2="704" strokeOpacity="0.32" strokeWidth="1.8" />
          </g>

          {/* Right Headland & Iconic Menara Siger Landmark (framed inside mobile & desktop safe horizon) */}
          <path
            d="M782 652 C824 618, 868 584, 928 576 C1040 564, 1260 584, 1480 622 L1480 692 L758 692 Z"
            fill="url(#liSceneHeadland)"
          />
          <g transform="translate(822, 496) scale(0.78)" opacity="0.94">
            {/* Pavilion Base & Columns */}
            <rect x="34" y="88" width="96" height="18" rx="2" fill="#F5F8FC" fillOpacity="0.9" />
            <rect x="44" y="72" width="76" height="16" fill="#DCE8F5" fillOpacity="0.9" />
            <line x1="56" y1="72" x2="56" y2="106" stroke="#8F2233" strokeOpacity="0.6" strokeWidth="2" />
            <line x1="82" y1="72" x2="82" y2="106" stroke="#8F2233" strokeOpacity="0.6" strokeWidth="2" />
            <line x1="108" y1="72" x2="108" y2="106" stroke="#8F2233" strokeOpacity="0.6" strokeWidth="2" />
            {/* Iconic Menara Siger 9-Peak Golden Crown Roof */}
            <path
              d="M82 14 L88 34 L100 24 L104 42 L118 32 L120 48 L136 40 L136 56 L154 48 C150 64, 136 74, 114 75 L50 75 C28 74, 14 64, 10 48 L28 56 L28 40 L44 48 L46 32 L60 42 L64 24 L76 34 Z"
              fill="url(#liSceneSigerGold)"
              stroke="#8A5708"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Layer 6: Subtle Motif Tapis Lampung Architectural Filigree Borders */}
        <g className="li-welcome-layer-tapis" opacity="0.26">
          {/* Top geometric Pucuk Rebung motif */}
          <path
            d="M0 32 L36 14 L72 32 L108 14 L144 32 L180 14 L216 32 L252 14 L288 32 L324 14 L360 32 L396 14 L432 32 L468 14 L504 32 L540 14 L576 32 L612 14 L648 32 L684 14 L720 32 L756 14 L792 32 L828 14 L864 32 L900 14 L936 32 L972 14 L1008 32 L1044 14 L1080 32 L1116 14 L1152 32 L1188 14 L1224 32 L1260 14 L1296 32 L1332 14 L1368 32 L1404 14 L1440 32"
            stroke="#D69A37"
            strokeWidth="1.5"
            fill="none"
          />
          <line x1="0" y1="38" x2="1440" y2="38" stroke="#D69A37" strokeWidth="1" strokeDasharray="6 6" />
          {/* Bottom geometric Pucuk Rebung motif */}
          <path
            d="M0 868 L36 886 L72 868 L108 886 L144 868 L180 886 L216 868 L252 886 L288 868 L324 886 L360 868 L396 886 L432 868 L468 886 L504 868 L540 886 L576 868 L612 886 L648 868 L684 886 L720 868 L756 886 L792 868 L828 886 L864 868 L900 886 L936 868 L972 886 L1008 868 L1044 886 L1080 868 L1116 886 L1152 868 L1188 886 L1224 868 L1260 886 L1296 868 L1332 886 L1368 868 L1404 886 L1440 868"
            stroke="#D69A37"
            strokeWidth="1.5"
            fill="none"
          />
        </g>
      </svg>

      {/* Soft Foreground Atmospheric Mist so Character & Typography Stay Crisp */}
      <div className="li-welcome-foreground-veil" />

      {/* Layer 7: Restrained Floating Golden Particles (10 GPU-composited motes) */}
      <div className="li-welcome-particles">
        {GOLDEN_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="li-welcome-particle"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.dur,
            }}
          />
        ))}
      </div>
    </div>
  );
}
