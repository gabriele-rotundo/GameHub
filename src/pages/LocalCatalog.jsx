import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Gamepad2 } from 'lucide-react'
import api from '../services/localApi'
import SectionError from '../components/common/SectionError'

function Cover({ src }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken)
    return (
      <div className="grid aspect-video place-items-center bg-linear-to-br from-violet-950 to-blue-900">
        <Gamepad2 size={54} className="text-violet-300" />
      </div>
    )
  return (
    <img
      alt=""
      src={src}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setBroken(true)}
      className="aspect-video w-full object-cover"
    />
  )
}

export default function LocalCatalog() {
  const admin = useSelector((state) => state.auth.user?.role === 'ADMIN')
  const [games, setGames] = useState(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    api
      .get('/games')
      .then(({ data }) => {
        if (active) setGames(data)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [attempt])
  if (error)
    return (
      <SectionError
        message="Check JSON Server."
        onRetry={() => {
          setError(false)
          setAttempt((n) => n + 1)
        }}
      />
    )
  if (!games) return <p role="status">Loading games…</p>
  return (
    <section>
      <h1 className="mb-3 text-3xl font-bold">Local Games</h1>
      {admin && (
        <Link className="text-violet-300" to="/admin">
          Admin Dashboard →
        </Link>
      )}
      {!games.length && <p className="mt-6 text-slate-300">No local games published yet.</p>}
      <div className="mt-6 grid items-start gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {games.map((game) => (
          <article
            key={game.id}
            className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface wrap-anywhere"
          >
            <Cover src={game.cover} />
            <div className="space-y-3 p-5">
              <h2 className="text-xl font-semibold">{game.name}</h2>
              <p className="text-sm text-violet-300">
                {game.genre} · {game.released}
              </p>
              <p className="text-sm text-slate-300">{game.platform}</p>
              <details>
                <summary className="cursor-pointer">About the game</summary>
                <p className="mt-3 whitespace-pre-wrap text-slate-300">{game.description}</p>
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
