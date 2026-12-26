import { CircleAlert, RefreshCw } from 'lucide-react'

function SectionError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center
      gap-4 rounded-2xl border border-border
      bg-surface/50 px-6 py-12"
    >
      <CircleAlert size={36} className="text-danger" />
      <p className="text-center text-text-secondary">{message}</p>
      <button
        onClick={onRetry}
        className="flex items-center gap-2
        rounded-xl bg-primary px-5 py-3
        text-sm font-medium text-white
        transition-colors hover:bg-violet-600"
      >
        <RefreshCw size={17} />
        Try again
      </button>
    </div>
  )
}

export default SectionError
