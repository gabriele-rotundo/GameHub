import { useEffect, useState } from 'react'
import api from '../../services/localApi'
import { readList } from '../../features/collections/model'

export default function ListCount({ list, userId }) {
  const [count, setCount] = useState(null)
  useEffect(() => {
    let version = 0
    async function refresh(event) {
      if (event?.detail && event.detail !== list) return
      const current = ++version
      try {
        const rows = await readList(api, list, userId)
        if (current === version) setCount(rows.length)
      } catch {
        if (current === version) setCount(null)
      }
    }
    refresh()
    window.addEventListener('gamehub:lists', refresh)
    window.addEventListener('online', refresh)
    return () => {
      version++
      window.removeEventListener('gamehub:lists', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [list, userId])
  return count === null ? null : (
    <span className="ml-auto rounded-full bg-violet-400/15 px-2 py-0.5 text-xs text-violet-200">
      {count}
    </span>
  )
}
