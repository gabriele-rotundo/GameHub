import Security from '../features/profile/Security.jsx'
import { notify } from '../services/feedback'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Pencil, Clock, Library, Heart, Trophy } from 'lucide-react'
import api from '../services/localApi'
import { readList, statusLabel } from '../features/collections/model'
import ProfileForm from '../features/profile/ProfileForm'
import { summarize, avatars } from '../features/profile/profileModel'
import SectionError from '../components/common/SectionError'

const colors = {
  Backlog: 'bg-gray-400',
  Playing: 'bg-yellow-400',
  Completed: 'bg-green-400',
  Dropped: 'bg-red-400',
}
const panel = 'min-w-0 rounded-2xl border border-border bg-surface/60 p-5 sm:p-6'
const format = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 2 })

export default function Profile() {
  const user = useSelector((state) => state.auth.user)
  return user ? <Account key={user.id} user={user} /> : null
}

function Account({ user }) {
  const [editing, setEditing] = useState(false)
  const [stats, setStats] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([
      readList(api, 'library', user.id),
      readList(api, 'wishlist', user.id),
      api.get('/reviews'),
    ])
      .then(([library, wishlist, response]) => {
        if (active)
          setStats({ ...summarize(library, response.data, user.id), wishlist: wishlist.length })
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [user.id, attempt])

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <header className="flex flex-wrap items-center gap-5 rounded-3xl border border-violet-400/25 bg-linear-to-br from-violet-900/70 via-surface to-blue-950 p-6 sm:p-9">
        <span className="grid size-24 place-items-center rounded-full bg-background/60 text-5xl ring-2 ring-violet-400/60">
          {user.avatar || avatars[0]}
        </span>
        <div className="min-w-0 flex-1 basis-56 wrap-anywhere">
          <h1 className="text-3xl font-bold sm:text-4xl">{user.username}</h1>
          <p className="mt-1 text-sm text-slate-300">
            {user.email} · {user.role}
          </p>
          {user.bio && <p className="mt-3 max-w-2xl whitespace-pre-line">{user.bio}</p>}
        </div>
        {!editing && (
          <button
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 hover:bg-violet-600"
            onClick={() => {
              setEditing(true)
            }}
          >
            <Pencil size={16} /> Edit profile
          </button>
        )}
      </header>
      {editing && (
        <ProfileForm
          user={user}
          close={(ok) => {
            setEditing(false)
            if (ok) notify('Profile saved.')
          }}
        />
      )}
      <Security userId={user.id} />
      {failed ? (
        <SectionError
          message="Unable to load your activity."
          onRetry={() => {
            setFailed(false)
            setAttempt((n) => n + 1)
          }}
        />
      ) : stats ? (
        <Activity stats={stats} />
      ) : (
        <p role="status">Loading activity…</p>
      )}
    </div>
  )
}

function Activity({ stats }) {
  const cards = [
    [Library, 'Games owned', stats.total, '/library'],
    [Clock, 'Hours played', format(stats.hours), '/library'],
    [Trophy, 'Completion', stats.percent + '%', '/library'],
    [Heart, 'Wishlist', stats.wishlist, '/wishlist'],
  ]
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([Icon, label, value, path]) => (
          <Link key={label} to={path} className={panel + ' hover:border-violet-500'}>
            <Icon size={22} className="mb-4 text-violet-400" />
            <p className="text-sm text-slate-300">{label}</p>
            <p className="mt-1 text-2xl font-bold sm:text-3xl">{value}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className={panel}>
          <h2 className="text-xl font-bold">Library breakdown</h2>
          <div
            aria-hidden="true"
            className="my-6 flex h-3 overflow-hidden rounded-full bg-background"
          >
            {Object.entries(stats.counts).map(([key, n]) => (
              <span
                key={key}
                className={colors[key]}
                style={{ width: (100 * n) / (stats.total || 1) + '%' }}
              />
            ))}
          </div>
          {Object.entries(stats.counts).map(([key, n]) => (
            <div key={key} className="flex items-center gap-3 py-2">
              <span className={'size-3 rounded-full ' + colors[key]} />
              {statusLabel(key)}
              <strong className="ml-auto">{n}</strong>
            </div>
          ))}
        </section>
        <section className={panel}>
          <h2 className="mb-5 text-xl font-bold">Most played</h2>
          {!stats.favorites.length && (
            <Link className="text-violet-300" to="/library">
              Log hours in My Library →
            </Link>
          )}
          {stats.favorites.map(({ game, hours }) => (
            <Link
              key={game.id}
              state={{ origin: '/profile' }}
              to={'/games/' + game.id}
              className="flex items-center gap-4 py-2 hover:text-violet-300"
            >
              {game.background_image && (
                <img
                  loading="lazy"
                  src={game.background_image}
                  alt=""
                  className="h-14 w-20 rounded-lg object-cover"
                />
              )}
              <span className="truncate font-semibold">{game.name}</span>
              <span className="ml-auto shrink-0 text-sm text-slate-300">
                {format(Number(hours))} h
              </span>
            </Link>
          ))}
        </section>
      </div>
      <section className={panel}>
        <h2 className="mb-3 text-xl font-bold">My reviews ({stats.reviews.length})</h2>
        {!stats.reviews.length && (
          <Link to="/games" className="text-violet-300">
            Find a game to review →
          </Link>
        )}
        {stats.reviews.map((row) => (
          <Link
            key={row.id}
            to={'/games/' + row.gameId}
            state={{ origin: '/profile' }}
            className="flex items-center gap-4 border-t border-border py-4 hover:text-violet-300"
          >
            <div className="min-w-0">
              <h3 className="truncate font-semibold">{row.gameName}</h3>
              <p className="truncate text-sm text-slate-300">{row.title}</p>
            </div>
            <strong className="ml-auto shrink-0 text-violet-300">{row.rating}/10</strong>
          </Link>
        ))}
      </section>
      <p className="text-sm text-text-secondary">
        Game data provided by{' '}
        <a className="text-violet-300" href="https://rawg.io/">
          RAWG
        </a>
      </p>
    </>
  )
}
