import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Eye, EyeOff, ShieldCheck, Trash2 } from 'lucide-react'
import { logout } from '../auth/authSlice'
import { notify, confirmAction } from '../../services/feedback'
import { validatePasswords, verify, updatePassword, deleteAccount } from './accountService.js'

const primary = 'rounded-xl bg-primary px-4 py-3 hover:bg-violet-600'
const danger = 'rounded-xl bg-red-700 px-4 py-3 hover:bg-red-600'
const fields = [
  ['current', 'Current password'],
  ['next', 'New password'],
  ['repeat', 'Confirm new password'],
]

export default function Security({ userId }) {
  const [mode, setMode] = useState('')
  return (
    <section className="rounded-2xl border border-border bg-surface/60 p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
        <ShieldCheck className="text-violet-400" /> Security
      </h2>
      {mode ? (
        <SecurityForm userId={userId} deleting={mode === 'delete'} close={() => setMode('')} />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button className={primary} onClick={() => setMode('change')}>
            Change password
          </button>
          <button
            className="flex items-center gap-2 rounded-xl border border-red-400/40 px-4 py-3 text-red-300 hover:bg-red-500/10"
            onClick={() => setMode('delete')}
          >
            <Trash2 size={17} /> Delete account
          </button>
        </div>
      )}
    </section>
  )
}

function SecurityForm({ userId, deleting, close }) {
  const dispatch = useDispatch()
  const [values, setValues] = useState({ current: '', next: '', repeat: '' })
  const [visible, setVisible] = useState({})
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const problems = validatePasswords(values, deleting)
    setErrors(problems)
    if (Object.keys(problems).length) return
    setBusy(true)
    let removing = false
    try {
      if (!(await verify(userId, values.current))) {
        setErrors({ current: 'Incorrect password.' })
        return
      }
      if (deleting) {
        if (
          !(await confirmAction(
            'Permanently delete your account, library, wishlist and reviews? This cannot be undone.',
            'Delete account',
          ))
        )
          return
        removing = true
        const problem = await deleteAccount(userId)
        if (problem) return setErrors({ form: problem })
        dispatch(logout())
        notify('Account deleted.')
      } else {
        await updatePassword(userId, values.next)
        notify('Password updated.')
        close()
      }
    } catch {
      setErrors({
        form: removing
          ? 'Deletion interrupted. Some data may have been removed. Reload and retry.'
          : 'Could not complete the request. Check JSON Server and try again.',
      })
      if (removing) window.dispatchEvent(new Event('gamehub:lists'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="max-w-lg space-y-4" onSubmit={submit} noValidate>
      <h3 className="font-semibold">{deleting ? 'Delete account' : 'Change password'}</h3>
      {deleting && (
        <p className="text-sm text-red-300">
          Your library, wishlist and reviews will be permanently deleted.
        </p>
      )}
      {fields.slice(0, deleting ? 1 : 3).map(([name, label]) => (
        <div key={name}>
          <label className="text-sm" htmlFor={name}>
            {label}
          </label>
          <div className="relative mt-2">
            <input
              required
              disabled={busy}
              id={name}
              type={visible[name] ? 'text' : 'password'}
              autoComplete={name === 'current' ? 'current-password' : 'new-password'}
              className="w-full rounded-xl border border-border bg-background py-3 pl-4 pr-12 focus:border-violet-400 aria-invalid:border-red-400"
              value={values[name]}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? name + '-error' : undefined}
              onChange={(event) => {
                setValues({ ...values, [name]: event.target.value })
                setErrors({})
              }}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 px-4 text-violet-300"
              aria-label={(visible[name] ? 'Hide ' : 'Show ') + label.toLowerCase()}
              onClick={() => setVisible({ ...visible, [name]: !visible[name] })}
            >
              {visible[name] ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors[name] && (
            <p id={name + '-error'} role="alert" className="text-sm text-red-300">
              {errors[name]}
            </p>
          )}
        </div>
      ))}
      {errors.form && (
        <p role="alert" className="text-red-300">
          {errors.form}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button disabled={busy} className={deleting ? danger : primary}>
          {busy ? 'Please wait…' : deleting ? 'Continue' : 'Save password'}
        </button>
        <button
          disabled={busy}
          type="button"
          className="rounded-xl border border-border px-4 py-3"
          onClick={close}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
