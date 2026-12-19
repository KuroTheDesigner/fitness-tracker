import { useMemo } from 'react'
import { format } from 'date-fns'
import { ArrowLeft } from 'lucide-react'
import Pictogram from './Pictogram'
import { personalBests } from './model'

const label = (s) => (s.weight ? s.weight + ' × ' + s.reps : s.reps + ' reps')

function Bar({ set, share, best }) {
  return (
    <div className={'pr-bar' + (best ? ' is-best' : '')}>
      <span style={{ '--share': share }} />
      <em className="tabular">{label(set)}</em>
    </div>
  )
}

// One exercise: its best set against the best from an earlier workout. Bar length is weight × reps.
export function Record({ entry: { best, before }, library }) {
  const info = library.find((e) => e.name === best.name) || best
  const gain = before && Math.round((100 * (best.value - before.value)) / before.value)
  return (
    <li className="pr-row">
      <Pictogram exercise={info} size={44} />
      <div className="min-w-0 flex-1">
        <div className="row">
          <b className="truncate">{best.name}</b>
          {gain > 0 && <strong className="pr-gain tabular">+{gain}%</strong>}
        </div>
        <Bar set={best} share={1} best />
        {before && <Bar set={before} share={before.value / best.value} />}
      </div>
    </li>
  )
}

export default function Records({ history, library, close }) {
  const months = useMemo(() => {
    const groups = new Map()
    for (const entry of personalBests(history)) {
      const month = format(entry.best.completedAt, 'MMMM yyyy')
      if (!groups.has(month)) groups.set(month, [])
      groups.get(month).push(entry)
    }
    return [...groups]
  }, [history])

  return (
    <>
      <div className="row mb-2">
        <button className="icon" aria-label="Back to progress" onClick={close}>
          <ArrowLeft />
        </button>
        <h1 className="flex-1 !mt-0">Personal bests</h1>
      </div>
      <div className="pr-legend">
        <span className="is-best">Best</span>
        <span>Earlier best</span>
      </div>
      {!months.length && <p className="mt-6">Rate a set to set your first record.</p>}
      {months.map(([month, list]) => (
        <section key={month} className="mt-6">
          <h2>{month}</h2>
          <ul>
            {list.map((entry) => (
              <Record key={entry.best.name} entry={entry} library={library} />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
