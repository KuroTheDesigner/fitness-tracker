import { Dumbbell } from 'lucide-react'
import atlas from '@/android/muscles.webp'

// Row order in the four-column atlas. Inset each tile to avoid neighbouring pixels.
const portraits = [
  'Chest', 'Back', 'Shoulders', 'Biceps',
  'Triceps', 'Forearms', 'Abs', 'Quads',
  'Hamstrings', 'Calves', 'Glutes', 'Adductors',
  'Abductors',
]

export default function Muscle({ name, size = 40 }) {
  const index = portraits.indexOf(name)
  if (index < 0) return <Dumbbell aria-hidden="true" className="muscle-portrait p-2" size={size} />
  return (
    <span
      aria-hidden="true"
      className="muscle-portrait inline-block"
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${atlas})`,
        backgroundSize: '416% 416%',
        backgroundPosition: `${-size * (0.02 + 1.04 * (index % 4))}px ${-size * (0.02 + 1.04 * Math.floor(index / 4))}px`,
      }}
    />
  )
}
