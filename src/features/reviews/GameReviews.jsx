import { notify, confirmAction } from '../../services/feedback'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { MessageSquare, Star } from 'lucide-react'
import api from '../../services/localApi'
import SectionError from '../../components/common/SectionError'
import ReviewForm from './ReviewForm'
import { listReviews, owns, writeReview } from './reviews'

export default function GameReviews({ game }) {
  const user = useSelector((state) => state.auth.user)
  return <Reviews key={game.id + ':' + (user?.id ?? 'guest')} user={user} game={game} />
}

function Reviews({ game, user }) {
  const [rows, setRows] = useState(null)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const lock = useRef(false)

  useEffect(() => {
    let active = true
    listReviews(api, game.id)
      .then((items) => {
        if (active) setRows(items)
      })
      .catch(() => {
        if (active) setError('Cannot load reviews. Check JSON Server.')
      })
    return () => {
      active = false
    }
  }, [game.id, attempt])

  const mine = rows?.find((row) => owns(row, user))
  async function save(values) {
    if (lock.current) return
    if (values === null && !(await confirmAction('Delete your review?', 'Delete'))) return
    lock.current = true
    setBusy(true)
    setError('')

    try {
      setRows(await writeReview(api, game, user, mine, values))
      setEditing(false)
      notify(values === null ? 'Review deleted.' : mine ? 'Review updated.' : 'Review published.')
    } catch (problem) {
      setError(
        problem.isAxiosError
          ? 'Could not save your changes. Check JSON Server and try again.'
          : problem.message,
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  if (!rows)
    return error ? (
      <SectionError
        message={error}
        onRetry={() => {
          setError('')
          setAttempt((n) => n + 1)
        }}
      />
    ) : (
      <p role="status">Loading reviews…</p>
    )

  const average = rows.length
    ? rows.reduce((sum, r) => sum + Number(r.rating), 0) / rows.length
    : null
  return (
    <section className="space-y-5 border-t border-border pt-8" aria-label="Community reviews">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-3 text-2xl font-bold">
            <MessageSquare className="text-violet-400" /> Community reviews ({rows.length})
          </h2>
          {average !== null && (
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-300">
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              {average.toFixed(1)} / 10 · GameHub community
            </p>
          )}
        </div>
        {!user ? (
          <Link className="text-violet-300" to="/login" state={{ from: '/games/' + game.id }}>
            Sign in to review
          </Link>
        ) : (
          !editing && (
            <button
              disabled={busy}
              className="rounded-xl bg-primary px-5 py-3 font-semibold hover:bg-violet-600"
              onClick={() => {
                setEditing(true)
                setError('')
              }}
            >
              {mine ? 'Edit my review' : 'Write a review'}
            </button>
          )
        )}
      </div>
      {editing && (
        <ReviewForm
          review={mine}
          busy={busy}
          save={save}
          cancel={() => {
            setEditing(false)
            setError('')
          }}
        />
      )}
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      {!rows.length && !editing && <p className="text-text-secondary">No reviews yet.</p>}
      {rows.map((row) => (
        <article key={row.id} className="rounded-2xl border border-border bg-surface/60 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <h3 className="min-w-0 text-xl font-semibold wrap-break-word">{row.title}</h3>
            <span className="shrink-0 rounded-lg bg-violet-500/15 px-3 py-1 font-semibold text-violet-200">
              {row.rating}/10
            </span>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            {row.username} ·{' '}
            {new Date(row.createdAt).toLocaleDateString('en-GB', { dateStyle: 'medium' })}
            {row.updatedAt !== row.createdAt && ' · Edited'}
          </p>
          <p className="mt-4 leading-7 whitespace-pre-wrap text-slate-200 wrap-break-word">
            {row.text}
          </p>
          {owns(row, user) && !editing && (
            <button
              className="mt-4 text-sm text-red-300"
              disabled={busy}
              onClick={() => save(null)}
            >
              Delete my review
            </button>
          )}
        </article>
      ))}
    </section>
  )
}
