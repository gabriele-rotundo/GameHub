import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { editProfile } from '../auth/authSlice'
import { avatars, validateProfile } from './profileModel'

export default function ProfileForm({ user, close }) {
  const dispatch = useDispatch()
  const [values, setValues] = useState({
    username: user.username,
    email: user.email,
    bio: user.bio || '',
    avatar: user.avatar || avatars[0],
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  function change(key, value) {
    setValues({ ...values, [key]: value })
    setErrors({ ...errors, [key]: '', form: '' })
  }
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const issues = validateProfile(values)
    if (Object.keys(issues).length) return setErrors(issues)
    setBusy(true)
    const result = await dispatch(editProfile(values))
    setBusy(false)
    if (Object.keys(result).length) setErrors(result)
    else close(true)
  }
  const style =
    'mt-2 block w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-violet-400'
  return (
    <form
      noValidate
      onSubmit={submit}
      className="rounded-2xl border border-violet-500/40 bg-surface p-6"
    >
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <legend className="mb-5 text-2xl font-bold">Edit profile</legend>
        <div className="flex flex-wrap gap-3">
          {avatars.map((icon) => (
            <button
              key={icon}
              type="button"
              aria-pressed={icon === values.avatar}
              className="size-12 rounded-xl bg-background text-2xl aria-pressed:ring-2 aria-pressed:ring-violet-400"
              onClick={() => change('avatar', icon)}
            >
              {icon}
            </button>
          ))}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {['username', 'email'].map((name) => (
            <label key={name}>
              {name === 'username' ? 'Username' : 'Email'}
              <input
                className={style}
                required
                type={name === 'email' ? 'email' : 'text'}
                value={values[name]}
                onChange={(event) => change(name, event.target.value)}
              />
              {errors[name] && (
                <span role="alert" className="text-red-300">
                  {errors[name]}
                </span>
              )}
            </label>
          ))}
        </div>
        <label className="block">
          Bio
          <textarea
            maxLength={240}
            rows={3}
            className={style}
            value={values.bio}
            onChange={(event) => change('bio', event.target.value)}
          />
          <span className="text-xs text-text-secondary">{values.bio.length} / 240</span>
        </label>
        {(errors.form || errors.avatar || errors.bio) && (
          <p role="alert" className="text-red-300">
            {errors.form || errors.avatar || errors.bio}
          </p>
        )}
        <button className="mr-5 rounded-xl bg-primary px-5 py-3 font-semibold">
          {busy ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" onClick={() => close(false)}>
          Cancel
        </button>
      </fieldset>
    </form>
  )
}
