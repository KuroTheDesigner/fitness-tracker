import { memo, useCallback, useId, useState } from 'react'
import { cn } from '@/lib/utils'
import './motifs.css'

const tapVibrate = () => {
  try {
    navigator.vibrate?.(10)
  } catch {
    // Ignore when unavailable
  }
}

/**
 * Crops an animated sub-layer SVG tightly to its [x, y, w, h] region within
 * the 220x220 motif canvas so GPU textures are 75-97% smaller with 0px drift.
 */
const cropBox = (x, y, w, h, ox = 0, oy = 0, pw = 220, ph = 220) => ({
  viewBox: `${x} ${y} ${w} ${h}`,
  style: {
    left: `${((x - ox) / pw) * 100}%`,
    top: `${((y - oy) / ph) * 100}%`,
    width: `${(w / pw) * 100}%`,
    height: `${(h / ph) * 100}%`,
  },
})

const boxStyle = (x, y, w, h) => ({
  left: `${(x / 220) * 100}%`,
  top: `${(y / 220) * 100}%`,
  width: `${(w / 220) * 100}%`,
  height: `${(h / 220) * 100}%`,
})

function MotifShell({ motif, state = 'idle', size = 84, interactive = false, label, className, children }) {
  const [pulsing, setPulsing] = useState(false)
  const trigger = useCallback(() => {
    if (!interactive) return
    tapVibrate()
    setPulsing(false)
    requestAnimationFrame(() => setPulsing(true))
  }, [interactive])

  return (
    <span
      className={cn('vm-host', pulsing && 'is-pulsing', className)}
      data-motif={motif}
      data-state={state}
      data-interactive={interactive ? 'true' : undefined}
      style={{ width: size, height: size }}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
      onClick={interactive ? trigger : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                trigger()
              }
            }
          : undefined
      }
      onAnimationEnd={(e) => {
        if (e.animationName === 'vm-ripple-out') setPulsing(false)
      }}
    >
      {interactive && <span className="vm-ripple" aria-hidden="true" />}
      <span className="vm-stage">{children}</span>
    </span>
  )
}

/**
 * VOLT-V — The Kinetic Spark Companion (Soul, Vitality, Fuel & Rest)
 */
export const VoltV = memo(function VoltV({ state = 'idle', size = 96, interactive = false, className, label }) {
  const p = useId().replace(/:/g, '')
  const isActive = state === 'active' || state === 'max'
  const isRest = state === 'rest'
  const isPr = state === 'pr'
  const isIdle = !isActive && !isRest && !isPr

  const bodyBox = cropBox(42, 50, 136, 120)
  const bodyInnerBox = cropBox(42, 50, 136, 120, 42, 50, 136, 120)

  const bodySvg = (
    <svg
      className={cn('vm-layer', !isIdle && 'vm-volt-body')}
      viewBox={isIdle ? bodyInnerBox.viewBox : bodyBox.viewBox}
      style={isIdle ? bodyInnerBox.style : bodyBox.style}
      fill="none"
    >
      <defs>
        <linearGradient id={`${p}wL`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" style={{ stopColor: 'var(--m-accent-bright)' }} />
          <stop offset="45%" style={{ stopColor: 'var(--m-accent)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--m-accent-mid)' }} />
        </linearGradient>
        <linearGradient id={`${p}wR`} x1="85%" y1="10%" x2="15%" y2="90%">
          <stop offset="0%" style={{ stopColor: 'var(--m-accent)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--m-accent-deep)' }} />
        </linearGradient>
        <linearGradient id={`${p}vis`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#0e1614" />
          <stop offset="100%" stopColor="#050807" />
        </linearGradient>
      </defs>

      <path
        d="M46 64 L82 54 L110 120 L138 54 L174 64 L126 154 C118 166 102 166 94 154 Z"
        fill="none"
        stroke="var(--m-accent)"
        strokeWidth="6"
        strokeLinejoin="round"
        opacity="0.18"
      />
      <path
        d="M46 64 L82 54 L110 120 L138 54 L174 64 L126 154 C118 166 102 166 94 154 Z"
        fill={`url(#${p}wL)`}
        stroke="var(--m-accent-bright)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M110 120 L138 54 L174 64 L126 154 C121 162 115 164 110 164 Z"
        fill={`url(#${p}wR)`}
        opacity="0.72"
      />
      {/* Crisp origami wing bevels */}
      <path d="M51 66 L81 58 L98 99 L78 88 Z" fill="#ffffff" opacity="0.16" />
      <path d="M169 66 L139 58 L122 99 L142 88 Z" fill="#06120c" opacity="0.22" />
      <path d="M74 72 L110 144 L146 72 L134 68 L110 122 L86 68 Z" fill="#06120c" opacity="0.34" />

      <path
        d="M68 78 L152 78 L138 118 C134 126 124 130 110 130 C96 130 86 126 82 118 Z"
        fill={`url(#${p}vis)`}
        stroke="#23332d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M76 82 L116 82 L94 102 L72 95 Z" fill="#ffffff" opacity="0.06" />

      {isActive && (
        <g>
          <path d="M82 92 L104 103 L86 109 Z" fill="none" stroke="var(--m-accent)" strokeWidth="4" opacity="0.28" />
          <path d="M138 92 L116 103 L134 109 Z" fill="none" stroke="var(--m-accent)" strokeWidth="4" opacity="0.28" />
          <path d="M82 92 L104 103 L86 109 Z" fill="var(--m-accent-bright)" />
          <path d="M138 92 L116 103 L134 109 Z" fill="var(--m-accent-bright)" />
        </g>
      )}
      {isRest && (
        <g strokeLinecap="round">
          <path d="M85 103 Q94 111 103 103" stroke="var(--m-accent)" strokeWidth="6" opacity="0.24" />
          <path d="M117 103 Q126 111 135 103" stroke="var(--m-accent)" strokeWidth="6" opacity="0.24" />
          <path d="M85 103 Q94 111 103 103" stroke="var(--m-accent-bright)" strokeWidth="3.2" />
          <path d="M117 103 Q126 111 135 103" stroke="var(--m-accent-bright)" strokeWidth="3.2" />
        </g>
      )}
      {isPr && (
        <g>
          <path
            d="M93 91 L96 99 L104 101 L96 104 L93 112 L90 104 L82 101 L90 99 Z"
            fill="none"
            stroke="var(--m-accent)"
            strokeWidth="3.5"
            opacity="0.3"
          />
          <path
            d="M127 91 L130 99 L138 101 L130 104 L127 112 L124 104 L116 101 L124 99 Z"
            fill="none"
            stroke="var(--m-accent)"
            strokeWidth="3.5"
            opacity="0.3"
          />
          <path d="M93 91 L96 99 L104 101 L96 104 L93 112 L90 104 L82 101 L90 99 Z" fill="var(--m-accent-bright)" />
          <path
            d="M127 91 L130 99 L138 101 L130 104 L127 112 L124 104 L116 101 L124 99 Z"
            fill="var(--m-accent-bright)"
          />
        </g>
      )}
    </svg>
  )

  return (
    <MotifShell motif="volt" state={state} size={size} interactive={interactive} className={className} label={label}>
      <span className="vm-aura" aria-hidden="true" />

      {/* Ground shadow (static, cropped tight) */}
      <svg className="vm-layer" {...cropBox(74, 184, 72, 16)} fill="none">
        <ellipse cx="110" cy="192" rx="34" ry="6" fill="var(--m-accent)" opacity="0.2" />
      </svg>

      {/* Flickering thruster chevron layer (cropped tight: 40x28) */}
      <svg className="vm-layer vm-volt-thruster" {...cropBox(90, 160, 40, 28)} fill="none">
        <path
          d="M97 166 L110 177 L123 166"
          stroke="var(--m-accent)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.24"
        />
        <path
          d="M97 166 L110 177 L123 166"
          stroke="var(--m-accent)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M103 176 L110 182 L117 176"
          stroke="var(--m-accent-bright)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.82"
        />
      </svg>

      {/* Bobbing PR crown layer (cropped tight: 64x32) */}
      {isPr && (
        <svg className="vm-layer vm-volt-crown" {...cropBox(78, 22, 64, 32)} fill="none">
          <path
            d="M84 48 L92 28 L110 38 L128 28 L136 48 Z"
            fill="none"
            stroke="var(--m-accent)"
            strokeWidth="7"
            strokeLinejoin="round"
            opacity="0.26"
          />
          <path
            d="M84 48 L92 28 L110 38 L128 28 L136 48 Z"
            fill="var(--m-accent)"
            stroke="var(--m-accent-bright)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Flickering charge sparks layer (cropped tight: 160x84) */}
      {(isActive || isPr) && (
        <svg className="vm-layer vm-volt-sparks" {...cropBox(30, 20, 160, 84)} fill="none">
          <g stroke="var(--m-accent)" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.26">
            <path d="M36 74 L48 80 L41 90 L55 96" />
            <path d="M184 74 L172 80 L179 90 L165 96" />
            <path d="M110 26 L110 38" />
          </g>
          <g stroke="var(--m-accent-bright)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M36 74 L48 80 L41 90 L55 96" />
            <path d="M184 74 L172 80 L179 90 L165 96" />
            <path d="M110 26 L110 38" />
          </g>
        </svg>
      )}

      {/* Rising floating Z z layer (rest) */}
      {isRest && (
        <span className="vm-volt-zzz" style={{ fontSize: Math.max(9, Math.round(size * 0.085)) }} aria-hidden="true">
          <span>Z</span>
          <span className="vm-volt-z-sm">z</span>
        </span>
      )}

      {/* Floating body (wraps independent eye-blink layer only on idle) */}
      {isIdle ? (
        <span className="vm-layer vm-volt-body" style={boxStyle(42, 50, 136, 120)}>
          {bodySvg}
          <svg className="vm-layer vm-volt-eyes-idle" {...cropBox(80, 92, 60, 22, 42, 50, 136, 120)} fill="none">
            <path d="M84 95 L102 99 L98 110 L86 108 Z" fill="none" stroke="var(--m-accent)" strokeWidth="4" strokeLinejoin="round" opacity="0.28" />
            <path d="M136 95 L118 99 L122 110 L134 108 Z" fill="none" stroke="var(--m-accent)" strokeWidth="4" strokeLinejoin="round" opacity="0.28" />
            <path d="M84 95 L102 99 L98 110 L86 108 Z" fill="var(--m-accent-bright)" />
            <path d="M136 95 L118 99 L122 110 L134 108 Z" fill="var(--m-accent-bright)" />
          </svg>
        </span>
      ) : (
        bodySvg
      )}
    </MotifShell>
  )
})

/**
 * VIG-01 — The Iron Spotter Mecha Companion (Training, Heavy Iron & Effort)
 */
export const Vig01 = memo(function Vig01({
  state = 'idle',
  size = 96,
  charge = 0.72,
  interactive = false,
  className,
  label,
}) {
  const p = useId().replace(/:/g, '')
  const barWidth = Math.max(6, Math.min(40, Math.round(40 * Math.max(0, Math.min(1, charge)))))
  const isActive = state === 'active' || state === 'max'
  const isRest = state === 'rest'
  const isPr = state === 'pr'
  const isIdle = !isActive && !isRest && !isPr

  return (
    <MotifShell motif="bot" state={state} size={size} interactive={interactive} className={className} label={label}>
      <span className="vm-aura" aria-hidden="true" />

      {/* Ground shadow (static, cropped tight) */}
      <svg className="vm-layer" {...cropBox(70, 182, 80, 16)} fill="none">
        <ellipse cx="110" cy="190" rx="38" ry="6" fill="var(--m-accent)" opacity="0.18" />
      </svg>

      {/* Twinkling PR stars layer (cropped tight: 172x30) */}
      {isPr && (
        <svg className="vm-layer vm-bot-stars" {...cropBox(24, 48, 172, 30)} fill="none">
          <g fill="none" stroke="var(--m-accent)" strokeWidth="4" strokeLinejoin="round" opacity="0.28">
            <path d="M40 52 L43 60 L51 62 L43 65 L40 73 L37 65 L29 62 L37 60 Z" />
            <path d="M180 52 L183 60 L191 62 L183 65 L180 73 L177 65 L169 62 L177 60 Z" />
          </g>
          <g fill="var(--m-accent-bright)">
            <path d="M40 52 L43 60 L51 62 L43 65 L40 73 L37 65 L29 62 L37 60 Z" />
            <path d="M180 52 L183 60 L191 62 L183 65 L180 73 L177 65 L169 62 L177 60 Z" />
          </g>
        </svg>
      )}

      {/* Breathing chassis wrapper (cropped to 100x126: antenna through feet) */}
      <span className="vm-layer vm-bot-body" style={boxStyle(60, 50, 100, 126)}>
        <svg className="vm-layer" {...cropBox(60, 70, 100, 106, 60, 50, 100, 126)} fill="none">
          <defs>
            <linearGradient id={`${p}ch`} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#2c3734" />
              <stop offset="50%" stopColor="#171e1c" />
              <stop offset="100%" stopColor="#0c100f" />
            </linearGradient>
          </defs>

          <rect
            x="64"
            y="74"
            width="92"
            height="82"
            rx="22"
            fill={`url(#${p}ch)`}
            stroke="#3e4f49"
            strokeWidth="2.2"
          />
          <circle cx="75" cy="85" r="2.2" fill="#4f635c" />
          <circle cx="145" cy="85" r="2.2" fill="#4f635c" />
          <circle cx="75" cy="145" r="2.2" fill="#4f635c" />
          <circle cx="145" cy="145" r="2.2" fill="#4f635c" />

          <rect x="76" y="92" width="68" height="38" rx="10" fill="#060908" stroke="#25332e" strokeWidth="1.8" />

          {isActive && (
            <g strokeLinecap="round" strokeLinejoin="round">
              <path d="M88 104 L100 111 L88 118" stroke="var(--m-accent)" strokeWidth="7" opacity="0.24" />
              <path d="M132 104 L120 111 L132 118" stroke="var(--m-accent)" strokeWidth="7" opacity="0.24" />
              <path d="M88 104 L100 111 L88 118" stroke="var(--m-accent-bright)" strokeWidth="3.5" />
              <path d="M132 104 L120 111 L132 118" stroke="var(--m-accent-bright)" strokeWidth="3.5" />
            </g>
          )}
          {isRest && (
            <g strokeLinecap="round">
              <line x1="87" y1="112" x2="101" y2="112" stroke="var(--m-accent)" strokeWidth="6.5" opacity="0.24" />
              <line x1="119" y1="112" x2="133" y2="112" stroke="var(--m-accent)" strokeWidth="6.5" opacity="0.24" />
              <line x1="87" y1="112" x2="101" y2="112" stroke="var(--m-accent-bright)" strokeWidth="3.5" />
              <line x1="119" y1="112" x2="133" y2="112" stroke="var(--m-accent-bright)" strokeWidth="3.5" />
            </g>
          )}
          {isPr && (
            <g fill="var(--m-accent-bright)">
              <path d="M95 102 L97.5 108.5 L104 111 L97.5 113.5 L95 120 L92.5 113.5 L86 111 L92.5 108.5 Z" />
              <path d="M125 102 L127.5 108.5 L134 111 L127.5 113.5 L125 120 L122.5 113.5 L116 111 L122.5 108.5 Z" />
            </g>
          )}

          <rect x="88" y="138" width="44" height="6" rx="3" fill="#0d1412" />
          <rect
            x="89"
            y="138.5"
            width={barWidth + 2}
            height="5"
            rx="2.5"
            fill="var(--m-accent)"
            opacity="0.3"
          />
          <rect x="90" y="139.5" width={barWidth} height="3" rx="1.5" fill="var(--m-accent-bright)" />

          <rect x="82" y="156" width="18" height="16" rx="6" fill="#1b2421" stroke="#34443e" strokeWidth="1.6" />
          <rect x="120" y="156" width="18" height="16" rx="6" fill="#1b2421" stroke="#34443e" strokeWidth="1.6" />
        </svg>

        {/* Pulsing antenna layer (cropped tight: 24x26) */}
        <svg className="vm-layer vm-bot-antenna" {...cropBox(98, 50, 24, 26, 60, 50, 100, 126)} fill="none">
          <path d="M104 72 L110 56 L116 72 Z" fill="none" stroke="var(--m-accent)" strokeWidth="5.5" strokeLinejoin="round" opacity="0.28" />
          <path d="M104 72 L110 56 L116 72 Z" fill="var(--m-accent)" />
        </svg>

        {/* Independent eye-blink layer on idle (cropped tight: 52x22) */}
        {isIdle && (
          <svg className="vm-layer vm-bot-face-idle" {...cropBox(84, 100, 52, 22, 60, 50, 100, 126)} fill="none">
            <rect x="88" y="103" width="14" height="16" rx="5" fill="var(--m-accent)" opacity="0.24" />
            <rect x="118" y="103" width="14" height="16" rx="5" fill="var(--m-accent)" opacity="0.24" />
            <rect x="89" y="104" width="12" height="14" rx="4" fill="var(--m-accent-bright)" />
            <rect x="119" y="104" width="12" height="14" rx="4" fill="var(--m-accent-bright)" />
          </svg>
        )}
      </span>

      {/* Independent overhead barbell pressing layer (cropped tight: 160x52) */}
      <svg className="vm-layer vm-bot-bar" {...cropBox(30, 58, 160, 52)} fill="none">
        <line x1="36" y1="84" x2="184" y2="84" stroke="#9ab0a8" strokeWidth="4.5" strokeLinecap="round" />
        <rect
          x="43"
          y="61"
          width="13"
          height="46"
          rx="4.5"
          fill="none"
          stroke="var(--m-accent)"
          strokeWidth="4"
          opacity="0.28"
        />
        <rect
          x="44"
          y="62"
          width="11"
          height="44"
          rx="3.5"
          fill="#17201d"
          stroke="var(--m-accent)"
          strokeWidth="2"
        />
        <rect x="33" y="68" width="8" height="32" rx="2.5" fill="#222f2b" stroke="#4f635c" strokeWidth="1.5" />
        <rect
          x="164"
          y="61"
          width="13"
          height="46"
          rx="4.5"
          fill="none"
          stroke="var(--m-accent)"
          strokeWidth="4"
          opacity="0.28"
        />
        <rect
          x="165"
          y="62"
          width="11"
          height="44"
          rx="3.5"
          fill="#17201d"
          stroke="var(--m-accent)"
          strokeWidth="2"
        />
        <rect x="179" y="68" width="8" height="32" rx="2.5" fill="#222f2b" stroke="#4f635c" strokeWidth="1.5" />
        <rect
          x="65"
          y="76"
          width="16"
          height="16"
          rx="5"
          fill="#24302c"
          stroke="var(--m-accent-bright)"
          strokeWidth="1.8"
        />
        <rect
          x="139"
          y="76"
          width="16"
          height="16"
          rx="5"
          fill="#24302c"
          stroke="var(--m-accent-bright)"
          strokeWidth="1.8"
        />
      </svg>
    </MotifShell>
  )
})

/**
 * APEX PRISM — Fractured Obsidian Relic (Mastery, Progress, PR & Profile)
 * Tightly cropped flat GPU-composited layers: full 4-layer independent shard drift
 * at hero sizes, streamlined 2-layer (pulsing core + floating obsidian frame) at compact badge sizes.
 */
export const ApexPrism = memo(function ApexPrism({
  state = 'idle',
  size = 96,
  interactive = false,
  className,
  label,
}) {
  const p = useId().replace(/:/g, '')
  const isCompact = size <= 48

  return (
    <MotifShell motif="prism" state={state} size={size} interactive={interactive} className={className} label={label}>
      <span className="vm-aura vm-aura-prism" aria-hidden="true" />

      {/* Pulsing central plasma core + crown apex (cropped tight: 72x128) */}
      <svg className="vm-layer vm-prism-core" {...cropBox(74, 24, 72, 128)} fill="none">
        <defs>
          <linearGradient id={`${p}cG`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent-bright)' }} />
            <stop offset="55%" style={{ stopColor: 'var(--m-accent)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent-mid)' }} />
          </linearGradient>
        </defs>
        <polygon points="110,54 143,100 110,148 77,100" fill="var(--m-accent)" opacity="0.24" />
        <polygon points="110,64 134,100 110,138 86,100" fill={`url(#${p}cG)`} />
        <polygon points="110,74 123,100 110,126 97,100" fill="#ffffff" opacity="0.48" />
        <polygon points="110,27 122,42 110,55 98,42" fill="var(--m-accent)" opacity="0.28" />
        <polygon points="110,32 117,42 110,50 103,42" fill="var(--m-accent-bright)" />
      </svg>

      {isCompact ? (
        <svg className="vm-layer vm-shard-frame" {...cropBox(44, 46, 132, 142)} fill="none">
          <defs>
            <linearGradient id={`${p}o1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#31403b" />
              <stop offset="45%" stopColor="#151c1a" />
              <stop offset="100%" stopColor="#090c0b" />
            </linearGradient>
            <linearGradient id={`${p}o2`} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#222e2a" />
              <stop offset="100%" stopColor="#080b0a" />
            </linearGradient>
          </defs>
          <polygon points="46,56 96,48 103,96 76,126" fill={`url(#${p}o1)`} stroke="var(--m-accent)" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="46,56 96,48 80,82" fill="#ffffff" opacity="0.08" />
          <polygon points="174,56 124,48 117,96 144,126" fill={`url(#${p}o2)`} stroke="var(--m-accent)" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="174,56 124,48 140,82" fill="#ffffff" opacity="0.06" />
          <polygon points="81,134 110,114 139,134 110,184" fill={`url(#${p}o1)`} stroke="var(--m-accent-bright)" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="110,114 139,134 110,184" fill="#000000" opacity="0.3" />
        </svg>
      ) : (
        <>
          {/* Left drifting obsidian shard (cropped tight: 62x84) */}
          <svg className="vm-layer vm-shard-l" {...cropBox(44, 46, 62, 84)} fill="none">
            <defs>
              <linearGradient id={`${p}o1`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#31403b" />
                <stop offset="45%" stopColor="#151c1a" />
                <stop offset="100%" stopColor="#090c0b" />
              </linearGradient>
            </defs>
            <polygon
              points="46,56 96,48 103,96 76,126"
              fill={`url(#${p}o1)`}
              stroke="var(--m-accent)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon points="46,56 96,48 80,82" fill="#ffffff" opacity="0.08" />
          </svg>

          {/* Right drifting obsidian shard (cropped tight: 62x84) */}
          <svg className="vm-layer vm-shard-r" {...cropBox(114, 46, 62, 84)} fill="none">
            <defs>
              <linearGradient id={`${p}o2`} x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#222e2a" />
                <stop offset="100%" stopColor="#080b0a" />
              </linearGradient>
            </defs>
            <polygon
              points="174,56 124,48 117,96 144,126"
              fill={`url(#${p}o2)`}
              stroke="var(--m-accent)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon points="174,56 124,48 140,82" fill="#ffffff" opacity="0.06" />
          </svg>

          {/* Bottom drifting obsidian shard (cropped tight: 64x76) */}
          <svg className="vm-layer vm-shard-b" {...cropBox(78, 112, 64, 76)} fill="none">
            <defs>
              <linearGradient id={`${p}o1b`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#31403b" />
                <stop offset="45%" stopColor="#151c1a" />
                <stop offset="100%" stopColor="#090c0b" />
              </linearGradient>
            </defs>
            <polygon
              points="81,134 110,114 139,134 110,184"
              fill={`url(#${p}o1b)`}
              stroke="var(--m-accent-bright)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon points="110,114 139,134 110,184" fill="#000000" opacity="0.3" />
          </svg>
        </>
      )}
    </MotifShell>
  )
})

/**
 * VOLT-HEART — Armored Biomechanical Core (Rest Timer, Active Engine & Summary)
 */
export const VoltHeart = memo(function VoltHeart({
  state = 'idle',
  size = 64,
  interactive = false,
  className,
  label,
}) {
  const p = useId().replace(/:/g, '')
  return (
    <MotifShell motif="heart" state={state} size={size} interactive={interactive} className={className} label={label}>
      <span className="vm-aura" aria-hidden="true" />

      {/* Expanding GPU-composited pulse ripple rings (cropped tight: 140x138) */}
      <svg className="vm-layer vm-heart-wave" {...cropBox(40, 42, 140, 138)} fill="none">
        <path
          d="M110 74 L142 46 L176 72 L166 118 L110 176 L54 118 L44 72 L78 46 Z"
          stroke="var(--m-accent)"
          strokeWidth="3.2"
          fill="none"
        />
      </svg>
      {size >= 36 && (
        <svg className="vm-layer vm-heart-wave vm-heart-wave-2" {...cropBox(40, 42, 140, 138)} fill="none">
          <path
            d="M110 74 L142 46 L176 72 L166 118 L110 176 L54 118 L44 72 L78 46 Z"
            stroke="var(--m-accent-bright)"
            strokeWidth="2.4"
            fill="none"
          />
        </svg>
      )}

      {/* Beating heart core layer (cropped tight: 132x124) */}
      <svg className="vm-layer vm-heart-body" {...cropBox(44, 48, 132, 124)} fill="none">
        <defs>
          <linearGradient id={`${p}aL`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#31403b" />
            <stop offset="55%" stopColor="#17201d" />
            <stop offset="100%" stopColor="#0b100e" />
          </linearGradient>
          <linearGradient id={`${p}aR`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#222d29" />
            <stop offset="100%" stopColor="#080b0a" />
          </linearGradient>
        </defs>

        <path
          d="M107 79 L78 52 L48 76 L58 114 L107 166 Z"
          fill={`url(#${p}aL)`}
          stroke="#3e514a"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M113 79 L142 52 L172 76 L162 114 L113 166 Z"
          fill={`url(#${p}aR)`}
          stroke="#34443e"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon points="78,52 104,76 62,84 48,76" fill="#ffffff" opacity="0.07" />
        <polygon points="142,52 172,76 158,84 116,76" fill="#ffffff" opacity="0.04" />

        <g stroke="var(--m-accent)" strokeLinecap="round" strokeLinejoin="round">
          <path d="M62 84 L96 106 L110 144 L124 106 L158 84" strokeWidth="7.5" opacity="0.24" />
          <path d="M62 84 L96 106 L110 144 L124 106 L158 84" strokeWidth="3.4" />
          <path d="M110 78 L110 168" stroke="var(--m-accent-bright)" strokeWidth="2.4" />
        </g>
        <polygon points="110,87 125,108 110,133 95,108" fill="var(--m-accent)" opacity="0.28" />
        <polygon points="110,92 121,108 110,128 99,108" fill="var(--m-accent-bright)" />
      </svg>
    </MotifShell>
  )
})

const PLATE_YS = [72, 90, 108, 126, 146, 164]
const PLATE_ORDER = [5, 4, 3, 2, 1, 0]

/**
 * PIN STACK — Sculptural Weight-Stack Column (Live Data Totem for Weekly Charge & Fuel)
 * `ratio` (0..1) controls how many of the 6 plates are lit & pinned.
 */
export const PinStack = memo(function PinStack({
  state = 'idle',
  ratio = 0.66,
  size = 84,
  interactive = false,
  className,
  label,
}) {
  const p = useId().replace(/:/g, '')
  const lit = Math.max(0, Math.min(6, Math.round(ratio * 6)))
  const liftedCount = Math.max(1, Math.min(6, lit || 1))
  const pinIdx = liftedCount - 1

  const renderPlate = (idx, isLit, isPinned, gradPrefix) => {
    const y = PLATE_YS[idx]
    const frontFill = isPinned ? '#13241c' : isLit ? '#14201b' : `url(#${gradPrefix}sF)`
    const topFill = isPinned ? '#1f382b' : isLit ? '#1e3028' : `url(#${gradPrefix}sT)`
    const frontStroke = isPinned ? 'var(--m-accent)' : isLit ? 'var(--m-accent-mid)' : '#2c3834'
    const topStroke = isPinned ? 'var(--m-accent-bright)' : isLit ? '#445851' : '#384742'
    return (
      <g key={idx}>
        <path
          d={`M52 ${y} L110 ${y + 12} L168 ${y} L168 ${y + 12} L110 ${y + 24} L52 ${y + 12} Z`}
          fill={frontFill}
          stroke={frontStroke}
          strokeWidth={isPinned ? 2 : 1.4}
        />
        <path
          d={`M52 ${y} L110 ${y - 11} L168 ${y} L110 ${y + 12} Z`}
          fill={topFill}
          stroke={topStroke}
          strokeWidth="1.2"
        />
        {idx === 0 && (
          <path
            d={`M90 ${y - 1} L110 ${y + 7} L130 ${y - 1}`}
            stroke={isLit ? 'var(--m-accent-bright)' : '#445851'}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>
    )
  }

  return (
    <MotifShell motif="stack" state={state} size={size} interactive={interactive} className={className} label={label}>
      <span className="vm-aura" aria-hidden="true" />

      {/* Static guide rails (cropped tight: 82x168) */}
      <svg className="vm-layer" {...cropBox(69, 24, 82, 168)} fill="none">
        <line x1="74" y1="28" x2="74" y2="188" stroke="#2c3834" strokeWidth="4" strokeLinecap="round" />
        <line x1="146" y1="28" x2="146" y2="188" stroke="#2c3834" strokeWidth="4" strokeLinecap="round" />
      </svg>

      {/* Breathing central energy beam layer (cropped ultra-tight: 20x180, padded for round caps) */}
      <svg className="vm-layer vm-stack-beam" {...cropBox(100, 16, 20, 180)} fill="none">
        <line x1="110" y1="24" x2="110" y2="188" stroke="var(--m-accent)" strokeWidth="12" strokeLinecap="round" opacity="0.24" />
        <line x1="110" y1="24" x2="110" y2="188" stroke="var(--m-accent)" strokeWidth="5" strokeLinecap="round" />
      </svg>

      {/* Stationary lower plates layer (cropped tight: 124x136) */}
      {liftedCount < 6 && (
        <svg className="vm-layer" {...cropBox(48, 56, 124, 136)} fill="none">
          <defs>
            <linearGradient id={`${p}bsT`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#35453f" />
              <stop offset="100%" stopColor="#1a2420" />
            </linearGradient>
            <linearGradient id={`${p}bsF`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#161f1c" />
              <stop offset="50%" stopColor="#222e2a" />
              <stop offset="100%" stopColor="#0f1513" />
            </linearGradient>
          </defs>
          {PLATE_ORDER.map((idx) => (idx >= liftedCount ? renderPlate(idx, false, false, `${p}b`) : null))}
        </svg>
      )}

      {/* Independently lifting upper plates + neon selector pin layer (cropped tight: 124x142) */}
      <svg className="vm-layer vm-stack-lift" {...cropBox(48, 56, 124, 142)} fill="none">
        {lit === 0 && (
          <defs>
            <linearGradient id={`${p}usT`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#35453f" />
              <stop offset="100%" stopColor="#1a2420" />
            </linearGradient>
            <linearGradient id={`${p}usF`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#161f1c" />
              <stop offset="50%" stopColor="#222e2a" />
              <stop offset="100%" stopColor="#0f1513" />
            </linearGradient>
          </defs>
        )}
        {PLATE_ORDER.map((idx) =>
          idx < liftedCount ? renderPlate(idx, lit > 0, idx === pinIdx && lit > 0, `${p}u`) : null,
        )}
        <g>
          {lit > 0 && <circle cx="110" cy={PLATE_YS[pinIdx] + 19} r="12" fill="var(--m-accent)" opacity="0.28" />}
          <rect x="106" y={PLATE_YS[pinIdx] + 12} width="8" height="14" rx="3" fill="var(--m-accent-bright)" />
          <circle
            cx="110"
            cy={PLATE_YS[pinIdx] + 19}
            r="7"
            fill={lit > 0 ? 'var(--m-accent)' : '#384742'}
            stroke="#07120c"
            strokeWidth="2"
          />
          <circle cx="110" cy={PLATE_YS[pinIdx] + 19} r="2.4" fill="#ffffff" />
        </g>
      </svg>
    </MotifShell>
  )
})

/**
 * PLASMA V — Sculpted Geometric Forge Flame (Brand Crest, Streak & Effort Blaze)
 */
export const PlasmaV = memo(function PlasmaV({
  state = 'idle',
  size = 44,
  interactive = false,
  className,
  label,
}) {
  const p = useId().replace(/:/g, '')
  const isRest = state === 'rest'
  const isMini = size <= 32
  const isCompact = size <= 42

  return (
    <MotifShell motif="plasma" state={state} size={size} interactive={interactive} className={className} label={label}>
      <span className="vm-aura vm-aura-plasma" aria-hidden="true" />

      {/* Planted forged crucible base (cropped tight: 82x22, painted first) */}
      <svg className="vm-layer" {...cropBox(69, 170, 82, 22)} fill="none">
        <path
          d="M72 174 L148 174 L136 188 L84 188 Z"
          fill="#18211e"
          stroke="#3c4d47"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="88" y1="181" x2="132" y2="181" stroke="var(--m-accent)" strokeWidth="7" strokeLinecap="round" opacity="0.26" />
        <line x1="88" y1="181" x2="132" y2="181" stroke="var(--m-accent)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {/* Rising HTML diamond ember particles (hidden on rest) */}
      {!isRest && !isMini && (
        <>
          <span className="vm-ember vm-ember-1" aria-hidden="true" />
          {!isCompact && (
            <>
              <span className="vm-ember vm-ember-2" aria-hidden="true" />
              <span className="vm-ember vm-ember-3" aria-hidden="true" />
            </>
          )}
        </>
      )}

      {isRest ? (
        /* Pilot flame on rest: single gently pulsing layer (cropped tight: 116x140) */
        <svg className="vm-layer vm-flame-outer" {...cropBox(52, 36, 116, 140)} fill="none">
          <defs>
            <linearGradient id={`${p}out`} x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" style={{ stopColor: 'var(--m-accent-deep)' }} />
              <stop offset="55%" style={{ stopColor: 'var(--m-accent-mid)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} />
            </linearGradient>
            <linearGradient id={`${p}mid`} x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" style={{ stopColor: 'var(--m-accent-mid)' }} />
              <stop offset="50%" style={{ stopColor: 'var(--m-accent)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--m-accent-bright)' }} />
            </linearGradient>
          </defs>
          <path
            d="M110 174 L60 132 L54 78 L88 104 L110 38 L132 104 L166 78 L160 132 Z"
            fill={`url(#${p}out)`}
            opacity="0.76"
          />
          <path d="M110 170 L72 134 L72 86 L98 116 L110 62 L122 116 L148 86 L148 134 Z" fill={`url(#${p}mid)`} />
          <path d="M90 108 L101 108 L110 134 L119 108 L130 108 L114 152 L106 152 Z" fill="#08100c" />
          <polygon points="110,126 115,142 110,156 105,142" fill="#ffffff" opacity="0.94" />
        </svg>
      ) : (
        <>
          {/* Outer flame layer (cropped tight: 116x140) */}
          <svg className="vm-layer vm-flame-outer" {...cropBox(52, 36, 116, 140)} fill="none">
            <defs>
              <linearGradient id={`${p}out`} x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" style={{ stopColor: 'var(--m-accent-deep)' }} />
                <stop offset="55%" style={{ stopColor: 'var(--m-accent-mid)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} />
              </linearGradient>
            </defs>
            <path
              d="M110 174 L60 132 L54 78 L88 104 L110 38 L132 104 L166 78 L160 132 Z"
              fill={`url(#${p}out)`}
              opacity="0.76"
            />
          </svg>

          {/* Counter-swaying inner flame tongue layer (cropped tight: 80x112) */}
          <svg className="vm-layer vm-flame-mid" {...cropBox(70, 60, 80, 112)} fill="none">
            <defs>
              <linearGradient id={`${p}mid`} x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" style={{ stopColor: 'var(--m-accent-mid)' }} />
                <stop offset="50%" style={{ stopColor: 'var(--m-accent)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--m-accent-bright)' }} />
              </linearGradient>
            </defs>
            <path d="M110 170 L72 134 L72 86 L98 116 L110 62 L122 116 L148 86 L148 134 Z" fill={`url(#${p}mid)`} />
            {isCompact && (
              <>
                <path d="M90 108 L101 108 L110 134 L119 108 L130 108 L114 152 L106 152 Z" fill="#08100c" />
                <polygon points="110,126 115,142 110,156 105,142" fill="#ffffff" opacity="0.94" />
              </>
            )}
          </svg>

          {/* Independent pulsing white-hot core layer (cropped tight: 44x52) */}
          {!isCompact && (
            <svg className="vm-layer vm-flame-core" {...cropBox(88, 106, 44, 52)} fill="none">
              <path d="M90 108 L101 108 L110 134 L119 108 L130 108 L114 152 L106 152 Z" fill="#08100c" />
              <polygon points="110,126 115,142 110,156 105,142" fill="#ffffff" opacity="0.94" />
            </svg>
          )}
        </>
      )}
    </MotifShell>
  )
})

const PR_COLORS = ['#ffd54b', '#00ff66', '#fff2a6', '#ff9657']

/**
 * DUO PR CELEBRATION — VIG-01 hoisting gold barbell + crowned Volt-V surging together
 */
export function DuoCelebration({ done, label = 'New Personal Best!' }) {
  return (
    <div className="duo-party" onAnimationEnd={(e) => e.target === e.currentTarget && done?.()}>
      {Array.from({ length: 18 }, (_, i) => (
        <i
          key={i}
          className="duo-party-shard"
          style={{
            '--angle': i * 20 + 'deg',
            '--dist': -(28 + (i % 4) * 7) + 'vw',
            background: PR_COLORS[i % 4],
          }}
        />
      ))}
      <div className="duo-party-stage">
        <div className="duo-party-pair">
          <VoltV state="pr" size={92} />
          <Vig01 state="pr" size={118} charge={1} />
        </div>
        <b className="duo-party-banner">{label}</b>
      </div>
    </div>
  )
}
