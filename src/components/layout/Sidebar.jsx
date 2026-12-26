import { notify } from '../../services/feedback'
import ListCount from './ListCount'
import { NavLink } from 'react-router-dom'
import { logout } from '../../features/auth/authSlice'
import { LogOut, LayoutDashboard, BookOpen } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Gamepad2, House, Compass, Library, Heart, UserRound, LogIn, X } from 'lucide-react'

const mainLinks = [
  {
    name: 'Home',
    path: '/',
    icon: House,
  },
  {
    name: 'Explore',
    path: '/games',
    icon: Compass,
  },
  { name: 'Local Games', path: '/local-games', icon: BookOpen },
]

const personalLinks = [
  {
    name: 'My Library',
    path: '/library',
    icon: Library,
  },
  {
    name: 'Wishlist',
    path: '/wishlist',
    icon: Heart,
  },
  {
    name: 'Profile',
    path: '/profile',
    icon: UserRound,
  },
]

function Sidebar({ isOpen, onClose }) {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const lastSearch = useSelector((state) => state.explore.lastSearch)
  const linkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl
    text-sm font-medium transition-all duration-200
    ${
      isActive
        ? 'bg-primary/20 text-violet-300'
        : 'text-text-secondary hover:bg-white/5 hover:text-white'
    }`

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-dvh w-64
        flex-col border-r border-border bg-sidebar
        transition-transform duration-300
        lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-20 items-center justify-between px-6">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-3">
            <Gamepad2 size={34} className="text-primary" />
            <span className="font-heading text-2xl font-bold">
              Game<span className="text-violet-400">Hub</span>
            </span>
          </NavLink>
          <button
            onClick={onClose}
            className="text-text-secondary lg:hidden"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 pt-6">
          <p className="mb-3 px-4 text-xs font-semibold tracking-widest text-text-secondary">
            MENU
          </p>
          <div className="flex flex-col gap-2">
            {mainLinks.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path === '/games' && lastSearch ? `/games?${lastSearch}` : path}
                end={path === '/'}
                className={linkStyle}
                onClick={onClose}
              >
                <Icon size={20} />
                {name}
              </NavLink>
            ))}
          </div>
          <p className="mb-3 mt-10 px-4 text-xs font-semibold tracking-widest text-text-secondary">
            MY SPACE
          </p>
          <div className="flex flex-col gap-2">
            {personalLinks.map(({ name, path, icon: Icon }) => (
              <NavLink key={path} to={path} className={linkStyle} onClick={onClose}>
                <Icon size={20} />
                {name}
                {user && ['/library', '/wishlist'].includes(path) && (
                  <ListCount key={user.id} list={path.slice(1)} userId={user.id} />
                )}
              </NavLink>
            ))}
          </div>
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={linkStyle} onClick={onClose}>
              <LayoutDashboard size={20} /> Admin Dashboard
            </NavLink>
          )}
        </nav>
        <div className="border-t border-border p-4">
          {user ? (
            <button
              type="button"
              onClick={() => {
                onClose()
                dispatch(logout())
                notify('Signed out.')
              }}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:text-white"
            >
              <LogOut size={20} /> Sign out
            </button>
          ) : (
            <NavLink to="/login" className={linkStyle} onClick={onClose}>
              <LogIn size={20} />
              Login
            </NavLink>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
