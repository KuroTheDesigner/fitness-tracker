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
      {children}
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

  return (
    <MotifShell motif="volt" state={state} size={size} interactive={interactive} className={className} label={label}>
      <svg className="vm-svg" viewBox="0 0 220 220" fill="none">
        <defs>
          <radialGradient id={`${p}au`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.24" />
            <stop offset="58%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.06" />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0" />
          </radialGradient>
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

        <circle cx="110" cy="108" r="82" fill={`url(#${p}au)`} />
        <ellipse cx="110" cy="192" rx="34" ry="6" fill="var(--m-accent)" opacity="0.18" />

        <g className="vm-volt-thruster">
          <path
            d="M97 166 L110 177 L123 166"
            stroke="var(--m-accent)"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.22"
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
            opacity="0.78"
          />
        </g>

        {isPr && (
          <g className="vm-volt-crown">
            <path
              d="M84 48 L92 28 L110 38 L128 28 L136 48 Z"
              fill="var(--m-accent)"
              stroke="var(--m-accent-bright)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
        )}

        {(isActive || isPr) && (
          <g
            className="vm-volt-sparks"
            stroke="var(--m-accent-bright)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M36 74 L48 80 L41 90 L55 96" />
            <path d="M184 74 L172 80 L179 90 L165 96" />
            <path d="M110 26 L110 38" />
          </g>
        )}

        {isRest && (
          <g className="vm-volt-zzz" fill="var(--m-accent-bright)" fontFamily="sans-serif" fontWeight="800">
            <text x="150" y="64" fontSize="16">
              Z
            </text>
            <text x="166" y="48" fontSize="12" opacity="0.75">
              z
            </text>
          </g>
        )}

        <g className="vm-volt-body">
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

          {isIdle && (
            <g className="vm-volt-eyes-idle">
              <path d="M84 95 L102 99 L98 110 L86 108 Z" fill="var(--m-accent-bright)" />
              <path d="M136 95 L118 99 L122 110 L134 108 Z" fill="var(--m-accent-bright)" />
            </g>
          )}
          {isActive && (
            <g className="vm-volt-eyes-active">
              <path d="M82 92 L104 103 L86 109 Z" fill="var(--m-accent-bright)" />
              <path d="M138 92 L116 103 L134 109 Z" fill="var(--m-accent-bright)" />
            </g>
          )}
          {isRest && (
            <g
              className="vm-volt-eyes-rest"
              stroke="var(--m-accent-bright)"
              strokeWidth="3.2"
              strokeLinecap="round"
            >
              <path d="M85 103 Q94 111 103 103" />
              <path d="M117 103 Q126 111 135 103" />
            </g>
          )}
          {isPr && (
            <g className="vm-volt-eyes-pr" fill="var(--m-accent-bright)">
              <path d="M93 91 L96 99 L104 101 L96 104 L93 112 L90 104 L82 101 L90 99 Z" />
              <path d="M127 91 L130 99 L138 101 L130 104 L127 112 L124 104 L116 101 L124 99 Z" />
            </g>
          )}
        </g>
      </svg>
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
      <svg className="vm-svg" viewBox="0 0 220 220" fill="none">
        <defs>
          <radialGradient id={`${p}au`} cx="50%" cy="52%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.2" />
            <stop offset="60%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.04" />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${p}ch`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#2c3734" />
            <stop offset="50%" stopColor="#171e1c" />
            <stop offset="100%" stopColor="#0c100f" />
          </linearGradient>
        </defs>

        <circle cx="110" cy="112" r="78" fill={`url(#${p}au)`} />
        <ellipse cx="110" cy="190" rx="38" ry="6" fill="var(--m-accent)" opacity="0.16" />

        {isPr && (
          <g className="vm-bot-stars" fill="var(--m-accent-bright)">
            <path d="M40 52 L43 60 L51 62 L43 65 L40 73 L37 65 L29 62 L37 60 Z" />
            <path d="M180 52 L183 60 L191 62 L183 65 L180 73 L177 65 L169 62 L177 60 Z" />
          </g>
        )}

        <g className="vm-bot-body">
          <path d="M104 72 L110 56 L116 72 Z" fill="var(--m-accent)" />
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

          {isIdle && (
            <g className="vm-bot-face-idle" fill="var(--m-accent-bright)">
              <rect x="89" y="104" width="12" height="14" rx="4" />
              <rect x="119" y="104" width="12" height="14" rx="4" />
            </g>
          )}
          {isActive && (
            <g
              className="vm-bot-face-active"
              stroke="var(--m-accent-bright)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M88 104 L100 111 L88 118" />
              <path d="M132 104 L120 111 L132 118" />
            </g>
          )}
          {isRest && (
            <g
              className="vm-bot-face-rest"
              stroke="var(--m-accent-bright)"
              strokeWidth="3.5"
              strokeLinecap="round"
            >
              <line x1="87" y1="112" x2="101" y2="112" />
              <line x1="119" y1="112" x2="133" y2="112" />
            </g>
          )}
          {isPr && (
            <g className="vm-bot-face-pr" fill="var(--m-accent-bright)">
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
            opacity="0.28"
          />
          <rect x="90" y="139.5" width={barWidth} height="3" rx="1.5" fill="var(--m-accent-bright)" />

          <rect x="82" y="156" width="18" height="16" rx="6" fill="#1b2421" stroke="#34443e" strokeWidth="1.6" />
          <rect x="120" y="156" width="18" height="16" rx="6" fill="#1b2421" stroke="#34443e" strokeWidth="1.6" />
        </g>

        <g className="vm-bot-bar">
          <line x1="36" y1="84" x2="184" y2="84" stroke="#9ab0a8" strokeWidth="4.5" strokeLinecap="round" />
          <rect
            x="43"
            y="61"
            width="13"
            height="46"
            rx="4.5"
            fill="none"
            stroke="var(--m-accent)"
            strokeWidth="3.5"
            opacity="0.24"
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
            strokeWidth="3.5"
            opacity="0.24"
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
        </g>
      </svg>
    </MotifShell>
  )
})

/**
 * APEX PRISM — Fractured Obsidian Relic (Mastery, Progress, PR & Profile)
 */
export const ApexPrism = memo(function ApexPrism({
  state = 'idle',
  size = 96,
  interactive = false,
  className,
  label,
}) {
  const p = useId().replace(/:/g, '')
  return (
    <MotifShell motif="prism" state={state} size={size} interactive={interactive} className={className} label={label}>
      <svg className="vm-svg" viewBox="0 0 220 220" fill="none">
        <defs>
          <radialGradient id={`${p}au`} cx="50%" cy="48%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.3" />
            <stop offset="55%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.08" />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${p}o1`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#31403b" />
            <stop offset="45%" stopColor="#151c1a" />
            <stop offset="100%" stopColor="#090c0b" />
          </linearGradient>
          <linearGradient id={`${p}o2`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#222e2a" />
            <stop offset="100%" stopColor="#080b0a" />
          </linearGradient>
          <linearGradient id={`${p}cG`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent-bright)' }} />
            <stop offset="55%" style={{ stopColor: 'var(--m-accent)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent-mid)' }} />
          </linearGradient>
        </defs>

        <circle cx="110" cy="108" r="78" fill={`url(#${p}au)`} />

        <g className="vm-prism-all">
          <g className="vm-prism-core">
            <polygon points="110,56 141,100 110,146 79,100" fill="var(--m-accent)" opacity="0.22" />
            <polygon points="110,64 134,100 110,138 86,100" fill={`url(#${p}cG)`} />
            <polygon points="110,74 123,100 110,126 97,100" fill="#ffffff" opacity="0.45" />
          </g>

          <g className="vm-shard-l">
            <polygon
              points="46,56 96,48 103,96 76,126"
              fill={`url(#${p}o1)`}
              stroke="var(--m-accent)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon points="46,56 96,48 80,82" fill="#ffffff" opacity="0.08" />
          </g>

          <g className="vm-shard-r">
            <polygon
              points="174,56 124,48 117,96 144,126"
              fill={`url(#${p}o2)`}
              stroke="var(--m-accent)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon points="174,56 124,48 140,82" fill="#ffffff" opacity="0.06" />
          </g>

          <g className="vm-shard-b">
            <polygon
              points="81,134 110,114 139,134 110,184"
              fill={`url(#${p}o1)`}
              stroke="var(--m-accent-bright)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon points="110,114 139,134 110,184" fill="#000000" opacity="0.3" />
          </g>

          <polygon points="110,28 121,42 110,54 99,42" fill="var(--m-accent)" opacity="0.26" />
          <polygon points="110,32 117,42 110,50 103,42" fill="var(--m-accent-bright)" />
        </g>
      </svg>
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
      <svg className="vm-svg" viewBox="0 0 220 220" fill="none">
        <defs>
          <radialGradient id={`${p}au`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.28" />
            <stop offset="56%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.07" />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0" />
          </radialGradient>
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

        <circle cx="110" cy="112" r="78" fill={`url(#${p}au)`} />

        <path
          className="vm-heart-wave"
          d="M110 74 L142 46 L176 72 L166 118 L110 176 L54 118 L44 72 L78 46 Z"
          stroke="var(--m-accent)"
          strokeWidth="3"
          fill="none"
        />

        <g className="vm-heart-body">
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
            <path d="M62 84 L96 106 L110 144 L124 106 L158 84" strokeWidth="7" opacity="0.22" />
            <path d="M62 84 L96 106 L110 144 L124 106 L158 84" strokeWidth="3.4" />
            <path d="M110 78 L110 168" stroke="var(--m-accent-bright)" strokeWidth="2.4" />
          </g>
          <polygon points="110,87 125,108 110,133 95,108" fill="var(--m-accent)" opacity="0.26" />
          <polygon points="110,92 121,108 110,128 99,108" fill="var(--m-accent-bright)" />
        </g>
      </svg>
    </MotifShell>
  )
})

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
  // 6 plates from top (idx 0) to bottom (idx 5)
  const ys = [72, 90, 108, 126, 146, 164]
  const liftedCount = Math.max(1, Math.min(6, lit || 1))
  const pinIdx = liftedCount - 1

  const renderPlate = (idx, isLit, isPinned) => {
    const y = ys[idx]
    const frontFill = isPinned ? '#13241c' : isLit ? '#14201b' : `url(#${p}sF)`
    const topFill = isPinned ? '#1f382b' : isLit ? '#1e3028' : `url(#${p}sT)`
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
      <svg className="vm-svg" viewBox="0 0 220 220" fill="none">
        <defs>
          <radialGradient id={`${p}au`} cx="50%" cy="54%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.2" />
            <stop offset="60%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.04" />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${p}sT`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#35453f" />
            <stop offset="100%" stopColor="#1a2420" />
          </linearGradient>
          <linearGradient id={`${p}sF`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#161f1c" />
            <stop offset="50%" stopColor="#222e2a" />
            <stop offset="100%" stopColor="#0f1513" />
          </linearGradient>
        </defs>

        <circle cx="110" cy="116" r="74" fill={`url(#${p}au)`} />

        <line x1="74" y1="28" x2="74" y2="188" stroke="#2c3834" strokeWidth="4" strokeLinecap="round" />
        <line x1="146" y1="28" x2="146" y2="188" stroke="#2c3834" strokeWidth="4" strokeLinecap="round" />
        <g className="vm-stack-beam">
          <line x1="110" y1="24" x2="110" y2="188" stroke="var(--m-accent)" strokeWidth="11" strokeLinecap="round" opacity="0.2" />
          <line x1="110" y1="24" x2="110" y2="188" stroke="var(--m-accent)" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Stationary lower plates */}
        <g>
          {[5, 4, 3, 2, 1, 0].map((idx) => (idx >= liftedCount ? renderPlate(idx, false, false) : null))}
        </g>

        {/* Active lifted stack + neon selector pin */}
        <g className="vm-stack-lift">
          {[5, 4, 3, 2, 1, 0].map((idx) =>
            idx < liftedCount ? renderPlate(idx, lit > 0, idx === pinIdx && lit > 0) : null,
          )}
          <g>
            {lit > 0 && <circle cx="110" cy={ys[pinIdx] + 19} r="11" fill="var(--m-accent)" opacity="0.26" />}
            <rect x="106" y={ys[pinIdx] + 12} width="8" height="14" rx="3" fill="var(--m-accent-bright)" />
            <circle
              cx="110"
              cy={ys[pinIdx] + 19}
              r="7"
              fill={lit > 0 ? 'var(--m-accent)' : '#384742'}
              stroke="#07120c"
              strokeWidth="2"
            />
            <circle cx="110" cy={ys[pinIdx] + 19} r="2.4" fill="#ffffff" />
          </g>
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
  return (
    <MotifShell motif="plasma" state={state} size={size} interactive={interactive} className={className} label={label}>
      <svg className="vm-svg" viewBox="0 0 220 220" fill="none">
        <defs>
          <radialGradient id={`${p}au`} cx="50%" cy="54%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.32" />
            <stop offset="56%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0.08" />
            <stop offset="100%" style={{ stopColor: 'var(--m-accent)' }} stopOpacity="0" />
          </radialGradient>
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

        <circle cx="110" cy="116" r="78" fill={`url(#${p}au)`} />

        {!isRest && (
          <g fill="var(--m-accent-bright)">
            <polygon className="vm-ember-1" points="78,74 82,66 86,74 82,82" />
            <polygon className="vm-ember-2" points="134,68 138,60 142,68 138,76" />
            <polygon className="vm-ember-3" points="107,46 110,38 113,46 110,54" />
          </g>
        )}

        <g className="vm-flame-outer">
          <path
            d="M110 174 L60 132 L54 78 L88 104 L110 38 L132 104 L166 78 L160 132 Z"
            fill={`url(#${p}out)`}
            opacity="0.72"
          />
        </g>

        <g className="vm-flame-mid">
          <path
            d="M110 170 L72 134 L72 86 L98 116 L110 62 L122 116 L148 86 L148 134 Z"
            fill={`url(#${p}mid)`}
          />
        </g>

        <g className="vm-flame-core">
          <path d="M90 108 L101 108 L110 134 L119 108 L130 108 L114 152 L106 152 Z" fill="#08100c" />
          <polygon points="110,126 115,142 110,156 105,142" fill="#ffffff" opacity="0.92" />
        </g>

        <path
          d="M72 174 L148 174 L136 188 L84 188 Z"
          fill="#18211e"
          stroke="#3c4d47"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line
          x1="88"
          y1="181"
          x2="132"
          y2="181"
          stroke="var(--m-accent)"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.24"
        />
        <line
          x1="88"
          y1="181"
          x2="132"
          y2="181"
          stroke="var(--m-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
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
