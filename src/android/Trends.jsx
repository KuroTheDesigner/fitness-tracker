import { useState } from 'react'
import { addWeeks, format } from 'date-fns'
import { score, volume } from './model'

export default function Trends({ history, from, records }) {
  const [range, setRange] = useState(4)
  const [metric, setMetric] = useState('load')
  const [exercise, setExercise] = useState('')
  const name = exercise || records.keys().next().value
  const weeks = Array.from({ length: range }, (_, index) => {
    const start = addWeeks(from, index - range + 1)
    const sessions = history.filter((s) => s.completedAt >= start && s.completedAt < addWeeks(start, 1))
    const sets = sessions.flatMap((s) => s.sets)
    const value =
      metric === 'load'
        ? volume(sets)
        : metric === 'sessions'
          ? sessions.length
          : Math.max(0, ...sets.filter((s) => s.name === name).map(score))
    return { start, value, sessions: sessions.length }
  })
  const [selected, setSelected] = useState(null)
  const index = selected ?? range - 1
  const max = Math.max(1, ...weeks.map((w) => w.value))
  const active = weeks.filter((w) => w.sessions).length
  const unit =
    metric === 'sessions' ? 'workouts' : metric === 'best' && !records.get(name)?.weight ? 'reps' : 'kg'
  return (
    <section className="panel">
      <div className="row">
        <h2>Trends</h2>
        <select
          aria-label="Weeks displayed"
          value={range}
          onChange={(e) => {
            setSelected(null)
            setRange(+e.target.value)
          }}
        >
          {[4, 8, 12].map((n) => (
            <option key={n} value={n}>
              {n} weeks
            </option>
          ))}
        </select>
      </div>
      <div className="flex mt-4 rounded-xl bg-black/40 p-1 text-xs">
        {[
          ['load', 'Kg lifted'],
          ['sessions', 'Workouts'],
          ['best', 'Best set'],
        ].map(([key, label]) => (
          <button
            key={key}
            className={
              'flex-1 rounded-lg py-3 ' + (metric === key ? 'bg-primary text-black font-bold' : '')
            }
            onClick={() => setMetric(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {metric === 'best' &&
        (name ? (
          <>
            <select
              aria-label="Exercise"
              className="w-full mt-3"
              value={name}
              onChange={(e) => setExercise(e.target.value)}
            >
              {[...records.keys()].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <p className="mt-2">{unit === 'kg' ? 'Best weight × reps' : 'Most reps in a set'}</p>
          </>
        ) : (
          <p className="mt-2">Log a set to compare exercises.</p>
        ))}
      <div className="row mt-4">
        <b>{format(weeks[index].start, 'd MMM yy')}</b>
        <strong className="text-primary">
          {+weeks[index].value.toFixed(2)}{' '}
          {weeks[index].value === 1 && unit !== 'kg' ? unit.slice(0, -1) : unit}
        </strong>
      </div>
      <div className="flex h-28 border-b" key={metric + range + name}>
        {weeks.map(({ start, value }, i) => (
          <button
            key={i}
            aria-label={format(start, 'd MMM') + ', ' + value + ' ' + unit}
            onClick={() => setSelected(i)}
            className="flex-1 flex items-end justify-center"
          >
            <span
              className={'trend-bar ' + (i === index ? 'bg-primary' : 'bg-emerald-700')}
              style={{ height: Math.max(3, (value / max) * 90) + '%' }}
            />
          </button>
        ))}
      </div>
      <div className="row mt-2 text-zinc-400 text-xs">
        <span>{format(weeks[0].start, 'd MMM')}</span>
        <span>{format(from, 'd MMM')}</span>
      </div>
      <p className="mt-3">
        Trained in {active} of {range} weeks. Tap a bar for details.
      </p>
    </section>
  )
}
