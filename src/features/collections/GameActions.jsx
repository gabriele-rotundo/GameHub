import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Heart, Library } from 'lucide-react'
import useCollection from './useCollection'

function Actions({ game, userId }) {
  const library = useCollection('library', userId)
  const wishlist = useCollection('wishlist', userId)
  const [moved, setMoved] = useState(false)
  const failed = [library, wishlist].find((list) => !list.rows && list.error)
  if (failed)
    return (
      <button className="text-violet-300" onClick={failed.retry}>
        Retry loading collections
      </button>
    )
  if (!library.rows || !wishlist.rows) return <p role="status">Checking collections…</p>

  const matches = (row) => row.gameId === String(game.id)
  const owned = moved || library.rows.some(matches)
  const wanted = wishlist.rows.find(matches)
  const busy = library.busy || wishlist.busy
  const style =
    'inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60 '
  const secondary = style + 'bg-violet-500/15 text-violet-200'

  async function move() {
    if (await wishlist.change('move', wanted)) setMoved(true)
  }

  return (
    <div className="flex flex-wrap gap-3">
      {owned && (
        <Link className={secondary} to="/library">
          <Library size={18} /> View Library
        </Link>
      )}
      {wanted ? (
        <>
          <button className={style + 'bg-primary'} disabled={busy} onClick={move}>
            <Library size={18} /> Move to Library
          </button>
          <Link className={secondary} to="/wishlist">
            <Heart size={18} /> View Wishlist
          </Link>
        </>
      ) : (
        !owned && (
          <>
            <button
              className={style + 'bg-primary'}
              disabled={busy}
              onClick={() => library.change('add', game)}
            >
              <Library size={18} /> Add to Library
            </button>
            <button
              className={secondary}
              disabled={busy}
              onClick={() => wishlist.change('add', game)}
            >
              <Heart size={18} /> Add to Wishlist
            </button>
          </>
        )
      )}
      {(library.error || wishlist.error) && (
        <p role="alert" className="w-full text-red-300">
          {library.error || wishlist.error}
        </p>
      )}
    </div>
  )
}

export default function GameActions({ game }) {
  const user = useSelector((state) => state.auth.user)
  if (!user)
    return (
      <Link
        to="/login"
        state={{ from: '/games/' + game.id }}
        className="inline-block rounded-xl bg-primary px-5 py-3"
      >
        Sign in to save this game
      </Link>
    )
  return <Actions key={user.id + ':' + game.id} game={game} userId={user.id} />
}
