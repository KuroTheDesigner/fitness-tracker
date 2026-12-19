import { Suspense, lazy, useState } from 'react'
import { ArrowRight, Rotate3d } from 'lucide-react'
import { CloseButton, Modal } from '@/components/ui/ConfirmDialog'
import manifest from '../../public/movements/manifest.json'

const Viewer3D = lazy(() => import('./Viewer3D'))
const base = import.meta.env.BASE_URL
// Every built-in exercise has a 3D model with start and finish stills, built from tools/movements.
const built = new Map(Object.keys(manifest).map((name) => [name.toLowerCase(), name]))

export function hasMovement(name) {
  return built.has(name.trim().toLowerCase())
}

export default function Movement({ name }) {
  const [open, setOpen] = useState(false)
  const known = built.get(name.trim().toLowerCase())
  if (!known) return null
  const entry = manifest[known]
  return (
    <>
      <button
        type="button"
        aria-label={'Turn the ' + known + ' model in 3D'}
        className="movement grid grid-cols-[1fr_auto_1fr] items-center w-full text-sm text-center"
        onClick={() => setOpen(true)}
      >
        {['start', 'finish'].map((pose, i) => (
          <span key={pose} className={i ? 'col-start-3 row-start-1 text-primary' : ''}>
            <img src={base + entry[pose]} alt="" width="640" height="640" loading="lazy" />
            <b>{i ? 'Finish' : 'Start'}</b>
          </span>
        ))}
        <ArrowRight className="text-primary col-start-2 row-start-1" size={18} />
        <Rotate3d className="movement-badge" size={18} />
      </button>
      {open && (
        <Modal label={known + ' in 3D'} onClose={() => setOpen(false)} className="!p-0 overflow-hidden">
          {(dismiss) => (
            <>
              <div className="row px-5 pt-4">
                <h3>{known}</h3>
                <CloseButton onClick={dismiss} />
              </div>
              <Suspense fallback={<div className="viewer-3d" />}>
                <Viewer3D entry={entry} />
              </Suspense>
              <p className="px-5 pb-4 text-xs text-center">Drag to turn · pinch to zoom</p>
            </>
          )}
        </Modal>
      )}
    </>
  )
}
