import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { Search, Menu, UserRound, X } from 'lucide-react'

function SearchBar({ initialSearch }) {
  const [search, setSearch] = useState(initialSearch)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  function updateSearch(value) {
    const params = new URLSearchParams(location.pathname === '/games' ? searchParams : '')
    if (value.trim()) params.set('search', value.trim())
    else params.delete('search')
    params.delete('page')
    navigate(params.toString() ? '/games?' + params.toString() : '/games')
  }

  return (
    <form
      className="relative w-full min-w-0 max-w-xl"
      onSubmit={(event) => {
        event.preventDefault()
        if (search.trim() || initialSearch) updateSearch(search)
      }}
    >
      <Search size={19} className="absolute top-1/2 left-4 -translate-y-1/2 text-text-secondary" />
      <input
        placeholder="Search games..."
        aria-label="Search games"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="w-full rounded-xl border border-border bg-surface/60 py-3 px-12 text-sm text-text-primary outline-none transition-all placeholder:text-text-secondary focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
      {search && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setSearch('')
            if (initialSearch) updateSearch('')
          }}
          className="absolute top-1/2 right-4 -translate-y-1/2 text-text-secondary hover:text-white"
        >
          <X size={18} />
        </button>
      )}
    </form>
  )
}

export default function Navbar({ onMenuClick }) {
  const [params] = useSearchParams()
  const location = useLocation()
  const search = params.get('search') || ''
  const user = useSelector((state) => state.auth.user)
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-border bg-background/90 px-5 backdrop-blur-xl lg:px-10">
      <button
        onClick={onMenuClick}
        className="text-text-secondary hover:text-white lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={26} />
      </button>
      <SearchBar key={location.pathname + search} initialSearch={search} />
      <Link
        to={user ? '/profile' : '/login'}
        aria-label={user ? 'Profile' : 'Sign in'}
        className="flex shrink-0 items-center gap-3 rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-sm font-medium hover:border-primary"
      >
        {user ? (
          <span aria-hidden="true" className="text-xl">
            {user.avatar || '🎮'}
          </span>
        ) : (
          <UserRound size={20} />
        )}
        <span className="hidden max-w-36 truncate sm:block">{user?.username || 'Sign in'}</span>
      </Link>
    </header>
  )
}
