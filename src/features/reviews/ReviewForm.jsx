import { useState } from 'react'
import { validateReview } from './reviews'

const control =
  'mt-2 block w-full rounded-xl border border-border bg-background px-4 py-3 focus:border-violet-400 focus:outline-none aria-invalid:border-red-400'

export default function ReviewForm({ review, save, cancel, busy }) {
  const [values, setValues] = useState({
    title: review?.title ?? '',
    text: review?.text ?? '',
    rating: review?.rating ?? '',
  })
  const [errors, setErrors] = useState({})
  function field(name) {
    return {
      className: control,
      value: values[name],
      name,
      required: true,
      'aria-invalid': Boolean(errors[name]),
      onChange: (event) => {
        setValues({ ...values, [name]: event.target.value })
        setErrors({ ...errors, [name]: '' })
      },
    }
  }
  function submit(event) {
    event.preventDefault()
    const issues = validateReview(values)
    setErrors(issues)
    if (!Object.keys(issues).length) save(values)
  }
  return (
    <form
      noValidate
      onSubmit={submit}
      className="rounded-2xl border border-violet-400/40 bg-surface/60 p-5"
    >
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        <legend className="mb-4 text-lg font-semibold">
          {review ? 'Edit your review' : 'Write a review'}
        </legend>
        <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
          <label>
            Title
            <input {...field('title')} maxLength={80} autoFocus />
            {errors.title && (
              <span role="alert" className="text-sm text-red-300">
                {errors.title}
              </span>
            )}
          </label>
          <label>
            Rating
            <select {...field('rating')}>
              <option value="">Select</option>
              {Array.from({ length: 10 }, (_, i) => (
                <option key={i} value={10 - i}>
                  {10 - i} / 10
                </option>
              ))}
            </select>
            {errors.rating && (
              <span role="alert" className="text-sm text-red-300">
                {errors.rating}
              </span>
            )}
          </label>
        </div>
        <label className="block">
          Review
          <textarea
            {...field('text')}
            rows={5}
            maxLength={2000}
            placeholder="What did you enjoy? What would you change?"
          />
          <span className="text-xs text-text-secondary">
            {values.text.length} / 2,000 · Minimum 20 characters
          </span>
        </label>
        {errors.text && (
          <p role="alert" className="text-red-300">
            {errors.text}
          </p>
        )}
        <button className="mr-5 rounded-xl bg-primary px-5 py-3 font-semibold disabled:opacity-50">
          {busy ? 'Saving…' : review ? 'Save changes' : 'Publish review'}
        </button>
        <button type="button" onClick={cancel}>
          Cancel
        </button>
      </fieldset>
    </form>
  )
}
