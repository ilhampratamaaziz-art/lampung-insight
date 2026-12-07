import type { CSSProperties } from "react";
import { getImageProps } from "next/image";

/**
 * Layered Cinematic Geographic Intelligence welcome scene for SigerScope.
 *
 * Depth Layers (back to front):
 * 1. Native crisp aerial Teluk Lampung Golden Hour photography:
 *    - Desktop >=768px: 1376x768 (16:9) native landscape
 *    - Mobile <768px: 768x1365 (9:16) dedicated portrait
 *    Strictly zero blur filters and zero cursor parallax transform.
 * 2. Subtle eastern sunset horizon glow & slow atmospheric light sheen.
 * 3. Topographic contour line graphics positioned softly in corners/edges away from UI copy.
 * 4. Stylized coastal geographic data nodes with fine dashed connectors & gentle pulse.
 * 5. Minimal gliding coastal silhouette birds & twilight/sea contrast scrim for AAA text readability.
 */
const FLYING_BIRDS = [
  { id: "b1", top: "39%", scale: 0.68, dur: "30s", delay: "-18s", flap: "0.96s", mobile: true, variant: "near", opacity: 0.72, path: "soar" },
  { id: "b2", top: "42%", scale: 0.50, dur: "34s", delay: "-22s", flap: "0.88s", mobile: true, variant: "mid", opacity: 0.64, path: "glide" },
  { id: "b3", top: "44%", scale: 0.40, dur: "32s", delay: "-14s", flap: "1.04s", mobile: false, variant: "far", opacity: 0.56, path: "soar" },
  { id: "b4", top: "40%", scale: 0.44, dur: "37s", delay: "-11s", flap: "1.00s", mobile: true, variant: "rtl", opacity: 0.62, path: "glide" },
  { id: "b5", top: "46%", scale: 0.34, dur: "41s", delay: "-26s", flap: "1.18s", mobile: false, variant: "rtl", opacity: 0.50, path: "soar" },
] as const;

const BIRD_SILHOUETTES = {
  soar: "M2 13.5 C8.5 5.2, 16.5 6.8, 23 12.8 C29.5 6.8, 37.5 5.2, 45 12 C37.8 9.2, 31 11, 24.4 15.8 C23.6 16.3, 22.4 16.3, 21.6 15.8 C15 11, 8.2 9.8, 2 13.5 Z",
  glide: "M3 11.2 C10.5 6.8, 17.5 8.6, 23.5 13.4 C29.5 8.4, 37 6.5, 45.5 10.6 C38 9.6, 31 11.2, 24.5 15.4 C23.8 15.8, 23 15.8, 22.2 15.4 C15.8 11.4, 9.5 10.2, 3 11.2 Z",
} as const;

// Decorative stylized nodes aligned along coastal headland/bay curvature (not GPS claims)
const DESKTOP_COAST_NODES = [
  { cx: 112, cy: 618, delay: "0s", dur: "5.8s", accent: "gold" as const },
  { cx: 196, cy: 590, delay: "1.1s", dur: "6.4s", accent: "blue" as const },
  { cx: 282, cy: 526, delay: "2.3s", dur: "5.4s", accent: "gold" as const },
  { cx: 244, cy: 484, delay: "0.7s", dur: "6.2s", accent: "blue" as const },
  { cx: 406, cy: 438, delay: "1.8s", dur: "6.8s", accent: "blue" as const },
  { cx: 618, cy: 416, delay: "2.9s", dur: "6.0s", accent: "gold" as const },
] as const;

const MOBILE_COAST_NODES = [
  { cx: 58, cy: 846, delay: "0.4s", dur: "6.0s", accent: "gold" as const },
  { cx: 122, cy: 814, delay: "1.4s", dur: "6.6s", accent: "blue" as const },
  { cx: 148, cy: 762, delay: "2.2s", dur: "5.6s", accent: "gold" as const },
  { cx: 120, cy: 696, delay: "0.9s", dur: "6.2s", accent: "blue" as const },
  { cx: 226, cy: 642, delay: "1.9s", dur: "6.8s", accent: "blue" as const },
] as const;

function TopographicCornerArcs({ corner }: { readonly corner: "tl" | "br" }) {
  const isTl = corner === "tl";
  return (
    <svg
      viewBox="0 0 280 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
    >
      <g transform={isTl ? undefined : "rotate(180 140 140)"}>
        <path d="M-20 42 C32 48, 72 22, 92 -18" stroke="#93C5FD" strokeOpacity="0.30" strokeWidth="1.05" />
        <path d="M-24 84 C50 92, 108 46, 134 -18" stroke="#93C5FD" strokeOpacity="0.24" strokeWidth="1.05" />
        <path d="M-24 128 C72 138, 146 78, 178 -20" stroke="#F8C846" strokeOpacity="0.30" strokeWidth="1.15" strokeDasharray="4 4" />
        <path d="M-24 176 C94 188, 186 112, 224 -22" stroke="#93C5FD" strokeOpacity="0.20" strokeWidth="1" />
        <path d="M-20 226 C118 242, 226 148, 270 -24" stroke="#93C5FD" strokeOpacity="0.14" strokeWidth="0.95" />
      </g>
    </svg>
  );
}

export function LampungWelcomeScene() {
  const {
    props: { alt: _omitAlt, ...desktopBgImgProps },
  } = getImageProps({
    src: "/images/sigerscope-welcome-bg.webp",
    alt: "",
    width: 1376,
    height: 768,
    sizes: "100vw",
    priority: true,
    decoding: "async",
    className: "li-welcome-bg-img h-full w-full object-cover object-center",
  });

  void _omitAlt;

  return (
    <div aria-hidden="true" className="li-welcome-scene">
      {/* Layer 1: Native Sharp Teluk Lampung Golden Hour Photography (Zero Blur Filter & Zero Cursor Move) */}
      <div className="li-welcome-bg-stage">
        <picture className="block h-full w-full">
          <source
            media="(max-width: 767px), (max-width: 1023px) and (orientation: portrait)"
            type="image/avif"
            srcSet="/images/sigerscope-welcome-bg-mobile.avif"
            sizes="100vw"
          />
          <source
            media="(max-width: 767px), (max-width: 1023px) and (orientation: portrait)"
            type="image/webp"
            srcSet="/images/sigerscope-welcome-bg-mobile.webp"
            sizes="100vw"
          />
          <source
            media="(min-width: 768px)"
            type="image/avif"
            srcSet="/images/sigerscope-welcome-bg-desktop.avif"
            sizes="100vw"
          />
          <source
            media="(min-width: 768px)"
            type="image/webp"
            srcSet="/images/sigerscope-welcome-bg-desktop.webp"
            sizes="100vw"
          />
          <img {...desktopBgImgProps} alt="" fetchPriority="high" />
        </picture>
      </div>

      {/* Layer 2: Subtle Controlled Eastern Horizon Glow */}
      <div className="li-welcome-sun-horizon" />
      <div className="li-welcome-light-rays" />

      {/* Layer 3: Edge Topographic Contours & Bay Shimmer */}
      <div className="li-welcome-topo-layer" data-testid="welcome-topo-layer">
        <div className="li-welcome-topo-corner li-welcome-topo-tl">
          <TopographicCornerArcs corner="tl" />
        </div>
        <div className="li-welcome-topo-corner li-welcome-topo-br">
          <TopographicCornerArcs corner="br" />
        </div>
      </div>

      {/* Layer 4: Coastal Geographic Data Nodes (Desktop Landscape vs Portrait Screens) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="li-welcome-geo-nodes-svg li-welcome-geo-landscape"
        data-testid="welcome-geo-nodes-desktop"
      >
        <path
          d="M112 618 C148 612, 174 598, 196 590 C238 574, 274 548, 282 526 C288 508, 260 496, 244 484 C290 462, 344 450, 406 438 C478 424, 548 420, 618 416"
          stroke="#93C5FD"
          strokeOpacity="0.34"
          strokeWidth="1.05"
          strokeDasharray="3.5 5.5"
        />
        <path
          d="M196 590 Q328 548 618 416"
          stroke="#F8C846"
          strokeOpacity="0.16"
          strokeWidth="0.9"
          strokeDasharray="2 6"
        />
        {DESKTOP_COAST_NODES.map((node, idx) => (
          <g key={idx}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="7.5"
              stroke={node.accent === "gold" ? "#F8C846" : "#93C5FD"}
              strokeOpacity="0.48"
              strokeWidth="1"
              className="li-welcome-geo-node-ring"
              style={{ animationDelay: node.delay, animationDuration: node.dur }}
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r="2.4"
              fill={node.accent === "gold" ? "#FDE68A" : "#DCEFFF"}
              fillOpacity="0.88"
            />
          </g>
        ))}

        {/* Calm Eastern Horizon Water Glints */}
        <g className="li-welcome-water-a" stroke="#FFE7B4" strokeLinecap="round">
          <line x1="1185" y1="538" x2="1310" y2="538" strokeOpacity="0.26" strokeWidth="1.4" />
          <line x1="1205" y1="552" x2="1330" y2="552" strokeOpacity="0.18" strokeWidth="1.2" />
        </g>
      </svg>

      <svg
        viewBox="0 0 768 1365"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="li-welcome-geo-nodes-svg li-welcome-geo-portrait"
        data-testid="welcome-geo-nodes-mobile"
      >
        <path
          d="M58 846 C90 836, 108 824, 122 814 C144 794, 152 776, 148 762 C142 736, 112 716, 120 696 C134 670, 174 654, 226 642"
          stroke="#93C5FD"
          strokeOpacity="0.34"
          strokeWidth="1.1"
          strokeDasharray="3.5 5.5"
        />
        {MOBILE_COAST_NODES.map((node, idx) => (
          <g key={idx}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="8.5"
              stroke={node.accent === "gold" ? "#F8C846" : "#93C5FD"}
              strokeOpacity="0.46"
              strokeWidth="1"
              className="li-welcome-geo-node-ring"
              style={{ animationDelay: node.delay, animationDuration: node.dur }}
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r="2.6"
              fill={node.accent === "gold" ? "#FDE68A" : "#DCEFFF"}
              fillOpacity="0.88"
            />
          </g>
        ))}
      </svg>

      {/* Layer 5: Sparse Coastal Birds Across Open Twilight Sky */}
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
                fill="#0A2042"
                fillOpacity={b.opacity}
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Layer 6: Controlled Top/Bottom Edge Contrast Scrim Preserving Clear Teluk Lampung Center */}
      <div className="li-welcome-vignette" />
    </div>
  );
}
