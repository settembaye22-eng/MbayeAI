import { useCallback, useEffect, useRef, useState } from 'react'
import {
  listConversationMessages,
  saveConversationMessage,
} from '../services/conversations'

let nextLocalMessageId = 0

export function useConversations(userId) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(Boolean(userId))
  const [error, setError] = useState('')
  const currentUserId = useRef(userId)
  currentUserId.current = userId

  useEffect(() => {
    let active = true
    currentUserId.current = userId

    if (!userId) {
      setMessages([])
      setLoading(false)
      setError('')
      return () => {
        active = false
      }
    }

    setMessages([])
    setLoading(true)
    setError('')

    listConversationMessages(userId)
      .then((items) => {
        if (active) setMessages(items)
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message)
          setMessages([])
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId])

  const addMessage = useCallback(async (content) => {
    const ownerId = currentUserId.current
    const localId = `local-${Date.now()}-${++nextLocalMessageId}`
    const savedMessage = await saveConversationMessage(ownerId, content, localId)

    if (currentUserId.current === ownerId) {
      setMessages((current) => [...current, savedMessage])
    }

    return savedMessage
  }, [])

  return { messages, loading, error, addMessage }
}
