import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Eye, EyeOff, Gamepad2 } from 'lucide-react'
import { submitAuth } from '../features/auth/authSlice'
import { validate } from '../features/auth/demo'

export default function AuthPage({ register = false }) {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { state } = useLocation()
  const [visible, setVisible] = useState({})
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const from = state?.from
  if (user)
    return (
      <Navigate
        replace
        to={/^\/(library|wishlist|profile|admin|games\/[0-9]+)$/.test(from) ? from : '/'}
      />
    )

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const problems = validate(values, register)
    setErrors(problems)
    if (Object.keys(problems).length) return
    setBusy(true)
    const error = await dispatch(submitAuth(values, register))
    if (error) setErrors({ form: error })
    setBusy(false)
  }

  const fields = [
    ...(register ? [['username', 'Username', 'text', 'username']] : []),
    ['email', 'Email', 'email', 'email'],
    ['password', 'Password', 'password', register ? 'new-password' : 'current-password'],
    ...(register ? [['confirm', 'Confirm password', 'password', 'new-password']] : []),
  ]
  return (
    <section className="mx-auto my-6 max-w-md rounded-3xl border border-border bg-linear-to-br from-violet-950/50 via-surface to-sidebar p-6 sm:my-12 sm:p-9">
      <Gamepad2 className="mb-5 text-violet-400" size={40} />
      <h1 className="text-3xl font-bold">{register ? 'Create your account' : 'Welcome back'}</h1>
      <p className="mt-2 text-sm text-slate-300">
        Local demo. Use fictional details and a test password.
      </p>
      <form className="my-6 space-y-4" onSubmit={submit} noValidate>
        {fields.map(([name, label, type, autoComplete]) => (
          <div key={name} className="block text-sm font-medium">
            <label htmlFor={name}>{label}</label>
            <div className="relative">
              <input
                required
                disabled={busy}
                name={name}
                id={name}
                type={visible[name] ? 'text' : type}
                autoComplete={autoComplete}
                placeholder={register && name === 'password' ? 'At least 8 characters' : ''}
                value={values[name]}
                aria-invalid={Boolean(errors[name])}
                onChange={(event) => {
                  setValues({ ...values, [name]: event.target.value })
                  setErrors({ ...errors, [name]: '', form: '' })
                }}
                className="mt-2 block w-full rounded-xl border border-border bg-background/80 pl-4 pr-12 py-3 outline-none focus:border-violet-400 aria-invalid:border-red-400"
              />
              {type === 'password' && (
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 px-4 text-violet-300"
                  aria-label={(visible[name] ? 'Hide ' : 'Show ') + label.toLowerCase()}
                  onClick={() => setVisible((old) => ({ ...old, [name]: !old[name] }))}
                >
                  {visible[name] ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              )}
            </div>
            {errors[name] && (
              <span role="alert" className="text-red-300">
                {errors[name]}
              </span>
            )}
          </div>
        ))}
        {errors.form && (
          <p role="alert" className="text-red-300">
            {errors.form}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-xl bg-primary py-3 font-semibold hover:bg-violet-600 disabled:opacity-60"
        >
          {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <Link
        state={state}
        className="text-sm text-violet-300 hover:underline"
        to={register ? '/login' : '/register'}
      >
        {register ? 'Already a member? Sign in' : 'New to GameHub? Create an account'}
      </Link>
    </section>
  )
}
