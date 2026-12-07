import type { CSSProperties } from "react";
import { getImageProps } from "next/image";

/**
 * Layered cinematic photographic + SVG/CSS Golden Hour documentary welcome scene for SigerScope.
 *
 * Depth Layers (back to front):
 * 1. Static responsive 4K (3840x2160), Tablet/Laptop (2560x1440), and dedicated Portrait Mobile (1440x2560)
 *    aerial Teluk Lampung golden hour photograph (zero cursor parallax, cover framing without distortion)
 * 2. Subtle warm sunset horizon sun glow & soft off-center rays aligned with natural eastern sunlight
 * 3. Slow-drifting translucent golden hour cloud wisps & subtle right-bay sunlit water shimmer
 * 4. 7 natural coastal SVG birds gliding smoothly across open sky below hero copy (4 visible on mobile)
 * 5. Delicate atmospheric golden motes away from lower-center CTA water zone
 * 6. Restrained top/bottom edge scrim preserving authentic bay beauty while securing crisp typography contrast
 * 7. Authentic diagonal Kain Tapis Lampung corner accents scaled cleanly for all screens
 */
const FLYING_BIRDS = [
  { id: "b1", top: "39%", scale: 0.72, dur: "29s", delay: "-19s", flap: "0.94s", mobile: true, variant: "near", opacity: 0.80, path: "soar" },
  { id: "b2", top: "42%", scale: 0.52, dur: "33s", delay: "-23s", flap: "0.86s", mobile: true, variant: "mid", opacity: 0.74, path: "glide" },
  { id: "b3", top: "44%", scale: 0.44, dur: "31s", delay: "-20s", flap: "1.02s", mobile: true, variant: "far", opacity: 0.68, path: "soar" },
  { id: "b4", top: "46%", scale: 0.36, dur: "36s", delay: "-25s", flap: "1.08s", mobile: false, variant: "far", opacity: 0.62, path: "glide" },
  { id: "b5", top: "37%", scale: 0.42, dur: "38s", delay: "-11s", flap: "1.14s", mobile: false, variant: "mid", opacity: 0.66, path: "soar" },
  { id: "b6", top: "40%", scale: 0.46, dur: "35s", delay: "-15s", flap: "0.98s", mobile: true, variant: "rtl", opacity: 0.70, path: "glide" },
  { id: "b7", top: "47%", scale: 0.34, dur: "41s", delay: "-27s", flap: "1.20s", mobile: false, variant: "rtl", opacity: 0.58, path: "soar" },
] as const;

const BIRD_SILHOUETTES = {
  soar: "M2 13.5 C8.5 5.2, 16.5 6.8, 23 12.8 C29.5 6.8, 37.5 5.2, 45 12 C37.8 9.2, 31 11, 24.4 15.8 C23.6 16.3, 22.4 16.3, 21.6 15.8 C15 11, 8.2 9.8, 2 13.5 Z",
  glide: "M3 11.2 C10.5 6.8, 17.5 8.6, 23.5 13.4 C29.5 8.4, 37 6.5, 45.5 10.6 C38 9.6, 31 11.2, 24.5 15.4 C23.8 15.8, 23 15.8, 22.2 15.4 C15.8 11.4, 9.5 10.2, 3 11.2 Z",
} as const;

const GOLDEN_MOTES = [
  { left: "14%", top: "32%", size: 3.5, delay: "0.2s", dur: "3.4s" },
  { left: "22%", top: "54%", size: 3, delay: "0.9s", dur: "3.8s" },
  { left: "80%", top: "29%", size: 3, delay: "1.4s", dur: "3.1s" },
  { left: "86%", top: "46%", size: 4, delay: "0.6s", dur: "3.6s" },
  { left: "73%", top: "36%", size: 3.5, delay: "1.2s", dur: "3.2s" },
  { left: "18%", top: "44%", size: 3.5, delay: "0.4s", dur: "3.9s" },
  { left: "88%", top: "38%", size: 3, delay: "1.3s", dur: "2.9s" },
  { left: "11%", top: "58%", size: 3, delay: "1.1s", dur: "4.0s" },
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
    className: "li-welcome-bg-img h-full w-full object-cover object-center",
  });

  void _omitAlt;

  return (
    <div aria-hidden="true" className="li-welcome-scene">
      {/* Layer 1: Static Teluk Lampung Responsive Golden Hour Photography (Zero Cursor Movement) */}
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
            media="(max-width: 639px), (max-width: 1023px) and (orientation: portrait)"
            type="image/avif"
            srcSet="/images/sigerscope-welcome-bg-mobile.avif"
            sizes="100vw"
          />
          <source
            media="(max-width: 639px), (max-width: 1023px) and (orientation: portrait)"
            type="image/webp"
            srcSet="/images/sigerscope-welcome-bg-mobile.webp"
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
          <img {...desktopBgImgProps} alt="" />
        </picture>
      </div>

      {/* Layer 2: Ambient Golden Hour Horizon Glow & Soft Eastern Sun Rays (Static Position) */}
      <div className="li-welcome-sun-horizon" />
      <div className="li-welcome-light-rays" />

      {/* Layer 3: Subtle Slow-Drifting Clouds & Right-Bay Water Shimmer (Lower-Center Kept Calm) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="li-welcome-atmosphere-svg"
      >
        <defs>
          <radialGradient id="liSunsetWaterShimmer" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE9B5" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#F5AA44" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#F5AA44" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="liSunsetCloudWisp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFDDB0" stopOpacity="0.20" />
            <stop offset="55%" stopColor="#F5AE78" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#F5AE78" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Delicate Translucent Eastern Cloud Wisps */}
        <g className="li-welcome-cloud-a">
          <ellipse cx="1170" cy="295" rx="185" ry="26" fill="url(#liSunsetCloudWisp)" />
          <ellipse cx="290" cy="308" rx="165" ry="22" fill="url(#liSunsetCloudWisp)" />
        </g>

        {/* Soft Golden Hour Sun Shimmer Confined to Right Bay Mid-Ground */}
        <ellipse
          cx="1265"
          cy="550"
          rx="135"
          ry="28"
          fill="url(#liSunsetWaterShimmer)"
          className="li-welcome-water-glint"
        />
        <g className="li-welcome-water-a" stroke="#FFE7B4" strokeLinecap="round">
          <line x1="1185" y1="538" x2="1310" y2="538" strokeOpacity="0.34" strokeWidth="1.6" />
          <line x1="1205" y1="552" x2="1330" y2="552" strokeOpacity="0.26" strokeWidth="1.4" />
        </g>
        <g className="li-welcome-water-b" stroke="#F6C174" strokeLinecap="round">
          <line x1="1195" y1="545" x2="1300" y2="545" strokeOpacity="0.28" strokeWidth="1.4" />
          <line x1="1220" y1="560" x2="1340" y2="560" strokeOpacity="0.20" strokeWidth="1.2" />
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
