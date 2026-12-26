import { useState } from 'react'
import { progress, statuses, today, earliest, statusLabel } from './model'

export default function ProgressForm({ row, onSave, close, busy }) {
  const [values, setValues] = useState({
    status: row.status,
    hours: String(row.hours),
    rating: row.rating ?? '',
    completedOn: row.completedOn || '',
  })
  const [error, setError] = useState('')
  function field(name) {
    return {
      value: values[name],
      className:
        'mt-1 mb-3 block w-full rounded-lg border border-border bg-background p-2 text-white',
      onChange: (event) => {
        setError('')
        setValues({ ...values, [name]: event.target.value })
      },
    }
  }
  async function submit(event) {
    event.preventDefault()
    try {
      if (await onSave(progress(values, row.game.released))) close()
    } catch (problem) {
      setError(problem.message)
    }
  }
  return (
    <form noValidate onSubmit={submit} className="mt-4 text-sm text-slate-300">
      <fieldset disabled={busy}>
        <legend className="mb-3 font-semibold text-white">Edit progress</legend>
        <label>
          Status
          <select {...field('status')}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Hours played
          <input type="number" min="0" step="any" required {...field('hours')} />
        </label>
        <label>
          My rating (1–10, optional)
          <input type="number" min="1" max="10" {...field('rating')} />
        </label>
        {values.status === 'Completed' && (
          <label>
            Completed on
            <input
              type="date"
              required
              min={earliest(row.game.released)}
              max={today()}
              {...field('completedOn')}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="mb-3 text-red-300">
            {error}
          </p>
        )}
        <button className="mr-4 rounded-lg bg-primary px-4 py-2 text-white">
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </fieldset>
    </form>
  )
}
