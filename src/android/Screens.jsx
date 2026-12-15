import Trends from './Trends'
import Profile from './Profile'
import DragHandle from './DragHandle'
import { Security } from './SignIn'
import { useEffect, useRef, useState } from 'react'
import { addWeeks, format, isSameDay } from 'date-fns'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Dumbbell,
  Flame,
  Play,
  Trash2,
  X,
  Trophy,
  Plus,
  ArrowLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import VolumeTracker, { breakdown } from '@/components/progress/VolumeTracker'
import { cn } from '@/lib/utils'
import { score, dateOf, dayIndex, minutes, monday, streak, todaySession, volume } from './model'

export function Week({ plans, personal, today, history, save, start, setDetail, dialog, setDialog }) {
  const touch = useRef()
  const plan = plans[dayIndex(today)]
  const { draft } = personal
  const current = todaySession(history, today)
  const setsToday = history
    .filter((s) => isSameDay(s.completedAt, today))
    .reduce((n, s) => n + s.completedSets, 0)
  const featured = draft || plan
  const rest = !draft && !current && !plan.active
  const toggle = (p) => save({ active: { ...personal.active, [p.day]: !p.active } })
  const preview = dialog?.preview
  const hold = useRef()
  useEffect(() => () => clearTimeout(hold.current), [])
  const move = (a, b) => {
    if (a === b) return
    const next = plans.map((p, i) => ({ ...plans[i === a ? b : i === b ? a : i], day: p.day }))
    save({
      week: next.map(({ day, name, active }) => ({ day, name, active })),
      plans: Object.fromEntries(next.map((p) => [p.day, p.items])),
      active: {},
      draft: draft ? { ...draft, day: next.find((p) => p.name === draft.name)?.day ?? draft.day } : null,
    })
  }
  const open = (p, logged, now) => {
    if (logged) setDetail(logged.id)
    else if (now && p.active) start(p)
    else setDialog({ preview: p, past: plans.indexOf(p) < dayIndex(today) })
  }
  return (
    <>
      <div className="hero">
        <div className="plate" aria-hidden="true">
          <span>V</span>
        </div>
        <small>{draft ? 'In progress' : format(today, 'EEEE · d MMM')}</small>
        <h1>{draft ? draft.name : current ? 'Completed' : rest ? 'Rest day' : plan.name}</h1>
        <p>
          {draft
            ? 'Saved on this phone'
            : current
              ? setsToday + (setsToday === 1 ? ' set logged' : ' sets logged')
              : rest
                ? 'Take a break or train today.'
                : featured.items.length +
                  ' exercises · ' +
                  featured.items.reduce((n, i) => n + i.count, 0) +
                  ' sets'}
        </p>
        <Button
          className="mt-5"
          onClick={() => (draft ? start() : current ? setDetail(current.id) : start(plan))}
        >
          {current && !draft ? <Check /> : <Play fill="currentColor" />}
          {draft ? 'Resume workout' : current ? 'View summary' : rest ? 'Train today' : 'Start workout'}
        </Button>
        {current && !draft && (
          <button className="block text-sm pt-3 text-primary" onClick={() => start(plan)}>
            Start another workout
          </button>
        )}
      </div>
      <div className="row mt-6 mb-3">
        <h2>This week</h2>
        <p>
          {format(monday(today), 'd MMM')} – {format(dateOf(today, 6), 'd MMM')}
        </p>
      </div>
      <div className="space-y-2">
        {plans.map((p, i) => {
          const date = dateOf(today, i)
          const logged = todaySession(history, date)
          const now = isSameDay(date, today)
          return (
            <div className="flex gap-3 items-center" key={p.day}>
              <div
                className={cn(
                  'w-9 text-center font-semibold text-xs text-zinc-400',
                  now && 'text-primary',
                )}
              >
                {p.day}
                <div className="text-lg">{format(date, 'd')}</div>
              </div>
              <div
                className={cn('day', now && 'now', !p.active && !logged && 'muted')}
                key={String(p.active)}
                data-day
                data-drop="day"
                data-index={i}
              >
                <button
                  className="row flex-1 text-left min-w-0"
                  onContextMenu={(e) => e.preventDefault()}
                  onTouchStart={(e) => {
                    touch.current = e.touches[0]
                    hold.current = setTimeout(() => {
                      touch.current = null
                      setDialog({ manage: p })
                    }, 550)
                  }}
                  onTouchMove={(e) => {
                    const t = touch.current
                    if (
                      t &&
                      Math.hypot(e.touches[0].clientX - t.clientX, e.touches[0].clientY - t.clientY) > 9
                    )
                      clearTimeout(hold.current)
                  }}
                  onTouchCancel={() => clearTimeout(hold.current)}
                  onTouchEnd={(e) => {
                    clearTimeout(hold.current)
                    if (!touch.current) return
                    const dx = e.changedTouches[0].clientX - touch.current.clientX
                    const dy = e.changedTouches[0].clientY - touch.current.clientY
                    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 2) {
                      touch.current = null
                      toggle(p)
                    }
                  }}
                  onClick={(event) => {
                    if (event.detail === 0 || touch.current) open(p, logged, now)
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
                          : i < dayIndex(today)
                            ? 'Not logged'
                            : 'Preview'}
                  </span>
                </button>
                <DragHandle kind="day" index={i} drop={move} label={'Move ' + p.day} />
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-4">
        Swipe a day to switch between training and rest. Drag the grip to trade days. Hold a card to edit
        the schedule.
      </p>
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
              className="row w-full py-2 text-left"
              onClick={() => setDialog({ guide: e, from: dialog })}
            >
              <b className="flex-1">{e.name}</b>
              <p>
                {e.count} × {e.target || '8-12'}
              </p>
              <ChevronRight size={16} />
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

export function Sheet({ title, close, children }) {
  return (
    <div className="shade" role="dialog" aria-label={title} onClick={close}>
      <section className="sheet space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

export function Guide({ exercise, history, close }) {
  const past = history.filter((s) => s.sets.some((row) => row.name === exercise.name))
  return (
    <Sheet title={exercise.name} close={close}>
      <small>
        {exercise.muscle} · {exercise.focus || 'Custom exercise'}
      </small>
      {exercise.guide && <p>{exercise.guide}</p>}
      {!!exercise.secondary?.length && <p>Also works {exercise.secondary.join(', ')}</p>}
      <a
        className="block text-primary py-2"
        target="_blank"
        rel="noreferrer"
        href={
          exercise.video ||
          'https://www.youtube.com/results?search_query=' +
            encodeURIComponent(exercise.name + ' proper form')
        }
      >
        {exercise.video ? 'Watch your video' : 'Find a form video on YouTube'} ›
      </a>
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
              <div className="row py-1" key={i}>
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
    </Sheet>
  )
}

function Muscles({ title, sets }) {
  const totals = [...breakdown([{ sets }])].sort((a, b) => b[1].volume - a[1].volume)
  const sum = totals.reduce((n, [, g]) => n + g.volume, 0)
  // Assign the leftover points to the largest fractions so the display totals 100%.
  const raw = totals.map(([, g]) => (g.volume / sum) * 100)
  const shares = raw.map(Math.floor)
  const remainder = 100 - shares.reduce((a, b) => a + b, 0)
  raw
    .map((n, i) => ({ i, fraction: n - shares[i] }))
    .sort((a, b) => b.fraction - a.fraction)
    .slice(0, remainder)
    .forEach(({ i }) => shares[i]++)
  return (
    <div className="panel my-3">
      {title && <small>{title}</small>}
      {totals.map(([name, g], i) => (
        <div key={name} className="row py-1">
          <span className="w-24">{name}</span>
          <div className="track flex-1 !mt-0">
            <div style={{ width: (g.volume / sum) * 100 + '%' }} />
          </div>
          <span className="w-10 text-right">{shares[i]}%</span>
        </div>
      ))}
    </div>
  )
}

function Stats({ sessions }) {
  const sets = sessions.flatMap((s) => s.sets)
  return (
    <div className="stats">
      {[
        [sessions.length, 'Workouts'],
        [sessions.reduce((n, s) => n + s.completedSets, 0), 'Sets'],
        [Math.round(volume(sets)).toLocaleString(), 'Kg lifted'],
      ].map(([n, label]) => (
        <div key={label}>
          <strong>{n}</strong>
          <p>{n === 1 && label !== 'Kg lifted' ? label.slice(0, -1) : label}</p>
        </div>
      ))}
    </div>
  )
}

export function Overview({ history, today, setDetail, setTab, plans, personal, start }) {
  const week = history.filter((s) => s.completedAt >= monday(today))
  const current = todaySession(history, today)
  const day = dayIndex(today)
  const next = Array.from({ length: 7 }, (_, i) => i + Number(!!current)).find(
    (i) => plans[(day + i) % 7].active,
  )
  const upcoming = next == null ? null : plans[(day + next) % 7]
  const { draft } = personal
  const done = new Set(week.map((s) => dayIndex(s.completedAt))).size
  const goal = plans.filter((p) => p.active).length
  const milestone = history.find((s) => s.sets.some((row) => row.pr))
  const record = milestone?.sets.find((row) => row.pr)
  const run = streak(history, plans, today)
  const bests = history.flatMap((s) => s.sets).filter((row) => row.pr).length
  return (
    <>
      <div className="hero">
        <div className="plate" aria-hidden="true">
          <span>V</span>
        </div>
        <small>
          {draft
            ? 'In progress'
            : !upcoming
              ? 'Schedule'
              : !next
                ? 'Today'
                : next === 1
                  ? 'Tomorrow'
                  : 'Next · ' + upcoming.day}
        </small>
        <h1>{draft?.name || upcoming?.name || 'Rest day'}</h1>
        <p>
          {draft
            ? 'Saved on this phone'
            : upcoming
              ? upcoming.items.length +
                ' exercises · ' +
                upcoming.items.reduce((n, e) => n + e.count, 0) +
                ' sets'
              : 'Plan your next session.'}
        </p>
        <Button
          className="mt-4"
          onClick={() => (draft || next === 0 ? start(upcoming) : setTab('workout'))}
        >
          {draft ? 'Resume workout' : next === 0 ? 'Start workout' : 'Open schedule'}
          <ChevronRight />
        </Button>
      </div>
      <div className="row mt-5">
        <h2>This week</h2>
        <button className="text-primary text-sm" onClick={() => setTab('account')}>
          Account ›
        </button>
      </div>
      {goal > 0 && (
        <>
          <p className="mt-2">
            {done} of {goal} training days{done >= goal ? ' · Goal met' : ''}
          </p>
          <div className="track">
            <div style={{ width: Math.min(100, (done / goal) * 100) + '%' }} />
          </div>
        </>
      )}
      <Stats sessions={week} />
      {history.length > 0 && (
        <div className="row panel mb-3">
          <span className="flex items-center gap-2">
            <Flame size={20} className="text-primary" />
            <b>{run}</b> day streak
          </span>
          <span className="flex items-center gap-2">
            <Trophy size={20} color="gold" />
            <b>{bests}</b> personal {bests === 1 ? 'best' : 'bests'}
          </span>
        </div>
      )}
      {record && (
        <button className="panel row w-full text-left" onClick={() => setDetail(milestone.id)}>
          <Trophy size={22} color="gold" className="shrink-0" />
          <div className="flex-1">
            <small>Personal best · {format(milestone.completedAt, 'd MMM')}</small>
            <div>
              <b>{record.name}</b>
            </div>
            <p>
              {record.weight ? record.weight + ' kg × ' : ''}
              {record.reps} reps
            </p>
          </div>
          <ChevronRight />
        </button>
      )}
      <div className="row my-5">
        <h2>History</h2>
        <button className="text-primary" onClick={() => setTab('progress')}>
          View progress
        </button>
      </div>
      {!history.length && (
        <div className="panel">
          <p>Your first finished workout will appear here.</p>
          <Button className="mt-4" onClick={() => setTab('workout')}>
            Open schedule
          </Button>
        </div>
      )}
      {history.map((s) => (
        <button className="panel row w-full mb-2 text-left" key={s.id} onClick={() => setDetail(s.id)}>
          <div>
            <b>{s.name}</b>
            <p>
              {format(s.completedAt, 'd MMM yyyy · HH:mm')} · {s.completedSets}{' '}
              {s.completedSets === 1 ? 'set' : 'sets'}
            </p>
          </div>
          {s.pending ? <small>Pending</small> : <ChevronRight />}
        </button>
      ))}
    </>
  )
}

function Replay({ plan, session, close }) {
  const entries = plan
    ? plan.items.map((e) => ({
        ...e,
        sets: Array.from({ length: e.count }, (_, j) => ({ number: j + 1 })),
      }))
    : [...new Set(session.sets.map((s) => s.name))].map((name) => ({
        name,
        sets: session.sets.filter((s) => s.name === name),
      }))
  return (
    <Sheet title={plan ? 'Workout preview' : 'Workout log'} close={close}>
      <p>
        {(plan || session).name} · {plan ? 'Planned sets' : 'Read only'}
      </p>
      {entries.map((e, i) => (
        <div key={i} className="panel">
          <b>{e.name}</b>
          <div className="grid grid-cols-4 mt-3 text-center text-xs text-zinc-400">
            <span>Set</span>
            <span>Kg</span>
            <span>Reps</span>
            <span>Effort</span>
          </div>
          {e.sets.map((s, j) => (
            <div key={j} className="grid grid-cols-4 py-2 text-center border-b">
              <span>{s.number}</span>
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

export function Details({ session, close, dialog, setDialog }) {
  return (
    <>
      <button className="flex gap-2 items-center mb-5" onClick={close}>
        <ArrowLeft size={18} />
        Back
      </button>
      <small className="float-right">Completed ✓</small>
      <small>{format(session.completedAt, 'EEE d MMM yyyy · HH:mm')}</small>
      <h1>{session.name}</h1>
      <p>
        {minutes(session.duration)} elapsed ·{' '}
        {session.pending ? 'Saved on phone, waiting to sync' : 'Saved to cloud'}
      </p>
      <Stats sessions={[session]} />
      {!!session.sets.length && (
        <>
          <Button className="w-full mb-5" onClick={() => setDialog({ replay: true })}>
            View workout
          </Button>
          {dialog?.replay && <Replay session={session} close={() => setDialog(null)} />}
          <h2>Muscle focus</h2>
          <Muscles sets={session.sets} />
        </>
      )}
      {!session.sets.length && <p>This older workout has no linked set details.</p>}
      {[...new Set(session.sets.map((s) => s.name))].map((name) => (
        <div className="panel mb-3" key={name}>
          <b>{name || 'Previous exercise'}</b>
          {session.sets
            .filter((s) => s.name === name)
            .map((s, i) => (
              <div key={i} className="row mt-2">
                <p>Set {s.number}</p>
                <span>
                  {s.weight ? s.weight + ' kg × ' : ''}
                  {s.reps} reps
                </span>
                {s.pr && <Trophy size={16} color="gold" />}
                <small className={s.effort}>{s.effort}</small>
              </div>
            ))}
        </div>
      ))}
    </>
  )
}

export function Progress({ history, today, personal, save, dialog, setDialog }) {
  const [offset, setOffset] = useState(0)
  const from = addWeeks(monday(today), offset)
  const week = history.filter((s) => s.completedAt >= from && s.completedAt < addWeeks(from, 1))
  const records = new Map()
  for (const { completedAt, sets } of history)
    for (const set of sets)
      if (score(set) >= (records.get(set.name)?.score || 0))
        records.set(set.name, { ...set, score: score(set), completedAt })
  return (
    <>
      <h1 className="text-4xl">Muscle map</h1>
      <div className="row mt-3">
        <button className="icon" onClick={() => setOffset(offset - 1)}>
          <ChevronLeft />
        </button>
        Week of {format(from, 'd MMM yyyy')}
        <button className="icon" disabled={!offset} onClick={() => setOffset(offset + 1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="mt-3" />
      <VolumeTracker
        sessions={week}
        targets={personal.targets}
        save={save}
        dialog={dialog}
        setDialog={setDialog}
        Sheet={Sheet}
      />
      <Stats sessions={week} />
      <Trends history={history} from={from} records={records} />
      {records.size > 0 && (
        <>
          <h2 className="mt-6">All-time best sets</h2>
          <p>Highest weight × reps, or most bodyweight reps.</p>
        </>
      )}
      {Array.from(records, ([name, s]) => (
        <div key={name} className="row py-3 border-b">
          <div>
            <b>{name}</b>
            <p>{format(s.completedAt, 'd MMM yyyy')}</p>
          </div>
          <p>
            {s.weight ? s.weight + ' kg × ' : ''}
            {s.reps} reps
          </p>
        </div>
      ))}
    </>
  )
}

export function Nutrition({ personal, save, today }) {
  const [food, setFood] = useState('')
  const [protein, setProtein] = useState('')
  const meals = personal.meals.filter((m) => isSameDay(m.date, today))
  const grams = (list) => +list.reduce((n, m) => n + m.grams, 0).toFixed(1)
  const byDay = Object.entries(Object.groupBy(personal.meals, (m) => format(m.date, 'EEEE d MMM')))
  return (
    <>
      <small>Nutrition</small>
      <h1>Food log</h1>
      <div className="hero my-4">
        <small>Protein today</small>
        <h1>{grams(meals)} g</h1>
        <p>
          {meals.length} {meals.length === 1 ? 'entry' : 'entries'}
        </p>
      </div>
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
          title="Type a name"
          maxLength={70}
          value={food}
          onChange={(e) => setFood(e.target.value)}
          placeholder="Meal or snack"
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
          placeholder="Protein in grams"
        />
        <Button className="w-full">
          <Plus />
          Add meal
        </Button>
      </form>
      {byDay.map(([day, list]) => (
        <div key={day} className="mt-5">
          <div className="row">
            <h3>{isSameDay(list[0].date, today) ? 'Today' : day}</h3>
            <p>{grams(list)} g</p>
          </div>
          {list.map((m) => (
            <div className="row border-b py-3" key={m.date}>
              <div>
                <b>{m.food}</b>
                <p>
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
      <div className="panel space-y-3 my-5">
        <h2>Workout sync</h2>
        <p>
          {personal.pending.length
            ? personal.pending.length +
              (personal.pending.length === 1 ? ' workout' : ' workouts') +
              ' waiting for upload.'
            : 'All finished workouts are in the cloud.'}
        </p>
        <p>
          {personal.dirty?.length
            ? 'Your latest plan changes have not reached your account yet.'
            : 'Your plan, targets, rest times and food log are saved to your account.'}{' '}
          Pictures and unfinished workouts stay on this phone.
        </p>
        <Button variant="outline" className="w-full" onClick={() => check()}>
          Sync now
        </Button>
      </div>
      <label className="panel row">
        Rest between sets
        <select value={personal.rest} onChange={(e) => save({ rest: +e.target.value })}>
          {[0, 30, 60, 90, 120, 180].map((n) => (
            <option key={n} value={n}>
              {n ? minutes(n) : 'Off'}
            </option>
          ))}
        </select>
      </label>
      <Security
        {...{ username, google, logout, dialog, setDialog }}
        refresh={() => check()}
        pending={!!personal.pending.length}
      />
    </>
  )
}
