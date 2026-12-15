import { useState } from 'react'
import { addDays, addWeeks, format } from 'date-fns'
import { score, volume } from './model'

export default function Trends({ history, from, records }) {
  const [range, setRange] = useState(4)
  const [metric, setMetric] = useState('load')
  const [exercise, setExercise] = useState('')
  const name = exercise || records.keys().next().value
  const daily = range === 1
  const count = daily ? 7 : range
  const bars = Array.from({ length: count }, (_, index) => {
    const start = daily ? addDays(from, index) : addWeeks(from, index - range + 1)
    const end = daily ? addDays(start, 1) : addWeeks(start, 1)
    const sessions = history.filter((s) => s.completedAt >= start && s.completedAt < end)
    const sets = sessions.flatMap((s) => s.sets)
    const top = sets.filter((s) => s.name === name).sort((a, b) => score(b) - score(a))[0]
    const value =
      metric === 'load'
        ? volume(sets)
        : metric === 'sessions'
          ? sessions.length
          : metric === 'sets'
            ? sets.length
          : top ? score(top) : 0
    return { start, value, top, sessions: sessions.length }
  })
  const [selected, setSelected] = useState(null)
  const latest = daily ? bars.findLastIndex((b) => b.value) : -1
  const index = selected ?? (latest < 0 ? count - 1 : latest)
  const max = Math.max(1, ...bars.map((b) => b.value))
  const active = bars.filter((b) => b.sessions).length
  const label = ({ value, top }) => {
    if (metric === 'best') return top ? (top.weight ? top.weight + ' kg × ' : '') + top.reps + ' reps' : 'None'
    if (metric === 'load') return value.toLocaleString() + ' kg'
    return value + (metric === 'sets' ? ' set' : ' workout') + (value === 1 ? '' : 's')
  }
  return (
    <section className="panel">
      <div className="row">
        <h2>Trends</h2>
        <select
          aria-label="Time shown"
          value={range}
          onChange={(e) => {
            setSelected(null)
            setRange(+e.target.value)
          }}
        >
          <option value={1}>1 week</option>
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
          ['sets', 'Sets'],
          ['best', 'Best set'],
        ].map(([key, text]) => (
          <button
            key={key}
            className={
              'flex-1 rounded-lg py-3 ' + (metric === key ? 'bg-primary text-black font-bold' : '')
            }
            onClick={() => setMetric(key)}
          >
            {text}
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
            <p className="mt-2">{records.get(name)?.weight ? 'Best weight × reps' : 'Most reps in a set'}</p>
          </>
        ) : (
          <p className="mt-2">Log a set to compare exercises.</p>
        ))}
      <div className="row mt-4">
        <b>{format(bars[index].start, daily ? 'EEEE d MMM' : 'd MMM yy')}</b>
        <strong className="text-primary">
          {label(bars[index])}
        </strong>
      </div>
      <div className="flex h-28 border-b" key={metric + range + name}>
        {bars.map((bar, i) => (
          <button
            key={i}
            aria-label={format(bar.start, 'd MMM') + ', ' + label(bar)}
            onClick={() => setSelected(i)}
            className="flex-1 flex items-end justify-center"
          >
            <span
              className={'trend-bar ' + (i === index ? 'bg-primary' : 'bg-emerald-700')}
              style={{ height: Math.max(3, (bar.value / max) * 90) + '%' }}
            />
          </button>
        ))}
      </div>
      <div className="row mt-2 text-zinc-400 text-xs">
        <span>{format(bars[0].start, 'd MMM')}</span>
        <span>{format(bars[count - 1].start, 'd MMM')}</span>
      </div>
      <p className="mt-3">
        Trained in {active} of {count} {daily ? 'days' : 'weeks'}. Tap a bar for details.
      </p>
    </section>
  )
}
