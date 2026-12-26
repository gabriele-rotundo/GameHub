import { metacriticStyle } from '../utils/metacriticStyle.js'
import GameReviews from '../features/reviews/GameReviews'
import GameActions from '../features/collections/GameActions'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ExternalLink,
  Images,
  Star,
  CalendarDays,
  Gamepad2,
  Code2,
  Building2,
  Shield,
} from 'lucide-react'
import SectionError from '../components/common/SectionError'
import ScreenshotGallery from '../components/games/ScreenshotGallery'
import { fetchGameResource } from '../features/games/detailsSlice'

function formatReleaseDate(value) {
  if (!value) return 'TBA'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'TBA'
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function names(items) {
  return (
    items
      ?.map((item) => item?.name)
      .filter(Boolean)
      .join(', ') || '—'
  )
}

export default function GameDetails() {
  const { id } = useParams()
  if (!/^[1-9]\d*$/.test(id)) return <Link to="/games">Invalid game ID. Browse games</Link>
  return <Details key={id} id={id} />
}

function Details({ id }) {
  const dispatch = useDispatch()
  const entry = useSelector((state) => state.details[id])
  const lastSearch = useSelector((state) => state.explore.lastSearch)
  const [expanded, setExpanded] = useState(false)
  const [showGallery, setShowGallery] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchGameResource({ id, part: 'info' }))
  }, [dispatch, id])

  function loadGallery() {
    setShowGallery(true)
    dispatch(fetchGameResource({ id, part: 'screenshots' }))
  }

  const game = entry?.info?.value
  const gallery = entry?.screenshots
  const { state } = useLocation()
  const origin = state?.origin
  const catalog = lastSearch ? '/games?' + lastSearch : '/games'
  const [destination, label] =
    origin === '/profile'
      ? ['/profile', 'Back to Profile']
      : origin === '/library'
        ? ['/library', 'Back to My Library']
        : origin === '/wishlist'
          ? ['/wishlist', 'Back to Wishlist']
          : origin === '/'
            ? ['/', 'Back to Home']
            : origin === '/games'
              ? ['/games' + (state.search || ''), 'Back to Explore']
              : [catalog, 'Explore games']

  const back = (
    <Link
      to={destination}
      className="inline-flex items-center gap-2 text-violet-300 hover:text-white"
    >
      <ArrowLeft size={18} /> {label}
    </Link>
  )

  if (entry?.info?.error)
    return (
      <div className="space-y-6">
        {back}
        <SectionError
          message={entry.info.error}
          onRetry={() => dispatch(fetchGameResource({ id, part: 'info' }))}
        />
      </div>
    )
  if (!game)
    return (
      <div role="status" className="animate-pulse rounded-3xl bg-surface p-12">
        Loading game details…
      </div>
    )

  const about = game.description_raw?.trim() || 'No description available.'
  const facts = [
    [CalendarDays, 'Release date', formatReleaseDate(game.released)],
    [Gamepad2, 'Platforms', names(game.platforms?.map((item) => item.platform))],
    [Code2, 'Developers', names(game.developers)],
    [Building2, 'Publishers', names(game.publishers)],
    [Shield, 'Age rating', game.esrb_rating?.name || '—'],
  ]

  return (
    <article className="mx-auto max-w-[1800px] space-y-8">
      {back}
      <header className="relative isolate flex min-h-96 items-end overflow-hidden rounded-3xl bg-surface p-6 sm:p-12 xl:min-h-[480px]">
        {game.background_image && (
          <img
            src={game.background_image}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-20 size-full object-cover object-[50%_25%]"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/60 to-black/10" />
        <div className="min-w-0 space-y-4">
          {game.genres?.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {game.genres.map((genre) => (
                <li
                  key={genre.id}
                  className="rounded-full border border-violet-400/50 bg-violet-950/75 px-3 py-1 text-sm font-medium text-violet-100 backdrop-blur-md"
                >
                  {genre.name}
                </li>
              ))}
            </ul>
          )}
          <h1 className="max-w-4xl text-4xl font-bold wrap-break-word sm:text-6xl">{game.name}</h1>
          <div className="flex flex-wrap items-center gap-4">
            {game.rating > 0 && (
              <span className="inline-flex items-center gap-2">
                <Star size={18} aria-hidden="true" className="fill-yellow-400 text-yellow-400" />{' '}
                {game.rating.toFixed(2)} / 5 · RAWG
              </span>
            )}
            {game.metacritic != null && (
              <span
                className={`rounded-lg border bg-black/75 px-3 py-1 font-semibold ${metacriticStyle(game.metacritic)}`}
              >
                Metacritic {game.metacritic}/100
              </span>
            )}
          </div>
        </div>
      </header>
      <GameActions game={game} />
      <div className="grid items-start gap-8 xl:grid-cols-3">
        <section className="min-w-0 space-y-4 xl:col-span-2">
          <h2 className="text-2xl font-bold">About the game</h2>
          <p className="leading-7 whitespace-pre-line text-slate-300 wrap-break-word">
            {expanded || about.length <= 550 ? about : about.slice(0, 550) + '…'}
          </p>
          {about.length > 550 && (
            <button
              aria-expanded={expanded}
              className="text-violet-300"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </section>
        <aside className="rounded-2xl border border-border bg-surface/60 p-6">
          <dl className="space-y-4">
            {facts.map(([Icon, label, value]) => (
              <div key={label}>
                <dt className="mb-1 flex items-center gap-2 text-sm text-text-secondary">
                  <Icon size={17} aria-hidden="true" className="text-violet-400" />
                  {label}
                </dt>
                <dd className="pl-6">{value}</dd>
              </div>
            ))}
          </dl>
          {/^https?:\/\//i.test(game.website || '') && (
            <a
              href={game.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-violet-300"
            >
              Official website <ExternalLink size={16} />
            </a>
          )}
        </aside>
      </div>
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Screenshots</h2>
        {!showGallery ? (
          <button
            onClick={loadGallery}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 hover:bg-violet-600"
          >
            <Images size={18} /> Show screenshots
          </button>
        ) : gallery?.error ? (
          <SectionError message={gallery.error} onRetry={loadGallery} />
        ) : gallery?.value ? (
          <ScreenshotGallery title={game.name} images={gallery.value} />
        ) : (
          <p role="status">Loading screenshots…</p>
        )}
      </section>
      <GameReviews game={game} />
      <footer className="border-t border-border pt-5 text-sm text-text-secondary">
        Game data provided by{' '}
        <a
          className="text-violet-300"
          href="https://rawg.io/"
          target="_blank"
          rel="noopener noreferrer"
        >
          RAWG
        </a>
      </footer>
    </article>
  )
}
