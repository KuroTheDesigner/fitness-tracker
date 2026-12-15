import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@capacitor/app'
import { CloudCheck, CloudOff, Dumbbell, RefreshCw } from 'lucide-react'
import '@fontsource/bebas-neue/latin-400.css'
import '@fontsource-variable/outfit'
import '@/index.css'
import './phone.css'
import BottomNav from '@/components/layout/BottomNav'
import { cached, config, enqueue, onRestSkipped, refresh, rest, saveState, signOut } from './sync'
import { catalog, finishSession, historyWithPending, schedule, startSession } from './model'
import { Overview, Week, Progress, Details, Nutrition, Account } from './Screens'
import Training from './Training'
import { Locked, SignIn, lockOn } from './SignIn'

const tabs = ['nutrition', 'dashboard', 'workout', 'progress', 'account']
// These settings also live in the account, so a new phone gets them back.
const synced = ['week', 'plans', 'active', 'rest', 'targets', 'meals', 'nickname']
const LOCK_AFTER = 5 * 60000

function Tracker() {
  const [snapshot, setSnapshot] = useState(cached)
  const [state, setState] = useState('Checking')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('dashboard')
  const [detail, setDetail] = useState(null)
  const [training, setTraining] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [today, setToday] = useState(new Date())
  const [locked, setLocked] = useState(lockOn)
  const [personal, setPersonal] = useState(() =>
    snapshot ? JSON.parse(localStorage.getItem('vigor.' + snapshot.userId)) : null,
  )
  const current = useRef(personal)
  const checking = useRef(false)
  const touch = useRef()
  const save = useCallback((patch) => {
    const edited = Object.keys(patch).filter((key) => synced.includes(key))
    const dirty = [...new Set([...(current.current.dirty || []), ...edited])]
    const next = { ...current.current, dirty, ...patch }
    try {
      localStorage.setItem('vigor.' + next.userId, JSON.stringify(next))
    } catch {
      setError('Phone storage full. Free space to keep logging.')
      return false
    }
    current.current = next
    setPersonal(next)
    return true
  }, [])

  const load = useCallback(
    (data) => {
      if (!data) {
        current.current = null
        setPersonal(null)
        setSnapshot(null)
        setTraining(false)
        setDialog(null)
        setDetail(null)
        setTab('dashboard')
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
      const remote = data.state || {}
      // A setting stays unsaved until the account holds exactly what this phone holds.
      const dirty = synced.filter((key) => {
        const mine = JSON.stringify(local[key])
        if (mine === undefined || mine === remote[key]) return false
        return remote[key] === undefined || local.dirty?.includes(key)
      })
      const next = {
        dirty,
        pending: local.pending.filter((p) => !data.history.some((s) => s.id === p.clientId)),
      }
      for (const key of synced)
        if (remote[key] !== undefined && !dirty.includes(key)) next[key] = JSON.parse(remote[key])
      if (!local.week && !next.week) {
        const week = schedule(local)
        next.week = week.map(({ day, name, active }) => ({ day, name, active }))
        next.plans = Object.fromEntries(week.map((p) => [p.day, p.items]))
        next.dirty = [...new Set([...dirty, 'week', 'plans'])]
      }
      if (!save(next)) setPersonal(current.current)
      setSnapshot(data)
    },
    [save],
  )

  const check = useCallback(
    async (submit = true) => {
      if (checking.current) return
      checking.current = true
      if (submit) setState(navigator.onLine ? 'Checking' : 'Offline')
      try {
        if (submit) for (const session of current.current?.pending || []) await enqueue(session)
        const edits = current.current?.dirty || []
        if (edits.length)
          await saveState(
            Object.fromEntries(edits.map((key) => [key, JSON.stringify(current.current[key])])),
          )
        const data = await refresh()
        load(data)
        setState('Synced')
      } catch (e) {
        setState('Offline')
        if (e.name === 'QuotaExceededError') setError('Storage full. Free space to update your history.')
      } finally {
        checking.current = false
      }
    },
    [load],
  )

  useEffect(() => {
    load(cached())
    const resume = () => {
      setToday(new Date())
      check()
    }
    resume()
    let ticks = 0
    const interval = setInterval(() => {
      if (document.hidden) return
      setToday(new Date())
      if (navigator.onLine && (current.current?.pending.length || current.current?.dirty?.length || ++ticks % 10 === 0)) check(false)
    }, 6000)
    const offline = () => setState('Offline')
    let hiddenAt = Date.now()
    const show = () => {
      if (document.hidden) {
        hiddenAt = Date.now()
        return
      }
      if (lockOn() && Date.now() - hiddenAt > LOCK_AFTER) setLocked(true)
      resume()
    }
    document.addEventListener('visibilitychange', show)
    window.addEventListener('online', resume)
    window.addEventListener('offline', offline)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', show)
      window.removeEventListener('online', resume)
      window.removeEventListener('offline', offline)
    }
  }, [load, check])

  useEffect(() => {
    const listener = App.addListener('backButton', () => {
      if (dialog) setDialog(dialog.from || null)
      else if (detail) setDetail(null)
      else if (training) setTraining(false)
      else if (tab !== 'dashboard') setTab('dashboard')
      else App.minimizeApp()
    })
    return () => {
      listener.then((l) => l.remove())
    }
  }, [dialog, detail, training, tab])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, detail, training])
  const restUntil = personal?.draft?.restUntil
  useEffect(() => {
    rest(restUntil)
  }, [restUntil])
  useEffect(() => {
    const listener = onRestSkipped(() => {
      const { draft } = current.current || {}
      if (draft) save({ draft: { ...draft, restUntil: 0 } })
    })
    return () => {
      listener.then((l) => l.remove())
    }
  }, [save])

  if (snapshot && !personal) return <section className="p-6">Opening workouts…</section>
  if (!snapshot)
    return (
      <SignIn
        connect={() => {
          setLocked(false)
          return check()
        }}
      />
    )
  if (locked) return <Locked open={() => setLocked(false)} />
  const plans = schedule(personal)
  const history = historyWithPending(snapshot, personal.pending)
  const library = catalog(snapshot, personal)
  const { draft, pending } = personal
  const start = (plan) => {
    if (!draft && !save({ draft: startSession(plan) })) return
    setTraining(true)
  }
  const routine = () => ({
    ...personal.plans,
    [draft.day]: draft.items.map(({ sets, ...e }) => ({ ...e, count: sets.length })),
  })
  const savePlan = () => {
    if (save({ draft: null, plans: routine() })) setTraining(false)
  }
  const finish = async () => {
    const session = finishSession(draft, snapshot.userId)
    const next = [...pending, session]
    // One durable local write swaps the live draft for the finished session.
    if (!save({ draft: null, pending: next, plans: routine() })) return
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
  const pages = {
    workout: <Week {...props} />,
    dashboard: <Overview {...props} />,
    progress: <Progress {...props} />,
    nutrition: <Nutrition {...props} />,
    account: (
      <Account
        {...props}
        name={snapshot.name}
        username={snapshot.username}
        google={snapshot.google}
        logout={logout}
        check={check}
      />
    ),
  }
  const status = pending.length ? pending.length + ' pending' : state
  const view = history.find((s) => s.id === detail)
  return (
    <main
      className="px-4 pt-4 pb-32"
      onTouchStart={(e) => {
        touch.current = e.touches[0]
      }}
      onTouchEnd={(e) => {
        if (
          training ||
          dialog ||
          detail ||
          !touch.current ||
          e.target.closest('input,select,[data-day],[data-drag]')
        )
          return
        const dx = e.changedTouches[0].clientX - touch.current.clientX
        const dy = e.changedTouches[0].clientY - touch.current.clientY
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2)
          setTab(tabs[tabs.indexOf(tab) + (dx > 0 ? -1 : 1)] || tab)
      }}
    >
      {!training && (
        <header className="flex items-center justify-between mb-4">
          <b className="flex items-center gap-2 tracking-[.16em] text-sm">
            <Dumbbell size={21} className="text-primary" />
            VIGOR{config.debug && ' DEV'}
          </b>
          <button className="status" onClick={() => check()}>
            {state === 'Offline' ? (
              <CloudOff />
            ) : pending.length || state === 'Checking' ? (
              <RefreshCw />
            ) : (
              <CloudCheck />
            )}
            {status}
          </button>
        </header>
      )}
      {error && (
        <button
          className="fixed z-[2000] top-4 inset-x-4 bg-red-950 rounded-xl p-4"
          onClick={() => setError('')}
        >
          {error} ×
        </button>
      )}
      {training && draft ? (
        <Training
          {...props}
          finish={finish}
          savePlan={savePlan}
          close={() => {
            setDialog(null)
            setTraining(false)
          }}
        />
      ) : view ? (
        <Details dialog={dialog} setDialog={setDialog} session={view} close={() => setDetail(null)} />
      ) : (
        <>
          {pages[tab]}
          {!dialog && <BottomNav activeTab={tab} onTabChange={setTab} />}
        </>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')).render(<Tracker />)
