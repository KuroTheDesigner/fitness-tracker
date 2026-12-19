// Line pictograms of an exercise's equipment, for places where the exercise matters more than its muscle.
const mint = '#3cf08f'
const steel = '#748783'

const dumbbell = (
  <g stroke={mint}>
    <path d="M12 20H28" />
    <rect x="8" y="13" width="4" height="14" rx="1" />
    <rect x="28" y="13" width="4" height="14" rx="1" />
    <path d="M6 17V23M34 17V23" />
  </g>
)
const bench = (
  <g stroke={steel}>
    <rect x="5" y="26" width="30" height="3" rx="1.5" />
    <path d="M10 29V35M30 29V35M7 35H13M27 35H33" />
  </g>
)
const barbell = (y) => (
  <g stroke={mint}>
    <path d={`M3 ${y}H37`} />
    <path d={`M8 ${y - 8}V${y + 8}M11 ${y - 6}V${y + 6}M32 ${y - 8}V${y + 8}M29 ${y - 6}V${y + 6}`} />
  </g>
)

const drawings = {
  dumbbell,
  'db-bench': (
    <>
      <g transform="translate(5 -2) scale(.75)">{dumbbell}</g>
      {bench}
    </>
  ),
  barbell: barbell(20),
  'bb-bench': (
    <>
      <path stroke={steel} d="M9 12V26M31 12V26" />
      {barbell(10)}
      {bench}
    </>
  ),
  cable: (
    <>
      <path stroke={steel} d="M7 36V4H31M5 36H15" />
      <rect stroke={steel} x="10" y="22" width="5" height="12" rx="1" />
      <circle stroke={steel} cx="31" cy="7" r="2.5" />
      <path stroke={mint} d="M31 9.5V25M25 27H37" />
    </>
  ),
  machine: (
    <>
      <path stroke={steel} d="M11 5L14 25H27M20 25V34M10 34H32" />
      <circle stroke={mint} cx="30" cy="26" r="3.5" />
      <path stroke={mint} d="M14 25L22 25" />
    </>
  ),
  bar: (
    <>
      <path stroke={steel} d="M6 37V6M34 37V6" />
      <path stroke={mint} d="M4 8H36M14 8L18 19M26 8L22 19M20 19V29M20 29L17 36M20 29L23 36" />
      <circle stroke={mint} cx="20" cy="15" r="3" />
    </>
  ),
  pushup: (
    <>
      <path stroke={steel} d="M3 33H37" />
      <path stroke={mint} d="M28 19L7 31M26 20V32" />
      <circle stroke={mint} cx="31" cy="16" r="3" />
    </>
  ),
  crunch: (
    <>
      <path stroke={steel} d="M3 33H37" />
      <path stroke={mint} d="M18 31L25 22L31 31M18 31L12 23M13 25L19 21" />
      <circle stroke={mint} cx="10" cy="19.5" r="3" />
    </>
  ),
  body: (
    <>
      <path stroke={steel} d="M6 35H34" />
      <path stroke={mint} d="M21 12L18 23L27 24L25 34M20 15L31 16" />
      <circle stroke={mint} cx="22" cy="8" r="3" />
    </>
  ),
}

export function kind({ name = '', equipment = '', body }) {
  const text = (name + ' ' + equipment).toLowerCase()
  const has = (pattern) => pattern.test(text)
  if (has(/push-?up|dip/)) return 'pushup'
  if (has(/crunch|sit-?up|plank/)) return 'crunch'
  if (has(/pull-?up|chin-?up|hanging/)) return 'bar'
  if (has(/cable|rope|pulldown|pushdown/)) return 'cable'
  if (has(/machine|leg curl|adduction|abduction|leg press|smith/)) return 'machine'
  if (has(/bench press|hip thrust/)) return 'bb-bench'
  if (has(/dumbbell (press|row)|neutral grip|point dumbbell|incline dumbbell/) || (has(/bench/) && has(/dumbbell/)))
    return 'db-bench'
  if (has(/dumbbell|goblet|curl|raise|lunge|shoulder press|extension|kettlebell/)) return 'dumbbell'
  if (has(/barbell|deadlift|squat|press|row/) && !body) return 'barbell'
  return body ? 'body' : 'dumbbell'
}

export default function Pictogram({ exercise, size = 40 }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className="shrink-0"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawings[kind(exercise)]}
    </svg>
  )
}
