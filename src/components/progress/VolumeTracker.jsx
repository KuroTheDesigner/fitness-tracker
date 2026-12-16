import { memo, useCallback, useMemo, useState } from 'react'
import { format } from 'date-fns'
import Model from 'react-body-highlighter'
import { ChevronRight, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { muscleCredits } from '@/utils/volumeMath'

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
const colors = ['#763337', '#ff5656', '#ed791f', '#ffd54b', '#39bb73', '#00ff66']
function band(volume, target) {
  if (!volume) return 1
  if (volume > target) return 6
  if (volume === target) return 5
  return volume * 3 >= target * 2 ? 4 : volume * 3 >= target ? 3 : 2
}

export function breakdown(sessions) {
  const result = new Map()
  for (const session of sessions) {
    for (const set of session.sets) {
      for (const [muscle, credit] of muscleCredits(set.muscle, set.secondary)) {
        if (!result.has(muscle)) result.set(muscle, { volume: 0, sources: new Map() })
        const group = result.get(muscle)
        const key = session.id + '-' + set.name
        const source = group.sources.get(key) || {
          name: set.name,
          session: session.name,
          date: session.completedAt,
          credit,
          sets: 0,
        }
        source.sets++
        group.sources.set(key, source)
        group.volume += credit
      }
    }
  }
  return result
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

function Target({ muscle, save, close }) {
  const [value, setValue] = useState(muscle.target)
  const target = Number(value)
  const valid = Number.isInteger(target) && target >= 1 && target <= 100
  const remaining = Math.max(0, muscle.volume - muscle.target)
  return (
    <>
      <div className="row">
        <h3 className="tabular">
          {muscle.volume} / {muscle.target} sets
        </h3>
        <p className="tabular">
          {remaining
            ? remaining + ' over target'
            : muscle.volume === muscle.target
              ? 'Target met'
              : muscle.target - muscle.volume + ' remaining'}
        </p>
      </div>
      <div className="track">
        <div style={{ '--progress': muscle.percent / 100, background: muscle.color }} />
      </div>
      <div className="row">
        <b>Weekly target</b>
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
          className="w-16 text-center tabular"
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
      <Button
        className="w-full"
        disabled={!valid}
        onClick={() => {
          if (save(target)) close()
        }}
      >
        Save target
      </Button>
      <h3 className="pt-2">Contributions</h3>
      {!muscle.sources.size && <p>No sets for this muscle this week.</p>}
      {[...muscle.sources].map(([key, s]) => (
        <div className="row border-t pt-3" key={key}>
          <div>
            <b>{s.name}</b>
            <p>
              {s.session} · {format(s.date, 'd MMM, HH:mm')}
            </p>
            <p className="tabular">
              {s.credit === 1 ? 'Primary' : 'Secondary'} · {s.sets} × {s.credit}
            </p>
          </div>
          <b className="text-primary tabular">+{s.credit * s.sets}</b>
        </div>
      ))}
    </>
  )
}

export default function VolumeTracker({ sessions, targets = {}, save, dialog, setDialog, Sheet }) {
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
      <section className="panel muscle-map">
        <div className="row">
          <div>
            <h2>{Math.floor(progress)}%</h2>
            <p>Weekly volume</p>
          </div>
          <div className="text-right tabular">
            <b>{Math.round((coverage / data.length) * 100)}% coverage</b>
            <p>
              {coverage} of {data.length} groups
            </p>
            <p>
              {sessions.length} workout{sessions.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>
        <div className="track">
          <div style={{ '--progress': progress / 100 }} />
        </div>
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
      </section>
      <div className="mt-4" />
      {selected && (
        <Sheet title={selected.name} close={close}>
          <Target
            muscle={selected}
            close={close}
            save={(target) => save({ targets: { ...targets, [selected.name]: target } })}
          />
        </Sheet>
      )}
      <div className="panel mb-4">
        <button
          className="row w-full text-left"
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
