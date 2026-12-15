import { useState } from 'react'
import { format } from 'date-fns'
import Model from 'react-body-highlighter'
import { ChevronRight, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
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

function Target({ muscle, save, close }) {
  const [value, setValue] = useState(muscle.target)
  const target = Number(value)
  const valid = Number.isInteger(target) && target >= 1 && target <= 100
  const remaining = Math.max(0, muscle.volume - muscle.target)
  return (
    <>
      <div className="row">
        <h3>
          {muscle.volume} / {muscle.target} sets
        </h3>
        <p>
          {remaining
            ? remaining + ' over target'
            : muscle.volume === muscle.target
              ? 'Target met'
              : muscle.target - muscle.volume + ' remaining'}
        </p>
      </div>
      <div className="track">
        <div style={{ width: muscle.percent + '%', background: muscle.color }} />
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
          className="w-16 text-center"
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
            <p>
              {s.credit === 1 ? 'Primary' : 'Secondary'} · {s.sets} × {s.credit}
            </p>
          </div>
          <b className="text-primary">+{s.credit * s.sets}</b>
        </div>
      ))}
    </>
  )
}

export default function VolumeTracker({ sessions, targets = {}, save, dialog, setDialog, Sheet }) {
  const totals = breakdown(sessions)
  const groups = [...new Set([...names, ...totals.keys()])].map((name) => {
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
  const data = groups.filter((g) => g.muscles)
  const coverage = data.filter((g) => g.volume).length
  const progress = data.reduce((n, g) => n + g.percent, 0) / data.length
  const selected = groups.find((g) => g.name === dialog?.muscle)
  const pick = (name) => setDialog({ muscle: name })
  const close = () => setDialog(null)
  return (
    <>
      <section className="panel muscle-map">
        <div className="row">
          <div>
            <small>Weekly volume</small>
            <h2>{Math.floor(progress)}%</h2>
          </div>
          <div className="text-right">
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
          <div style={{ width: progress + '%' }} />
        </div>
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
                  if (group) pick(group.name)
                }}
              />
              <small>{i ? 'Back' : 'Front'}</small>
            </div>
          ))}
        </div>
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
      <p className="my-3">
        Tap a muscle to see its sets or edit its target. Secondary muscles earn half a set.
      </p>
      {selected && (
        <Sheet title={selected.name} close={close}>
          <Target
            muscle={selected}
            close={close}
            save={(target) => save({ targets: { ...targets, [selected.name]: target } })}
          />
        </Sheet>
      )}
      <details className="panel mb-4">
        <summary>All muscle targets</summary>
        {groups
          .sort((a, b) => b.percent - a.percent)
          .map((g) => (
            <button className="w-full py-3 border-b" onClick={() => pick(g.name)} key={g.name}>
              <div className="row">
                <b>{g.name}</b>
                <span className="ml-auto">
                  {g.volume} / {g.target} sets
                </span>
                <ChevronRight size={16} />
              </div>
              <div className="track">
                <div style={{ width: g.percent + '%', background: g.color }} />
              </div>
            </button>
          ))}
        <p className="mt-3">
          Coverage counts the muscle groups trained. Weekly volume averages progress toward each mapped
          muscle’s goal. Extra sets cannot replace a missed goal.
        </p>
      </details>
    </>
  )
}
