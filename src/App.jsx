import { lazy, useEffect } from 'react'
import { Link, BrowserRouter, Routes, Route } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import { restoreSession, logout } from './features/auth/authSlice'

const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'))
const LocalCatalog = lazy(() => import('./pages/LocalCatalog.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const CollectionPage = lazy(() => import('./pages/CollectionPage.jsx'))
const Home = lazy(() => import('./pages/Home.jsx'))
const Explore = lazy(() => import('./pages/Explore.jsx'))
const GameDetails = lazy(() => import('./pages/GameDetails.jsx'))
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'))

export default function App() {
  const dispatch = useDispatch()
  const status = useSelector((state) => state.auth.status)
  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])

  if (status === 'offline')
    return (
      <main className="space-y-4 p-10">
        <p>Cannot restore your session. Start JSON Server on port 3001.</p>
        <button className="mr-6 text-violet-300" onClick={() => dispatch(restoreSession())}>
          Retry
        </button>
        <button onClick={() => dispatch(logout())}>Continue as guest</button>
      </main>
    )
  if (status !== 'ready')
    return (
      <p className="p-10" role="status">
        Restoring session…
      </p>
    )

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="local-games" element={<LocalCatalog />} />
          <Route path="games" element={<Explore />} />
          <Route path="games/:id" element={<GameDetails />} />
          <Route path="login" element={<AuthPage key="login" />} />
          <Route path="register" element={<AuthPage key="register" register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="library" element={<CollectionPage key="library" list="library" />} />
            <Route path="wishlist" element={<CollectionPage key="wishlist" list="wishlist" />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route element={<ProtectedRoute admin />}>
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
          <Route
            path="*"
            element={
              <section className="mx-auto max-w-lg py-24 text-center">
                <p className="font-heading text-8xl font-bold text-violet-400">404</p>
                <h1 className="my-5 text-3xl font-bold">Page not found</h1>
                <p className="mb-8 text-text-secondary">This page is missing or has moved.</p>
                <Link className="rounded-xl bg-primary px-6 py-3" to="/">
                  Back to Home
                </Link>
              </section>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
