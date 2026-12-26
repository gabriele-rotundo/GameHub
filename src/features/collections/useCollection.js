import { notify, confirmAction } from '../../services/feedback'
import { useState, useEffect, useRef } from 'react'
import api from '../../services/localApi'
import { gameRecord, readList, moveToLibrary } from './model'

export default function useCollection(list, userId) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const locked = useRef(false)

  useEffect(() => {
    let active = true
    readList(api, list, userId)
      .then((items) => {
        if (active) setRows(items)
      })
      .catch(() => {
        if (active) setError('Cannot load your games. Check JSON Server.')
      })
    return () => {
      active = false
    }
  }, [list, userId, attempt])

  async function change(action, item, patch) {
    if (locked.current) return false
    locked.current = true
    setBusy(true)
    setError('')
    try {
      const url = '/' + list
      if (action === 'move' && list === 'wishlist') {
        await moveToLibrary(api, item, userId)
        setRows((old) => old.filter((row) => row.gameId !== item.gameId))
      } else if (action === 'add') {
        const latest = await readList(api, list, userId)
        if (latest.some((row) => row.gameId === String(item.id))) {
          setRows(latest)
          return true
        }
        const { data } = await api.post(url, gameRecord(item, list, userId))
        setRows([data, ...latest])
      } else {
        if (String(item.userId) !== String(userId)) throw Error()
        const path = url + '/' + encodeURIComponent(item.id)
        if (action === 'remove') {
          const { data } = await api.get(url)
          const copies = data.filter(
            (row) =>
              String(row.userId) === String(userId) &&
              String(row.gameId ?? row.game?.id) === String(item.gameId),
          )
          if (
            copies.length > 1 &&
            !(await confirmAction(
              'Found ' +
                copies.length +
                ' copies in this list. Remove all copies and their saved progress?',
            ))
          )
            return false
          for (const row of copies) {
            await api.delete(url + '/' + encodeURIComponent(row.id))
          }
          setRows((old) => old.filter((row) => row.id !== item.id))
        } else {
          const { data } = await api.patch(path, patch)
          setRows((old) => old.map((row) => (row.id === item.id ? data : row)))
        }
      }
      if (action !== 'edit')
        window.dispatchEvent(
          new CustomEvent('gamehub:lists', { detail: action === 'move' ? null : list }),
        )
      const target = list === 'library' ? 'My Library' : 'Wishlist'
      notify(
        (item.game?.name || item.name) +
          {
            move: ' moved to My Library',
            edit: ' · Progress saved',
            remove: ' removed from ' + target,
            add: ' added to ' + target,
          }[action],
      )
      return true
    } catch {
      setError('Could not save changes. Check JSON Server and try again.')
      return false
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  return {
    rows,
    error,
    busy,
    change,
    retry() {
      setError('')
      setAttempt((n) => n + 1)
    },
  }
}
