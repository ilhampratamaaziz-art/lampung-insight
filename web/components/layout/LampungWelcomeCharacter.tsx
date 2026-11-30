/**
 * Custom layered SVG illustration of a Lampung woman wearing traditional
 * Lampung Siger (lekuk sembilan) and Kain Tapis adat attire, waving warmly.
 *
 * Articulated motion hierarchy (pure GPU-friendly SVG transforms):
 * - `.li-welcome-body-sway`: subtle breathing & torso counter-sway
 * - `.li-welcome-head-group`: gentle welcoming head tilt + Siger crown
 * - `.li-welcome-eyes-blink`: natural eye blink
 * - `.li-welcome-wave-arm`: shoulder-pivoted upper arm raise & sway
 * - `.li-welcome-wave-forearm`: elbow-pivoted forearm wave
 * - `.li-welcome-wave-hand`: wrist-pivoted palm/fingers follow-through
 * - `.li-welcome-tapis-sway`: subtle secondary fabric motion
 */
export function LampungWelcomeCharacter({
  className = "",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      viewBox="0 0 320 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustrasi perempuan Lampung mengenakan Siger dan pakaian adat Tapis sedang melambaikan tangan"
      className={className}
    >
      <defs>
        {/* Authentic Lampung Gold Siger Metallic Gradients */}
        <linearGradient id="liSigerGold" x1="64" y1="24" x2="256" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="32%" stopColor="#F3CA7A" />
          <stop offset="68%" stopColor="#D69A37" />
          <stop offset="100%" stopColor="#9A620D" />
        </linearGradient>
        <linearGradient id="liSigerInnerGold" x1="160" y1="36" x2="160" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B87A18" />
          <stop offset="100%" stopColor="#6D4204" />
        </linearGradient>
        {/* Warm Indonesian Skin Tone */}
        <linearGradient id="liSkinTone" x1="120" y1="100" x2="195" y2="205" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5C9A8" />
          <stop offset="100%" stopColor="#E4AC84" />
        </linearGradient>
        {/* Lampung Adat Navy Velvet Kebaya */}
        <linearGradient id="liAdatNavy" x1="160" y1="184" x2="160" y2="332" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#174A78" />
          <stop offset="55%" stopColor="#102B4E" />
          <stop offset="100%" stopColor="#091B33" />
        </linearGradient>
        {/* Traditional Lampung Kain Tapis Maroon Sash */}
        <linearGradient id="liTapisMaroon" x1="92" y1="204" x2="224" y2="328" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8F2233" />
          <stop offset="55%" stopColor="#6E1624" />
          <stop offset="100%" stopColor="#4A0D17" />
        </linearGradient>
        <radialGradient id="liBackHalo" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#FFF0B8" stopOpacity="0.46" />
          <stop offset="52%" stopColor="#F3CA7A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#EAF2F9" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Luminous Aura Behind Character */}
      <circle cx="160" cy="166" r="146" fill="url(#liBackHalo)" />
      <circle
        cx="160"
        cy="166"
        r="128"
        stroke="#D69A37"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="5 5"
      />

      {/* Articulated Upper Body with Subtle Breathing & Counter-Sway */}
      <g className="li-welcome-body-sway">
        {/* ================================================================
            ARTICULATED WAVING RIGHT ARM (Shoulder -> Elbow -> Wrist)
           ================================================================ */}
        <g className="li-welcome-wave-arm">
          {/* Upper sleeve (navy kebaya + gold cuff piping) */}
          <path
            d="M204 202 C226 202, 246 192, 256 172 L240 160 C231 176, 214 184, 195 188 Z"
            fill="url(#liAdatNavy)"
            stroke="#D69A37"
            strokeWidth="1.8"
          />
          {/* Elbow-pivoted Forearm */}
          <g className="li-welcome-wave-forearm">
            <path
              d="M244 168 C256 154, 266 138, 272 124 L286 130 C279 148, 269 164, 255 177 Z"
              fill="url(#liSkinTone)"
            />
            {/* Gold Gelang Kano / Lampung Bracelet */}
            <rect
              x="263"
              y="130"
              width="16"
              height="6.5"
              rx="2.5"
              transform="rotate(24 271 133)"
              fill="url(#liSigerGold)"
              stroke="#8F5A0B"
              strokeWidth="0.9"
            />
            {/* Wrist-pivoted Open Waving Hand (secondary follow-through) */}
            <g className="li-welcome-wave-hand">
              <path
                d="M271 125
                   C270 116, 268 107, 271 104 C274 102, 277 109, 277 114
                   C279 105, 281 96, 284 96 C287 97, 286 106, 284 113
                   C287 105, 290 98, 293 99 C296 101, 293 109, 290 116
                   C294 110, 297 105, 299 107 C301 110, 296 117, 292 123
                   C297 122, 301 122, 300 126 C299 130, 292 134, 285 134
                   C279 134, 273 130, 271 125 Z"
                fill="url(#liSkinTone)"
                stroke="#C98D67"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Torso & Kebaya Adat Lampung */}
        <path
          d="M96 334 L106 220 C109 196, 128 186, 146 184 L174 184 C194 186, 211 196, 214 220 L224 334 Z"
          fill="url(#liAdatNavy)"
        />

        {/* Kebaya Gold Center Lace & Embroidery Trim */}
        <path
          d="M146 184 L160 222 L174 184"
          fill="none"
          stroke="url(#liSigerGold)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <line x1="160" y1="222" x2="160" y2="334" stroke="#F3CA7A" strokeWidth="1.6" strokeDasharray="3 3" />

        {/* Kain Tapis Lampung Diagonal Selendang with Subtle Fabric Secondary Motion */}
        <g className="li-welcome-tapis-sway">
          <path
            d="M114 195 L136 186 L216 296 L218 334 L182 334 L104 228 Z"
            fill="url(#liTapisMaroon)"
            stroke="url(#liSigerGold)"
            strokeWidth="2.2"
          />
          <path d="M122 192 L205 306" stroke="#F3CA7A" strokeWidth="1.4" strokeOpacity="0.85" />
          <path d="M112 208 L194 324" stroke="#D69A37" strokeWidth="1.4" strokeOpacity="0.85" />
          <path
            d="M124 214 L132 210 L134 220 L142 216 L144 226 L152 222 L154 232 L162 228 L164 238 L172 234 L174 244 L182 240 L184 250 L192 246 L194 256 L202 252"
            fill="none"
            stroke="#F6D88C"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Traditional Lampung Layered Necklace (Kalung Papan Jajar / Buah Jukum) */}
        <path
          d="M132 188 Q160 212 188 188"
          fill="none"
          stroke="url(#liSigerGold)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M124 196 Q160 228 196 196"
          fill="none"
          stroke="url(#liSigerGold)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {[138, 148, 160, 172, 182].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy={209 + (i === 2 ? 4 : i === 1 || i === 3 ? 2 : -1)}
            r={i === 2 ? 4 : 3}
            fill="#FFF0B8"
            stroke="#9A620D"
            strokeWidth="1"
          />
        ))}

        {/* Left Arm Gracefully Resting */}
        <path
          d="M107 206 C92 228, 92 260, 108 282 L134 294 L140 278 L119 266 C113 250, 114 230, 121 214 Z"
          fill="url(#liAdatNavy)"
          stroke="#D69A37"
          strokeWidth="1.5"
        />
        <ellipse cx="141" cy="287" rx="9" ry="7" fill="url(#liSkinTone)" />

        {/* Neck & Collar Shadow */}
        <path d="M145 162 L145 194 L175 194 L175 162 Z" fill="url(#liSkinTone)" />
        <path d="M145 168 Q160 176 175 168 L175 162 L145 162 Z" fill="#C98D67" fillOpacity="0.45" />

        {/* ================================================================
            HEAD, EXPRESSIVE FACE & AUTHENTIC SIGER (GENTLE NATURAL TILT)
           ================================================================ */}
        <g className="li-welcome-head-group">
          {/* Sanggul (Traditional Hair Bun) + Jasmine Accent */}
          <ellipse cx="160" cy="108" rx="46" ry="36" fill="#1C1B22" />
          <circle cx="114" cy="112" r="14" fill="#17161C" />
          <circle cx="206" cy="112" r="14" fill="#17161C" />
          <g transform="translate(203, 108)">
            <circle cx="0" cy="-6" r="4.5" fill="#FFFFFF" />
            <circle cx="6" cy="-1" r="4.5" fill="#FFFFFF" />
            <circle cx="3" cy="6" r="4.5" fill="#FFFFFF" />
            <circle cx="-5" cy="4" r="4.5" fill="#FFFFFF" />
            <circle cx="-5" cy="-3" r="4.5" fill="#FFFFFF" />
            <circle cx="0" cy="0" r="2.6" fill="#F3CA7A" />
          </g>

          {/* Hair Forehead Framing */}
          <path
            d="M120 120 C122 92, 198 92, 200 120 C192 108, 174 104, 160 107 C146 104, 128 108, 120 120 Z"
            fill="#1E1D24"
          />

          {/* Head / Friendly Face */}
          <path
            d="M124 118 C124 94, 196 94, 196 118 C198 148, 182 172, 160 174 C138 172, 122 148, 124 118 Z"
            fill="url(#liSkinTone)"
          />
          {/* Ears + Gold Subang Lampung Earrings */}
          <ellipse cx="122" cy="138" rx="4.5" ry="8" fill="#E8B28B" />
          <ellipse cx="198" cy="138" rx="4.5" ry="8" fill="#E8B28B" />
          <circle cx="121" cy="147" r="4.5" fill="url(#liSigerGold)" stroke="#8F5A0B" strokeWidth="0.9" />
          <circle cx="199" cy="147" r="4.5" fill="url(#liSigerGold)" stroke="#8F5A0B" strokeWidth="0.9" />

          {/* Eyebrows */}
          <path d="M135 123 Q143 119 151 122" stroke="#2D201A" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M169 122 Q177 119 185 123" stroke="#2D201A" strokeWidth="2.1" strokeLinecap="round" />

          {/* Eyes with Natural Blink */}
          <g className="li-welcome-eyes-blink">
            <ellipse cx="143" cy="132" rx="4.2" ry="4.6" fill="#1F1916" />
            <ellipse cx="177" cy="132" rx="4.2" ry="4.6" fill="#1F1916" />
            <circle cx="144.4" cy="130.5" r="1.4" fill="#FFFFFF" />
            <circle cx="178.4" cy="130.5" r="1.4" fill="#FFFFFF" />
          </g>

          {/* Soft Nose */}
          <path d="M160 132 C161 139, 162 143, 158 145" stroke="#C58862" strokeWidth="1.6" strokeLinecap="round" />
          {/* Warm Blush */}
          <ellipse cx="136" cy="143" rx="7" ry="3.8" fill="#E68A7C" fillOpacity="0.28" />
          <ellipse cx="184" cy="143" rx="7" ry="3.8" fill="#E68A7C" fillOpacity="0.28" />
          {/* Welcoming Smile */}
          <path
            d="M148 153 Q160 163 172 153"
            fill="#FFF9F5"
            stroke="#B4574E"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* AUTHENTIC SIGER LAMPUNG (LEKUK SEMBILAN / 9-PEAK CROWN) */}
          <g>
            <path
              d="M160 22
                 L167 48
                 C171 48, 176 41, 180 34
                 L185 56
                 C190 56, 196 49, 202 43
                 L205 64
                 C212 64, 219 57, 227 52
                 L226 75
                 C235 76, 245 70, 254 64
                 C252 84, 238 98, 212 104
                 C196 108, 178 103, 160 95
                 C142 103, 124 108, 108 104
                 C82 98, 68 84, 66 64
                 C75 70, 85 76, 94 75
                 L93 52
                 C101 57, 108 64, 115 64
                 L118 43
                 C124 49, 130 56, 135 56
                 L140 34
                 C144 41, 149 48, 153 48
                 Z"
              fill="url(#liSigerGold)"
              stroke="#8A5708"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M84 82 C106 94, 134 94, 160 79 C186 94, 214 94, 236 82"
              fill="none"
              stroke="url(#liSigerInnerGold)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M106 72 C126 82, 144 82, 160 66 C176 82, 194 82, 214 72"
              fill="none"
              stroke="#FFF3C4"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />
            <path
              d="M122 103 Q160 118 198 103 Q160 95 122 103 Z"
              fill="url(#liSigerGold)"
              stroke="#8A5708"
              strokeWidth="1.2"
            />
            <circle cx="160" cy="70" r="5" fill="#FFF3C4" stroke="#8A5708" strokeWidth="1.2" />
            <circle cx="160" cy="70" r="2.2" fill="#8F2233" />
            <circle cx="160" cy="105" r="4.2" fill="#8F2233" stroke="#FFF3C4" strokeWidth="1.2" />
            {[
              [160, 22],
              [180, 34],
              [202, 43],
              [227, 52],
              [254, 64],
              [140, 34],
              [118, 43],
              [93, 52],
              [66, 64],
            ].map(([cx, cy]) => (
              <circle
                key={`${cx}-${cy}`}
                cx={cx}
                cy={cy}
                r="2.4"
                fill="#FFF3C4"
                stroke="#8A5708"
                strokeWidth="0.9"
              />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}
