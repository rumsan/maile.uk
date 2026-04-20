import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type { SSEEvent, Email } from '@maile/shared'

interface UseInboxSSEOptions {
  address: string
  since?: number
  onNewEmail?: (email: Email) => void
  enabled?: boolean
}

export function useInboxSSE({ address, since, onNewEmail, enabled = true }: UseInboxSSEOptions) {
  const queryClient = useQueryClient()
  const onNewEmailRef = useRef(onNewEmail)
  onNewEmailRef.current = onNewEmail

  useEffect(() => {
    if (!enabled) return

    const url = api.streamUrl(address, since)
    const es = new EventSource(url)

    es.addEventListener('new_email', (e: MessageEvent) => {
      const data = JSON.parse(e.data) as SSEEvent
      queryClient.invalidateQueries({ queryKey: ['inbox', address] })
      if (data.email) onNewEmailRef.current?.(data.email)
    })

    es.onerror = () => {}

    return () => es.close()
  }, [address, since, enabled, queryClient])
}
