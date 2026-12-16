import { memo, useEffect, useMemo, useRef } from 'react'
import { Check, ChevronsDown, ChevronsUp, Ellipsis, Plus, Timer, Trash2, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import DragHandle from './DragHandle'
import { score, minutes } from './model'

function average(sets) {
  return sets.reduce((n, s) => n + score(s), 0) / (sets.length || 1)
}

const pulse = (ms) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    // Ignore when unavailable
  }
}

const SWIPE_THRESHOLD = 88
const SWIPE_MAX = 132

const ExerciseHeading = memo(function ExerciseHeading({ e, i, letter, move, menu, pr }) {
  const headRef = useRef(null)
  const bgRef = useRef(null)
  const state = useRef({ active: false, x: 0, y: 0, dx: 0, armed: false, raf: 0 })

  useEffect(() => {
    const s = state.current
    return () => {
      if (s.raf) cancelAnimationFrame(s.raf)
    }
  }, [])

  const applyOffset = (dx, swiping) => {
    const head = headRef.current
    const bg = bgRef.current
    if (!head || !bg) return
    head.classList.toggle('is-swiping', swiping)
    head.style.transform = dx ? `translate3d(${dx}px, 0, 0)` : ''
    bg.classList.toggle('is-visible', swiping && Math.abs(dx) > 4)
    const armed = Math.abs(dx) >= SWIPE_THRESHOLD
    if (armed !== state.current.armed) {
      state.current.armed = armed
      bg.classList.toggle('is-armed', armed)
      if (armed && swiping) pulse(10)
    }
  }

  return (
    <div className="exercise-label" data-drop="exercise" data-index={i} data-mode="pair">
      <div ref={bgRef} className="exercise-delete-bg" aria-hidden="true">
        <Trash2 size={20} />
        <Trash2 size={20} />
      </div>
      <div
        ref={headRef}
        className="row exercise-heading"
        onTouchStart={(event) => {
          if (event.target.closest('button')) {
            state.current.active = false
            return
          }
          const t = event.touches[0]
          state.current = {
            active: true,
            x: t.clientX,
            y: t.clientY,
            dx: 0,
            armed: false,
            raf: state.current.raf,
          }
        }}
        onTouchMove={(event) => {
          const s = state.current
          if (!s.active) return
          const x = event.touches[0].clientX - s.x
          const y = event.touches[0].clientY - s.y
          if (Math.abs(y) > Math.abs(x) * 0.65 && Math.abs(s.dx) < 12) {
            s.active = false
            applyOffset(0, false)
            return
          }
          // Subtle rubber-band resistance past trigger threshold.
          const abs = Math.abs(x)
          const damped =
            abs > SWIPE_THRESHOLD
              ? SWIPE_THRESHOLD + (abs - SWIPE_THRESHOLD) * 0.35
              : abs
          s.dx = Math.sign(x) * Math.min(damped, SWIPE_MAX)
          if (!s.raf) {
            s.raf = requestAnimationFrame(() => {
              s.raf = 0
              if (state.current.active) applyOffset(state.current.dx, true)
            })
          }
        }}
        onTouchCancel={() => {
          state.current.active = false
          applyOffset(0, false)
        }}
        onTouchEnd={(event) => {
          const s = state.current
          if (!s.active) return
          s.active = false
          const rawDx = event.changedTouches[0].clientX - s.x
          applyOffset(0, false)
          if (Math.abs(rawDx) > SWIPE_THRESHOLD) menu('remove')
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
        {pr && <b className="text-yellow-300 text-xs badge-pop">PR</b>}
        <button className="icon" aria-label={'Actions for ' + e.name} onClick={() => menu('menu')}>
          <Ellipsis />
        </button>
      </div>
    </div>
  )
})

function valid(s, body) {
  return (
    (body || (/^\d+(\.\d{1,2})?$/.test(s.weight) && +s.weight > 0 && +s.weight <= 9999)) &&
    /^\d{1,4}$/.test(s.reps) &&
    +s.reps > 0
  )
}

const SetRow = memo(function SetRow({ entry, j, editSet, rate }) {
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
      onChange={(event) =>
        editSet(i, j, { [field]: event.target.value.replace(',', '.') }, undefined, { defer: true })
      }
    />
  )
  return (
    <div className={cn('set', s.effort ? 'done' : (s.weight || s.reps) && 'in-progress')}>
      <span className="tabular">
        {best ? (
          <span className="trophy-pop text-xs leading-tight">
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
})

export default function ExerciseCards({
  items,
  history,
  rest,
  move,
  editSet,
  patch,
  setDialog,
}) {
  // Pre-index historical sets by exercise name once per history update (O(H) instead of O(E*H) per keystroke).
  const byExercise = useMemo(() => {
    const map = new Map()
    for (const session of history) {
      const grouped = new Map()
      for (const row of session.sets) {
        if (!grouped.has(row.name)) grouped.set(row.name, [])
        grouped.get(row.name).push(row)
      }
      for (const [name, list] of grouped) {
        if (!map.has(name)) map.set(name, { previous: [], record: 0 })
        const bucket = map.get(name)
        bucket.previous.push(list)
        for (const r of list) {
          const val = score(r)
          if (val > bucket.record) bucket.record = val
        }
      }
    }
    return map
  }, [history])

  const groups = useMemo(() => {
    const result = new Map()
    items.forEach((e, i) => {
      const key = e.group || i
      if (!result.has(key)) result.set(key, [])
      const group = result.get(key)
      const hist = byExercise.get(e.name)
      const previous = hist ? hist.previous : []
      const completed = e.sets.filter((s) => s.effort)
      group.push({
        e,
        i,
        letter: e.group
          ? (group.length >= 26 ? String.fromCharCode(64 + Math.floor(group.length / 26)) : '') +
            String.fromCharCode(65 + (group.length % 26))
          : '',
        previous,
        record: hist ? hist.record : 0,
        pr:
          previous.length > 0 &&
          completed.length === e.sets.length &&
          average(completed) > average(previous[0]),
      })
    })
    return [...result]
  }, [items, byExercise])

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
      {groups.map(([key, group]) => {
        const count = Math.max(...group.map((x) => x.e.sets.length))
        const seconds = group[0].e.rest ?? rest
        const complete = group.every((x) => x.e.sets.every((s) => s.effort))
        return (
          <div key={key}>
            <div className="drop-gap" data-drop="exercise" data-mode="before" data-index={group[0].i} />
            <section className="panel exercise-block">
              {(group.length > 1 || complete) && (
                <div className="row mb-1">
                  {group.length > 1 && <small>Superset · {group.length} exercises</small>}
                  {complete && (
                    <span className="ml-auto rounded-full border border-green-600 text-green-300 bg-green-950 p-1 badge-pop">
                      <Check size={15} />
                    </span>
                  )}
                </div>
              )}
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
