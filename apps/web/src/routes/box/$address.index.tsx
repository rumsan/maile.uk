import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState, useCallback, useEffect } from 'react'
import { api } from '../../lib/api'
import { setToken, clearToken } from '../../lib/auth'
import { useInboxSSE } from '../../lib/sse'
import { playChime } from '../../lib/chime'
import { fireLocalWebhooks } from '../../lib/local-webhooks'
import { EmailList } from '../../components/EmailList'
import { EmailDetail } from '../../components/EmailDetail'
import { PasswordDialog } from '../../components/PasswordDialog'
import { Badge } from '@workspace/ui/components/badge'
import { Switch } from '@workspace/ui/components/switch'
import type { Email } from '@maile/shared'

export const Route = createFileRoute('/box/$address/')({ component: InboxPage })

const RECENT_KEY = 'maile_recent'

function InboxPage() {
  const { address } = Route.useParams()
  const fullAddress = `${address}@maile.uk`
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [chimeEnabled, setChimeEnabled] = useState(false)
  const [needsPassword, setNeedsPassword] = useState(false)

  useEffect(() => {
    try {
      const recent: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
      const updated = [address, ...recent.filter((a) => a !== address)].slice(0, 5)
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated))
    } catch {}
  }, [address])

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['inbox', fullAddress, tab],
    queryFn: () => api.listEmails(fullAddress, 1, 50, tab === 'unread'),
    retry: false,
  })

  useEffect(() => {
    if (error && (error as any).status === 401) {
      clearToken(fullAddress)
      setNeedsPassword(true)
    }
  }, [error, fullAddress])

  const onNewEmail = useCallback(
    (email: Email) => {
      if (chimeEnabled) playChime()
      fireLocalWebhooks(fullAddress, {
        id: email.id,
        from: email.fromAddress,
        to: email.toAddress,
        subject: email.subject,
        receivedAt: email.receivedAt,
        inbox: email.inbox,
      })
    },
    [fullAddress, chimeEnabled],
  )

  useInboxSSE({ address: fullAddress, onNewEmail, enabled: !needsPassword })

  const emailList = data?.emails ?? []
  const unreadCount = emailList.filter((e) => !e.read).length

  function handleVerified(token: string) {
    setToken(fullAddress, token)
    setNeedsPassword(false)
    refetch()
  }

  return (
    <>
      <PasswordDialog
        address={fullAddress}
        open={needsPassword}
        onVerified={handleVerified}
      />

      <div className="flex h-full">
        <div className="w-72 border-r flex flex-col shrink-0">
          <div className="px-4 py-3 border-b flex items-center justify-between">
            <div className="flex gap-3">
              <button
                onClick={() => setTab('all')}
                className={`text-sm ${tab === 'all' ? 'font-semibold' : 'text-muted-foreground'}`}
              >
                All mail
              </button>
              <button
                onClick={() => setTab('unread')}
                className={`text-sm flex items-center gap-1 ${tab === 'unread' ? 'font-semibold' : 'text-muted-foreground'}`}
              >
                Unread
                {unreadCount > 0 && <Badge variant="secondary" className="text-xs px-1.5 py-0">{unreadCount}</Badge>}
              </button>
            </div>
          </div>
          <EmailList
            emails={emailList}
            selectedId={selectedId}
            onSelect={setSelectedId}
            isLoading={isLoading}
          />
          <div className="px-4 py-3 border-t flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Play Chime</span>
            <Switch checked={chimeEnabled} onCheckedChange={setChimeEnabled} />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {selectedId ? (
            <EmailDetail address={fullAddress} emailId={selectedId} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
              <p className="text-sm">Send mail to this address</p>
              <p className="font-medium text-foreground">{fullAddress}</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
