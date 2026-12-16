import { useEffect, useState } from 'react'
import { Dumbbell, Fingerprint } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { config, linkGoogle, pickGoogle, setLogin, signIn, signInWithGoogle, signUp, unlock } from './sync'
import { Sheet } from './Screens'

const lockKey = 'vigor.lock'
export const lockOn = () => !!localStorage.getItem(lockKey)

// Runs a sign-in action. Keeps its busy state and the message to show.
function useAction(done) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function run(action) {
    setBusy(true)
    setMessage('')
    try {
      const error = await action()
      if (error) setMessage(error)
      else await done()
    } catch {
      setMessage('That did not work. Check your internet and try again.')
    } finally {
      setBusy(false)
    }
  }
  return { busy, message, run, clear: () => setMessage('') }
}

function Login({ label, fresh, named, username: initial = '', submit, busy, edited }) {
  const [name, setName] = useState('')
  const [username, setUsername] = useState(initial)
  const [password, setPassword] = useState('')
  return (
    <form
      className="space-y-3"
      onInput={edited}
      onSubmit={(e) => {
        e.preventDefault()
        submit(username, password, name)
      }}
    >
      {named && (
        <input
          className="w-full"
          required
          autoComplete="given-name"
          maxLength={40}
          placeholder="First name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      )}
      <input
        className="w-full"
        required
        autoCapitalize="none"
        autoComplete="username"
        maxLength={24}
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        className="w-full"
        required
        type="password"
        autoComplete={fresh ? 'new-password' : 'current-password'}
        minLength={fresh ? 8 : 1}
        maxLength={128}
        placeholder={fresh ? 'New password, 8 or more characters' : 'Password'}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button className="w-full" disabled={busy}>
        {busy ? 'One moment…' : label}
      </Button>
    </form>
  )
}

function Welcome({ title, children }) {
  return (
    <section className="flex flex-col justify-center min-h-screen gap-5 p-6">
      <Dumbbell size={42} className="text-primary" />
      <div>
        <small>Vigor {config.debug && '· Dev'}</small>
        <h1>{title}</h1>
      </div>
      {children}
    </section>
  )
}

export function SignIn({ connect }) {
  const { busy, message, run, clear } = useAction(connect)
  const [fresh, setFresh] = useState(false)
  const [picked, setPicked] = useState(false)
  const label = fresh ? 'Sign up' : 'Sign in'
  return (
    <Welcome title={label}>
      <Login
        key={label}
        label={label}
        fresh={fresh}
        named={fresh}
        busy={busy}
        edited={clear}
        submit={(username, password, name) =>
          run(() => (fresh ? signUp(name, username, password) : signIn(username, password)))
        }
      />
      <Button variant="outline" disabled={busy} onClick={() => run(() => signInWithGoogle(fresh))}>
        {label} with Google
      </Button>
      <Button variant="ghost" disabled={busy} onClick={() => pickGoogle().then(() => setPicked(true))}>
        Use another Google account
      </Button>
      <p role="status" className="text-center">
        {picked ? `Picked an account? Now tap ${label} with Google.` : 'Pick an account, then close the page.'}
      </p>
      <Button
        variant="ghost"
        disabled={busy}
        onClick={() => {
          clear()
          setFresh(!fresh)
        }}
      >
        {fresh ? 'I have an account' : 'New here? Sign up'}
      </Button>
      <p role="alert" className="text-red-400">
        {message}
      </p>
    </Welcome>
  )
}

export function Locked({ open }) {
  const ask = () => unlock().then(open, () => {})
  useEffect(() => {
    ask()
    // Ask once when the lock appears. The button asks again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <Welcome title="Locked">
      <Button onClick={ask}>
        <Fingerprint /> Unlock
      </Button>
    </Welcome>
  )
}

async function changeGoogle() {
  await pickGoogle()
  return linkGoogle()
}

export function Security({ username, google, refresh, logout, pending, dialog, setDialog }) {
  const [lock, setLock] = useState(lockOn)
  const close = () => setDialog(null)
  const { busy, message, run } = useAction(refresh)
  const [saved, setSaved] = useState(false)
  const password = useAction(async () => {
    await refresh()
    setSaved(true)
    close()
  })
  const toggleLock = () =>
    unlock().then(
      () => {
        if (lock) localStorage.removeItem(lockKey)
        else localStorage.setItem(lockKey, '1')
        setLock(!lock)
      },
      () => {},
    )
  return (
    <div className="panel space-y-3 my-5">
      <h2>Sign-in</h2>
      <div className="row">
        <div>
          <b>Username and password</b>
          <p>{saved ? username + ' · Password saved' : username || 'Not set'}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setDialog({ login: true })}>
          {username ? 'Reset' : 'Create'}
        </Button>
      </div>
      <div className="row">
        <div>
          <b>Google</b>
          <p>{google ? 'Linked. To change it, pick an account, then close the page.' : 'Not linked'}</p>
        </div>
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => run(google ? changeGoogle : linkGoogle)}>
          {google ? 'Change' : 'Link'}
        </Button>
      </div>
      <label className="row">
        <div>
          <b>Fingerprint lock</b>
          <p>Asks when you open the app, or come back after 5 minutes.</p>
        </div>
        <input type="checkbox" className="w-5 h-5" checked={lock} onChange={toggleLock} />
      </label>
      {message && <p role="status">{message}</p>}
      <Button
        variant="ghost"
        className="w-full"
        disabled={pending || !(username || google)}
        onClick={() => setDialog({ signOut: true })}
      >
        Sign out
      </Button>
      {!(username || google) && <p>Create a password first, or you could not get back in.</p>}
      {dialog?.login && (
        <Sheet title={username ? 'Reset password' : 'Create password'} close={close}>
          <Login
            fresh
            label="Save"
            username={username}
            busy={password.busy}
            edited={password.clear}
            submit={(name, secret) => password.run(() => setLogin(name, secret))}
          />
          <p role="alert" className="text-red-400">
            {password.message}
          </p>
        </Sheet>
      )}
      <ConfirmDialog
        isOpen={dialog?.signOut}
        onClose={close}
        title="Sign out?"
        description="Your workouts stay in your account."
        confirmLabel="Sign out"
        onConfirm={logout}
      />
    </div>
  )
}
