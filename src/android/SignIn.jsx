import { useState } from 'react'
import { ArrowRight, Fingerprint } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { PlasmaV, VoltV } from '@/components/motifs/VigorMotifs'
import { cn } from '@/lib/utils'
import {
  biometricAccount,
  biometricEnabled,
  biometricReady,
  config,
  linkGoogle,
  setBiometricSignIn,
  setLogin,
  signIn,
  signInWithBiometrics,
  signInWithGoogle,
  signUp,
  unlock,
} from './sync'
import { Sheet } from './Screens'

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
      setMessage('Could not connect. Check your internet and try again.')
    } finally {
      setBusy(false)
    }
  }
  return { busy, message, run, clear: () => setMessage('') }
}

function GoogleMark() {
  return (
    <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.35 11.1H12v2.98h5.35c-.23 1.48-1.7 4.35-5.35 4.35-3.22 0-5.85-2.67-5.85-5.93s2.63-5.93 5.85-5.93c1.83 0 3.06.78 3.76 1.45l2.56-2.48C16.67 4 14.54 3.1 12 3.1 7.08 3.1 3.1 7.08 3.1 12s3.98 8.9 8.9 8.9c5.14 0 8.55-3.61 8.55-8.7 0-.59-.07-1.03-.2-1.1z"
      />
    </svg>
  )
}

function BiometricTrigger({ ready, busy, label, onClick }) {
  return (
    <div className="auth-bio-slot">
      <button
        type="button"
        className={cn('auth-bio-btn', ready && 'is-ready', busy && 'is-scanning')}
        disabled={busy}
        aria-label={label}
        onClick={onClick}
      >
        <span className="auth-bio-aura" aria-hidden="true" />
        <span className="auth-bio-wave" aria-hidden="true" />
        <span className="auth-bio-wave auth-bio-wave-2" aria-hidden="true" />
        <Fingerprint size={52} strokeWidth={1.55} className="auth-bio-icon" />
      </button>
    </div>
  )
}

function LoginFields({ fresh, named, username: initial = '', submit, busy, edited, onFocusField, children }) {
  const [name, setName] = useState('')
  const [username, setUsername] = useState(initial)
  const [password, setPassword] = useState('')
  return (
    <form
      id={fresh ? 'auth-signup-form' : 'auth-signin-form'}
      className="auth-form"
      onInput={edited}
      onSubmit={(e) => {
        e.preventDefault()
        submit(username, password, name)
      }}
    >
      <div className="auth-fields">
        {named && (
          <input
            className="auth-input"
            required
            autoComplete="given-name"
            maxLength={40}
            placeholder="First name"
            value={name}
            onFocus={() => onFocusField?.('name')}
            onBlur={() => onFocusField?.('none')}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <input
          className="auth-input"
          required
          autoCapitalize="none"
          autoComplete="username"
          maxLength={24}
          placeholder="Username"
          value={username}
          onFocus={() => onFocusField?.('username')}
          onBlur={() => onFocusField?.('none')}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="auth-input"
          required
          type="password"
          autoComplete={fresh ? 'new-password' : 'current-password'}
          minLength={fresh ? 8 : 1}
          maxLength={128}
          placeholder={fresh ? 'Password (8+ characters)' : 'Password'}
          value={password}
          onFocus={() => onFocusField?.('password')}
          onBlur={() => onFocusField?.('none')}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {children}
      <button type="submit" className="auth-cta-primary" disabled={busy}>
        {busy ? (fresh ? 'Creating account…' : 'Signing in…') : fresh ? 'Create account' : 'Sign in'}
      </button>
    </form>
  )
}

function PasswordResetForm({ label, username: initial = '', submit, busy, edited }) {
  const [username, setUsername] = useState(initial)
  const [password, setPassword] = useState('')
  return (
    <form
      className="space-y-3"
      onInput={edited}
      onSubmit={(e) => {
        e.preventDefault()
        submit(username, password)
      }}
    >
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
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        placeholder="New password, 8+ characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button className="w-full" disabled={busy}>
        {busy ? 'Saving…' : label}
      </Button>
    </form>
  )
}

function AuthShell({ lines, accentLine, pose = 'neutral', voltState = 'idle', children }) {
  const isCharged = pose === 'look' || pose === 'surge' || voltState === 'active'
  return (
    <section className={cn('auth-stage', isCharged && 'is-charged')}>
      {/* Full-bleed diagonal energy slash & living backdrop */}
      <svg className="auth-slash-bg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <defs>
          <linearGradient id="auth-slash-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00ff66" stopOpacity="0.28" />
            <stop offset="52%" stopColor="#00ff66" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#00ff66" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="auth-beam-edge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#80ffb3" stopOpacity="0.9" />
            <stop offset="65%" stopColor="#00ff66" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#00ff66" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="auth-motif-glow" cx="76%" cy="22%" r="46%">
            <stop offset="0%" stopColor="#00ff66" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#00ff66" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#00ff66" stopOpacity="0" />
          </radialGradient>
        </defs>
        <polygon points="168,0 390,0 390,378 72,302" fill="url(#auth-slash-fill)" />
        <rect width="390" height="440" fill="url(#auth-motif-glow)" className="auth-glow-pulse" />
        <line x1="168" y1="0" x2="70" y2="306" stroke="url(#auth-beam-edge)" strokeWidth="1.75" />
        <line
          x1="168"
          y1="0"
          x2="70"
          y2="306"
          stroke="#b8ffd6"
          strokeWidth="2.5"
          strokeDasharray="48 340"
          className="auth-beam-sweep"
        />
      </svg>

      {/* Top brand bar */}
      <header className="auth-topbar">
        <div className="brand-mark">
          <PlasmaV state={isCharged ? 'active' : 'idle'} size={24} />
          <span>VOLTE</span>
        </div>
        {config.debug && <span className="brand-dev">DEV</span>}
      </header>

      {/* Dominant Hero Stage: Monumental Typography + Living Reactive Volt-V */}
      <div className="auth-hero">
        <h1 className="auth-headline">
          {lines.map((word) => (
            <span key={word} className="block">
              {word}
            </span>
          ))}
          <span className="block text-primary">{accentLine}</span>
        </h1>

        <div className="auth-motif-anchor" data-pose={pose}>
          <span className="auth-motif-halo" aria-hidden="true" />
          <span className="auth-spark auth-spark-1" aria-hidden="true" />
          <span className="auth-spark auth-spark-2" aria-hidden="true" />
          <span className="auth-spark auth-spark-3" aria-hidden="true" />
          <VoltV state={voltState} size={172} interactive label="Volt-V companion" />
        </div>
      </div>

      {/* Form & Action Area */}
      <div className="auth-body">{children}</div>
    </section>
  )
}

export function SignIn({ connect }) {
  const { busy, message, run, clear } = useAction(connect)
  const [fresh, setFresh] = useState(false)
  const [focusField, setFocusField] = useState('none')
  const [bioPulse, setBioPulse] = useState(false)
  const bioAvailable = biometricReady()
  const bioLabel = biometricAccount()

  const pose =
    busy || bioPulse
      ? 'surge'
      : focusField === 'password'
        ? 'shy'
        : focusField === 'name' || focusField === 'username'
          ? 'look'
          : 'neutral'

  const voltState =
    busy || bioPulse
      ? 'active'
      : focusField === 'password'
        ? 'rest'
        : focusField === 'name' || focusField === 'username'
          ? 'active'
          : 'idle'

  const triggerBiometric = () => {
    setBioPulse(true)
    run(signInWithBiometrics).finally(() => {
      setTimeout(() => setBioPulse(false), 320)
    })
  }

  return (
    <AuthShell
      lines={fresh ? ['CREATE'] : ['WELCOME']}
      accentLine={fresh ? 'ACCOUNT.' : 'BACK.'}
      pose={pose}
      voltState={voltState}
    >
      <LoginFields
        key={fresh ? 'signup' : 'signin'}
        fresh={fresh}
        named={fresh}
        busy={busy}
        edited={clear}
        onFocusField={setFocusField}
        submit={(username, password, name) =>
          run(() => (fresh ? signUp(name, username, password) : signIn(username, password)))
        }
      >
        {!fresh && (
          <BiometricTrigger
            ready={bioAvailable}
            busy={busy}
            label={bioLabel ? `Sign in with fingerprint for ${bioLabel}` : 'Sign in with fingerprint'}
            onClick={triggerBiometric}
          />
        )}
        {message && (
          <p role="alert" className="auth-error">
            {message}
          </p>
        )}
      </LoginFields>

      <div className="auth-utility-row">
        <button
          type="button"
          className="auth-google-btn"
          disabled={busy}
          onClick={() => run(() => signInWithGoogle(fresh))}
        >
          <GoogleMark />
          <span>Google</span>
        </button>

        <button
          type="button"
          className="auth-switch-btn"
          disabled={busy}
          onClick={() => {
            clear()
            setFocusField('none')
            setFresh(!fresh)
          }}
        >
          <span>{fresh ? 'Sign in' : 'Sign up'}</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </AuthShell>
  )
}

export function Security({ name, username, google, refresh, logout, pending, dialog, setDialog }) {
  const [bioEnabled, setBioEnabled] = useState(biometricEnabled)
  const close = () => setDialog(null)
  const { busy, message, run } = useAction(refresh)
  const [saved, setSaved] = useState(false)
  const password = useAction(async () => {
    await refresh()
    setSaved(true)
    close()
  })
  const toggleBiometrics = () =>
    unlock(bioEnabled ? 'Disable fingerprint sign-in' : 'Enable fingerprint sign-in').then(
      () => {
        const next = !bioEnabled
        setBiometricSignIn(next, username || name || '')
        setBioEnabled(next)
      },
      () => {},
    )
  return (
    <div className="panel space-y-3 my-5">
      <h2>Security</h2>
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
          <b>Google account</b>
          <p>{google ? 'Connected' : 'Not linked'}</p>
        </div>
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => run(linkGoogle)}>
          {google ? 'Switch' : 'Link'}
        </Button>
      </div>
      <label className="row">
        <div>
          <b>Fingerprint sign-in</b>
          <p>Sign in on this device with your fingerprint.</p>
        </div>
        <span className="toggle-switch">
          <input type="checkbox" checked={bioEnabled} onChange={toggleBiometrics} />
          <span className="toggle-track">
            <span className="toggle-thumb" />
          </span>
        </span>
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
      {!(username || google) && <p>Set a password first so you can sign back in.</p>}
      {dialog?.login && (
        <Sheet title={username ? 'Reset password' : 'Create password'} close={close}>
          <PasswordResetForm
            label="Save password"
            username={username}
            busy={password.busy}
            edited={password.clear}
            submit={(nameVal, secret) => password.run(() => setLogin(nameVal, secret))}
          />
          {password.message && (
            <p role="alert" className="text-red-400">
              {password.message}
            </p>
          )}
        </Sheet>
      )}
      <ConfirmDialog
        isOpen={dialog?.signOut}
        onClose={close}
        title="Sign out?"
        description="Your finished workouts stay saved in your account."
        confirmLabel="Sign out"
        onConfirm={logout}
      />
    </div>
  )
}
