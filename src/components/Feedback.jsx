import { useEffect, useRef, useState } from 'react'
import { ArrowUp, X, CircleCheck, CircleAlert } from 'lucide-react'

export default function Feedback() {
  const [toast, setToast] = useState(null)
  const [question, setQuestion] = useState(null)
  const [showTop, setShowTop] = useState(false)
  const dialog = useRef(null)

  useEffect(() => {
    const scroll = () => setShowTop(window.scrollY > 600)
    const display = (event) => setToast(event.detail)
    const ask = (event) => {
      if (dialog.current.open) return event.detail.resolve(false)
      setQuestion(event.detail)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('gamehub:toast', display)
    window.addEventListener('gamehub:confirm', ask)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('gamehub:toast', display)
      window.removeEventListener('gamehub:confirm', ask)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), toast.error ? 6500 : 3500)
    return () => clearTimeout(id)
  }, [toast])

  useEffect(() => {
    if (question) dialog.current.showModal()
  }, [question])

  function finish(ok) {
    dialog.current.close()
    setQuestion(null)
    question.resolve(ok)
  }

  return (
    <>
      {showTop && (
        <button
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-40 rounded-full bg-primary p-3 text-white shadow-xl hover:bg-violet-600"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth',
            })
          }
        >
          <ArrowUp size={20} />
        </button>
      )}
      {toast && (
        <div
          role={toast.error ? 'alert' : 'status'}
          className="fixed bottom-20 right-4 z-[80] flex max-w-[min(24rem,90vw)] items-center gap-3 rounded-xl border border-border bg-surface p-4 text-sm text-white shadow-xl"
        >
          {toast.error ? (
            <CircleAlert className="shrink-0 text-red-400" />
          ) : (
            <CircleCheck className="shrink-0 text-success" />
          )}
          <span className="wrap-anywhere">{toast.message}</span>
          <button aria-label="Dismiss" onClick={() => setToast(null)}>
            <X size={18} />
          </button>
        </div>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        onCancel={(event) => {
          event.preventDefault()
          finish(false)
        }}
        className="m-auto w-[min(26rem,92vw)] rounded-2xl border border-border bg-surface p-6 text-white backdrop:bg-black/75"
      >
        <h2 id="confirm-title" className="font-heading text-xl font-bold">
          Confirm action
        </h2>
        <p id="confirm-body" className="my-5 wrap-anywhere text-slate-200">
          {question?.message}
        </p>
        <div className="flex justify-end gap-3">
          <button
            className="rounded-xl border border-slate-500 px-4 py-2"
            onClick={() => finish(false)}
          >
            Cancel
          </button>
          <button
            className="rounded-xl bg-red-700 px-4 py-2 hover:bg-red-600"
            onClick={() => finish(true)}
          >
            {question?.label}
          </button>
        </div>
      </dialog>
    </>
  )
}
