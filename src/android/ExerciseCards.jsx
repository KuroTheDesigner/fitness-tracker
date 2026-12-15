import { useRef, useState } from 'react'
import { Check, ChevronsDown, ChevronsUp, Ellipsis, Plus, Timer, Trash2, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import DragHandle from './DragHandle'

import { score, minutes } from './model'
function average(sets) {
  return sets.reduce((n, s) => n + score(s), 0) / (sets.length || 1)
}

function ExerciseHeading({ e, i, letter, move, menu, pr }) {
  const [dx, setDx] = useState(0)
  const origin = useRef()
  return (
    <div className="exercise-label" data-drop="exercise" data-index={i} data-mode="pair">
      {dx !== 0 && (
        <div className="absolute inset-0 px-4 bg-red-700 flex justify-between items-center">
          <Trash2 />
          <Trash2 />
        </div>
      )}
      <div
        className="row exercise-heading"
        style={{ transform: 'translateX(' + dx + 'px)' }}
        onTouchStart={(event) => {
          origin.current = event.target.closest('button') ? null : event.touches[0]
        }}
        onTouchMove={(event) => {
          if (!origin.current) return
          const x = event.touches[0].clientX - origin.current.clientX
          const y = event.touches[0].clientY - origin.current.clientY
          if (Math.abs(y) > Math.abs(x) * 0.6) {
            origin.current = null
            setDx(0)
          } else setDx(Math.max(-128, Math.min(x, 128)))
        }}
        onTouchCancel={() => setDx(0)}
        onTouchEnd={(event) => {
          if (origin.current && Math.abs(event.changedTouches[0].clientX - origin.current.clientX) > 88)
            menu('remove')
          setDx(0)
          origin.current = null
        }}
      >
        <DragHandle index={i} drop={move} kind="exercise" label={'Move ' + e.name} />
        <div className="flex-1 min-w-0">
          <b>
            {letter && <span className="text-primary">{letter} · </span>}
            {e.name}
          </b>
          <p>
            {e.muscle} · {e.target || '8-12'} reps
          </p>
        </div>
        {pr && <b className="text-yellow-300 text-xs">PR</b>}
        <button className="icon" aria-label={'Actions for ' + e.name} onClick={() => menu('menu')}>
          <Ellipsis />
        </button>
      </div>
    </div>
  )
}

function valid(s, body) {
  return (
    (body || (/^\d+(\.\d{1,2})?$/.test(s.weight) && +s.weight > 0 && +s.weight <= 9999)) &&
    /^\d{1,4}$/.test(s.reps) &&
    +s.reps > 0
  )
}

function SetRow({ entry, j, editSet, rate }) {
  const { e, i, letter, previous, record } = entry
  const s = e.sets[j]
  if (!s) return null
  const [last, older] = previous.map((list) => list.find((row) => row.number === j + 1)).filter(Boolean)
  const trend = last && older && !s.effort ? last.reps - older.reps : 0
  const best =
    s.effort &&
    record > 0 &&
    score(s) > record &&
    e.sets.every(
      (other, k) =>
        !other.effort || k === j || score(s) > score(other) || (score(s) === score(other) && j < k),
    )
  const input = (field, label) => (
    <input
      inputMode={field === 'weight' ? 'decimal' : 'numeric'}
      aria-label={label}
      value={s[field] || ''}
      maxLength={field === 'weight' ? 7 : 4}
      placeholder={String(last?.[field] || '–')}
      disabled={!!s.effort}
      onChange={(event) => editSet(i, j, { [field]: event.target.value.replace(',', '.') })}
    />
  )
  return (
    <div className={cn('set', s.effort ? 'done' : (s.weight || s.reps) && 'in-progress')}>
      <span>
        {best ? (
          <span className="block text-xs leading-tight">
            <Trophy className="mx-auto" size={14} color="gold" />
            {letter && String(j + 1) + letter}
          </span>
        ) : (
          String(j + 1) + letter
        )}
      </span>
      <span className="previous">
        {last?.effort && <i className={'dot ' + last.effort} />}
        {last ? (last.weight ? last.weight + '×' : '') + last.reps : '—'}
        {trend > 0 ? (
          <ChevronsUp size={13} color="#00ff66" />
        ) : trend < 0 ? (
          <ChevronsDown size={13} color="#ff6958" />
        ) : null}
      </span>
      {e.body ? <span>—</span> : input('weight', 'Kilograms')}
      {input('reps', 'Reps')}
      <button
        className={'icon effort ' + (s.effort || '')}
        aria-label={s.effort ? 'Undo ' + s.effort : 'Rate set'}
        disabled={!valid(s, e.body)}
        onClick={() => (s.effort ? editSet(i, j, { effort: null }, { restUntil: 0 }) : rate(i, j))}
      >
        {s.effort ? (
          <span className="text-xs">{s.effort}</span>
        ) : (
          <span className="rounded-full border p-1">
            <Check size={16} />
          </span>
        )}
      </button>
    </div>
  )
}

export default function ExerciseCards({
  items,
  history,
  rest,
  move,
  editSet,
  patch,
  setDialog,
}) {
  const groups = new Map()
  items.forEach((e, i) => {
    const key = e.group || i
    if (!groups.has(key)) groups.set(key, [])
    const group = groups.get(key)
    const previous = history
      .map((s) => s.sets.filter((row) => row.name === e.name))
      .filter((sets) => sets.length)
    const completed = e.sets.filter((s) => s.effort)
    group.push({
      e,
      i,
      letter: e.group
        ? (group.length >= 26 ? String.fromCharCode(64 + Math.floor(group.length / 26)) : '') +
          String.fromCharCode(65 + (group.length % 26))
        : '',
      previous,
      record: Math.max(0, ...previous.flat().map(score)),
      pr:
        previous.length > 0 &&
        completed.length === e.sets.length &&
        average(completed) > average(previous[0]),
    })
  })
  function setRest(group, value) {
    patch({ items: items.map((e, i) => (group.some((x) => x.i === i) ? { ...e, rest: value } : e)) })
  }
  function changeCount(group, delta) {
    patch({
      items: items.map((e, i) =>
        group.some((x) => x.i === i)
          ? { ...e, sets: delta > 0 ? [...e.sets, {}] : e.sets.slice(0, -1) }
          : e,
      ),
    })
  }
  return (
    <>
      {[...groups].map(([key, group]) => {
        const count = Math.max(...group.map((x) => x.e.sets.length))
        const seconds = group[0].e.rest ?? rest
        const complete = group.every((x) => x.e.sets.every((s) => s.effort))
        return (
          <div key={key}>
            <div className="drop-gap" data-drop="exercise" data-mode="before" data-index={group[0].i} />
            <section className="panel exercise-block">
              <div className="row">
                {group.length > 1 && <small>Superset · {group.length} exercises</small>}
                {complete && (
                  <span className="ml-auto rounded-full border border-green-600 text-green-300 bg-green-950 p-1">
                    <Check size={15} />
                  </span>
                )}
              </div>
              {group.map((entry) => (
                <ExerciseHeading
                  key={entry.i}
                  {...entry}
                  move={move}
                  menu={(type) => setDialog({ type, index: entry.i })}
                />
              ))}
              <div className="set labels">
                <span>Set</span>
                <span>Previous</span>
                <span>{group.some((x) => !x.e.body) && 'Kg'}</span>
                <span>Reps</span>
                <span>Effort</span>
              </div>
              {Array.from({ length: count }, (_, j) =>
                group.map((entry) => (
                  <SetRow
                    key={entry.i + '-' + j}
                    entry={entry}
                    j={j}
                    editSet={editSet}
                    rate={(index, j) => setDialog({ type: 'effort', index, j })}
                  />
                )),
              )}
              <label className="row mt-3 text-sm text-zinc-300">
                <span className="flex-1">Rest between sets</span>
                <select
                  className="!py-2"
                  value={seconds}
                  onChange={(event) => setRest(group, +event.target.value)}
                >
                  {[0, 30, 60, 90, 120, 180].map((n) => (
                    <option key={n} value={n}>
                      {n ? minutes(n) : 'Off'}
                    </option>
                  ))}
                </select>
              </label>
              <div className="row mt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!seconds}
                  onClick={() => patch({ restUntil: Date.now() + seconds * 1000 })}
                >
                  <Timer /> Rest now
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={count >= 30}
                  onClick={() => changeCount(group, 1)}
                >
                  <Plus /> Set
                </Button>
                {group.every(
                  (x) =>
                    x.e.sets.length > 1 &&
                    !x.e.sets.at(-1).effort &&
                    !x.e.sets.at(-1).weight &&
                    !x.e.sets.at(-1).reps,
                ) && (
                  <Button variant="ghost" size="sm" onClick={() => changeCount(group, -1)}>
                    Remove last
                  </Button>
                )}
              </div>
            </section>
          </div>
        )
      })}
      <div className="drop-gap" data-drop="exercise" data-index={items.length} data-mode="before" />
    </>
  )
}
