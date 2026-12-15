import { useEffect, useState } from 'react'
import ExerciseCards from './ExerciseCards'
import { ArrowLeft, ArrowUp, Check, Plus, Timer, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import EffortRating from '@/components/workout/EffortRating'
import { Guide, Sheet } from './Screens'
import { minutes, muscles, repRanges, score } from './model'

function Clock({ draft, stop }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(interval)
  }, [])
  const remaining = Math.ceil((draft.restUntil - now) / 1000)
  return remaining > 0 ? (
    <button className="status text-primary" onClick={stop}>
      <Timer /> Rest {minutes(remaining)} <X />
    </button>
  ) : (
    <p>{minutes(Math.max(0, Math.floor((now - draft.started) / 1000)))}</p>
  )
}

const colors = ['#00ff66', '#ffd54b', '#ff9657', '#66d9ff']
function Party({ done }) {
  return (
    <div className="party" onAnimationEnd={(e) => e.target === e.currentTarget && done()}>
      <b>New personal best!</b>
      {Array.from({ length: 20 }, (_, i) => (
        <i key={i} style={{ '--angle': i * 18 + 'deg', background: colors[i % 4] }} />
      ))}
    </div>
  )
}

function Library({ library, used = [], add, close, swap, pair, confirm }) {
  const [term, setTerm] = useState('')
  const [body, setBody] = useState(false)
  const [muscle, setMuscle] = useState('Chest')
  const [secondary, setSecondary] = useState([])
  const [video, setVideo] = useState('')
  const [selected, setSelected] = useState([])
  const [filter, setFilter] = useState('')
  const badVideo = !!video && !/^https:\/\/\S+\.\S+$/.test(video)
  const query = term.trim().toLowerCase()
  const choices = library.filter((e) => !used.includes(e.name.toLowerCase()))
  const matches = choices
    .filter((e) => !filter || e.muscle === filter)
    .filter((e) => [e.name, e.muscle, e.focus].some((label) => label?.toLowerCase().includes(query)))
  const similar = swap ? matches.filter((e) => e.name !== swap.name && e.muscle === swap.muscle) : []
  const categories = swap
    ? [
        ['Recommended alternatives', similar.filter((e) => e.focus && e.focus === swap.focus)],
        ['Other alternatives', similar.filter((e) => !e.focus || e.focus !== swap.focus)],
        ['Other exercises', matches.filter((e) => e.muscle !== swap.muscle)],
      ]
    : [['', matches]]
  return (
    <Sheet title={pair ? 'Create superset' : swap ? 'Swap exercise' : 'Add exercise'} close={close}>
      <input
        className="w-full"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        maxLength={60}
        placeholder={pair ? 'Search this workout' : 'Search exercise or muscle'}
      />
      <div className="row">
        <select aria-label="Filter by muscle" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All muscles</option>
          {muscles.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        {pair && (
          <Button disabled={!selected.length} onClick={() => confirm(selected)}>
            Pair ({selected.length})
          </Button>
        )}
      </div>
      {!pair &&
        query &&
        !muscles.some((m) => m.toLowerCase() === query) &&
        !library.some((e) => e.name.toLowerCase() === query) && (
          <div className="panel space-y-3">
            <div className="row">
              <select value={muscle} onChange={(e) => setMuscle(e.target.value)}>
                {muscles.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <label>
                <input type="checkbox" checked={body} onChange={(e) => setBody(e.target.checked)} />{' '}
                Bodyweight
              </label>
            </div>
            <p>Also works</p>
            <div className="flex flex-wrap gap-2">
              {muscles
                .filter((m) => m !== muscle && m !== 'Other')
                .map((m) => (
                  <button
                    key={m}
                    aria-pressed={secondary.includes(m)}
                    className={
                      'rounded-full border px-3 py-1 text-sm ' +
                      (secondary.includes(m) ? 'border-primary text-primary' : '')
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
                add({
                  name: term.trim(),
                  muscle,
                  body,
                  secondary: secondary.filter((m) => m !== muscle),
                  video: video || undefined,
                })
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
                <button
                  key={e.index ?? e.name}
                  className="row w-full border-b py-3 text-left"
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
                  <div>
                    <b>{e.name}</b>
                    <p>
                      {e.muscle} · {e.body ? 'Bodyweight' : 'Weighted'}
                    </p>
                  </div>
                  {pair && selected.includes(e.index) ? (
                    <Check className="text-primary" />
                  ) : (
                    <Plus size={18} />
                  )}
                </button>
              ))}
            </div>
          ),
      )}
    </Sheet>
  )
}

export default function Training({
  personal,
  history,
  library,
  save,
  finish,
  savePlan,
  close,
  dialog,
  setDialog,
}) {
  const { draft } = personal
  const { items } = draft
  const all = items.flatMap((e) => e.sets)
  const count = all.filter((s) => s.effort).length
  const untouched = !all.some((s) => s.effort || s.weight || s.reps)
  const dismiss = () => setDialog(null)
  const [party, setParty] = useState(false)
  const patch = (fields) => save({ draft: { ...draft, ...fields } })
  const edit = (i, fields, extra = {}) =>
    patch({ items: items.map((e, j) => (j === i ? { ...e, ...fields } : e)), ...extra })
  const editSet = (i, j, fields, extra) =>
    edit(i, { sets: items[i].sets.map((s, k) => (k === j ? { ...s, ...fields } : s)) }, extra)
  const index = dialog?.index
  const selected = items[index]
  const replaceItems = (list) => {
    const clean = list.map((e) =>
      e.group && list.filter((x) => x.group === e.group).length === 1 ? { ...e, group: undefined } : e,
    )
    patch({ items: clean })
    dismiss()
  }
  function join(base, others) {
    const group = items[base].group || crypto.randomUUID()
    const ids = new Set([base])
    items.forEach((e, i) => {
      if (e.group === group) ids.add(i)
    })
    others.forEach((i) => ids.add(i))
    const joined = [...ids].map((i) => ({ ...items[i], group }))
    const first = items.findIndex((e, i) => i === base || e.group === group)
    replaceItems(items.flatMap((e, i) => (i === first ? joined : ids.has(i) ? [] : [e])))
  }
  function move(i, j, mode) {
    if (mode === 'pair') {
      if (i === j) return
      if (!items[i].group || items[i].group !== items[j].group) return join(j, [i])
    }
    const next = items.slice()
    const [moved] = next.splice(i, 1)
    next.splice(i < j && mode !== 'pair' ? j - 1 : j, 0, {
      ...moved,
      group: mode === 'pair' ? items[j].group : undefined,
    })
    replaceItems(next)
  }
  return (
    <>
      <div className="sticky top-0 bg-[#090b0c] z-10 pt-1 pb-3">
        <div className="row">
          <button className="icon" onClick={close} aria-label="Save and go back">
            <ArrowLeft />
          </button>
          <Clock draft={draft} stop={() => patch({ restUntil: 0 })} />
          {untouched ? (
            <Button variant="secondary" disabled={!all.length} size="sm" onClick={savePlan}>
              Save plan
            </Button>
          ) : (
            <Button disabled={!count} size="sm" onClick={() => setDialog({ type: 'finish' })}>
              {count === all.length ? 'Complete ✓' : 'Finish'}
            </Button>
          )}
        </div>
        <div className="row mt-3">
          <h2>{draft.name}</h2>
          <p>
            {count} / {all.length} sets
          </p>
        </div>
        <div className="track">
          <div style={{ width: (100 * count) / (all.length || 1) + '%' }} />
        </div>
      </div>
      <ExerciseCards
        rest={personal.rest}
        {...{ items, history, move, editSet, patch, setDialog }}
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
      <p className="my-4">
        Enter {items.some((e) => !e.body) && 'kg and '}reps, then tap the check to rate effort. Tap a
        rating to edit the set. Drag a grip onto an exercise to pair it, or into a gap to separate or
        reorder it.{untouched && ' To change only your weekly plan, edit it here and tap Save plan.'}
      </p>
      <Button className="w-full" variant="ghost" onClick={() => setDialog({ type: 'discard' })}>
        Discard workout
      </Button>
      {party && <Party done={() => setParty(false)} />}
      {dialog?.type === 'effort' && (
        <EffortRating
          exerciseName={selected.name}
          onSkip={dismiss}
          onSelect={(effort) => {
            // A superset shows and uses the rest time of its first exercise.
            const first = (selected.group && items.find((e) => e.group === selected.group)) || selected
            const rest = first.rest ?? personal.rest
            editSet(index, dialog.j, { effort }, { restUntil: Date.now() + rest * 1000 })
            const others = [
              ...history.flatMap((s) => s.sets).filter((s) => s.name === selected.name),
              ...selected.sets.filter((s) => s.effort),
            ]
            if (others.length && score(selected.sets[dialog.j]) > Math.max(...others.map(score)))
              setParty(true)
            dismiss()
          }}
        />
      )}
      {dialog?.type === 'menu' && (
        <Sheet title={selected.name} close={dismiss}>
          <Button
            className="w-full"
            variant="secondary"
            onClick={() => setDialog({ type: 'info', index })}
          >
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
            <Button
              className="w-full"
              variant="secondary"
              onClick={() => setDialog({ type: 'pair', index })}
            >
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
          <Button
            className="w-full"
            variant="ghost"
            onClick={() => setDialog({ type: 'remove', index })}
          >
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
      {dialog?.type === 'info' && <Guide exercise={selected} history={history} close={dismiss} />}
      {dialog?.type === 'library' && (
        <Library
          library={library}
          used={items.map((e) => e.name.toLowerCase())}
          close={dismiss}
          swap={selected}
          add={(e) => {
            const { group, rest, target, sets = [{}, {}, {}] } = selected || {}
            const fresh = { ...e, group, rest, target, sets: sets.map(() => ({})) }
            replaceItems(selected ? items.map((x, k) => (k === index ? fresh : x)) : [...items, fresh])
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
      <ConfirmDialog
        isOpen={dialog?.type === 'finish'}
        title="Finish workout?"
        description={
          'Save ' +
          count +
          ' of ' +
          all.length +
          ' sets. ' +
          (count < all.length ? 'Unrated sets won’t count. ' : '') +
          'Your weekly plan keeps the changes you made here.'
        }
        onClose={dismiss}
        confirmLabel="Save"
        onConfirm={finish}
      />
    </>
  )
}
