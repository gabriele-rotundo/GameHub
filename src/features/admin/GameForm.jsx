import { useState } from 'react'
import { validateGame } from './model'

const controls = [
  ['name', 'Title', 'text', 100],
  ['genre', 'Genre', 'text', 60],
  ['platform', 'Platforms', 'text', 160],
  ['released', 'Release date', 'date'],
  ['cover', 'Cover URL (optional)', 'url', 2000],
  ['description', 'Description', 'textarea', 2000],
]

export default function GameForm({ game, games, save, close, busy }) {
  const [fields, setFields] = useState(() =>
    Object.fromEntries(controls.map(([key]) => [key, game?.[key] ?? ''])),
  )
  const [errors, setErrors] = useState({})
  function submit(event) {
    event.preventDefault()
    const issues = validateGame(fields, games, game?.id)
    setErrors(issues)
    if (!Object.keys(issues).length && !busy) save(fields)
  }
  return (
    <form
      noValidate
      onSubmit={submit}
      className="rounded-2xl border border-violet-500/40 bg-surface p-5"
    >
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-5 text-xl font-bold">{game ? 'Edit game' : 'New local game'}</legend>
        {controls.map(([name, label, type, maxLength]) => {
          const props = {
            name,
            maxLength,
            value: fields[name],
            required: name !== 'cover',
            'aria-invalid': Boolean(errors[name]),
            className:
              'mt-2 block w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-violet-400 aria-invalid:border-red-400',
            onChange: (event) => {
              setFields({ ...fields, [name]: event.target.value })
              setErrors({ ...errors, [name]: '' })
            },
          }
          return (
            <label
              key={name}
              className={['cover', 'description'].includes(name) ? 'sm:col-span-2' : ''}
            >
              {label}
              {type === 'textarea' ? (
                <textarea {...props} rows={4} />
              ) : (
                <input {...props} type={type} />
              )}
              {errors[name] && (
                <span role="alert" className="text-sm text-red-300">
                  {errors[name]}
                </span>
              )}
            </label>
          )
        })}
        <div className="sm:col-span-2">
          <button className="mr-5 rounded-xl bg-primary px-5 py-3 font-semibold">
            {busy ? 'Saving…' : game ? 'Save changes' : 'Publish game'}
          </button>
          <button type="button" onClick={close}>
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  )
}
