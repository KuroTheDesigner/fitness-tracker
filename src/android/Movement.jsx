import React from 'react'
import { ArrowRight } from 'lucide-react'

const mint = '#55ffae'
const steel = '#748783'
const chalk = '#d5e2df'

// Side elevation, facing right unless mirrored. Each pair describes the two
// positions in the same coordinate system so fixed contact points stay put.
const standing = {
  hip: [70, 91],
  shoulder: [70, 48],
  knee: [72, 123],
  ankle: [70, 155],
  elbow: [74, 70],
  hand: [78, 91],
}
const low = { hip: [45, 114], shoulder: [65, 76], knee: [81, 120] }
const flat = {
  shoulder: [43, 100],
  hip: [83, 100],
  knee: [115, 112],
  ankle: [114, 145],
  rack: 'M20 113H96 M30 113V150 M90 113V150',
}
const incline = { ...flat, shoulder: [48, 78], rack: 'M23 77L81 113H96 M30 82V150 M90 113V150' }
const seated = {
  hip: [55, 115],
  shoulder: [55, 72],
  knee: [89, 115],
  ankle: [90, 148],
  rack: 'M35 126H81 M52 126V154',
}
const front = { front: true, knee: [93, 122], ankle: [96, 155], elbow: [99, 69], hand: [102, 90] }
const hinge = { hip: [46, 98], shoulder: [80, 72], knee: [77, 128], elbow: [83, 94], hand: [85, 116] }
const overhead = { elbow: [72, 26], hand: [75, 6] }
const row = {
  ...hinge,
  shoulder: [85, 80],
  elbow: [86, 102],
  hand: [87, 124],
  support: [
    [100, 94],
    [109, 114],
  ],
  rack: 'M100 119H135 M114 119V157',
  weight: 'bell',
}
const wide = {
  ...front,
  hip: [70, 101],
  knee: [118, 118],
  ankle: [118, 151],
  rack: 'M26 97H114 M70 97V154 M20 154H120',
  pad: true,
}
const narrow = { ...wide, knee: [86, 125], ankle: [86, 158] }
const prone = {
  hip: [79, 98],
  shoulder: [39, 98],
  knee: [112, 98],
  ankle: [143, 98],
  elbow: [31, 118],
  hand: [13, 110],
  rack: 'M17 109H111 M32 109V149 M96 109V149',
  roller: true,
}
const curl = { elbow: [74, 70], hand: [94, 80] }
const push = {
  shoulder: [111, 109],
  hip: [72, 123],
  knee: [42, 136],
  ankle: [12, 148],
  elbow: [111, 132],
  hand: [111, 155],
  toe: true,
}
const crunch = {
  hip: [72, 142],
  shoulder: [31, 142],
  knee: [95, 115],
  ankle: [119, 150],
  elbow: [48, 127],
  hand: [65, 117],
}
const thrust = {
  shoulder: [39, 112],
  hip: [74, 132],
  knee: [110, 119],
  ankle: [110, 153],
  elbow: [55, 126],
  hand: [74, 132],
  rack: 'M12 124H49 M29 124V157',
  weight: 'plate',
}

const moves = new Map()
function add(names, labels, start, end) {
  for (const name of names.split('|'))
    moves.set(
      name.toLowerCase(),
      labels.map((label, i) => ({
        ...standing,
        ...start,
        ...(i ? end : {}),
        label,
      })),
    )
}
const squat = ['Stand tall', 'Lower']
add(
  'Goblet squat',
  squat,
  { elbow: [87, 62], hand: [86, 42], weight: 'vertical' },
  { ...low, elbow: [86, 86], hand: [81, 67] },
)
add(
  'Barbell squat',
  squat,
  { elbow: [57, 64], hand: [67, 44], weight: 'plate' },
  { ...low, elbow: [49, 88], hand: [61, 73] },
)
add(
  'Bodyweight squat',
  squat,
  { elbow: [92, 48], hand: [113, 48] },
  { ...low, elbow: [87, 76], hand: [108, 76] },
)
add(
  'Reverse lunge',
  ['Stand tall', 'Step back'],
  {
    hip: [94, 91],
    shoulder: [94, 48],
    knee: [95, 123],
    ankle: [94, 155],
    elbow: [104, 68],
    hand: [112, 48],
    far: [
      [90, 123],
      [85, 155],
    ],
  },
  {
    hip: [60, 116],
    shoulder: [67, 74],
    knee: [95, 121],
    far: [
      [50, 148],
      [17, 145],
    ],
    elbow: [81, 91],
    hand: [85, 70],
  },
)
for (const [name, bench, weight] of [
  ['Dumbbell press', flat, 'bell'],
  ['Neutral Grip Dumbbell Press', flat, 'horizontal'],
  ['Bench press', flat, 'plate'],
  ['Incline dumbbell press', incline, 'bell'],
  ['Incline bench press', incline, 'plate'],
]) {
  const [x, y] = bench.shoulder
  add(
    name,
    ['At chest', 'Press up'],
    { ...bench, weight, elbow: [x + 17, y + 6], hand: [x + 17, y - 15] },
    { elbow: [x, y - 22], hand: [x, y - 43] },
  )
}
add('Push-up', ['High plank', 'Lower'], push, {
  shoulder: [113, 139],
  hip: [73, 143],
  knee: [42, 146],
  elbow: [92, 151],
})
add('Dumbbell row|3 Point Dumbbell Row', ['Reach', 'Pull to hip'], row, { elbow: [65, 70], hand: [64, 92] })
add(
  'Cable row',
  ['Reach', 'Pull to ribs'],
  { ...seated, knee: [88, 122], ankle: [120, 135], elbow: [76, 78], hand: [96, 83], cable: [144, 88] },
  { elbow: [42, 90], hand: [63, 87] },
)
add(
  'Pull-up',
  ['Hang', 'Chin over bar'],
  { ...front, elbow: [96, 28], hand: [104, 9], rack: 'M30 9H120' },
  { hip: [70, 61], shoulder: [70, 18], knee: [93, 92], ankle: [96, 125], elbow: [104, 30] },
)
add(
  'Lat pulldown',
  ['Reach up', 'Pull down'],
  {
    ...seated,
    hip: [70, 106],
    shoulder: [70, 63],
    front: true,
    knee: [93, 126],
    ankle: [94, 157],
    elbow: [98, 44],
    hand: [107, 24],
    bar: true,
  },
  { elbow: [108, 73], hand: [109, 52] },
)
add('Romanian deadlift', ['Stand tall', 'Hinge'], { weight: 'plate' }, hinge)
add('Dumbbell Romanian Deadlift', ['Stand tall', 'Hinge'], { weight: 'bell' }, hinge)
add(
  'Deadlift',
  ['From floor', 'Stand tall'],
  {
    ...hinge,
    hip: [48, 116],
    shoulder: [86, 96],
    knee: [81, 124],
    elbow: [84, 115],
    hand: [86, 145],
    weight: 'plate',
  },
  standing,
)
add('Leg curl', ['Extend', 'Curl'], prone, { ankle: [116, 67] })
add(
  'Shoulder press',
  ['Shoulder level', 'Press up'],
  { ...front, elbow: [109, 58], hand: [109, 37], weight: 'horizontal' },
  { elbow: [95, 28], hand: [94, 7] },
)
add(
  'Overhead press',
  ['Shoulder level', 'Press up'],
  { elbow: [94, 61], hand: [89, 40], weight: 'plate' },
  overhead,
)
add(
  'Lateral raise|Dumbbell Lateral Raises',
  ['Arms down', 'Raise to sides'],
  { ...front, weight: 'bell' },
  { elbow: [113, 47], hand: [134, 51] },
)
for (const [name, gear] of [
  ['Biceps curl', { weight: 'bell' }],
  ['Hammer curl', { weight: 'vertical' }],
  ['Cable curl', { cable: [124, 153] }],
]) {
  add(name, ['Extend', 'Curl'], { ...gear, hand: [85, 89] }, { hand: [87, 52] })
}
add(
  'Triceps pushdown',
  ['Bend', 'Press down'],
  { ...curl, hand: [95, 68], cable: [126, 12] },
  { hand: [80, 91] },
)
add(
  'Rope pushdown',
  ['Bend', 'Spread ends'],
  { ...front, elbow: [92, 70], hand: [82, 54], rope: true },
  { hand: [101, 90] },
)
add(
  'Overhead extension',
  ['Bend elbows', 'Extend'],
  { elbow: [68, 26], hand: [49, 37], weight: 'vertical' },
  overhead,
)
add(
  'Calf raise',
  ['Heels down', 'Heels up'],
  {},
  {
    hip: [70, 83],
    shoulder: [70, 40],
    knee: [72, 115],
    ankle: [70, 147],
    elbow: [74, 62],
    hand: [78, 83],
    toe: true,
  },
)
add('Hip thrust', ['Lower hips', 'Lift hips'], thrust, {
  hip: [77, 112],
  knee: [110, 114],
  elbow: [58, 120],
  hand: [77, 112],
})
add('Crunch', ['Lie back', 'Curl up'], crunch, { shoulder: [37, 122], elbow: [58, 116], hand: [79, 111] })
add(
  'Wrist curl',
  ['Wrist down', 'Curl up'],
  {
    ...seated,
    shoulder: [76, 78],
    elbow: [83, 99],
    hand: [109, 106],
    wrist: [101, 99],
    weight: 'bell',
    rack: 'M35 126H81 M52 126V154 M72 105H101 M98 105V155',
  },
  { hand: [109, 92] },
)
add('Hip adduction', ['Open', 'Bring together'], { ...wide, inside: true }, narrow)
add('Hip abduction', ['Together', 'Press apart'], narrow, wide)

function limb(a, b, r, color) {
  const x = b[0] - a[0],
    y = b[1] - a[1]
  const length = Math.hypot(x, y)
  return (
    <g transform={`translate(${a}) rotate(${(Math.atan2(y, x) * 180) / Math.PI}) scale(${length} ${r})`}>
      <path fill={color} d="M0 -0.82 Q.34 -1.43 1 -.52 Q1.17 0 1 .52 Q.36 1.35 0 .82 Q-.28 0 0 -.82" />
      <path fill="#081914" opacity=".32" d="M0 .64 Q.35 .2 1 .32 L1 .52 Q.36 1.35 0 .82" />
      <path fill="white" opacity=".42" d="M0 -.66 Q.27 -1.14 .74 -.63 Q.21 -.83 0 -.45" />
    </g>
  )
}

function Pose({ pose: p }) {
  const { hip, shoulder, knee, ankle, elbow, hand, weight, front } = p
  const [x, y] = hand
  const angle = (Math.atan2(shoulder[0] - hip[0], hip[1] - shoulder[1]) * 180) / Math.PI
  const top = front ? [90, shoulder[1]] : shoulder
  const leg = (k, a, shade) => (
    <>
      {limb(front ? [81, hip[1]] : hip, k, 10, shade || '#77948a')}
      {limb(k, a, 6, shade || chalk)}
      <path d={`M${a} l${front ? 6 : 13} ${p.toe ? 12 : 3}`} stroke={shade || mint} strokeWidth="7" />
      {p.roller && <circle cx={a[0]} cy={a[1]} r="9" fill={mint} />}
      {p.pad && (
        <rect x={k[0] + (p.inside ? -14 : 6)} y={k[1] - 10} width="8" height="22" rx="3" fill={mint} />
      )}
    </>
  )
  const arm = (
    <>
      {limb(top, elbow, 6.8, mint)}
      {limb(elbow, p.wrist || hand, 5, mint)}
      {p.wrist && limb(p.wrist, hand, 3, mint)}
      <circle cx={x} cy={y} r="4" fill={chalk} />
      {weight && (
        <g
          transform={`translate(${hand}) rotate(${weight === 'vertical' ? 90 : 0})`}
          stroke={mint}
          fill="#162623"
        >
          {weight === 'plate' || weight === 'bell' ? (
            <>
              <circle r={weight === 'plate' ? 14 : 8} strokeWidth="2" />
              <circle r="3" fill={steel} />
            </>
          ) : (
            <path d="M-10 -6h5v4H5v-4h5V6H5V2H-5v4h-5Z" />
          )}
        </g>
      )}
    </>
  )
  return (
    <svg viewBox="-6 -11 164 182" strokeLinecap="round" aria-hidden="true">
      <path stroke="#374840" d="M5 162H145" />
      {p.rack && <path d={p.rack} stroke={steel} strokeWidth="6" fill="none" />}
      {p.cable && <path d={`M${hand}L${p.cable}`} stroke={mint} strokeWidth="2" />}
      {p.support && (
        <>
          {limb(shoulder, p.support[0], 6, steel)}
          {limb(...p.support, 5, steel)}
        </>
      )}
      {p.far && leg(...p.far, steel)}
      {front && (
        <g transform="translate(140 0) scale(-1 1)">
          {leg(knee, ankle)}
          {arm}
        </g>
      )}
      {leg(knee, ankle)}
      <g transform={`translate(${shoulder}) rotate(${angle})`}>
        <path d="M-5 -17H5V1H-5Z" fill={steel} />
        <g transform={p.roller ? 'scale(-1 1)' : undefined}>
          <ellipse cy="-18" rx="9" ry="12" fill={chalk} />
          {!front && <path d="M7 -21L12 -15H7" fill={chalk} />}
          <path fill="#526962" d="M-9 -17Q-13 -34 6 -30L10 -24L0 -24L-5 -15Z" />
        </g>
        <g transform={front ? 'scale(1.85 1)' : undefined}>
          <path d="M-11 4Q-11 -7 0 -6Q18 -4 11 12L8 37Q1 46 -11 38Q-7 27 -11 4" fill={chalk} />
          <path d="M-10 0Q-6 20 11 11L7 22L8 36L-10 37Q-7 26 -10 0" fill="#8ba39b" />
          <path d="M-10 35L10 36L11 48Q-15 59 -10 35" fill="#526962" />
        </g>
      </g>
      {arm}
      {p.bar && <path d={`M70 -10V${y} M25 ${y}H115`} stroke={mint} strokeWidth="3" />}
      {p.rope && (
        <path
          d={`M70 -10V${y - 20}L${hand} M70 ${y - 20}L${140 - x} ${y}`}
          fill="none"
          stroke={steel}
          strokeWidth="3"
        />
      )}
    </svg>
  )
}

export function hasMovement(name) {
  return moves.has(name.trim().toLowerCase())
}

export default function Movement({ name }) {
  const poses = moves.get(name.trim().toLowerCase())
  if (!poses) return null
  return (
    <figure
      aria-label={name + ' movement'}
      className="grid grid-cols-[1fr_auto_1fr] items-center bg-black/40 rounded-xl text-sm text-center py-3"
    >
      {poses.map((pose, i) => (
        <div key={pose.label} className={i ? 'col-start-3 row-start-1 text-primary' : ''}>
          <Pose pose={pose} />
          <b>{pose.label}</b>
        </div>
      ))}
      <ArrowRight className="text-primary col-start-2 row-start-1" size={18} />
    </figure>
  )
}
