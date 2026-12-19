import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Ellipsis, Minus, Plus, Timer, Trash2, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import DragHandle from './DragHandle'
import { score, restCommand, minutes, repTrend, slotLetter } from './model'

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
const EMPTY_PAIR = []

const ExerciseHeading = memo(function ExerciseHeading({ e, i, letter, move, onMenu, pr }) {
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
          if (Math.abs(rawDx) > SWIPE_THRESHOLD) onMenu('remove', i)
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
        <button className="icon" aria-label={'Actions for ' + e.name} onClick={() => onMenu('menu', i)}>
          <Ellipsis />
        </button>
      </div>
    </div>
  )
})

function rateHint(s, body) {
  if (!body && !s.weight && !s.reps) return 'Enter kg and reps to rate this set.'
  if (!body && (!/^\d+(\.\d{1,2})?$/.test(s.weight) || !(+s.weight > 0 && +s.weight <= 9999)))
    return s.weight ? 'Enter 0.01–9999 kg with up to two decimal places.' : 'Enter kg to rate this set.'
  if (!/^\d{1,4}$/.test(s.reps) || !+s.reps)
    return s.reps ? 'Enter 1–9999 whole reps.' : body ? 'Bodyweight set. Enter reps only.' : 'Enter reps to rate this set.'
  return ''
}

const SetRow = memo(function SetRow({ s, i, j, body, letter, last, older, best, next, editSet, onRate }) {
  const [showHint, setShowHint] = useState(false)
  if (!s) return null
  const hint = s.effort ? '' : rateHint(s, body)
  const trend = s.effort ? 0 : repTrend(last?.reps, older?.reps)
  const Chevron = trend > 0 ? ChevronUp : ChevronDown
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
    <div className={cn('set', s.effort ? 'done' : (s.weight || s.reps) && 'in-progress', next && 'is-next')}>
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
        {!!last?.weight && <span>{last.weight}×</span>}
        <span className="inline-flex items-center gap-0.5">
          {last?.effort && <i className={'dot ' + last.effort} />}
          {last?.reps ?? '—'}
          {!!trend && (
            <span role="img" aria-label={trend > 0 ? 'More reps' : 'Fewer reps'}>
              {Array.from({ length: Math.abs(trend) }, (_, k) => (
                <Chevron key={k} size={12} strokeWidth={3} color={trend > 0 ? '#00ff66' : '#ff6958'} />
              ))}
            </span>
          )}
        </span>
      </span>
      {body ? <span>—</span> : input('weight', 'Kilograms')}
      {input('reps', 'Reps')}
      <button
        className={'icon effort ' + (s.effort || '')}
        aria-label={s.effort ? 'Undo ' + s.effort : 'Rate set'}
        aria-disabled={!!hint}
        aria-description={hint || undefined}
        onClick={() => {
          if (hint) setShowHint(true)
          else if (s.effort) editSet(i, j, { effort: null }, restCommand(0))
          else onRate(i, j)
        }}
      >
        {s.effort ? (
          <span className="text-xs">{s.effort}</span>
        ) : (
          <span className="rounded-full border p-1">
            <Check size={16} />
          </span>
        )}
      </button>
      {hint && (showHint || s.weight || s.reps) && (
        <span role="status" className="col-span-full text-xs text-zinc-300 pb-1">{hint}</span>
      )}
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
  onMenu,
  onRate,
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
        if (!map.has(name)) map.set(name, { previous: [], bySet: new Map(), record: 0 })
        const bucket = map.get(name)
        bucket.previous.push(list)
        const seen = new Set()
        for (const r of list) {
          const val = score(r)
          if (val > bucket.record) bucket.record = val
          if (!seen.has(r.number)) {
            seen.add(r.number)
            const pair = bucket.bySet.get(r.number)
            if (!pair) bucket.bySet.set(r.number, [r])
            else if (pair.length < 2) pair.push(r)
          }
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
      const record = hist ? hist.record : 0
      const completed = e.sets.filter((s) => s.effort)
      let bestIdx = -1
      if (record > 0) {
        let topScore = record
        e.sets.forEach((s, k) => {
          if (!s.effort) return
          const sc = score(s)
          if (sc > topScore) {
            topScore = sc
            bestIdx = k
          }
        })
      }
      group.push({
        e,
        i,
        letter: e.group ? slotLetter(group.length) : '',
        bySet: hist?.bySet,
        bestIdx,
        pr:
          previous.length > 0 &&
          completed.length === e.sets.length &&
          average(completed) > average(previous[0]),
      })
    })
    return [...result]
  }, [items, byExercise])

  // The first unrated set in the order the rows appear, so supersets alternate.
  const next = useMemo(() => {
    for (const [, group] of groups) {
      const count = Math.max(...group.map((x) => x.e.sets.length))
      for (let j = 0; j < count; j++)
        for (const { e, i } of group) if (e.sets[j] && !e.sets[j].effort) return i + '-' + j
    }
  }, [groups])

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
                  e={entry.e}
                  i={entry.i}
                  letter={entry.letter}
                  pr={entry.pr}
                  move={move}
                  onMenu={onMenu}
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
                group.map((entry) => {
                  const [last, older] = entry.bySet?.get(j + 1) || EMPTY_PAIR
                  return (
                    <SetRow
                      key={entry.i + '-' + j}
                      s={entry.e.sets[j]}
                      i={entry.i}
                      j={j}
                      body={entry.e.body}
                      letter={entry.letter}
                      last={last}
                      older={older}
                      best={entry.bestIdx === j}
                      next={next === entry.i + '-' + j}
                      editSet={editSet}
                      onRate={onRate}
                    />
                  )
                }),
              )}
              <label className="row mt-3 text-sm text-zinc-300">
                <span className="flex-1">Rest between sets</span>
                <select
                  className="!py-2"
                  value={seconds}
                  onChange={(event) => setRest(group, +event.target.value)}
                >
                  {[0, 30, 60, 75, 90, 120, 180].map((n) => (
                    <option key={n} value={n}>
                      {n ? minutes(n) : 'Off'}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  disabled={!seconds}
                  onClick={() => patch(restCommand(seconds * 1000))}
                >
                  <Timer /> Rest now
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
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
                  <Button variant="ghost" size="icon" className="size-11" aria-label="Remove last set" onClick={() => changeCount(group, -1)}>
                    <Minus />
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
