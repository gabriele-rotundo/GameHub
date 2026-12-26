import { notify, confirmAction } from '../services/feedback'
import { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Users, MessageSquare, Gamepad2, Library, LayoutDashboard } from 'lucide-react'
import api from '../services/localApi'
import SectionError from '../components/common/SectionError'
import Pagination from '../components/common/Pagination'
import GameForm from '../features/admin/GameForm'
import { clean, fetchDashboard, applyChange } from '../features/admin/model'

const tabs = { users: 'Users', reviews: 'Reviews', games: 'Local Games' }
const pageSize = 8
const purple =
  'rounded-xl bg-primary px-4 py-2 text-sm font-semibold hover:bg-violet-600 disabled:opacity-50'

export default function AdminDashboard() {
  const id = useSelector((state) => state.auth.user?.id)
  const [data, setData] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('users')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState(false)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)

  useEffect(() => {
    let active = true
    fetchDashboard(api)
      .then((result) => {
        if (active) setData(result)
      })
      .catch(() => {
        if (active) setError('Cannot load dashboard. Check JSON Server.')
      })
    return () => {
      active = false
    }
  }, [attempt])

  function refresh() {
    setError('')
    setData(null)
    setAttempt((n) => n + 1)
  }

  async function change(action, row, fields) {
    if (lock.current) return
    const question = {
      role: 'Change ' + row?.username + ' to ' + (row?.role === 'ADMIN' ? 'USER' : 'ADMIN') + '?',
      moderate: 'Permanently delete the review “' + row?.title + '”?',
      remove: 'Permanently delete “' + row?.name + '” from Local Games?',
    }[action]
    if (question && !(await confirmAction(question, action === 'role' ? 'Change role' : 'Delete')))
      return
    lock.current = true
    setBusy(true)
    setError('')

    try {
      await applyChange(api, id, action, row, fields)
      setEditor(false)
      if (action === 'save') {
        setSearch('')
        setPage(1)
      }
      notify(
        {
          role: 'Role updated. Other sessions must reload.',
          moderate: 'Review deleted.',
          remove: 'Game deleted.',
          save: 'Game published in Local Games.',
        }[action],
      )
      refresh()
    } catch (problem) {
      setError(
        problem.isAxiosError ? 'Request failed. Check JSON Server and refresh.' : problem.message,
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  if (!data)
    return error ? (
      <SectionError message={error} onRetry={refresh} />
    ) : (
      <p role="status">Loading dashboard…</p>
    )
  const cards = [
    [Users, 'Accounts', data.users.length],
    [MessageSquare, 'Reviews', data.reviews.length],
    [Gamepad2, 'Local games', data.games.length],
    [Library, 'Library entries', data.saved],
  ]
  const rows = data[tab].filter((row) =>
    Object.values(row).some((value) => clean(value).includes(clean(search))),
  )
  const pages = Math.ceil(rows.length / pageSize)
  const current = Math.min(page, pages || 1)
  const visible = rows.slice((current - 1) * pageSize, current * pageSize)
  return (
    <section className="mx-auto max-w-[1600px] space-y-6">
      <h1 className="flex items-center gap-3 text-3xl font-bold">
        <LayoutDashboard className="text-violet-400" />
        Admin Dashboard
      </h1>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(([Icon, label, value]) => (
          <div key={label} className="rounded-2xl border border-border bg-surface/60 p-5">
            <Icon className="mb-3 text-violet-400" />
            <p className="text-sm text-slate-300">{label}</p>
            <strong className="text-3xl">{value}</strong>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(tabs).map(([key, label]) => (
          <button
            key={key}
            disabled={busy || editor !== false}
            className={tab === key ? purple : 'rounded-xl bg-surface px-4 py-2 text-sm'}
            aria-pressed={tab === key}
            onClick={() => {
              setTab(key)
              setSearch('')
              setPage(1)
              setError('')
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      {editor !== false ? (
        <GameForm
          game={editor}
          games={data.games}
          busy={busy}
          close={() => {
            setEditor(false)
            setError('')
          }}
          save={(fields) => change('save', editor, fields)}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <input
              type="search"
              aria-label="Search"
              value={search}
              placeholder={'Search ' + tabs[tab].toLowerCase() + '…'}
              className="min-w-0 flex-1 basis-56 rounded-xl border border-border bg-surface px-4 py-3"
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
            />
            <button disabled={busy} onClick={refresh} className="text-violet-300">
              Refresh
            </button>
            {tab === 'games' && (
              <button
                className={purple}
                disabled={busy}
                onClick={() => {
                  setEditor(null)
                }}
              >
                + Add game
              </button>
            )}
          </div>
          {!visible.length && <p className="text-text-secondary">No entries found.</p>}
          <div className="divide-y divide-border rounded-2xl bg-surface/50">
            {visible.map((row) => (
              <article
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                {tab === 'users' ? (
                  <>
                    <div className="min-w-0 wrap-anywhere">
                      <strong>{row.username}</strong> · {row.role}
                      <p className="text-sm text-slate-300">{row.email}</p>
                    </div>
                    {String(row.id) === String(id) ? (
                      <span className="text-violet-300">Your account</span>
                    ) : (
                      <button
                        disabled={busy}
                        className="text-violet-300"
                        onClick={() => change('role', row)}
                      >
                        {row.role === 'ADMIN' ? 'Make user' : 'Make admin'}
                      </button>
                    )}
                  </>
                ) : tab === 'reviews' ? (
                  <>
                    <div className="min-w-0 flex-1 basis-64 wrap-anywhere">
                      <Link className="text-violet-300" to={'/games/' + row.gameId}>
                        {row.gameName}
                      </Link>{' '}
                      · {row.username} · {row.rating}/10
                      <h3 className="mt-2 font-semibold">{row.title}</h3>
                      <p className="whitespace-pre-wrap text-slate-300">{row.text}</p>
                    </div>
                    <button
                      disabled={busy}
                      className="text-red-300"
                      onClick={() => change('moderate', row)}
                    >
                      Delete review
                    </button>
                  </>
                ) : (
                  <>
                    <div className="min-w-0 wrap-anywhere">
                      <strong>{row.name}</strong>
                      <p className="text-slate-300">
                        {row.genre} · {row.released}
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <button
                        disabled={busy}
                        className="text-violet-300"
                        onClick={() => {
                          setEditor(row)
                          window.scrollTo(0, 0)
                        }}
                      >
                        Edit
                      </button>
                      <button
                        disabled={busy}
                        className="text-red-300"
                        onClick={() => change('remove', row)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
          <Pagination currentPage={current} totalPages={pages} onPageChange={setPage} />
        </>
      )}
    </section>
  )
}
