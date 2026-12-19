import Movement from '@/android/Movement'
import Muscle from '@/android/Muscle'
import Profile from './Profile'
import { Record } from './Records'
import DragHandle from './DragHandle'
import { Security } from './SignIn'
import { Suspense, lazy, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { addWeeks, format, isSameDay } from 'date-fns'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Dumbbell,
  GraduationCap,
  History,
  Play,
  Trash2,
  X,
  Trophy,
  Plus,
  ArrowLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  ApexPrism,
  PinStack,
  PlasmaV,
  Vig01,
  VoltHeart,
  VoltV,
} from '@/components/motifs/VigorMotifs'
import { breakdown } from '@/utils/volumeMath'
import { cn } from '@/lib/utils'
import { guideDetails, dailyMax, formVideo, personalBests, replayGroups, dateOf, dayIndex, minutes, monday, streak, todaySession, volume } from './model'
import { positions } from '../../convex/layout'

const Trends = lazy(() => import('./Trends'))

// Shrinks a hero title until its longest word fits, so no word splits across lines.
function HeroTitle({ children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    let width = 0
    const fit = () => {
      if (el.clientWidth === width) return
      width = el.clientWidth
      el.style.fontSize = ''
      for (let size = parseFloat(getComputedStyle(el).fontSize); el.scrollWidth > width && size > 16; )
        el.style.fontSize = --size + 'px'
    }
    fit()
    document.fonts.ready.then(() => ((width = 0), fit()))
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [children])
  return <h1 ref={ref}>{children}</h1>
}
const VolumeTracker = lazy(() => import('@/components/progress/VolumeTracker'))

const pulse = (ms) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    // Ignore when unavailable
  }
}

const DAY_SWIPE_THRESHOLD = 55
const DAY_SWIPE_MAX = 124

const DayCard = memo(function DayCard({
  p,
  i,
  date,
  logged,
  now,
  draft,
  todayIndex,
  flipped,
  onToggle,
  onHold,
  onOpen,
  onMove,
}) {
  const cardRef = useRef(null)
  const bgRef = useRef(null)
  const holdTimer = useRef(0)
  const holdVisualTimer = useRef(0)
  const state = useRef({ active: false, x: 0, y: 0, dx: 0, armed: false, suppressed: false, raf: 0 })

  useEffect(() => {
    const s = state.current
    return () => {
      clearTimeout(holdTimer.current)
      clearTimeout(holdVisualTimer.current)
      if (s.raf) cancelAnimationFrame(s.raf)
    }
  }, [])

  const clearHold = () => {
    clearTimeout(holdTimer.current)
    clearTimeout(holdVisualTimer.current)
    cardRef.current?.classList.remove('is-holding')
  }

  const applySwipe = (dx, swiping) => {
    const card = cardRef.current
    const bg = bgRef.current
    if (!card || !bg) return
    card.classList.toggle('is-swiping', swiping)
    card.style.transform = dx ? `translate3d(${dx}px, 0, 0)` : ''
    bg.classList.toggle('is-visible', swiping && Math.abs(dx) > 6)
    const armed = Math.abs(dx) >= DAY_SWIPE_THRESHOLD
    if (armed !== state.current.armed) {
      state.current.armed = armed
      bg.classList.toggle('is-armed', armed)
      if (armed && swiping) pulse(10)
    }
  }

  const nextActionLabel = p.active ? 'Rest day' : 'Train'

  return (
    <div className="flex gap-3 items-center">
      <div
        className={cn(
          'w-9 text-center font-semibold text-xs text-zinc-400 tabular',
          now && 'text-primary',
        )}
      >
        {p.day}
        <div className="text-lg">{format(date, 'd')}</div>
      </div>
      <div className="day-slot">
        <div
          ref={bgRef}
          className={cn('day-underlay', p.active && 'is-rest')}
          aria-hidden="true"
        >
          <span className="day-underlay-action">
            {p.active ? <Coffee size={14} /> : <Dumbbell size={14} />}
            <span>{nextActionLabel}</span>
          </span>
          <span className="day-underlay-action">
            {p.active ? <Coffee size={14} /> : <Dumbbell size={14} />}
            <span>{nextActionLabel}</span>
          </span>
        </div>
        <div
          ref={cardRef}
          className={cn('day', now && 'now', !p.active && !logged && 'muted', flipped && 'is-flipped')}
          data-day
          data-drop="day"
          data-index={i}
        >
          <button
            className="row flex-1 text-left min-w-0"
            onContextMenu={(e) => e.preventDefault()}
            onTouchStart={(e) => {
              const t = e.touches[0]
              state.current = {
                active: true,
                x: t.clientX,
                y: t.clientY,
                dx: 0,
                armed: false,
                suppressed: false,
                raf: state.current.raf,
              }
              holdVisualTimer.current = setTimeout(() => {
                cardRef.current?.classList.add('is-holding')
              }, 140)
              holdTimer.current = setTimeout(() => {
                state.current.active = false
                state.current.suppressed = true
                clearHold()
                pulse(14)
                onHold(p)
              }, 550)
            }}
            onTouchMove={(e) => {
              const s = state.current
              if (!s.active) return
              const x = e.touches[0].clientX - s.x
              const y = e.touches[0].clientY - s.y
              if (Math.hypot(x, y) > 9) clearHold()
              if (Math.abs(y) > Math.abs(x) * 0.7 && Math.abs(s.dx) < 10) {
                s.active = false
                applySwipe(0, false)
                return
              }
              if (Math.abs(x) > 10) {
                const abs = Math.abs(x)
                const damped =
                  abs > DAY_SWIPE_THRESHOLD
                    ? DAY_SWIPE_THRESHOLD + (abs - DAY_SWIPE_THRESHOLD) * 0.55
                    : abs
                s.dx = Math.sign(x) * Math.min(damped, DAY_SWIPE_MAX)
                if (!s.raf) {
                  s.raf = requestAnimationFrame(() => {
                    s.raf = 0
                    if (state.current.active) applySwipe(state.current.dx, true)
                  })
                }
              }
            }}
            onTouchCancel={() => {
              clearHold()
              state.current.active = false
              applySwipe(0, false)
            }}
            onTouchEnd={(e) => {
              clearHold()
              const s = state.current
              if (!s.active) return
              s.active = false
              const dx = e.changedTouches[0].clientX - s.x
              const dy = e.changedTouches[0].clientY - s.y
              applySwipe(0, false)
              if (Math.abs(dx) > DAY_SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.8) {
                s.suppressed = true
                onToggle(p)
              }
            }}
            onClick={(event) => {
              if (state.current.suppressed) {
                state.current.suppressed = false
                return
              }
              if (event.detail === 0 || !state.current.active) onOpen(p, logged, now)
            }}
          >
            {logged ? <Check className="text-primary" /> : p.active ? <Dumbbell /> : <Coffee />}
            <b className="flex-1">{logged ? logged.name : p.active ? p.name : 'Rest day'}</b>
            <span className="text-xs">
              {logged
                ? 'Summary'
                : !p.active
                  ? 'Add'
                  : now
                    ? draft
                      ? 'Resume'
                      : 'Start'
                    : i < todayIndex
                      ? 'Not logged'
                      : 'Preview'}
            </span>
          </button>
          <DragHandle kind="day" index={i} drop={onMove} label={'Move ' + p.day} />
        </div>
      </div>
    </div>
  )
})

export function Week({ library, plans, personal, today, history, save, start, setDetail, dialog, setDialog }) {
  const [flipped, setFlipped] = useState(null)
  const flipTimer = useRef(0)
  useEffect(() => () => clearTimeout(flipTimer.current), [])

  const todayIdx = dayIndex(today)
  const plan = plans[todayIdx]
  const { draft } = personal
  const weekDays = useMemo(
    () =>
      plans.map((p, i) => {
        const date = dateOf(today, i)
        return { p, i, date, logged: todaySession(history, date), now: isSameDay(date, today) }
      }),
    [plans, history, today],
  )
  const current = weekDays[todayIdx]?.logged
  const setsToday = useMemo(
    () =>
      history
        .filter((s) => isSameDay(s.completedAt, today))
        .reduce((n, s) => n + s.completedSets, 0),
    [history, today],
  )
  const featured = draft || plan
  const rest = !draft && !current && !plan.active
  const preview = dialog?.preview

  const toggle = useCallback(
    (p) => {
      save({ active: { ...personal.active, [p.day]: !p.active } })
      setFlipped(p.day)
      clearTimeout(flipTimer.current)
      flipTimer.current = setTimeout(() => setFlipped(null), 320)
    },
    [personal.active, save],
  )

  const move = useCallback(
    (a, b) => {
      if (a === b) return
      const next = plans.map((p, i) => ({ ...plans[i === a ? b : i === b ? a : i], day: p.day }))
      save({
        week: next.map(({ day, name, active }) => ({ day, name, active })),
        plans: Object.fromEntries(next.map((p) => [p.day, p.items])),
        active: {},
        draft: draft
          ? { ...draft, day: next.find((p) => p.name === draft.name)?.day ?? draft.day }
          : null,
      })
    },
    [plans, draft, save],
  )

  const open = useCallback(
    (p, logged, now) => {
      if (logged) setDetail(logged.id)
      else if (now && p.active) start(p)
      else setDialog({ preview: p, past: plans.indexOf(p) < todayIdx })
    },
    [plans, todayIdx, setDetail, start, setDialog],
  )

  const holdDay = useCallback((p) => setDialog({ manage: p }), [setDialog])

  const botState = draft ? 'active' : current ? 'pr' : rest ? 'rest' : 'idle'
  const heroTone = rest ? 'hero-rest' : current && !draft ? 'hero-pr' : ''
  const plannedSets = featured.items.reduce((n, i) => n + i.count, 0)

  return (
    <>
      <div className={cn('hero', heroTone)}>
        <div className="hero-stage">
          <div className="hero-copy">
            <HeroTitle>{draft ? draft.name : current ? 'Workout complete' : rest ? 'Rest day' : plan.name}</HeroTitle>
            <p className="mt-1">
              {draft
                ? draft.base && draft.base === draft.version ? 'Rated sets synced' : 'In progress · Saved on this device'
                : current
                  ? setsToday + (setsToday === 1 ? ' set completed today' : ' sets completed today')
                  : rest
                    ? format(today, 'EEEE · d MMM')
                    : featured.items.length + ' exercises · ' + plannedSets + ' sets'}
            </p>
          </div>
          <div className="hero-motif">
            <Vig01
              state={botState}
              size={112}
              charge={current ? 1 : rest ? 0.35 : 0.72}
              interactive
              label="VIG-01 training companion"
            />
          </div>
        </div>
        <Button
          size="lg"
          className="mt-4"
          onClick={() => (draft ? start() : current ? setDetail(current.id) : start(plan))}
        >
          {current && !draft ? <Check /> : <Play fill="currentColor" />}
          {draft ? 'Resume workout' : current ? 'View summary' : rest ? 'Train anyway' : 'Start workout'}
        </Button>
        {current && !draft && (
          <Button variant="link" size="sm" className="mt-1" onClick={() => start(plan)}>
            Start another workout
          </Button>
        )}
      </div>
      <div className="row mt-6 mb-3">
        <h2>Weekly schedule</h2>
        <p>
          {format(monday(today), 'd MMM')} – {format(dateOf(today, 6), 'd MMM')}
        </p>
      </div>
      <div className="space-y-2">
        {weekDays.map(({ p, i, date, logged, now }) => (
          <DayCard
            key={p.day}
            p={p}
            i={i}
            date={date}
            logged={logged}
            now={now}
            draft={draft}
            todayIndex={todayIdx}
            flipped={flipped === p.day}
            onToggle={toggle}
            onHold={holdDay}
            onOpen={open}
            onMove={move}
          />
        ))}
      </div>
      {dialog?.manage && (
        <Sheet title={dialog.manage.day + ' · Weekly schedule'} close={() => setDialog(null)}>
          <p>
            {dialog.manage.name} · {dialog.manage.items.length} exercises. Saved history stays on the
            original date.
          </p>
          <Button
            className="w-full"
            onClick={() => {
              toggle(dialog.manage)
              setDialog(null)
            }}
          >
            {dialog.manage.active ? 'Remove workout' : 'Add workout'}
          </Button>
        </Sheet>
      )}
      {dialog?.guide && (
        <Guide
          exercise={dialog.guide}
          library={library}
          history={history}
          close={() => setDialog(dialog.from)}
        />
      )}
      {dialog?.readOnly && <Replay plan={dialog.readOnly} close={() => setDialog(null)} />}
      {preview && (
        <Sheet title={preview.active ? preview.name : 'Rest day'} close={() => setDialog(null)}>
          <p>
            {preview.day} ·{' '}
            {preview.active
              ? dialog.past
                ? 'No workout logged that day'
                : 'Your weekly routine'
              : 'Your routine is saved for later.'}
          </p>
          {preview.active && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => setDialog({ readOnly: preview })}
            >
              Preview workout
            </Button>
          )}
          {preview.active && (
            <Muscles
              title={'About ' + Math.round(preview.items.reduce((n, e) => n + e.count, 0) * 2.5) + ' min'}
              sets={preview.items.flatMap((e) => Array(e.count).fill(e))}
            />
          )}
          {preview.items.map((e, i) => (
            <button
              key={i}
              className="row w-full py-2 text-left panel-tap"
              onClick={() => setDialog({ guide: e, from: dialog })}
            >
              <b className="flex-1">{e.name}</b>
              <p className="tabular">
                {e.count} × {e.target || '8-12'}
              </p>
              <ChevronRight size={16} className="chev" />
            </button>
          ))}
          <Button
            className="w-full"
            onClick={() => {
              setDialog(null)
              start(preview)
            }}
          >
            {draft ? 'Resume ' + draft.name : 'Start ' + preview.name + ' now'}
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              toggle(preview)
              setDialog(null)
            }}
          >
            {preview.active ? 'Make rest day' : 'Add to schedule'}
          </Button>
        </Sheet>
      )}
    </>
  )
}

export function Sheet({ title, close, swipeOnly, children }) {
  const [closing, setClosing] = useState(false)
  const sheetRef = useRef(null)
  const timerRef = useRef(0)
  const drag = useRef({ active: false, startY: 0, dy: 0, raf: 0 })

  useEffect(() => {
    const d = drag.current
    return () => {
      clearTimeout(timerRef.current)
      if (d.raf) cancelAnimationFrame(d.raf)
    }
  }, [])

  const finishClose = useCallback(() => {
    if (closing) return
    setClosing(true)
    timerRef.current = setTimeout(() => close(), 200)
  }, [closing, close])

  const applyDrag = (dy, dragging) => {
    const el = sheetRef.current
    if (!el) return
    el.classList.toggle('is-dragging', dragging)
    el.style.transform = dy > 0 ? `translate3d(0, ${dy}px, 0)` : ''
  }

  return createPortal(
    <div
      className={cn('shade', closing && 'is-closing')}
      role="dialog"
      aria-label={title}
      onClick={finishClose}
    >
      <section
        ref={sheetRef}
        className="sheet space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sheet-handle-zone"
          onTouchStart={(e) => {
            if (closing) return
            drag.current = { active: true, startY: e.touches[0].clientY, dy: 0, raf: drag.current.raf }
          }}
          onTouchMove={(e) => {
            const d = drag.current
            if (!d.active) return
            d.dy = Math.max(0, e.touches[0].clientY - d.startY)
            if (!d.raf) {
              d.raf = requestAnimationFrame(() => {
                d.raf = 0
                if (drag.current.active) applyDrag(drag.current.dy, true)
              })
            }
          }}
          onTouchCancel={() => {
            drag.current.active = false
            applyDrag(0, false)
          }}
          onTouchEnd={() => {
            const d = drag.current
            if (!d.active) return
            d.active = false
            if (d.dy > 84) {
              applyDrag(0, false)
              finishClose()
            } else {
              applyDrag(0, false)
            }
          }}
        >
          <div className="sheet-pill" aria-hidden="true" />
          <div className="row">
            <h2>{title}</h2>
            {!swipeOnly && (
              <button className="icon" aria-label="Close" onClick={finishClose}>
                <X />
              </button>
            )}
          </div>
        </div>
        {children}
      </section>
    </div>,
    document.body,
  )
}

export function Guide({ exercise: entry, library, history, close }) {
  const [tab, setTab] = useState('form')
  const tabs = [
    { id: 'form', label: 'Form Guide', Icon: Play },
    { id: 'history', label: 'History', Icon: History },
  ]
  const exercise = guideDetails(entry, library)
  const video = formVideo(exercise.video)
  const peaks = useMemo(() => dailyMax(history, exercise.name), [history, exercise.name])
  const max = Math.max(0, ...peaks.map((p) => p.weight))
  const past = useMemo(
    () => history.filter((s) => s.sets.some((row) => row.name === exercise.name)),
    [history, exercise.name],
  )
  return (
    <Sheet title={exercise.name} close={close}>
      <div className="exercise-guide-tabs" role="tablist" aria-label="Exercise details">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            id={'exercise-tab-' + id}
            type="button"
            role="tab"
            aria-controls={'exercise-panel-' + id}
            aria-selected={tab === id}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
              event.preventDefault()
              const next = event.key === 'Home' ? 'form' : event.key === 'End' ? 'history' :
                id === 'form' ? 'history' : 'form'
              setTab(next)
              document.getElementById('exercise-tab-' + next)?.focus()
            }}
          >
            <Icon size={16} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
      <div id="exercise-panel-form" role="tabpanel" aria-labelledby="exercise-tab-form" hidden={tab !== 'form'} className="space-y-5">
        {tab === 'form' && (
          <>
            <Movement name={exercise.name} />
            {video.embed && (
              <iframe
                className="w-full aspect-video rounded-xl"
                title={exercise.name + ' form video'}
                src={video.embed}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            )}
            {video.file && <video className="w-full rounded-xl" controls playsInline preload="metadata" src={video.href} />}
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-primary text-sm">
              {video.href && <a target="_blank" rel="noreferrer" href={video.href}>Open video externally ›</a>}
              <a
                target="_blank"
                rel="noreferrer"
                href={'https://www.youtube.com/results?search_query=' +
                  encodeURIComponent(exercise.name + ' proper form')}
              >
                {video.href ? 'Find another form video' : 'Find a form video on YouTube'} ›
              </a>
            </div>
            <section className="space-y-2">
              <h3>Muscle Groups</h3>
              <ul className="exercise-guide-muscles">
                {[...new Set([exercise.muscle, ...(exercise.secondary || [])])].map((muscle, i) => (
                  <li key={muscle}>
                    <Muscle name={muscle} size={84} />
                    <b>{muscle}</b>
                    <small>{i ? 'Secondary' : 'Primary'}</small>
                  </li>
                ))}
              </ul>
              {exercise.focus && <p>{exercise.focus}</p>}
            </section>
            <section className="space-y-2">
              <h3>Exercise Instructions</h3>
              {exercise.equipment && <p>Equipment · {exercise.equipment}</p>}
              {exercise.guide ? <p>{exercise.guide}</p> : <p>No written instructions available.</p>}
            </section>
          </>
        )}
      </div>
      <div id="exercise-panel-history" role="tabpanel" aria-labelledby="exercise-tab-history" hidden={tab !== 'history'} className="space-y-3">
        {max > 0 && (
          <section className="panel">
            <div className="row mb-3">
              <small>All-time max weight</small>
              <strong className="text-primary tabular">{max} kg</strong>
            </div>
            <h3>Daily max · kg</h3>
            <div className="flex overflow-x-auto gap-2 mt-3 tabular text-xs" dir="rtl">
              {peaks.slice().reverse().map(({ day, weight }) => (
                <div key={day} dir="ltr" className="shrink-0 min-w-12 flex flex-col items-center justify-end h-32">
                  <b>{weight}</b>
                  <div className="bg-primary rounded-t w-5 my-1" style={{ height: Math.max(2, 76 * weight / max) }} />
                  <span>{format(day, 'd MMM')}</span>
                  <span className="text-zinc-400">{format(day, 'yyyy')}</span>
                </div>
              ))}
            </div>
          </section>
        )}
        <h3>Past sessions</h3>
        {!past.length && <p>No previous sets.</p>}
        {past.map((s) => (
          <div className="panel" key={s.id}>
            <b>
              {s.name} · {format(s.completedAt, 'd MMM yyyy')}
            </b>
            {s.sets
              .filter((row) => row.name === exercise.name)
              .map((r, i) => (
                <div className="row py-1 tabular" key={i}>
                  <span>Set {r.number}</span>
                  <span>
                    {r.weight ? r.weight + ' kg × ' : ''}
                    {r.reps} reps
                  </span>
                  <span className={'effort ' + r.effort}>{r.effort}</span>
                </div>
              ))}
          </div>
        ))}
      </div>
    </Sheet>
  )
}

function Muscles({ title, sets }) {
  const { totals, sum, shares } = useMemo(() => {
    const list = [...breakdown([{ sets }])].sort((a, b) => b[1].volume - a[1].volume)
    const total = list.reduce((n, [, g]) => n + g.volume, 0)
    // Assign the leftover points to the largest fractions so the display totals 100%.
    const raw = list.map(([, g]) => (total ? (g.volume / total) * 100 : 0))
    const rounded = raw.map(Math.floor)
    const remainder = list.length ? 100 - rounded.reduce((a, b) => a + b, 0) : 0
    raw
      .map((n, i) => ({ i, fraction: n - rounded[i] }))
      .sort((a, b) => b.fraction - a.fraction)
      .slice(0, remainder)
      .forEach(({ i }) => rounded[i]++)
    return { totals: list, sum: total, shares: rounded }
  }, [sets])

  return (
    <div className="panel my-3">
      {title && <small>{title}</small>}
      {totals.map(([name, g], i) => (
        <div key={name} className="row py-1">
          <Muscle name={name} size={32} />
          <span className="w-24">{name}</span>
          <div className="track flex-1 !mt-0">
            <div style={{ '--progress': sum ? g.volume / sum : 0 }} />
          </div>
          <span className="w-10 text-right tabular">{shares[i]}%</span>
        </div>
      ))}
    </div>
  )
}

const Stats = memo(function Stats({ sessions }) {
  const { workouts, totalSets, totalKg } = useMemo(() => {
    const sets = sessions.flatMap((s) => s.sets)
    return {
      workouts: sessions.length,
      totalSets: sessions.reduce((n, s) => n + s.completedSets, 0),
      totalKg: Math.round(volume(sets)).toLocaleString(),
    }
  }, [sessions])

  return (
    <div className="stats">
      {[
        [workouts, 'Sessions'],
        [totalSets, 'Sets'],
        [totalKg, 'Kg moved'],
      ].map(([n, label]) => (
        <div key={label}>
          <strong>{n}</strong>
          <p>{n === 1 && label !== 'Kg moved' ? label.slice(0, -1) : label}</p>
        </div>
      ))}
    </div>
  )
})

export function Overview({ history, today, setDetail, setTab, plans, personal, start }) {
  const summary = useMemo(() => {
    const weekStart = monday(today)
    const week = history.filter((s) => s.completedAt >= weekStart)
    const current = todaySession(history, today)
    const day = dayIndex(today)
    const next = Array.from({ length: 7 }, (_, i) => i + Number(!!current)).find(
      (i) => plans[(day + i) % 7].active,
    )
    const upcoming = next == null ? null : plans[(day + next) % 7]
    const done = new Set(week.map((s) => dayIndex(s.completedAt))).size
    const goal = plans.filter((p) => p.active).length
    const milestone = history.find((s) => s.sets.some((row) => row.pr))
    const record = milestone?.sets.find((row) => row.pr)
    const run = streak(history, plans, today)
    const bests = history.flatMap((s) => s.sets).filter((row) => row.pr).length
    return { week, next, upcoming, done, goal, milestone, record, run, bests }
  }, [history, plans, today])

  const { week, next, upcoming, done, goal, milestone, record, run, bests } = summary
  const { draft } = personal
  const goalMet = goal > 0 && done >= goal
  const isRestHero = !draft && (!upcoming || next > 0)
  const sparkState = draft ? 'active' : goalMet ? 'pr' : isRestHero ? 'rest' : 'idle'
  const heroTone = goalMet && !draft ? 'hero-pr' : isRestHero ? 'hero-rest' : ''
  const weekRatio = goal > 0 ? Math.min(1, done / goal) : 0

  return (
    <>
      <div className={cn('hero', heroTone)}>
        <div className="hero-stage">
          <div className="hero-copy">
            <HeroTitle>{draft?.name || upcoming?.name || 'Rest day'}</HeroTitle>
            <p className="mt-1">
              {draft
                ? 'In progress'
                : upcoming
                  ? (!next ? 'Today · ' : next === 1 ? 'Tomorrow · ' : upcoming.day + ' · ') +
                    upcoming.items.length +
                    ' exercises · ' +
                    upcoming.items.reduce((n, e) => n + e.count, 0) +
                    ' sets'
                  : 'No workout scheduled'}
            </p>
          </div>
          <div className="hero-motif">
            <VoltV state={sparkState} size={114} interactive label="Volt-V companion" />
          </div>
        </div>
        <Button
          size="lg"
          className="mt-4"
          onClick={() => (draft || next === 0 ? start(upcoming) : setTab('workout'))}
        >
          {draft ? 'Resume workout' : next === 0 ? 'Start workout' : 'View schedule'}
          <ChevronRight />
        </Button>
      </div>
      <div className="row mt-6 mb-2">
        <h2>This week</h2>
        <Button variant="link" size="sm" className="-my-2" onClick={() => setTab('account')}>
          Account
          <ChevronRight className="-ml-1" />
        </Button>
      </div>
      {goal > 0 && (
        <div className="charge-card mt-2">
          <PinStack
            state={goalMet ? 'pr' : done > 0 ? 'active' : 'rest'}
            ratio={weekRatio}
            size={68}
            interactive
            label="Weekly progress"
          />
          <div className="charge-meta">
            <div className="row">
              <b className="tabular text-sm">
                {done} of {goal} workouts
              </b>
              <span className="text-xs font-bold text-primary tabular">
                {Math.round(weekRatio * 100)}%
              </span>
            </div>
            <p className="mt-0.5 text-xs">
              {goalMet ? 'Weekly goal reached' : goal - done + ' left this week'}
            </p>
            <div className="track !mt-2.5">
              <div style={{ '--progress': weekRatio }} />
            </div>
          </div>
        </div>
      )}
      <Stats sessions={week} />
      {history.length > 0 && (
        <div className="momentum-strip tabular">
          <div className="momentum-tile">
            <PlasmaV
              state={run >= 3 ? 'active' : run > 0 ? 'idle' : 'rest'}
              size={38}
              interactive
              label="Streak"
            />
            <div>
              <strong>{run}</strong>
              <span>Day streak</span>
            </div>
          </div>
          <div className="momentum-tile">
            <ApexPrism
              state={bests > 0 ? 'pr' : 'rest'}
              size={38}
              interactive
              label="Personal bests"
            />
            <div>
              <strong>{bests}</strong>
              <span>{bests === 1 ? 'Personal best' : 'Personal bests'}</span>
            </div>
          </div>
        </div>
      )}
      {record && (
        <button
          className="panel panel-tap row w-full text-left"
          style={{ borderColor: 'rgba(255, 213, 75, 0.3)' }}
          onClick={() => setDetail(milestone.id)}
        >
          <ApexPrism state="pr" size={44} />
          <div className="flex-1 min-w-0">
            <div className="truncate">
              <b>{record.name}</b>
            </div>
            <p className="tabular">
              {record.weight ? record.weight + ' kg × ' : ''}
              {record.reps} reps · PR {format(milestone.completedAt, 'd MMM')}
            </p>
          </div>
          <ChevronRight className="chev" />
        </button>
      )}
      <div className="row my-5">
        <h2>Recent workouts</h2>
        <Button variant="link" size="sm" className="-my-2" onClick={() => setTab('progress')}>
          Progress
          <ChevronRight className="-ml-1" />
        </Button>
      </div>
      {!history.length && (
        <div className="panel space-y-3">
          <div className="flex items-center gap-3">
            <Vig01 state="idle" size={56} interactive label="VIG-01 companion" />
            <p>Finish your first workout to start your history.</p>
          </div>
          <Button onClick={() => setTab('workout')}>View schedule</Button>
        </div>
      )}
      {history.map((s) => (
        <button
          className="panel panel-tap row w-full mb-2 text-left"
          key={s.id}
          onClick={() => setDetail(s.id)}
        >
          <div>
            <b>{s.name}</b>
            <p className="tabular">
              {format(s.completedAt, 'd MMM yyyy · HH:mm')} · {s.completedSets}{' '}
              {s.completedSets === 1 ? 'set' : 'sets'}
            </p>
          </div>
          {s.pending ? <small>Queued</small> : <ChevronRight className="chev" />}
        </button>
      ))}
    </>
  )
}

function Replay({ plan, session, close }) {
  const entries = useMemo(() => {
    if (!plan) return replayGroups(session.sets)
    const layout = positions(plan.items)
    return replayGroups(plan.items.flatMap(({ name, count }, i) =>
      Array.from({ length: count }, (_, j) => ({ name, number: j + 1, ...layout[i] }))))
  }, [plan, session])
  return (
    <Sheet title={plan ? 'Workout preview' : 'Workout log'} close={close}>
      <p>
        {(plan || session).name} · {plan ? 'Planned sets' : 'Read only'}
      </p>
      {entries.map((e, i) => (
        <div key={i} className="panel">
          {e.names.has('') ? <b>{e.names.get('')}</b> : (
            <>
              <small>Superset</small>
              {[...e.names].map(([letter, name]) => (
                <div key={letter} className="mt-1">
                  <b className="text-primary">{letter} · </b><b>{name}</b>
                </div>
              ))}
            </>
          )}
          <div className="grid grid-cols-[1fr_1.3fr_1fr_1fr] mt-3 text-center text-xs text-zinc-400">
            <span>Set</span>
            <span>Kg</span>
            <span>Reps</span>
            <span>Effort</span>
          </div>
          {e.sets.map((s, j) => (
            <div key={j} className="grid grid-cols-[1fr_1.3fr_1fr_1fr] py-2 text-center text-sm border-b tabular">
              <span>{s.number}{s.letter}</span>
              <span>{s.weight || '–'}</span>
              <span>{s.reps || '–'}</span>
              <span className={'effort ' + s.effort}>{s.effort || '–'}</span>
            </div>
          ))}
        </div>
      ))}
    </Sheet>
  )
}

export function Details({ session, close, dialog, setDialog, library, history }) {
  const grouped = useMemo(
    () =>
      [...new Set(session.sets.map((s) => s.name))].map((name) => ({
        name,
        sets: session.sets.filter((s) => s.name === name),
      })),
    [session.sets],
  )
  const hasPr = session.sets.some((s) => s.pr)
  return (
    <>
      <Button variant="ghost" size="sm" className="-ml-3 mb-2" onClick={close}>
        <ArrowLeft />
        Back
      </Button>
      <div className={cn('hero mb-3', hasPr && 'hero-pr')}>
        <div className="hero-stage">
          <div className="hero-copy">
            <HeroTitle>{session.name}</HeroTitle>
            <p className="mt-1 tabular">
              {format(session.completedAt, 'EEE d MMM · HH:mm')} · {minutes(session.duration)}
            </p>
            <p className="text-xs mt-1">
              {session.pending ? 'Waiting to upload' : 'Saved to cloud'}
            </p>
          </div>
          <div className="hero-motif">
            <VoltHeart state={hasPr ? 'pr' : 'active'} size={86} interactive label="Workout heart" />
          </div>
        </div>
      </div>
      <Stats sessions={[session]} />
      {!!session.sets.length && (
        <>
          <Button className="w-full mb-5" onClick={() => setDialog({ replay: true })}>
            View workout log
          </Button>
          {dialog?.replay && <Replay session={session} close={() => setDialog(null)} />}
          {dialog?.guide && (
            <Guide exercise={dialog.guide} library={library} history={history} close={() => setDialog(null)} />
          )}
          <h2>Muscles worked</h2>
          <Muscles sets={session.sets} />
        </>
      )}
      {!session.sets.length && <p>This older workout has no linked set details.</p>}
      {grouped.map(({ name, sets }, index) => (
        <button
          className="panel panel-tap mb-3 w-full text-left"
          key={name}
          onClick={() => setDialog({ guide: sets[0] })}
          aria-label={'Form guide and history for ' + name}
          aria-describedby={'summary-sets-' + index}
        >
          <span className="row">
            <b>{name || 'Previous exercise'}</b>
            <ChevronRight className="chev" size={18} />
          </span>
          <span id={'summary-sets-' + index}>
            {sets.map((s, i) => (
              <span key={i} className="row mt-2 tabular text-sm">
                <span>Set {s.number}</span>
                <span>
                  {s.weight ? s.weight + ' kg × ' : ''}
                  {s.reps} reps
                </span>
                {s.pr && <Trophy size={16} color="gold" />}
                <small className={s.effort}>{s.effort}</small>
              </span>
            ))}
          </span>
        </button>
      ))}
    </>
  )
}

export function Progress({ history, today, personal, save, dialog, setDialog, library, setDetail }) {
  const [offset, setOffset] = useState(0)
  const from = useMemo(() => addWeeks(monday(today), offset), [today, offset])
  const week = useMemo(() => {
    const end = addWeeks(from, 1)
    return history.filter((s) => s.completedAt >= from && s.completedAt < end)
  }, [history, from])
  const bests = useMemo(() => personalBests(history), [history])
  const records = useMemo(() => new Map(bests.map(({ best }) => [best.name, best])), [bests])
  const prismState = records.size > 0 && week.length > 0 ? 'pr' : week.length > 0 ? 'active' : 'rest'

  return (
    <>
      <div className={cn('apex-header', records.size > 0 && 'has-pr')}>
        <h1 className="text-4xl !mt-0">Progress</h1>
        <ApexPrism state={prismState} size={64} interactive label="Progress emblem" />
      </div>
      <div className="row mt-3">
        <button className="icon" aria-label="Previous week" onClick={() => setOffset((o) => o - 1)}>
          <ChevronLeft />
        </button>
        <span key={offset} className="view-fade tabular font-semibold text-sm">
          Week of {format(from, 'd MMM yyyy')}
        </span>
        <button
          className="icon"
          aria-label="Next week"
          disabled={!offset}
          onClick={() => setOffset((o) => o + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <Suspense fallback={null}>
        <VolumeTracker
          sessions={week}
          targets={personal.targets}
          save={save}
          dialog={dialog}
          setDialog={setDialog}
          library={library}
          Sheet={Sheet}
        />
      </Suspense>
      <Suspense fallback={null}>
        <Trends today={today} history={history} from={from} records={records} />
      </Suspense>
      {bests.length > 0 && (
        <section className="mt-8">
          <div className="row">
            <h2>Recent PRs</h2>
            <Button variant="link" size="sm" className="-my-2" onClick={() => setDetail('records')}>
              More
            </Button>
          </div>
          <ul>
            {bests.slice(0, 3).map((entry) => (
              <Record key={entry.best.name} entry={entry} library={library} />
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export function Nutrition({ personal, save, today }) {
  const [food, setFood] = useState('')
  const [protein, setProtein] = useState('')
  const grams = (list) => +list.reduce((n, m) => n + m.grams, 0).toFixed(1)
  const meals = useMemo(
    () => personal.meals.filter((m) => isSameDay(m.date, today)),
    [personal.meals, today],
  )
  const byDay = useMemo(
    () => Object.entries(Object.groupBy(personal.meals, (m) => format(m.date, 'EEEE d MMM'))),
    [personal.meals],
  )
  const todayGrams = grams(meals)
  const fuelRatio = Math.min(1, todayGrams / 150)
  const voltFuelState = todayGrams >= 150 ? 'pr' : todayGrams >= 75 ? 'active' : todayGrams > 0 ? 'idle' : 'rest'
  return (
    <>
      <h1>Nutrition</h1>
      <div className={cn('hero my-4', todayGrams >= 150 ? 'hero-pr' : todayGrams === 0 && 'hero-rest')}>
        <div className="hero-stage">
          <div className="hero-copy">
            <h1 className="tabular !mt-0">{todayGrams} g</h1>
            <p className="tabular mt-1">
              {meals.length} {meals.length === 1 ? 'entry' : 'entries'} today
            </p>
          </div>
          <div className="hero-motif flex items-center gap-1">
            <PinStack state={voltFuelState} ratio={fuelRatio} size={66} interactive label="Protein stack" />
            <VoltV state={voltFuelState} size={86} interactive label="Volt-V companion" />
          </div>
        </div>
      </div>
      <p className="mb-4 text-center text-sm leading-relaxed">
        A Good rule of thumb is swap the portion size of your protein and carbs, then double your veggies and fruit.
      </p>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!food.trim() || !protein) return
          if (
            !save({
              meals: [{ date: Date.now(), food: food.trim(), grams: +protein }, ...personal.meals],
            })
          )
            return
          setFood('')
          setProtein('')
        }}
      >
        <input
          className="w-full"
          required
          pattern=".*\S.*"
          title="Type a meal name"
          maxLength={70}
          value={food}
          onChange={(e) => setFood(e.target.value)}
          placeholder="Meal, shake, or snack"
        />
        <input
          className="w-full"
          required
          type="number"
          min="0"
          max="999"
          step="0.1"
          value={protein}
          onChange={(e) => setProtein(e.target.value)}
          placeholder="Protein (g)"
        />
        <Button className="w-full">
          <Plus />
          Add entry
        </Button>
      </form>
      {byDay.map(([day, list]) => (
        <div key={day} className="mt-5">
          <div className="row">
            <h3>{isSameDay(list[0].date, today) ? 'Today' : day}</h3>
            <p className="tabular">{grams(list)} g</p>
          </div>
          {list.map((m) => (
            <div className="row border-b py-3 row-enter" key={m.date}>
              <div>
                <b>{m.food}</b>
                <p className="tabular">
                  {format(m.date, 'HH:mm')} · {m.grams} g
                </p>
              </div>
              <button
                className="icon"
                aria-label="Remove meal"
                onClick={() => save({ meals: personal.meals.filter((x) => x.date !== m.date) })}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      ))}
    </>
  )
}

export function Account({ name, username, google, personal, save, logout, dialog, setDialog, check }) {
  return (
    <>
      <Profile {...{ name, personal, save, dialog, setDialog, Sheet }} />
      <div className="panel space-y-3 my-4">
        <h2>Cloud sync</h2>
        <p>
          {personal.pending.length
            ? personal.pending.length +
              (personal.pending.length === 1 ? ' workout' : ' workouts') +
              ' waiting to upload.'
            : 'All finished workouts are synced.'}
        </p>
        {!!personal.dirty?.length && <p>Your recent edits are waiting to sync.</p>}
        <Button variant="outline" className="w-full" onClick={() => check()}>
          Sync now
        </Button>
      </div>
      <label className="panel row">
        Default rest timer
        <select value={personal.rest} onChange={(e) => save({ rest: +e.target.value })}>
          {[0, 30, 60, 90, 120, 180].map((n) => (
            <option key={n} value={n}>
              {n ? minutes(n) : 'Off'}
            </option>
          ))}
        </select>
      </label>
      <button className="panel row w-full my-4 panel-tap" onClick={() => setDialog({ lessons: true })}>
        <GraduationCap className="text-primary" />
        <b className="flex-1 text-left">Lessons</b>
        <ChevronRight className="chev" size={18} />
      </button>
      {dialog?.lessons && (
        <Sheet title="Lessons" close={() => setDialog(null)}>
          <div className="hero text-center space-y-3">
            <GraduationCap className="mx-auto text-primary" size={48} />
            <h1>Coming soon</h1>
            <p>Find your stance, steady your breathing and make each rep count. Short lessons for your next workout.</p>
          </div>
        </Sheet>
      )}
      <Security
        {...{ name: personal.nickname || name, username, google, logout, dialog, setDialog }}
        refresh={() => check()}
        pending={!!personal.pending.length}
      />
    </>
  )
}
