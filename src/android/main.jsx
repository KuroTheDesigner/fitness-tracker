import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@capacitor/app'
import { CloudCheck, CloudOff, RefreshCw, X } from 'lucide-react'
import '@fontsource/bebas-neue/latin-400.css'
import '@fontsource-variable/outfit'
import '@/index.css'
import './phone.css'
import { Button } from '@/components/ui/Button'
import BottomNav from '@/components/layout/BottomNav'
import { PlasmaV } from '@/components/motifs/VigorMotifs'
import { backup, cached, config, enqueue, onRestChanged, refresh, rest, saveState, signOut } from './sync'
import {
  catalog,
  dailyGuide,
  finishSession,
  finishStatus,
  nextVersion,
  firstWeek,
  hasRatedSets,
  historyWithPending,
  needsBackup,
  reconcileDraft,
  recoverDraft,
  planFromDraft,
  schedule,
  startSession,
} from './model'
import { Overview, Week, Progress, Details, Nutrition, Account } from './Screens'
import { SignIn } from './SignIn'
import Records from './Records'

const Training = lazy(() => import('./Training'))
const Onboarding = lazy(() => import('./Onboarding'))

const tabs = ['nutrition', 'dashboard', 'workout', 'progress', 'account']
// These settings also live in the account, so a new phone gets them back.
const synced = ['week', 'plans', 'active', 'rest', 'targets', 'meals', 'nickname']

function Tracker() {
  const [snapshot, setSnapshot] = useState(cached)
  const [state, setState] = useState('Checking')
  const [error, setError] = useState('')
  const [tab, setTabState] = useState('dashboard')
  const [tabDir, setTabDir] = useState('fade')
  const [detail, setDetail] = useState(null)
  const [inWorkout, setTraining] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [today, setToday] = useState(() => new Date())
  const [personal, setPersonal] = useState(() =>
    snapshot ? JSON.parse(localStorage.getItem('vigor.' + snapshot.userId)) : null,
  )
  const current = useRef(personal)
  const training = inWorkout || !!personal?.guide
  const checking = useRef(false)
  const again = useRef(false)
  const touch = useRef(null)
  const persistTimer = useRef(0)

  const setTab = useCallback((next) => {
    setTabState((prev) => {
      if (prev === next) return prev
      setTabDir(tabs.indexOf(next) > tabs.indexOf(prev) ? 'right' : 'left')
      return next
    })
  }, [])

  const flushPersist = useCallback(() => {
    if (!persistTimer.current) return true
    clearTimeout(persistTimer.current)
    persistTimer.current = 0
    const next = current.current
    if (!next) return true
    try {
      localStorage.setItem('vigor.' + next.userId, JSON.stringify(next))
      return true
    } catch {
      setError('Phone storage full. Free space to keep logging.')
      return false
    }
  }, [])

  const save = useCallback((patchOrFn, options) => {
    if (!current.current) return false
    const prev = current.current
    const patch = typeof patchOrFn === 'function' ? patchOrFn(prev) : patchOrFn
    if (!patch) return false
    if (!options?.remote && prev.draft && 'draft' in patch) {
      const old = prev.draft
      if (!patch.draft) {
        patch.conflict = null
        if (!patch.pending && old.version)
          patch.discarded = [...(prev.discarded || []), {
            clientId: old.clientId, base: old.base, version: nextVersion(old), draft: null,
          }]
      } else if (!options?.defer && (patch.draft.items !== old.items || patch.draft.day !== old.day) &&
                 (old.version || hasRatedSets(patch.draft))) {
        patch.draft = { ...patch.draft, version: nextVersion(old) }
      }
    }
    if (!options?.remote && prev.guide && patch.draft && patch.draft.items !== prev.draft.items) {
      // Share routine edits with the guide separately from the rated sets.
      patch.plans = planFromDraft(prev.plans, patch.draft)
    }
    // A legacy account with no schedule only saves a week on its first actual plan edit.
    if (!prev.week && !patch.week && !patch.dirty && (patch.active || patch.plans)) {
      patch.week = schedule(prev).map(({ day, name, active }) => ({ day, name, active }))
    }
    const edited = Object.keys(patch).filter((key) => synced.includes(key))
    const dirty = [...new Set([...(current.current.dirty || []), ...edited])]
    const next = { ...current.current, dirty, ...patch }
    current.current = next
    if (options?.defer) {
      if (persistTimer.current) clearTimeout(persistTimer.current)
      persistTimer.current = setTimeout(() => {
        persistTimer.current = 0
        const latest = current.current
        if (!latest) return
        try {
          localStorage.setItem('vigor.' + latest.userId, JSON.stringify(latest))
        } catch {
          setError('Phone storage full. Free space to keep logging.')
        }
      }, 180)
      setPersonal(next)
      return true
    }
    if (persistTimer.current) {
      clearTimeout(persistTimer.current)
      persistTimer.current = 0
    }
    try {
      localStorage.setItem('vigor.' + next.userId, JSON.stringify(next))
    } catch {
      current.current = prev
      setError('Phone storage full. Free space to keep logging.')
      return false
    }
    setPersonal(next)
    return true
  }, [])

  const load = useCallback(
    (data, sent) => {
      if (!data) {
        if (persistTimer.current) {
          clearTimeout(persistTimer.current)
          persistTimer.current = 0
        }
        current.current = null
        setPersonal(null)
        setSnapshot(null)
        setTraining(false)
        setDialog(null)
        setDetail(null)
        setTabDir('fade')
        setTabState('dashboard')
        return
      }
      if (current.current?.userId !== data.userId) {
        current.current = JSON.parse(localStorage.getItem('vigor.' + data.userId)) || {
          userId: data.userId,
          plans: {},
          active: {},
          pending: [],
          meals: [],
          rest: 90,
        }
      }
      const local = current.current
      if (local.draft?.restUntil && !local.draft.restId)
        local.draft = { ...local.draft, restId: crypto.randomUUID() }
      const remote = data.state || {}
      // A setting stays unsaved until the account holds exactly what this phone holds.
      const dirty = synced.filter((key) => {
        if (key === 'plans' && local.guide && !data.setup) return false
        if (!local.week && !local.dirty?.includes(key) && (key === 'plans' || key === 'active')) return false
        const mine = JSON.stringify(local[key])
        if (mine === undefined || mine === remote[key]) return false
        return remote[key] === undefined || local.dirty?.includes(key)
      })
      const pending = []
      const rejected = [...(local.rejected || [])]
      for (const p of local.pending) {
        const status = finishStatus(p, data)
        if (status === 'pending') pending.push(p)
        if (status === 'conflict') rejected.push(p)
      }
      const next = {
        dirty, pending, rejected,
      }
      for (const key of synced)
        if (remote[key] !== undefined && !dirty.includes(key)) next[key] = JSON.parse(remote[key])
      if (sent?.userId === local.userId) {
        next.custom = local.custom?.filter((e) => !sent.custom?.includes(e))
        next.discarded = local.discarded?.filter((d) => !sent.discarded?.includes(d))
        if (sent.discarded?.some((d) => data.drafts?.some((row) => row.clientId === d.clientId)))
          setError('Another phone changed this workout. Its newer copy was kept.')
      }
      Object.assign(next, reconcileDraft({ ...local, ...next }, data, sent))
      if (next.draft === null || next.conflict) {
        setDialog(null)
        setTraining(false)
      }
      const guide = data.setup && data.setup !== 'choose' ? data.setup : null
      if (guide) {
        const latest = dailyGuide(guide)
        const mine = local.guide && dailyGuide(local.guide)
        next.guide =
          mine && mine.day === latest.day
            ? { ...latest, steps: [...new Set([...mine.steps, ...latest.steps])] }
            : latest
        if (next.guide.steps.length > latest.steps.length && !dirty.includes('plans')) dirty.push('plans')
        if (!(next.draft || local.draft) || next.draft === null) {
          const plan = schedule({ ...local, ...next }).find((p) => p.day === guide.day)
          next.draft = startSession(plan)
        }
      } else if (local.guide) {
        next.guide = null
        // Keep real set entries available through Resume workout, without logging a tutorial.
        if (!local.draft?.items.some((e) => e.sets.some((s) => s.weight || s.reps || s.effort)))
          next.draft = null
        setDialog(null)
        setTabState('dashboard')
      }
      if (!save(next, { remote: true })) {
        current.current = { ...local, ...next }
        setPersonal(current.current)
      }
      setSnapshot(data)
    },
    [save],
  )

  const check = useCallback(
    async (submit = true, transition) => {
      if (checking.current) {
        if (!transition) {
          again.current = true
          return
        }
        await checking.current
      }
      let release
      checking.current = new Promise((resolve) => {
        release = resolve
      })
      if (submit) setState(navigator.onLine ? 'Checking' : 'Offline')
      try {
        flushPersist()
        if (submit) for (const session of current.current?.pending || []) await enqueue(session)
        const local = current.current
        const sent = needsBackup(local) ? local : null
        if (sent) await backup(sent)
        if (local !== null && local?.userId !== current.current?.userId) return
        const edits = local?.dirty || []
        if (transition) {
          const { state, onboarding } = transition
          await saveState(
            Object.fromEntries(Object.entries(state).map(([k, v]) => [k, JSON.stringify(v)])),
            onboarding,
          )
        } else if (edits.length)
          await saveState(
            Object.fromEntries(edits.map((key) => [key, JSON.stringify(local[key])])),
            local.guide && edits.includes('plans')
              ? { action: 'progress', guide: dailyGuide(local.guide) }
              : undefined,
          )
        const data = await refresh()
        load(data, sent)
        setState('Synced')
      } catch (e) {
        setState('Offline')
        if (transition) setError('Could not save setup. Check your connection and try again.')
        if (e.name === 'QuotaExceededError') setError('Storage full. Free space to update your history.')
      } finally {
        checking.current = false
        release()
        if (again.current) {
          again.current = false
          queueMicrotask(() => check(false))
        }
      }
    },
    [flushPersist, load],
  )

  useEffect(() => {
    load(cached())
    const syncDate = () => {
      const now = new Date()
      setToday((prev) =>
        prev.toDateString() === now.toDateString() && prev.getUTCDate() === now.getUTCDate() ? prev : now,
      )
    }
    const resume = () => {
      syncDate()
      check()
    }
    resume()
    let ticks = 0
    const interval = setInterval(() => {
      if (document.hidden) return
      syncDate()
      if (
        navigator.onLine &&
        (needsBackup(current.current) || current.current?.pending.length || current.current?.dirty?.length || ++ticks % 10 === 0)
      )
        check(false)
    }, 6000)
    const offline = () => setState('Offline')
    const show = () => {
      document.documentElement.classList.toggle('app-hidden', document.hidden)
      if (document.hidden) {
        flushPersist()
        return
      }
      resume()
    }
    const onFocusIn = (e) => {
      if (e.target?.matches?.('input:not([type="checkbox"]),select,textarea'))
        document.body.classList.add('input-focused')
    }
    const onFocusOut = () => {
      requestAnimationFrame(() => {
        const active = document.activeElement
        if (!active?.matches?.('input:not([type="checkbox"]),select,textarea'))
          document.body.classList.remove('input-focused')
      })
    }
    document.addEventListener('visibilitychange', show)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.addEventListener('pagehide', flushPersist)
    window.addEventListener('online', resume)
    window.addEventListener('offline', offline)
    return () => {
      clearInterval(interval)
      flushPersist()
      document.removeEventListener('visibilitychange', show)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('pagehide', flushPersist)
      window.removeEventListener('online', resume)
      window.removeEventListener('offline', offline)
    }
  }, [load, check, flushPersist])

  const version = personal?.draft?.version
  const customCount = personal?.custom?.length
  const discardedCount = personal?.discarded?.length
  useEffect(() => {
    if (needsBackup(current.current)) check(false)
  }, [version, customCount, discardedCount, check])

  const unsyncedSteps = personal?.guide && personal.dirty?.includes('plans') ? personal.guide.steps.length : 0
  useEffect(() => {
    if (unsyncedSteps) check(false)
  }, [unsyncedSteps, check])

  useEffect(() => {
    document.body.classList.toggle('overlay-open', !!dialog)
    return () => document.body.classList.remove('overlay-open')
  }, [dialog])

  useEffect(() => {
    const listener = App.addListener('backButton', () => {
      if (dialog) setDialog(dialog.from || null)
      else if (detail) {
        setTabDir('glitch')
        setDetail(null)
      } else if (current.current?.guide) App.minimizeApp()
      else if (training) {
        setTabDir('glitch')
        setTraining(false)
      }
      else if (tab !== 'dashboard') setTab('dashboard')
      else App.minimizeApp()
    })
    return () => {
      listener.then((l) => l.remove())
    }
  }, [dialog, detail, training, tab, setTab])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, detail, training])

  // Island changes keep the same command ID. Only local controls restart the service.
  const restId = personal?.draft?.restId
  useEffect(() => {
    const apply = (event) => {
      const draft = current.current?.draft
      if (event?.id && event.id === draft?.restId)
        save({ draft: { ...draft, restUntil: event.until, restPaused: event.paused } })
    }
    const listener = onRestChanged(apply)
    rest(current.current?.draft || undefined).then(apply)
    return () => {
      listener.then((l) => l.remove())
    }
  }, [restId, save])

  const pWeek = personal?.week
  const pActive = personal?.active
  const pPlans = personal?.plans
  const custom = personal?.custom
  const pPending = personal?.pending
  const plans = useMemo(
    () => (pPlans ? schedule({ week: pWeek, active: pActive, plans: pPlans, pending: pPending }) : null),
    [pWeek, pActive, pPlans, pPending],
  )
  const history = useMemo(
    () => (snapshot && pPending ? historyWithPending(snapshot, pPending) : []),
    [snapshot, pPending],
  )
  const library = useMemo(
    () => (snapshot && pPlans ? catalog(snapshot, { plans: pPlans, custom }) : []),
    [snapshot, pPlans, custom],
  )

  const start = useCallback(
    (plan) => {
      if (!current.current?.draft && !save({ draft: startSession(plan) })) return
      setTraining(true)
    },
    [save],
  )

  if (snapshot && !personal) return <section className="p-6">Opening workouts…</section>
  if (!snapshot) return <SignIn connect={() => check()} />

  const { draft, pending } = personal
  const routine = () => planFromDraft(personal.plans, draft)
  const setup = async (chosen, exercise) => {
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      if (chosen) {
        const { day, ...state } = firstWeek(chosen, new Date(), exercise)
        await check(false, { state, onboarding: { action: 'start', guide: dailyGuide({ day }) } })
      } else {
        await check(false, {
          state: { plans: routine() },
          onboarding: { action: 'finish', guide: dailyGuide(personal.guide) },
        })
      }
    } finally {
      setSubmitting(false)
    }
  }
  const savePlan = () => {
    if (!save({ draft: null, plans: routine() })) return
    setTabDir('glitch')
    setTraining(false)
  }
  const finish = async () => {
    flushPersist()
    const session = finishSession(draft, snapshot.userId)
    const next = [...pending, session]
    // One durable local write swaps the live draft for the finished session.
    if (!save({ draft: null, pending: next })) return
    setTraining(false)
    setDialog(null)
    setDetail(session.clientId)
    try {
      await enqueue(session)
      setTimeout(() => check(false), 1800)
    } catch {
      setError('Saved on this phone. Tap sync to retry the upload.')
    }
  }
  const logout = async () => {
    try {
      if (checking.current) await checking.current
      if (needsBackup(current.current)) await check(false)
      if (needsBackup(current.current)) {
        setError('Connect to sync your workout before signing out.')
        return
      }
      await signOut()
      load(null)
    } catch {
      setError('Connect to the internet to sign out.')
    }
  }

  const props = {
    plans,
    history,
    library,
    today,
    personal,
    save,
    start,
    setTab,
    setDetail,
    dialog,
    setDialog,
  }

  if (snapshot.setup === 'choose' && !personal.week && !draft && !history.length)
    return (
      <Suspense fallback={null}>
        <Onboarding
          key={snapshot.userId}
          {...{ library, dialog, setDialog, error, logout }}
          start={setup}
          busy={submitting}
        />
      </Suspense>
    )

  const renderPage = () => {
    switch (tab) {
      case 'workout':
        return <Week {...props} />
      case 'progress':
        return <Progress {...props} />
      case 'nutrition':
        return <Nutrition {...props} />
      case 'account':
        return (
          <Account
            {...props}
            name={snapshot.name}
            username={snapshot.username}
            google={snapshot.google}
            logout={logout}
            check={check}
          />
        )
      default:
        return <Overview {...props} />
    }
  }

  const status = needsBackup(personal) ? (state === 'Offline' ? 'Offline' : 'Saving…') : pending.length
    ? pending.length + ' queued'
    : state === 'Synced'
      ? 'Synced'
      : state === 'Checking'
        ? 'Syncing…'
        : state
  const syncing = state !== 'Offline' && (!!pending.length || state === 'Checking')
  const brandState = state === 'Offline' ? 'rest' : syncing ? 'active' : 'idle'
  const view = detail ? history.find((s) => s.id === detail) : null

  return (
    <main
      className="px-4 pt-4 pb-32"
      onTouchStart={(e) => {
        if (e.touches.length !== 1) return
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() }
      }}
      onTouchEnd={(e) => {
        if (
          training ||
          dialog ||
          detail ||
          !touch.current ||
          e.target.closest('input,select,[data-day],[data-drag]')
        ) {
          touch.current = null
          return
        }
        const dx = e.changedTouches[0].clientX - touch.current.x
        const dy = e.changedTouches[0].clientY - touch.current.y
        const dt = Math.max(1, Date.now() - touch.current.t)
        touch.current = null
        // Allow quick flicks (48px) as well as deliberate swipes (65px) without hijacking scroll.
        const threshold = dt < 240 ? 48 : 65
        if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.8) {
          const next = tabs[tabs.indexOf(tab) + (dx > 0 ? -1 : 1)]
          if (next) setTab(next)
        }
      }}
    >
      {!training && (
        <header className="flex items-center justify-between mb-4">
          <b className="brand-mark">
            <PlasmaV state={brandState} size={30} interactive label="Volte Core emblem" />
            <span>VOLTE</span>
            {config.debug && <span className="brand-dev">DEV</span>}
          </b>
          <button
            className={'status ' + (state === 'Offline' ? 'is-offline' : syncing ? 'is-syncing' : '')}
            onClick={() => check()}
          >
            {state === 'Offline' ? <CloudOff /> : syncing ? <RefreshCw /> : <CloudCheck />}
            {status}
          </button>
        </header>
      )}
      {error && (
        <button className="toast-banner" role="alert" onClick={() => setError('')}>
          <span>{error}</span>
          <X size={16} className="shrink-0" />
        </button>
      )}
      {personal.rejected?.length > 0 && (
        <section className="panel">
          <h2>Workout changed on another phone</h2>
          <p>These entries from {personal.rejected[0].name} stayed on this phone. They are excluded from history.</p>
          {personal.rejected[0].items.map((item, i) => item.sets.length > 0 && (
            <p key={i}><b>{item.name}</b> · {item.sets.map((s) =>
              (s.weight ? s.weight + ' kg × ' : '') + (s.reps || '–') + ' (' + (s.effort || 'unrated') + ')').join(', ')}</p>
          ))}
          <button className="status mt-3" onClick={() => save({ rejected: personal.rejected.slice(1) })}>
            Dismiss local copy
          </button>
        </section>
      )}
      {personal.conflict && draft ? (
        <section className="panel">
          <h2>Workout changed on another phone</h2>
          <p>Your phone has {draft.items.flatMap((e) => e.sets).filter((s) => s.effort).length} rated sets.</p>
          <p>The account has {personal.conflict.draft.items.flatMap((e) => e.sets).length} rated sets.</p>
          <Button className="w-full my-3" onClick={() => {
            if (save({
              draft: { ...draft, base: personal.conflict.version, version: nextVersion({}) },
              conflict: null,
            }, { remote: true })) setTraining(true)
          }}>
            Keep this phone’s copy
          </Button>
          <Button className="w-full mt-2" variant="secondary" onClick={() => {
            const copy = recoverDraft(personal.conflict)
            if (save({ draft: copy, conflict: null }, { remote: true })) {
              setDialog(null)
              setTraining(!!copy)
            }
          }}>
            Use account copy
          </Button>
        </section>
      ) : training && draft ? (
        <div key="training" className="view-stage view-up" inert={submitting}>
          <Suspense fallback={null}>
            <Training
              {...props}
              guide={personal.guide && dailyGuide(personal.guide)}
              completeGuide={() => setup()}
              submitting={submitting}
              logout={logout}
              finish={finish}
              savePlan={savePlan}
              close={() => {
                flushPersist()
                setDialog(null)
                setTabDir('glitch')
                setTraining(false)
              }}
            />
          </Suspense>
        </div>
      ) : detail === 'records' ? (
        <div key="records" className="view-stage view-push">
          <Records
            history={history}
            library={library}
            close={() => {
              setTabDir('glitch')
              setDetail(null)
            }}
          />
        </div>
      ) : view ? (
        <div key={'detail-' + view.id} className="view-stage view-push">
          <Details
            {...props}
            session={view}
            close={() => {
              setTabDir('glitch')
              setDetail(null)
            }}
          />
        </div>
      ) : (
        <>
          <div key={tab} className={'view-stage view-' + tabDir}>
            {renderPage()}
          </div>
          {!dialog && <BottomNav activeTab={tab} onTabChange={setTab} />}
        </>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')).render(<Tracker />)
