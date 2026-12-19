import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Model from 'react-body-highlighter'
import Pictogram from '@/android/Pictogram'
import { ChevronRight, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { breakdown } from '@/utils/volumeMath'

export { breakdown }

const regions = {
  Chest: ['chest'],
  Back: ['upper-back', 'trapezius', 'lower-back'],
  Shoulders: ['front-deltoids', 'back-deltoids'],
  Biceps: ['biceps'],
  Triceps: ['triceps'],
  Forearms: ['forearm'],
  Abs: ['abs', 'obliques'],
  Glutes: ['gluteal'],
  Quads: ['quadriceps'],
  Hamstrings: ['hamstring'],
  Calves: ['calves', 'left-soleus', 'right-soleus'],
  Adductors: ['adductor'],
  Abductors: ['abductors'],
}
const names = Object.keys(regions)
const behind = ['Back', 'Triceps', 'Glutes', 'Hamstrings', 'Calves', 'Adductors']
const colors = ['#763337', '#ff5656', '#ed791f', '#ffd54b', '#39bb73', '#00ff66']
function band(volume, target) {
  if (!volume) return 1
  if (volume > target) return 6
  if (volume === target) return 5
  return volume * 3 >= target * 2 ? 4 : volume * 3 >= target ? 3 : 2
}

const BodyMaps = memo(function BodyMaps({ data, onPick }) {
  return (
    <div className="flex my-3">
      {['anterior', 'posterior'].map((type, i) => (
        <div key={type} className="w-1/2 text-center">
          <Model
            type={type}
            bodyColor="#495552"
            highlightedColors={colors}
            data={data}
            onClick={({ muscle }) => {
              const group = data.find((g) => g.muscles.includes(muscle))
              if (group) onPick(group.name)
            }}
          />
          <small>{i ? 'Back' : 'Front'}</small>
        </div>
      ))}
    </div>
  )
})

const rgb = (hex) => 'rgb(' + [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ') + ')'

// The body diagram cropped to one muscle group, shown at full colour while the rest of the body stays dark.
function FocusMap({ muscle }) {
  const box = useRef(null)
  const data = useMemo(() => [{ name: muscle.name, muscles: muscle.muscles }], [muscle.name, muscle.muscles])
  useLayoutEffect(() => {
    const svg = box.current.querySelector('svg')
    const fill = rgb(muscle.color)
    const shapes = [...svg.querySelectorAll('polygon')].filter((p) => p.style.fill === fill)
    if (!shapes.length) return
    const boxes = shapes.map((p) => p.getBBox())
    const x = Math.min(...boxes.map((b) => b.x))
    const y = Math.min(...boxes.map((b) => b.y))
    const w = Math.max(...boxes.map((b) => b.x + b.width)) - x
    const h = Math.max(...boxes.map((b) => b.y + b.height)) - y
    // Pad the crop and keep it square so small muscles still show where they sit.
    const side = Math.min(200, Math.max(w, h) * 1.7, Math.max(w, h) + 40)
    svg.setAttribute('viewBox', [x + w / 2 - side / 2, y + h / 2 - side / 2, side, side].join(' '))
  }, [muscle.color, data])
  return (
    <div ref={box} className="focus-map" aria-hidden="true">
      <Model
        type={behind.includes(muscle.name) ? 'posterior' : 'anterior'}
        bodyColor="#1f2725"
        highlightedColors={[muscle.color]}
        data={data}
      />
    </div>
  )
}

function Target({ muscle, library, save, close }) {
  const [value, setValue] = useState(muscle.target)
  const target = Number(value)
  const valid = Number.isInteger(target) && target >= 1 && target <= 100
  const cells = Math.ceil(Math.max(target || 0, muscle.volume))
  const totals = new Map()
  for (const s of muscle.sources.values()) totals.set(s.name, (totals.get(s.name) || 0) + s.credit * s.sets)
  return (
    <>
      <FocusMap muscle={muscle} />
      <div className="row items-end">
        <p className="muscle-count tabular">
          <strong>{muscle.volume}</strong> / {valid ? target : '–'} sets
        </p>
        <div className="flex items-center gap-1">
          <button
            className="icon"
            disabled={target <= 1}
            aria-label="Decrease target"
            onClick={() => setValue(target - 1)}
          >
            <Minus size={17} />
          </button>
          <input
            aria-label="Weekly set target"
            className="w-14 text-center tabular"
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 3))}
          />
          <button
            className="icon"
            disabled={target >= 100}
            aria-label="Increase target"
            onClick={() => setValue(target + 1)}
          >
            <Plus size={17} />
          </button>
        </div>
      </div>
      {cells <= 30 ? (
        <div className="set-cells" style={{ '--fill': muscle.color }}>
          {Array.from({ length: cells }, (_, i) => (
            <i
              key={i}
              className={cn(
                i + 1 <= muscle.volume ? 'is-on' : i < muscle.volume && 'is-half',
                i >= target && 'is-over',
              )}
            />
          ))}
        </div>
      ) : (
        <div className="track">
          <div style={{ '--progress': Math.min(1, muscle.volume / (target || 1)), background: muscle.color }} />
        </div>
      )}
      <Button
        className="w-full"
        disabled={!valid}
        onClick={() => {
          if (save(target)) close()
        }}
      >
        Lock in
      </Button>
      {[...totals].map(([name, sets]) => (
        <div className="row" key={name}>
          <Pictogram exercise={library.find((e) => e.name === name) || { name }} size={32} />
          <span className="flex-1 truncate">{name}</span>
          <b className="text-primary tabular">+{sets}</b>
        </div>
      ))}
    </>
  )
}

export default function VolumeTracker({ sessions, targets = {}, save, dialog, setDialog, library, Sheet }) {
  const [openTargets, setOpenTargets] = useState(false)

  const { groups, sortedGroups, data, coverage, progress } = useMemo(() => {
    const totals = breakdown(sessions)
    const list = [...new Set([...names, ...totals.keys()])].map((name) => {
      const { volume, sources } = totals.get(name) || { volume: 0, sources: new Map() }
      const target = targets[name] || 6
      const frequency = band(volume, target)
      return {
        name,
        muscles: regions[name],
        volume,
        target,
        sources,
        frequency,
        color: colors[frequency - 1],
        percent: Math.min(100, (100 * volume) / target),
      }
    })
    const mapped = list.filter((g) => g.muscles)
    const cov = mapped.filter((g) => g.volume).length
    const prog = mapped.reduce((n, g) => n + g.percent, 0) / mapped.length
    const sorted = [...list].sort((a, b) => b.percent - a.percent)
    return { groups: list, sortedGroups: sorted, data: mapped, coverage: cov, progress: prog }
  }, [sessions, targets])

  const selected = groups.find((g) => g.name === dialog?.muscle)
  const pick = useCallback((name) => setDialog({ muscle: name }), [setDialog])
  const close = useCallback(() => setDialog(null), [setDialog])

  return (
    <>
      <section className="muscle-map">
        <BodyMaps data={data} onPick={pick} />
        <div className="flex gap-1">
          {colors.map((c) => (
            <span key={c} className="flex-1 h-1.5 rounded-full" style={{ background: c }} />
          ))}
        </div>
        <div className="row mt-1 text-xs text-zinc-400">
          <span>0 sets</span>
          <span>Building</span>
          <span>Goal</span>
          <span>Over</span>
        </div>
        <div className="row mt-4 tabular">
          <p>
            <b className="text-white">{Math.floor(progress)}%</b> of weekly targets
          </p>
          <p>
            {coverage} of {data.length} muscles trained
          </p>
        </div>
      </section>
      {selected && (
        <Sheet title={selected.name} close={close} swipeOnly>
          <Target
            muscle={selected}
            library={library}
            close={close}
            save={(target) => save({ targets: { ...targets, [selected.name]: target } })}
          />
        </Sheet>
      )}
      <div className="mt-2 mb-4">
        <button
          className="row w-full text-left py-2"
          aria-expanded={openTargets}
          onClick={() => setOpenTargets((v) => !v)}
        >
          <span className="font-medium">All muscle targets</span>
          <ChevronRight
            size={18}
            className={cn('accordion-chevron text-zinc-400', openTargets && 'is-open')}
          />
        </button>
        <div className={cn('accordion-body', openTargets && 'is-open')}>
          <div className="accordion-inner">
            <div className="pt-2">
              {sortedGroups.map((g) => (
                <button
                  className="w-full py-3 border-b panel-tap"
                  onClick={() => pick(g.name)}
                  key={g.name}
                >
                  <div className="row">
                    <b>{g.name}</b>
                    <span className="ml-auto tabular">
                      {g.volume} / {g.target} sets
                    </span>
                    <ChevronRight size={16} className="chev" />
                  </div>
                  <div className="track">
                    <div style={{ '--progress': g.percent / 100, background: g.color }} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
