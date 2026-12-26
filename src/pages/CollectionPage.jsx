import { confirmAction } from '../services/feedback'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Library, Heart, Trash2 } from 'lucide-react'
import GameCard from '../components/games/GameCard'
import SectionError from '../components/common/SectionError'
import useCollection from '../features/collections/useCollection'
import ProgressForm from '../features/collections/ProgressForm'
import { statuses, statusLabel } from '../features/collections/model'

const colors = {
  Completed: 'border-green-400/40 bg-green-500/15 text-green-300',
  Playing: 'border-yellow-400/40 bg-yellow-500/15 text-yellow-300',
  Dropped: 'border-red-400/40 bg-red-500/15 text-red-300',
  Backlog: 'border-gray-400/40 bg-gray-500/15 text-gray-300',
  All: 'border-violet-400/40 bg-primary/20 text-violet-200',
}

export default function CollectionPage({ list }) {
  const id = useSelector((state) => state.auth.user?.id)
  if (id == null) return null
  return <Collection key={id + list} userId={id} list={list} />
}

function Collection({ userId, list }) {
  const library = list === 'library'
  const Icon = library ? Library : Heart
  const { rows, busy, error, retry, change } = useCollection(list, userId)
  const [filter, setFilter] = useState('All')
  const [editing, setEditing] = useState(null)

  if (!rows)
    return error ? (
      <SectionError message={error} onRetry={retry} />
    ) : (
      <p role="status">Loading games…</p>
    )
  const visible = filter === 'All' ? rows : rows.filter((row) => row.status === filter)

  async function save(row, data) {
    const saved = await change('edit', row, data)
    if (saved) {
      if (filter !== 'All') setFilter(data.status)
    }
    return saved
  }
  async function move(row) {
    await change('move', row)
  }

  async function remove(row) {
    if (!(await confirmAction('Remove ' + row.game.name + ' from your ' + list + '?'))) return

    await change('remove', row)
  }

  return (
    <section>
      <h1 className="mb-6 flex items-center gap-3 text-3xl font-bold">
        <Icon className="text-violet-400" size={30} /> {library ? 'My Library' : 'Wishlist'}
        <span className="text-lg text-text-secondary">{rows.length}</span>
      </h1>
      {library && (
        <div className="mb-6 flex flex-wrap gap-2">
          {['All', ...statuses].map((status) => (
            <button
              key={status}
              aria-pressed={status === filter}
              disabled={busy || editing !== null}
              onClick={() => setFilter(status)}
              className={`rounded-full border px-4 py-2 text-sm ${colors[status]} ${status === filter ? 'ring-2 ring-current ring-offset-2 ring-offset-background' : 'hover:brightness-125'}`}
            >
              {statusLabel(status)} ·{' '}
              {status === 'All' ? rows.length : rows.filter((row) => row.status === status).length}
            </button>
          ))}
        </div>
      )}
      {error && editing === null && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      {!visible.length && (
        <div className="rounded-2xl border border-border bg-surface/50 p-10 text-center">
          <p className="mb-4">
            {rows.length ? 'No games with this status.' : 'No games saved yet.'}
          </p>
          <Link className="text-violet-300" to="/games">
            Explore games →
          </Link>
        </div>
      )}
      <div className="grid items-start gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[2200px]:grid-cols-5">
        {visible.map((row) => (
          <article
            key={row.id}
            className="min-w-0 rounded-2xl border border-border bg-sidebar pb-4"
          >
            <GameCard game={row.game} />
            <div className="px-4 pt-4">
              {library && (
                <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                  <span className={`rounded-lg border px-2 py-1 ${colors[row.status]}`}>
                    {statusLabel(row.status)}
                  </span>
                  <span>{row.hours} h</span>
                  {row.rating != null && <span>My rating {row.rating}/10</span>}
                  {row.completedOn && <span>Completed {row.completedOn}</span>}
                </div>
              )}
              {editing === row.id ? (
                <ProgressForm
                  row={row}
                  busy={busy}
                  onSave={(data) => save(row, data)}
                  close={() => setEditing(null)}
                />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  {library ? (
                    <button
                      className="text-violet-300 disabled:opacity-40"
                      disabled={busy || editing !== null}
                      onClick={() => {
                        setEditing(row.id)
                      }}
                    >
                      Edit progress
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => move(row)}
                      className="rounded-lg bg-primary px-3 py-2 font-medium hover:bg-violet-600 disabled:opacity-50"
                    >
                      Move to Library
                    </button>
                  )}
                  <button
                    disabled={busy || editing !== null}
                    onClick={() => remove(row)}
                    aria-label={'Remove ' + row.game.name}
                    className="flex items-center gap-1 py-2 text-slate-300 hover:text-red-300"
                  >
                    <Trash2 size={16} /> Remove
                  </button>
                </div>
              )}
              {error && editing === row.id && (
                <p role="alert" className="text-red-300">
                  {error}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
      <footer className="mt-8 text-sm text-text-secondary">
        Game data provided by{' '}
        <a className="text-violet-300" href="https://rawg.io/">
          RAWG
        </a>
      </footer>
    </section>
  )
}
