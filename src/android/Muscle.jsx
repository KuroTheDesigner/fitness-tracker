import { Dumbbell } from 'lucide-react'

// Draw the right half once and mirror it across the spine. Each crop keeps
// adjacent muscles visible so similar-looking groups have a point of reference.
const front = {
  neck: 'M0 -15H10V0Q8 15 30 18L0 24Z',
  Shoulders: 'M24 19Q49 10 47 41Q35 39 24 19Z',
  Chest: 'M1 24Q14 18 25 20L37 35Q27 51 2 44Q0 39 1 24Z',
  Biceps: 'M36 36L46 41Q55 54 51 65Q38 60 36 36Z',
  arm: 'M35 38Q33 56 45 65L49 66Q39 54 35 38Z',
  Forearms: 'M45 64L52 65Q60 71 62 96L55 99Q41 77 45 64ZM47 66Q54 75 57 94',
  ribs: 'M21 47L35 38L29 61L18 75Z M20 54L33 46M19 61L31 54',
  Abs: 'M1 46L18 47L16 58L1 57ZM1 59L16 60L14 70H1ZM1 72H14L11 84L1 85ZM1 87L11 86L4 104H1ZM16 77L29 60L27 84L9 101Z',
}
const rear = {
  Back: 'M0 -15H10V0Q8 13 30 18L18 25L0 56ZM1 56L18 25L32 35Q33 51 13 74L1 65ZM1 66L13 75L25 60L28 87L1 98Z M2 56L27 41M1 85L11 73',
  Shoulders: 'M17 25Q47 4 47 41L31 36Z',
  Triceps: 'M34 37L46 41Q55 51 51 65L42 62Q34 56 34 37ZM41 40Q45 46 46 57',
  Forearms: front.Forearms,
}
const thighs = {
  waist: 'M0 0H27L31 18L4 38H0Z',
  Adductors: 'M3 39L25 21Q16 52 7 72Q2 57 3 39Z',
  Quads: 'M31 15Q44 44 27 92L18 91Q30 50 31 15ZM31 15Q30 50 18 91Q5 58 31 15ZM13 54Q10 73 18 91Q0 89 13 54Z',
  knee: 'M9 90Q16 96 26 94L24 108H10Z',
}
const legs = {
  waist: 'M0 0H27L30 17L0 24Z',
  Abductors: 'M16 13L27 7Q35 19 34 36Z',
  Glutes: 'M1 24Q8 13 18 14Q32 21 33 40Q11 51 1 41Z',
  Hamstrings: 'M4 44Q11 48 20 46L11 91Q3 72 4 44ZM21 46L33 41Q36 63 26 94L16 76Z',
  knee: 'M11 91L16 77L26 94L24 108L10 106Z',
  Calves: 'M15 96Q21 111 13 132Q1 131 10 99ZM17 95L24 98Q34 122 22 130Q18 125 17 95Z',
  ankle: 'M8 130L14 134L18 123L22 132L26 128L20 162H12Z',
}

function portrait(parts, target, crop) {
  const paths = Object.entries(parts).map(([name, d]) =>
    `<path d="${d}" fill="url(#${name === target ? 'active' : 'base'})"/>`
  ).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${crop}">
    <linearGradient id="base" x2=".35" y2="1"><stop stop-color="#bccac8"/><stop offset="1" stop-color="#43504e"/></linearGradient>
    <linearGradient id="active" x2=".35" y2="1"><stop stop-color="#bdffad"/><stop offset=".5" stop-color="#42f59d"/><stop offset="1" stop-color="#079f72"/></linearGradient>
    <g id="half" stroke="#141c1a" stroke-linejoin="round">${paths}</g>
    <use href="#half" transform="scale(-1 1)"/>
  </svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

const portraits = new Map([
  ['Chest', front, '-48 -2 96 96'],
  ['Back', rear, '-53 -4 106 106'],
  ['Shoulders', front, '0 4 60 60'],
  ['Biceps', front, '11 20 58 58'],
  ['Triceps', rear, '11 20 58 58'],
  ['Forearms', front, '21 46 58 58'],
  ['Abs', front, '-38 33 76 76'],
  ['Quads', thighs, '-46 7 92 92'],
  ['Adductors', thighs, '-40 4 80 80'],
  ['Glutes', legs, '-40 -4 80 80'],
  ['Abductors', legs, '-12 0 60 60'],
  ['Hamstrings', legs, '-43 24 86 86'],
  ['Calves', legs, '-34 80 68 68'],
].map(([name, parts, crop]) => [name, portrait(parts, name, crop)]))

export default function Muscle({ name, size = 40 }) {
  const src = portraits.get(name)
  return src ? (
    <img className="muscle-portrait" src={src} width={size} height={size} alt="" />
  ) : (
    <Dumbbell aria-hidden="true" className="muscle-portrait p-2" size={size} />
  )
}
