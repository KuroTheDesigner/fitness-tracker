import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PlasmaV, Vig01, VoltHeart, VoltV } from '@/components/motifs/VigorMotifs'
import { cn } from '@/lib/utils'
import { Info, X } from 'lucide-react'

const EFFORT_LEVELS = [
  {
    id: 'easy',
    label: 'Easy',
    description: '3+ reps left',
    botState: 'rest',
    color: 'text-[#86efac]',
    bgColor: 'bg-[#4dd8b8]/10',
    borderColor: 'border-[#4dd8b8]/35',
    renderEmblem: () => <VoltHeart state="rest" size={40} />,
  },
  {
    id: 'ideal',
    label: 'Ideal',
    description: '1–2 reps left',
    botState: 'active',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/40',
    renderEmblem: () => <VoltV state="active" size={42} />,
  },
  {
    id: 'max',
    label: 'Max',
    description: '0 reps left · maximum effort',
    botState: 'max',
    color: 'text-[#ff9657]',
    bgColor: 'bg-[#ff9657]/10',
    borderColor: 'border-[#ff9657]/40',
    renderEmblem: () => <PlasmaV state="max" size={42} />,
  },
]

const EffortRating = ({ onSelect, onSkip, exerciseName }) => {
  const [showInfo, setShowInfo] = useState(false)
  const [previewState, setPreviewState] = useState('active')
  const [closing, setClosing] = useState(false)
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const dismiss = useCallback(() => {
    if (closing) return
    setClosing(true)
    timer.current = setTimeout(() => onSkip(), 165)
  }, [closing, onSkip])

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-50 bg-black/75 flex items-end justify-center modal-backdrop',
        closing && 'is-closing',
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Rate effort"
      onClick={dismiss}
    >
      <div className="w-full max-w-[480px] effort-sheet" onClick={(e) => e.stopPropagation()}>
        <Card className="rounded-t-3xl rounded-b-none border-t border-x border-b-0 border-[#263530] bg-[#101514] p-6 pt-3 shadow-2xl">
          <div className="sheet-pill" aria-hidden="true" />
          {/* Header with reactive VIG-01 spotter */}
          <div className="flex justify-between items-center gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <Vig01 state={previewState} size={52} charge={previewState === 'max' ? 1 : previewState === 'rest' ? 0.45 : 0.78} />
              <div className="min-w-0">
                <h3 className="text-2xl font-display leading-none mb-1">Rate effort</h3>
                <p className="text-xs text-muted-foreground uppercase font-bold truncate">{exerciseName}</p>
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className={cn('h-8 w-8', showInfo ? 'text-primary' : 'text-muted-foreground')}
                aria-label="Effort guide"
                aria-expanded={showInfo}
                onClick={() => setShowInfo((v) => !v)}
              >
                <Info size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground"
                aria-label="Close"
                onClick={dismiss}
              >
                <X size={16} />
              </Button>
            </div>
          </div>

          {/* Smooth Accordion Info Panel */}
          <div className={cn('accordion-body', showInfo && 'is-open')}>
            <div className="accordion-inner">
              <div className="bg-muted/50 rounded-xl p-4 mb-4 text-sm border border-[#26312e]">
                <p className="text-muted-foreground mb-2">
                  <strong className="text-foreground">Progressive overload</strong> is how you build muscle.
                </p>
                <p className="text-muted-foreground">
                  Aim for <strong className="text-primary">Ideal</strong> on most working sets. Once a weight feels
                  Easy, increase it next session.
                </p>
              </div>
            </div>
          </div>

          {/* Effort Options */}
          <div className="flex flex-col gap-3 mb-4">
            {EFFORT_LEVELS.map((level, idx) => (
              <button
                key={level.id}
                style={{ '--stagger': idx }}
                className={cn(
                  'effort-option flex items-center gap-3.5 p-3.5 rounded-xl border',
                  level.bgColor,
                  level.borderColor,
                )}
                onMouseEnter={() => setPreviewState(level.botState)}
                onFocus={() => setPreviewState(level.botState)}
                onClick={() => onSelect(level.id)}
              >
                <div className="w-12 h-12 rounded-xl bg-[#0b100e] border border-white/10 flex items-center justify-center shrink-0">
                  {level.renderEmblem()}
                </div>
                <div className="text-left">
                  <div className={`font-bold uppercase tracking-wider text-sm ${level.color}`}>
                    {level.label}
                  </div>
                  <div className="text-xs text-muted-foreground">{level.description}</div>
                </div>
              </button>
            ))}
          </div>

          <Button variant="ghost" className="w-full text-muted-foreground" onClick={dismiss}>
            Skip for now
          </Button>
        </Card>
      </div>
    </div>,
    document.body,
  )
}

export default EffortRating
