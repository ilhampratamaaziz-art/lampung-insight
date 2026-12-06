import type { CSSProperties } from "react";
import { getImageProps } from "next/image";

/**
 * Layered cinematic photographic + SVG/CSS Golden Hour documentary welcome scene for SigerScope.
 *
 * Depth Layers (back to front):
 * 1. Static responsive 4K (3840x2160), Tablet (2560x1440), and Portrait Mobile (1440x2700)
 *    Golden Hour Sunset Menara Siger & Teluk Lampung photograph (strictly zero cursor parallax)
 * 2. Subtle warm sunset horizon sunburst glow & soft rays (cursor-independent)
 * 3. Slow-drifting natural Golden Hour cloud wisps & shimmering bay reflection glints
 * 4. 7 natural coastal SVG birds flying smoothly across curved bidirectional trajectories (4 visible on mobile)
 * 5. Subtle floating golden light motes (10 GPU-composited particles)
 * 6. Controlled top twilight navy / bottom shadow contrast scrim keeping Menara Siger vivid & crisp
 * 7. Authentic diagonal Kain Tapis Lampung embroidered corner borders
 */
const FLYING_BIRDS = [
  { id: "b1", top: "30%", scale: 0.78, dur: "29s", delay: "-19s", flap: "0.94s", mobile: true, variant: "near", opacity: 0.84, path: "soar" },
  { id: "b2", top: "34%", scale: 0.56, dur: "33s", delay: "-23s", flap: "0.86s", mobile: true, variant: "mid", opacity: 0.78, path: "glide" },
  { id: "b3", top: "37%", scale: 0.46, dur: "31s", delay: "-20s", flap: "1.02s", mobile: true, variant: "far", opacity: 0.72, path: "soar" },
  { id: "b4", top: "40%", scale: 0.38, dur: "36s", delay: "-25s", flap: "1.08s", mobile: false, variant: "far", opacity: 0.66, path: "glide" },
  { id: "b5", top: "28%", scale: 0.44, dur: "38s", delay: "-11s", flap: "1.14s", mobile: false, variant: "mid", opacity: 0.70, path: "soar" },
  { id: "b6", top: "32%", scale: 0.48, dur: "35s", delay: "-15s", flap: "0.98s", mobile: true, variant: "rtl", opacity: 0.74, path: "glide" },
  { id: "b7", top: "42%", scale: 0.34, dur: "41s", delay: "-27s", flap: "1.20s", mobile: false, variant: "rtl", opacity: 0.62, path: "soar" },
] as const;

const BIRD_SILHOUETTES = {
  soar: "M2 13.5 C8.5 5.2, 16.5 6.8, 23 12.8 C29.5 6.8, 37.5 5.2, 45 12 C37.8 9.2, 31 11, 24.4 15.8 C23.6 16.3, 22.4 16.3, 21.6 15.8 C15 11, 8.2 9.8, 2 13.5 Z",
  glide: "M3 11.2 C10.5 6.8, 17.5 8.6, 23.5 13.4 C29.5 8.4, 37 6.5, 45.5 10.6 C38 9.6, 31 11.2, 24.5 15.4 C23.8 15.8, 23 15.8, 22.2 15.4 C15.8 11.4, 9.5 10.2, 3 11.2 Z",
} as const;

const GOLDEN_MOTES = [
  { left: "16%", top: "28%", size: 4, delay: "0.2s", dur: "3.4s" },
  { left: "24%", top: "62%", size: 3.5, delay: "0.9s", dur: "3.8s" },
  { left: "34%", top: "22%", size: 3, delay: "1.4s", dur: "3.1s" },
  { left: "42%", top: "74%", size: 4.5, delay: "0.6s", dur: "3.6s" },
  { left: "58%", top: "24%", size: 3.5, delay: "1.2s", dur: "3.2s" },
  { left: "69%", top: "68%", size: 4, delay: "0.4s", dur: "3.9s" },
  { left: "78%", top: "34%", size: 3.5, delay: "1.3s", dur: "2.9s" },
  { left: "86%", top: "58%", size: 4.5, delay: "0.8s", dur: "3.5s" },
  { left: "11%", top: "49%", size: 3, delay: "1.1s", dur: "4.0s" },
  { left: "90%", top: "26%", size: 3.5, delay: "0.5s", dur: "3.3s" },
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
      {/* Layer 1: Static Golden Hour Responsive Panorama (Zero Cursor Movement) */}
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

      {/* Layer 2: Ambient Golden Hour Horizon Glow & Soft Sunset Rays (Static Position) */}
      <div className="li-welcome-sun-horizon" />
      <div className="li-welcome-light-rays" />

      {/* Layer 3: Subtle Slow-Drifting Golden Hour Clouds & Bay Water Shimmer */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="li-welcome-atmosphere-svg"
      >
        <defs>
          <radialGradient id="liSunsetWaterShimmer" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE9A8" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#F5AA44" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F5AA44" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="liSunsetCloudWisp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFDDB0" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#F5AE78" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#F5AE78" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Slow Translucent Golden Hour Cloud Wisps */}
        <g className="li-welcome-cloud-a">
          <ellipse cx="265" cy="285" rx="190" ry="30" fill="url(#liSunsetCloudWisp)" />
          <ellipse cx="1135" cy="272" rx="175" ry="28" fill="url(#liSunsetCloudWisp)" />
        </g>

        {/* Warm Sunset Water Reflection Glints */}
        <ellipse
          cx="1215"
          cy="585"
          rx="145"
          ry="36"
          fill="url(#liSunsetWaterShimmer)"
          className="li-welcome-water-glint"
        />
        <g className="li-welcome-water-a" stroke="#FFE7A6" strokeLinecap="round">
          <line x1="1142" y1="572" x2="1276" y2="572" strokeOpacity="0.48" strokeWidth="2" />
          <line x1="1122" y1="586" x2="1294" y2="586" strokeOpacity="0.38" strokeWidth="1.8" />
          <line x1="168" y1="584" x2="310" y2="584" stroke="#E5C89E" strokeOpacity="0.24" strokeWidth="1.5" />
        </g>
        <g className="li-welcome-water-b" stroke="#F8BD68" strokeLinecap="round">
          <line x1="1136" y1="579" x2="1256" y2="579" strokeOpacity="0.4" strokeWidth="1.6" />
          <line x1="1152" y1="595" x2="1282" y2="595" strokeOpacity="0.28" strokeWidth="1.5" />
        </g>
      </svg>

      {/* Layer 4: Natural Coastal Birds Gliding Across Open Sky (Independent of Cursor) */}
      <div className="li-welcome-birds-layer">
        {FLYING_BIRDS.map((b) => (
          <div
            key={b.id}
            className={`li-welcome-bird li-welcome-bird-${b.variant}${
              b.mobile ? "" : " hidden sm:block"
            }`}
            style={
              {
                top: b.top,
                animationDuration: b.dur,
                animationDelay: b.delay,
                "--bird-scale": String(b.scale),
              } as CSSProperties
            }
          >
            <svg
              viewBox="0 0 48 24"
              width="48"
              height="24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`li-welcome-bird-svg${b.variant === "rtl" ? " -scale-x-100" : ""}`}
              style={{ animationDuration: b.flap }}
            >
              <path
                d={BIRD_SILHOUETTES[b.path]}
                fill="#0D2242"
                fillOpacity={b.opacity}
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Layer 5: Subtle Golden Light Motes */}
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

      {/* Layer 6: Controlled Top/Bottom Contrast Scrim Preserving Clear Golden Hour Center */}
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
