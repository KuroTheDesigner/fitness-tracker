import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleCheck, Circle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { AuthShell } from '@/android/SignIn'
import EffortRating from '@/components/workout/EffortRating'
import { Library } from '@/android/Training'
import Pictogram from '@/android/Pictogram'
import { days } from '@/android/model'

const presets = [
  ['Starter', ['MON', 'THU']],
  ['Balanced', ['MON', 'WED', 'FRI']],
  ['High frequency', ['MON', 'TUE', 'THU', 'SAT']],
]
const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const headings = [
  ['Your first', 'week.'],
  ['How', 'often?'],
  ['Training', 'days.'],
]

function SampleSet({ dialog, setDialog }) {
  const [effort, setEffort] = useState('')
  return (
    <div className="mt-4">
      <small>Practice set · Nothing saved</small>
      <div className="row my-2">
        <Pictogram exercise={{ name: 'Goblet squat' }} />
        <div className="flex-1">
          <b>Goblet squat</b>
          <p>10 kg × 8 reps</p>
        </div>
        <button
          className={'icon effort ' + effort}
          aria-label={effort ? 'Undo sample rating' : 'Rate sample set'}
          onClick={() => (effort ? setEffort('') : setDialog({ type: 'practice' }))}
        >
          {effort || <Check className="rounded-full border border-primary text-primary p-1" />}
        </button>
      </div>
      <p aria-live="polite">
        {effort
          ? 'Tap the rating to reopen the set.'
          : 'After entering weight and reps, tap the check to rate your effort.'}
      </p>
      {dialog?.type === 'practice' && (
        <EffortRating
          exerciseName="Practice · Goblet squat"
          onSkip={() => setDialog(null)}
          onSelect={(value) => {
            setEffort(value)
            setDialog(null)
          }}
        />
      )}
    </div>
  )
}

export default function Onboarding({ library, start, busy, error, logout, dialog, setDialog }) {
  const pick = () => setDialog({ type: 'firstExercise' })
  const [exercise, setExercise] = useState()
  const [step, setStep] = useState(0)
  const [chosen, setChosen] = useState(presets[1][1])
  const [title, accent] = headings[step]
  const toggle = (day) =>
    setChosen((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  const change = (next) => {
    setStep(next)
    window.scrollTo(0, 0)
  }
  return (
    <AuthShell
      lines={[title]}
      accentLine={accent}
      pose={['neutral', 'look', 'surge'][step]}
      voltState={step === 2 ? 'active' : 'idle'}
      action={
        <Button variant="ghost" disabled={busy} onClick={logout}>
          Sign out
        </Button>
      }
    >
      <div className="flex gap-4 items-center">
        <div className="track flex-1 !mt-0">
          <div style={{ '--progress': (step + 1) / 3 }} />
        </div>
        <small aria-live="polite">Step {step + 1} of 3</small>
      </div>
      <div key={step} className="view-stage view-right py-3">
        {step === 0 ? (
          <>
            <h2>Build your first workout</h2>
            <p className="mt-2 text-base">
              Choose your days and first exercise. Then try pairing two moves into a superset.
            </p>
            <SampleSet dialog={dialog} setDialog={setDialog} />
          </>
        ) : step === 1 ? (
          <>
            <p className="mb-3">Choose a weekly rhythm. Adjust the days next.</p>
            {presets.map(([label, list]) => {
              const selected = chosen.length === list.length && list.every((day) => chosen.includes(day))
              return (
                <button
                  key={label}
                  aria-pressed={selected}
                  onClick={() => setChosen(list)}
                  className={cn(
                    'flex w-full items-center gap-4 border-b border-white/15 py-3 text-left',
                    selected && 'text-primary',
                  )}
                >
                  <span className="font-display text-[40px] leading-none w-6 text-center">{list.length}</span>
                  <span className="flex-1">
                    <b>{label}</b>
                    <span className="block text-sm text-zinc-400">{list.join(' · ')}</span>
                  </span>
                  {selected ? <CircleCheck /> : <Circle className="text-zinc-500" />}
                </button>
              )
            })}
          </>
        ) : (
          <>
            <p className="mb-3" aria-live="polite">
              {chosen.length
                ? chosen.length +
                  (chosen.length === 1 ? ' day' : ' days') +
                  ' a week. Tap a day to change it.'
                : 'Choose at least one training day.'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {days.map((day, i) => {
                const selected = chosen.includes(day)
                return (
                  <button
                    key={day}
                    aria-pressed={selected}
                    onClick={() => toggle(day)}
                    disabled={busy}
                    className={cn(
                      'row rounded-xl border min-h-12 px-3 font-semibold',
                      selected ? 'border-primary bg-primary/10 text-primary' : 'border-white/20',
                    )}
                  >
                    {names[i]}
                    {selected && <Check size={17} />}
                  </button>
                )
              })}
            </div>
            {exercise && (
              <button className="row w-full py-3 text-left" disabled={busy} onClick={pick}>
                <Pictogram exercise={exercise} />
                <b className="flex-1">{exercise.name}</b>
                <ArrowRight className="text-primary" size={20} />
              </button>
            )}
            {dialog?.type === 'firstExercise' && (
              <Library
                library={library}
                first
                close={() => setDialog(null)}
                add={(move) => {
                  setExercise(move)
                  setDialog(null)
                }}
              />
            )}
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3">
        {step > 0 && (
          <Button
            variant="outline"
            size="lg"
            className="w-14 shrink-0 px-0"
            aria-label="Back"
            disabled={busy}
            onClick={() => change(step - 1)}
          >
            <ArrowLeft />
          </Button>
        )}
        <button
          className="auth-cta-primary !mt-0 flex items-center justify-center gap-2"
          disabled={busy || (step === 2 && !chosen.length)}
          onClick={() =>
            step < 2 ? change(step + 1) : exercise ? start(chosen, exercise) : pick()
          }
        >
          {step < 2
            ? 'Continue'
            : !exercise
              ? 'Choose exercise'
              : busy
                ? 'Saving week…'
                : 'Start first workout'}
          <ArrowRight size={18} />
        </button>
      </div>
    </AuthShell>
  )
}
