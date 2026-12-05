import { getImageProps } from "next/image";

/**
 * Layered cinematic photographic + SVG/CSS documentary welcome scene for SigerScope.
 *
 * Depth Layers (back to front):
 * 1. Responsive 4K UHD (3840x2160) Golden Morning Menara Siger & Teluk Lampung panorama
 * 2. Ambient warm morning sun-horizon glow & soft angled sunlight rays
 * 3. Slow-drifting natural wispy cirrus clouds & shimmering coastal bay water glints
 * 4. 7 natural coastal SVG birds flying smoothly across curved varied trajectories (4 visible on mobile)
 * 5. Subtle floating golden light motes (10 GPU-composited particles)
 * 6. Authentic diagonal Kain Tapis Lampung embroidered corner borders (responsive, non-overlapping)
 * 7. Controlled top/bottom coastal-navy contrast scrim preserving full daylight clarity over Menara Siger
 */
const FLYING_BIRDS = [
  { id: "b1", top: "24%", scale: 1.08, dur: "24s", delay: "-16s", flap: "0.78s", mobile: true, variant: "near" },
  { id: "b2", top: "30%", scale: 0.72, dur: "28s", delay: "-20s", flap: "0.68s", mobile: true, variant: "mid" },
  { id: "b3", top: "34%", scale: 0.60, dur: "26s", delay: "-17s", flap: "0.74s", mobile: true, variant: "far" },
  { id: "b4", top: "37%", scale: 0.52, dur: "30s", delay: "-21s", flap: "0.82s", mobile: false, variant: "mid" },
  { id: "b5", top: "40%", scale: 0.44, dur: "32s", delay: "-22s", flap: "0.70s", mobile: false, variant: "far" },
  { id: "b6", top: "43%", scale: 0.36, dur: "34s", delay: "-23s", flap: "0.88s", mobile: true, variant: "far" },
  { id: "b7", top: "21%", scale: 0.50, dur: "27s", delay: "-8s", flap: "0.76s", mobile: false, variant: "mid" },
] as const;

const GOLDEN_MOTES = [
  { left: "16%", top: "28%", size: 4, delay: "0.2s", dur: "3.4s" },
  { left: "24%", top: "62%", size: 3.5, delay: "0.9s", dur: "3.8s" },
  { left: "34%", top: "20%", size: 3, delay: "1.4s", dur: "3.1s" },
  { left: "42%", top: "74%", size: 4.5, delay: "0.6s", dur: "3.6s" },
  { left: "58%", top: "22%", size: 3.5, delay: "1.2s", dur: "3.2s" },
  { left: "69%", top: "68%", size: 4, delay: "0.4s", dur: "3.9s" },
  { left: "78%", top: "34%", size: 3.5, delay: "1.3s", dur: "2.9s" },
  { left: "86%", top: "58%", size: 4.5, delay: "0.8s", dur: "3.5s" },
  { left: "11%", top: "49%", size: 3, delay: "1.1s", dur: "4.0s" },
  { left: "90%", top: "25%", size: 3.5, delay: "0.5s", dur: "3.3s" },
] as const;

function TapisCornerSvg({ position }: { readonly position: "top-left" | "bottom-right" }) {
  const isTopLeft = position === "top-left";
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full drop-shadow-[0_12px_28px_rgba(3,12,28,0.48)]"
    >
      <g transform={isTopLeft ? undefined : "rotate(180 130 130)"}>
        <polygon points="0,0 250,0 0,250" fill="#0B2246" />
        <polygon points="0,0 228,0 0,228" fill="#133466" />
        <line x1="214" y1="0" x2="0" y2="214" stroke="#E0A72B" strokeWidth="2.5" />
        <line x1="205" y1="0" x2="0" y2="205" stroke="#FCE38A" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="164" y1="0" x2="0" y2="164" stroke="#E0A72B" strokeWidth="2.5" />
        <line x1="172" y1="0" x2="0" y2="172" stroke="#FCE38A" strokeOpacity="0.4" strokeWidth="1" />
        <path
          d="M196 0 L0 196 M180 0 L0 180"
          stroke="#C88D1D"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="4 5"
        />
        {[
          { x: 180, y: 18 },
          { x: 150, y: 48 },
          { x: 120, y: 78 },
          { x: 90, y: 108 },
          { x: 60, y: 138 },
          { x: 30, y: 168 },
        ].map((pt, idx) => (
          <g key={idx} transform={`translate(${pt.x}, ${pt.y})`}>
            <polygon
              points="0,-10 10,0 0,10 -10,0"
              fill="#E5B039"
              stroke="#FFF0B8"
              strokeWidth="0.9"
            />
            <polygon points="0,-5 5,0 0,5 -5,0" fill="#102C59" />
            <circle cx="0" cy="0" r="1.8" fill="#FCE38A" />
            <circle cx="-13" cy="13" r="1.4" fill="#F2C85B" />
            <circle cx="13" cy="-13" r="1.4" fill="#F2C85B" />
          </g>
        ))}
        {[
          { x: 142, y: 12 },
          { x: 112, y: 42 },
          { x: 82, y: 72 },
          { x: 52, y: 102 },
          { x: 22, y: 132 },
        ].map((pt, idx) => (
          <polygon
            key={`inner-${idx}`}
            points={`${pt.x},${pt.y - 7} ${pt.x + 7},${pt.y + 4} ${pt.x - 7},${pt.y + 4}`}
            fill="#D49B2A"
            fillOpacity="0.88"
          />
        ))}
        <polygon points="0,0 132,0 0,132" fill="#091C3B" fillOpacity="0.82" />
        <line x1="126" y1="0" x2="0" y2="126" stroke="#C88D1D" strokeOpacity="0.6" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function LampungWelcomeScene() {
  const {
    props: { alt: _omitAlt, ...desktopBgImgProps },
  } = getImageProps({
    src: "/images/sigerscope-welcome-bg-4k.webp",
    alt: "",
    width: 3840,
    height: 2160,
    sizes: "100vw",
    priority: true,
    decoding: "async",
    className: "li-welcome-bg-img h-full w-full object-cover object-center sm:object-[50%_54%]",
  });

  void _omitAlt;

  return (
    <div aria-hidden="true" className="li-welcome-scene">
      {/* Layer 1: Responsive 4K UHD (Desktop), QHD (Tablet), and Dedicated Portrait HD (Mobile) */}
      <div className="li-welcome-bg-stage">
        <picture className="block h-full w-full">
          <source
            media="(min-width: 1280px)"
            type="image/avif"
            srcSet="/images/sigerscope-welcome-bg-4k.avif"
            sizes="100vw"
          />
          <source
            media="(min-width: 1280px)"
            type="image/webp"
            srcSet="/images/sigerscope-welcome-bg-4k.webp"
            sizes="100vw"
          />
          <source
            media="(min-width: 640px)"
            type="image/avif"
            srcSet="/images/sigerscope-welcome-bg-tablet.avif"
            sizes="100vw"
          />
          <source
            media="(min-width: 640px)"
            type="image/webp"
            srcSet="/images/sigerscope-welcome-bg-tablet.webp"
            sizes="100vw"
          />
          <source
            media="(max-width: 639px)"
            type="image/avif"
            srcSet="/images/sigerscope-welcome-bg-mobile.avif"
            sizes="100vw"
          />
          <source
            media="(max-width: 639px)"
            type="image/webp"
            srcSet="/images/sigerscope-welcome-bg-mobile.webp"
            sizes="100vw"
          />
          <img {...desktopBgImgProps} alt="" />
        </picture>
      </div>

      {/* Layer 2: Ambient Golden Morning Sunburst & Rays (positioned cleanly on right horizon) */}
      <div className="li-welcome-sun-horizon" />
      <div className="li-welcome-light-rays" />

      {/* Layer 3: Subtle Drifting Natural Cirrus Clouds & Shimmering Bay Water Reflection */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="li-welcome-atmosphere-svg"
      >
        <defs>
          <radialGradient id="liMorningWaterShimmer" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF4C2" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#FFD269" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFD269" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="liMorningCloudMist" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="52%" stopColor="#FFF5DF" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#E6F2FF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft Translucent Natural Morning Clouds */}
        <g className="li-welcome-cloud-a">
          <ellipse cx="235" cy="240" rx="185" ry="34" fill="url(#liMorningCloudMist)" />
          <ellipse cx="320" cy="228" rx="125" ry="24" fill="url(#liMorningCloudMist)" />
          <ellipse cx="1150" cy="212" rx="165" ry="30" fill="url(#liMorningCloudMist)" />
        </g>

        {/* Subtle Golden Morning Reflection Glints on Bay Water */}
        <ellipse
          cx="1210"
          cy="592"
          rx="140"
          ry="38"
          fill="url(#liMorningWaterShimmer)"
          className="li-welcome-water-glint"
        />
        <g className="li-welcome-water-a" stroke="#FFF6D1" strokeLinecap="round">
          <line x1="1142" y1="578" x2="1275" y2="578" strokeOpacity="0.45" strokeWidth="2" />
          <line x1="1120" y1="592" x2="1294" y2="592" strokeOpacity="0.36" strokeWidth="1.8" />
          <line x1="168" y1="588" x2="310" y2="588" stroke="#E0F1FF" strokeOpacity="0.28" strokeWidth="1.6" />
          <line x1="236" y1="606" x2="368" y2="606" stroke="#E0F1FF" strokeOpacity="0.22" strokeWidth="1.4" />
        </g>
        <g className="li-welcome-water-b" stroke="#FFE394" strokeLinecap="round">
          <line x1="1136" y1="585" x2="1256" y2="585" strokeOpacity="0.4" strokeWidth="1.6" />
          <line x1="1152" y1="601" x2="1282" y2="601" strokeOpacity="0.28" strokeWidth="1.5" />
        </g>
      </svg>

      {/* Layer 4: Natural Coastal Birds Gliding Across the Sky (varied arcs, speeds & scales) */}
      <div className="li-welcome-birds-layer">
        {FLYING_BIRDS.map((b) => (
          <div
            key={b.id}
            className={`li-welcome-bird li-welcome-bird-${b.variant}${
              b.mobile ? "" : " hidden sm:block"
            }`}
            style={{
              top: b.top,
              animationDuration: b.dur,
              animationDelay: b.delay,
              ["--bird-scale" as string]: String(b.scale),
            }}
          >
            <svg
              viewBox="0 0 48 24"
              width="48"
              height="24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="li-welcome-bird-svg"
              style={{ animationDuration: b.flap }}
            >
              <path
                d="M2 13 C9 5, 17 7, 23 13 C29 7, 37 5, 45 12 C38 9, 31 11, 24 16 C23.4 16.5, 22.6 16.5, 22 16 C15 11, 8 10, 2 13 Z"
                fill="#0D294D"
                fillOpacity="0.82"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Layer 5: Restrained Subtle Golden Sunlight Particles (10 lightweight motes) */}
      <div className="li-welcome-particles">
        {GOLDEN_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="li-welcome-particle"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              animationDelay: m.delay,
              animationDuration: m.dur,
            }}
          />
        ))}
      </div>

      {/* Layer 6: Top & Bottom Readability Scrim (keeps central Golden Morning Menara Siger crisp & vivid) */}
      <div className="li-welcome-vignette" />

      {/* Layer 7: Authentic Diagonal Kain Tapis Corner Borders */}
      <div className="li-welcome-tapis-corner li-welcome-tapis-tl">
        <TapisCornerSvg position="top-left" />
      </div>
      <div className="li-welcome-tapis-corner li-welcome-tapis-br">
        <TapisCornerSvg position="bottom-right" />
      </div>
    </div>
  );
}
