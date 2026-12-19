import Movement, { hasMovement } from '@/android/Movement'
import Muscle, { MuscleGrid } from '@/android/Muscle'
import Pictogram from '@/android/Pictogram'
import { useCallback, useEffect, useMemo, useState } from 'react'
import ExerciseCards from './ExerciseCards'
import {
  Ellipsis,
  Eye,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  Check,
  Circle,
  CircleCheck,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import ConfirmDialog, { CloseButton, Modal } from '@/components/ui/ConfirmDialog'
import EffortRating from '@/components/workout/EffortRating'
import { DuoCelebration, Vig01, VoltHeart } from '@/components/motifs/VigorMotifs'
import { Guide, Sheet } from './Screens'
import { dailyGuide, minutes, muscles, repRanges, restCommand, score } from './model'

function Clock({ draft, patch, onRestChange, guide }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(interval)
  }, [])
  const paused = draft.restPaused
  const remaining = Math.ceil((paused || draft.restUntil - now) / 1000)
  const total = draft.restTotal || remaining * 1000
  const resting = remaining > 0
  useEffect(() => {
    onRestChange?.(resting)
  }, [resting, onRestChange])

  if (guide && !resting)
    return (
      <small>
        {draft.day} · {draft.name} · {minutes(Math.max(0, Math.floor((now - draft.started) / 1000)))}
      </small>
    )
  return resting ? (
    <div className="status rest-pill tabular !gap-0 !p-0">
      <button
        aria-label={paused ? 'Resume rest' : 'Pause rest'}
        className="flex min-h-11 items-center gap-2 pl-1.5 pr-2"
        onClick={() => patch(restCommand(total, paused || draft.restUntil - Date.now(), !paused))}
      >
        <span className="rest-ring" style={{ '--left': Math.min(1, (remaining * 1000) / total) }}>
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="16" pathLength="100" />
            <circle cx="18" cy="18" r="16" pathLength="100" />
          </svg>
          {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
        </span>
        {minutes(remaining)}
      </button>
      <button aria-label="Reset rest" className="grid size-11 place-items-center" onClick={() => patch(restCommand(total, total, true))}>
        <RotateCcw size={16} />
      </button>
      <button aria-label="Skip rest" className="grid size-11 place-items-center" onClick={() => patch(restCommand(0))}>
        <SkipForward size={16} />
      </button>
    </div>
  ) : (
    <span className="cockpit-heart-clock">
      <VoltHeart state="active" size={20} />
      {minutes(Math.max(0, Math.floor((now - draft.started) / 1000)))}
    </span>
  )
}

export function Library({ first, library, used = [], add, close, swap, pair, confirm }) {
  const [preview, setPreview] = useState(null)
  const [term, setTerm] = useState('')
  const [body, setBody] = useState(false)
  const [muscle, setMuscle] = useState('Chest')
  const [secondary, setSecondary] = useState([])
  const [equipment, setEquipment] = useState('')
  const [video, setVideo] = useState('')
  const [selected, setSelected] = useState([])
  const [filter, setFilter] = useState('')
  const badVideo = !!video && !/^https:\/\/\S+\.\S+$/.test(video)
  const query = term.trim().toLowerCase()
  const { matches, categories } = useMemo(() => {
    const choices = library.filter((e) => !used.includes(e.name.toLowerCase()))
    const list = choices
      .filter((e) => !filter || e.muscle === filter)
      .filter((e) => [e.name, e.muscle, e.focus].some((label) => label?.toLowerCase().includes(query)))
    const similar = swap ? list.filter((e) => e.name !== swap.name && e.muscle === swap.muscle) : []
    const cats = swap
      ? [
          ['Recommended alternatives', similar.filter((e) => e.focus && e.focus === swap.focus)],
          ['Other alternatives', similar.filter((e) => !e.focus || e.focus !== swap.focus)],
          ['Other exercises', list.filter((e) => e.muscle !== swap.muscle)],
        ]
      : [['', list]]
    return { matches: list, categories: cats }
  }, [library, used, filter, query, swap])

  return (
    <Sheet title={pair ? 'Create superset' : swap ? 'Swap exercise' : 'Add exercise'} close={close}>
      <input
        className="w-full"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        maxLength={60}
        placeholder={pair ? 'Search this workout' : 'Search exercise or muscle'}
      />
      {filter ? (
        <button className="muscle-chip" aria-label={'Show all muscles, now ' + filter} onClick={() => setFilter('')}>
          <Muscle name={filter} size={32} />
          {filter}
          <X size={16} />
        </button>
      ) : (
        !query && <MuscleGrid all label="Filter by muscle" value={filter} onChange={setFilter} />
      )}
      {pair && (
        <Button className="w-full" disabled={!selected.length} onClick={() => confirm(selected)}>
          Pair ({selected.length})
        </Button>
      )}
      {!pair &&
        !first &&
        query &&
        !muscles.some((m) => m.toLowerCase() === query) &&
        !library.some((e) => e.name.toLowerCase() === query) && (
          <div className="panel space-y-3 row-enter">
            <MuscleGrid label="Main muscle" value={muscle} onChange={setMuscle} />
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={body} onChange={(e) => setBody(e.target.checked)} />
              Bodyweight
            </label>
            <input
              className="w-full"
              aria-label="Equipment"
              placeholder="Equipment, e.g. bench and dumbbells"
              maxLength={120}
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
            />
            <p>Also works</p>
            <div className="flex flex-wrap gap-2">
              {muscles
                .filter((m) => m !== muscle && m !== 'Other')
                .map((m) => (
                  <button
                    key={m}
                    aria-pressed={secondary.includes(m)}
                    className={
                      'min-h-11 rounded-full border px-4 text-sm ' +
                      (secondary.includes(m) ? 'border-primary text-primary bg-primary/10' : '')
                    }
                    onClick={() =>
                      setSecondary(
                        secondary.includes(m) ? secondary.filter((x) => x !== m) : [...secondary, m],
                      )
                    }
                  >
                    {m}
                  </button>
                ))}
            </div>
            <input
              className="w-full"
              type="url"
              maxLength={300}
              value={video}
              onChange={(e) => setVideo(e.target.value.trim())}
              placeholder="Video link, optional (https://…)"
            />
            {badVideo && <p>Use a full link that starts with https://</p>}
            <Button
              className="w-full"
              disabled={badVideo}
              onClick={() =>
                add(
                  {
                    name: term.trim(),
                    muscle,
                    body,
                    secondary: secondary.filter((m) => m !== muscle),
                    equipment: equipment.trim() || undefined,
                    video: video || undefined,
                  },
                  true,
                )
              }
            >
              Create exercise
            </Button>
          </div>
        )}
      {!matches.length && (
        <p>{used.includes(term.trim().toLowerCase()) ? 'Already in this workout' : 'No matches'}</p>
      )}
      {categories.map(
        ([title, choices]) =>
          choices.length > 0 && (
            <div key={title}>
              {title && <small>{title}</small>}
              {choices.map((e) => (
                <div key={e.index ?? e.name} className="border-b">
                  <div className="row">
                    <button
                      className="row flex-1 min-w-0 py-3 text-left"
                      onClick={() =>
                        pair
                          ? setSelected(
                              selected.includes(e.index)
                                ? selected.filter((x) => x !== e.index)
                                : [...selected, e.index],
                            )
                          : add(e)
                      }
                    >
                      <Pictogram exercise={e} />
                      <div className="flex-1">
                        <b>{e.name}</b>
                        <p>
                          {e.muscle} · {e.equipment || (e.body ? 'Bodyweight' : 'Weighted')}
                        </p>
                      </div>
                      {pair && selected.includes(e.index) ? (
                        <Check className="text-primary badge-pop" />
                      ) : (
                        <Plus size={18} />
                      )}
                    </button>
                    {!pair && hasMovement(e.name) && (
                      <button
                        className="icon text-primary"
                        aria-label={'Preview ' + e.name}
                        aria-expanded={preview === e.name}
                        onClick={() => setPreview(preview === e.name ? null : e.name)}
                      >
                        <Eye size={20} />
                      </button>
                    )}
                  </div>
                  {preview === e.name && (
                    <div className="pb-3">
                      <Movement name={e.name} />
                      <p>{e.guide}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ),
      )}
    </Sheet>
  )
}

const cleanGroups = (list) =>
  list.map((e) =>
    e.group && list.filter((x) => x.group === e.group).length === 1 ? { ...e, group: undefined } : e,
  )

const joinGroup = (list, base, others) => {
  const group = list[base].group || crypto.randomUUID()
  const ids = new Set([base])
  list.forEach((e, i) => {
    if (e.group === group) ids.add(i)
  })
  others.forEach((i) => ids.add(i))
  const joined = [...ids].map((i) => ({ ...list[i], group }))
  const first = list.findIndex((e, i) => i === base || e.group === group)
  return list.flatMap((e, i) => (i === first ? joined : ids.has(i) ? [] : [e]))
}

const tasks = [
  ['add', 'Add an exercise'],
  ['pair', 'Create a superset'],
  ['split', 'Separate the exercises'],
]

function FirstWorkout({ library, items, guide, complete, busy, add, full, logout }) {
  const next = tasks.find(([key]) => !guide.steps.includes(key))
  const adding = next && !full && (next[0] === 'add' || items.length < 2)
  const suggestion =
    adding && library.find((e) => !items.some((item) => item.name.toLowerCase() === e.name.toLowerCase()))
  const paired = items.find((e) => e.group)
  const splitting = next?.[0] === 'split' && paired
  const hint = adding
    ? 'Tap Add exercise. Preview a move with the eye or add it with +.'
    : splitting
      ? 'Open a paired exercise’s menu and tap Move out of superset.'
      : 'Open an exercise’s three-dot menu, choose Create superset and pair it with another move.'
  const example = splitting ? paired : items.find((e) => !e.group) || items[0]
  return (
    <section className="panel mb-4">
      <div className="row">
        <h2>First workout guide</h2>
        <small aria-live="polite">{guide.steps.length} / 3</small>
      </div>
      <ul className="space-y-2 my-3">
        {tasks.map(([key, label]) => {
          const done = guide.steps.includes(key)
          return (
            <li key={key} className="flex items-start gap-2">
              {done ? (
                <CircleCheck size={18} aria-label="Done" className="text-primary mt-0.5" />
              ) : (
                <Circle size={18} className="text-zinc-500 mt-0.5" />
              )}
              <div className="flex-1">
                <b className={done ? 'text-primary' : ''}>{label}</b>
                {key === next?.[0] && <p className="mt-1">{hint}</p>}
              </div>
            </li>
          )
        })}
      </ul>
      {next && (
        <div className="rounded-xl bg-black/40 p-3 mb-3 text-sm" aria-live="polite">
          <small>Example</small>
          {adding ? (
            <div className="row mt-1">
              {suggestion && <Pictogram exercise={suggestion} size={32} />}
              <b className="flex-1">{suggestion?.name || 'New exercise'}</b>
              <Plus className="text-primary" size={18} />
              {suggestion && hasMovement(suggestion.name) && <Eye size={18} />}
            </div>
          ) : (
            <>
              <div className="row mt-1">
                <b className="flex-1">{example.name}</b>
                <Ellipsis className="text-primary" />
              </div>
              <div className="flex items-center gap-2 flex-wrap mt-2 text-primary">
                <ArrowRight size={16} />
                {splitting ? 'Move out of superset' : 'Create superset'}
                {!splitting && (
                  <>
                    <Check size={16} /> Pair (1)
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}
      {adding ? (
        <Button className="w-full" onClick={add}>
          <Plus />
          Add exercise
        </Button>
      ) : (
        <Button className="w-full" disabled={!!next || busy} onClick={complete}>
          {busy ? 'Saving…' : 'Finish onboarding'}
        </Button>
      )}
      <div className="row mt-2">
        <p className="text-xs">
          {next ? 'Checklist resets daily until you finish.' : 'Saves your plan without logging a workout.'}
        </p>
        <Button variant="ghost" size="sm" disabled={busy} onClick={logout}>
          Sign out
        </Button>
      </div>
    </section>
  )
}

function FinishDialog({ items, close, finish }) {
  const open = items.filter((e) => e.sets.some((s) => !s.effort))
  return (
    <Modal label="Finish workout" onClose={close} className="finish-dialog">
      {(dismiss) => (
        <>
          <div className="row items-start">
            <h2>{open.length ? 'Unfinished exercises' : 'Finish workout?'}</h2>
            <CloseButton onClick={dismiss} />
          </div>
          {open.length > 0 && (
            <ul className="mt-3">
              {open.map((e, i) => {
                const rated = e.sets.filter((s) => s.effort).length
                return (
                  <li key={i} className="row py-3 border-b border-[#1f2826]">
                    <b className="truncate">{e.name}</b>
                    <span className="set-dots" role="img" aria-label={rated + ' of ' + e.sets.length + ' sets rated'}>
                      {e.sets.map((s, j) => (
                        <i key={j} className={s.effort ? 'is-on' : ''} />
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          <button className="finish-check" aria-label="Finish workout" onClick={finish}>
            <Check size={30} strokeWidth={3} />
          </button>
        </>
      )}
    </Modal>
  )
}

export default function Training({
  personal,
  history,
  library,
  save,
  finish,
  savePlan,
  guide,
  completeGuide,
  submitting,
  logout,
  close,
  dialog,
  setDialog,
}) {
  const { draft } = personal
  const { items } = draft
  const all = items.flatMap((e) => e.sets)
  const count = all.filter((s) => s.effort).length
  const allComplete = all.length > 0 && count === all.length
  const untouched = !all.some((s) => s.effort || s.weight || s.reps)
  const dismiss = useCallback(() => setDialog(null), [setDialog])
  const [party, setParty] = useState(false)
  const [resting, setResting] = useState(() => draft.restUntil > Date.now())
  const patch = useCallback(
    (fields, options) => save((cur) => (cur?.draft ? { draft: { ...cur.draft, ...fields } } : null), options),
    [save],
  )
  const edit = useCallback(
    (i, fields, extra = {}, options) =>
      save(
        (cur) =>
          cur?.draft
            ? {
                draft: {
                  ...cur.draft,
                  items: cur.draft.items.map((e, j) => (j === i ? { ...e, ...fields } : e)),
                  ...extra,
                },
              }
            : null,
        options,
      ),
    [save],
  )
  const editSet = useCallback(
    (i, j, fields, extra = {}, options) =>
      save(
        (cur) =>
          cur?.draft
            ? {
                draft: {
                  ...cur.draft,
                  items: cur.draft.items.map((e, idx) =>
                    idx === i ? { ...e, sets: e.sets.map((s, k) => (k === j ? { ...s, ...fields } : s)) } : e,
                  ),
                  ...extra,
                },
              }
            : null,
        options,
      ),
    [save],
  )
  const index = dialog?.index
  const selected = items[index]
  const replaceItems = useCallback(
    (listOrFn, step, custom) => {
      save((cur) => {
        if (!cur?.draft) return null
        const list = typeof listOrFn === 'function' ? listOrFn(cur.draft.items) : listOrFn
        const patch = { draft: { ...cur.draft, items: cleanGroups(list) } }
        if (custom) patch.custom = [...(cur.custom || []), custom]
        if (cur.guide && step) {
          const today = dailyGuide(cur.guide)
          patch.guide = { ...today, steps: [...new Set([...today.steps, step])] }
        }
        return patch
      })
      dismiss()
    },
    [save, dismiss],
  )
  const join = useCallback(
    (base, others) => replaceItems((list) => joinGroup(list, base, others), 'pair'),
    [replaceItems],
  )
  const move = useCallback(
    (i, j, mode) => {
      if (mode === 'pair' && i === j) return
      const pair = mode === 'pair'
      const step = pair
        ? !items[i].group || items[i].group !== items[j].group
          ? 'pair'
          : null
        : items[i].group
          ? 'split'
          : null
      replaceItems((list) => {
        if (mode === 'pair' && (!list[i].group || list[i].group !== list[j].group)) {
          return joinGroup(list, j, [i])
        }
        const next = list.slice()
        const [moved] = next.splice(i, 1)
        next.splice(i < j && mode !== 'pair' ? j - 1 : j, 0, {
          ...moved,
          group: mode === 'pair' ? list[j].group : undefined,
        })
        return next
      }, step)
    },
    [replaceItems, items],
  )
  const openMenu = useCallback((type, idx) => setDialog({ type, index: idx }), [setDialog])
  const openEffort = useCallback((idx, j) => setDialog({ type: 'effort', index: idx, j }), [setDialog])
  const progress = count / (all.length || 1)
  const spotterState = allComplete ? 'pr' : resting ? 'rest' : count > 0 ? 'active' : 'idle'
  return (
    <>
      <div className="training-cockpit">
        {guide ? (
          <div className="row">
            <Clock guide draft={draft} patch={patch} onRestChange={setResting} />
            <button className="status" onClick={() => window.scrollTo(0, 0)}>
              <ArrowUp size={16} />
              {guide.steps.length === 3 ? 'Finish setup' : 'Guide · ' + guide.steps.length + '/3'}
            </button>
          </div>
        ) : (
          <div className="row">
            <button className="icon" onClick={close} aria-label="Save and go back">
              <ArrowLeft />
            </button>
            <Clock draft={draft} patch={patch} onRestChange={setResting} />
            {untouched ? (
              <Button variant="secondary" disabled={!all.length} size="sm" onClick={savePlan}>
                Save plan
              </Button>
            ) : (
              <Button
                key={allComplete ? 'complete' : 'finish'}
                className={allComplete ? 'btn-complete-ready' : ''}
                disabled={!count}
                size="sm"
                onClick={() => setDialog({ type: 'finish' })}
              >
                {allComplete ? 'Finish ✓' : 'Finish'}
              </Button>
            )}
          </div>
        )}
        {!guide && (
          <div className="cockpit-spotter">
            <Vig01
              state={spotterState}
              size={48}
              charge={Math.max(0.18, progress)}
              interactive
              label="VIG-01 live spotter"
            />
            <div className="flex-1 min-w-0">
              <div className="row">
                <h2 className="truncate">{draft.name}</h2>
                <p className="tabular shrink-0">
                  {count} / {all.length} sets
                </p>
              </div>
              <div className="track !mt-1.5">
                <div style={{ '--progress': progress }} />
              </div>
            </div>
          </div>
        )}
      </div>
      {guide && (
        <FirstWorkout
          library={library}
          items={items}
          guide={guide}
          complete={completeGuide}
          busy={submitting}
          add={() => setDialog({ type: 'library' })}
          full={items.length >= 60}
          logout={logout}
        />
      )}
      <ExerciseCards
        rest={personal.rest}
        onMenu={openMenu}
        onRate={openEffort}
        {...{ items, history, move, editSet, patch }}
      />
      <Button
        className="w-full"
        variant="outline"
        disabled={items.length >= 60}
        onClick={() => setDialog({ type: 'library' })}
      >
        <Plus />
        Add exercise
      </Button>
      {!guide && (
        <Button className="w-full mt-4" variant="ghost" onClick={() => setDialog({ type: 'discard' })}>
          Discard workout
        </Button>
      )}
      {party && <DuoCelebration done={() => setParty(false)} />}
      {dialog?.type === 'effort' && (
        <EffortRating
          exerciseName={selected.name}
          onSkip={dismiss}
          onSelect={(effort) => {
            // A superset shows and uses the rest time of its first exercise.
            const first = (selected.group && items.find((e) => e.group === selected.group)) || selected
            const rest = first.rest ?? personal.rest
            editSet(index, dialog.j, { effort }, restCommand(rest * 1000))
            const past = history.flatMap((s) => s.sets).filter((s) => s.name === selected.name)
            const others = [...past, ...selected.sets.filter((s) => s.effort)]
            if (past.length && score(selected.sets[dialog.j]) > Math.max(...others.map(score))) setParty(true)
            dismiss()
          }}
        />
      )}
      {dialog?.type === 'menu' && (
        <Sheet title={selected.name} close={dismiss}>
          <Button className="w-full" variant="secondary" onClick={() => setDialog({ type: 'info', index })}>
            Form guide & history
          </Button>
          <label className="row">
            Target reps
            <select
              value={selected.target || '8-12'}
              onChange={(e) => edit(index, { target: e.target.value })}
            >
              {repRanges.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          {items.some((e) => e !== selected && (!selected.group || selected.group !== e.group)) && (
            <Button className="w-full" variant="secondary" onClick={() => setDialog({ type: 'pair', index })}>
              {selected.group ? 'Add to superset' : 'Create superset'}
            </Button>
          )}
          {selected.group && (
            <Button
              className="w-full"
              variant="secondary"
              onClick={() =>
                move(index, items.findLastIndex((e) => e.group === selected.group) + 1, 'before')
              }
            >
              Move out of superset
            </Button>
          )}
          {index > 0 && !selected.group && (
            <Button
              className="w-full"
              variant="secondary"
              onClick={() => {
                const prev = items[index - 1].group
                move(index, prev ? items.findIndex((e) => e.group === prev) : index - 1, 'before')
              }}
            >
              <ArrowUp />
              Move up
            </Button>
          )}
          <Button
            className="w-full"
            variant="secondary"
            disabled={selected.sets.some((s) => s.effort)}
            onClick={() => setDialog({ type: 'library', index })}
          >
            Swap exercise
          </Button>
          <Button className="w-full" variant="ghost" onClick={() => setDialog({ type: 'remove', index })}>
            Remove exercise
          </Button>
        </Sheet>
      )}
      {dialog?.type === 'pair' && (
        <Library
          library={items
            .map((e, i) => ({ ...e, index: i }))
            .filter((e) => e.index !== index && (!selected.group || e.group !== selected.group))}
          pair
          close={dismiss}
          confirm={(others) => join(index, others)}
        />
      )}
      {dialog?.type === 'info' && (
        <Guide library={library} exercise={selected} history={history} close={dismiss} />
      )}
      {dialog?.type === 'library' && (
        <Library
          library={library}
          used={items.map((e) => e.name.toLowerCase())}
          close={dismiss}
          swap={selected}
          add={(e, custom) => {
            const { group, rest, target, sets = [{}, {}, {}] } = selected || {}
            const fresh = { ...e, group, rest, target, sets: sets.map(() => ({})) }
            replaceItems(
              selected ? items.map((x, k) => (k === index ? fresh : x)) : [...items, fresh],
              selected ? null : 'add',
              custom && e,
            )
          }}
        />
      )}
      <ConfirmDialog
        isOpen={dialog?.type === 'remove'}
        title="Remove exercise?"
        description="This removes its sets from the current workout."
        variant="danger"
        onClose={dismiss}
        onConfirm={() => replaceItems(items.filter((_, i) => i !== index))}
      />
      <ConfirmDialog
        isOpen={dialog?.type === 'discard'}
        title="Discard this workout?"
        description="This clears your unfinished sets. Saved workouts stay in history."
        variant="danger"
        onClose={dismiss}
        onConfirm={() => {
          if (save({ draft: null })) close()
        }}
      />
      {dialog?.type === 'finish' && <FinishDialog items={items} close={dismiss} finish={finish} />}
    </>
  )
}
