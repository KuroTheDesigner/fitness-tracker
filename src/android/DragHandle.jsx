import { useEffect, useRef } from 'react'
import { GripVertical } from 'lucide-react'

const pulse = (ms) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    // Ignore on platforms that disallow vibrate without permission
  }
}

// Pointer capture keeps the handle responsive after the finger leaves its bounds.
export default function DragHandle({ label, kind, index, drop }) {
  const drag = useRef()
  const reset = () => {
    const d = drag.current
    if (!d) return
    if (d.raf) cancelAnimationFrame(d.raf)
    if (d.locateRaf) cancelAnimationFrame(d.locateRaf)
    d.target?.classList.remove('drop-target')
    d.source.classList.remove('moving')
    document.body.classList.remove('is-dragging')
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
      if (next) pulse(6)
    }
  }

  function startScrollLoop(d) {
    const step = () => {
      if (drag.current !== d) return
      const delta = d.y < 112 ? -9 : d.y > innerHeight - 82 ? 9 : 0
      if (delta) {
        window.scrollBy(0, delta)
        locate(d)
      }
      d.raf = requestAnimationFrame(step)
    }
    d.raf = requestAnimationFrame(step)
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
        drag.current = { source, x: e.clientX, y: e.clientY, origin: e.clientY, active: false }
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        d.y = e.clientY
        d.x = e.clientX
        if (!d.active && Math.abs(d.y - d.origin) > 6) {
          d.active = true
          d.source.classList.add('moving')
          document.body.classList.add('is-dragging')
          pulse(12)
          startScrollLoop(d)
        }
        if (d.active && !d.locateRaf) {
          d.locateRaf = requestAnimationFrame(() => {
            d.locateRaf = 0
            if (drag.current === d) locate(d)
          })
        }
      }}
      onPointerUp={() => {
        const target = drag.current?.target
        reset()
        if (target) {
          pulse(10)
          drop(index, Number(target.dataset.index), target.dataset.mode)
        }
      }}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      onClick={(e) => e.stopPropagation()}
    >
      <GripVertical size={20} />
    </button>
  )
}
