import { useEffect, useRef } from 'react'
import { GripVertical } from 'lucide-react'

// Pointer capture keeps the handle responsive after the finger leaves its bounds.
export default function DragHandle({ label, kind, index, drop }) {
  const drag = useRef()
  const reset = () => {
    const d = drag.current
    if (!d) return
    clearInterval(d.timer)
    d.target?.classList.remove('drop-target')
    d.source.classList.remove('moving')
    drag.current = null
  }
  useEffect(() => () => reset(), [])
  function locate(d) {
    const hit = document.elementFromPoint(d.x, d.y)?.closest('[data-drop="' + kind + '"]')
    const next = hit && hit !== d.source ? hit : null
    if (d.target !== next) {
      d.target?.classList.remove('drop-target')
      next?.classList.add('drop-target')
      d.target = next
    }
  }
  return (
    <button
      className="grip"
      aria-label={label}
      data-drag
      onPointerDown={(e) => {
        if (!e.isPrimary) return
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        const source = e.currentTarget.closest('[data-drop]')
        drag.current = { source, x: e.clientX, y: e.clientY, origin: e.clientY }
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        d.y = e.clientY
        d.x = e.clientX
        if (!d.timer && Math.abs(d.y - d.origin) > 6) {
          d.source.classList.add('moving')
          d.timer = setInterval(() => {
            const delta = d.y < 112 ? -12 : d.y > innerHeight - 82 ? 12 : 0
            if (delta) {
              window.scrollBy(0, delta)
              locate(d)
            }
          }, 24)
        }
        if (d.timer) locate(d)
      }}
      onPointerUp={() => {
        const target = drag.current?.target
        reset()
        if (target) drop(index, Number(target.dataset.index), target.dataset.mode)
      }}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      onClick={(e) => e.stopPropagation()}
    >
      <GripVertical size={20} />
    </button>
  )
}
