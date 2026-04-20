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
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '../../components/resizable'
import { Separator } from '@workspace/ui/components/separator'
import { cn } from '@workspace/ui/lib/utils'
import type { Email } from '@maile/shared'

export const Route = createFileRoute('/box/$address/')({ component: InboxPage })

const RECENT_KEY = 'maile_recent'

function useIsSmallScreen() {
  const [isSmall, setIsSmall] = useState(false)
  useEffect(() => {
    const check = () => setIsSmall(window.innerWidth <= 768)
    window.addEventListener('resize', check)
    check()
    return () => window.removeEventListener('resize', check)
  }, [])
  return isSmall
}

function InboxPage() {
  const { address } = Route.useParams()
  const fullAddress = `${address}@maile.uk`
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [chimeEnabled, setChimeEnabled] = useState(false)
  const [needsPassword, setNeedsPassword] = useState(false)
  const isSmall = useIsSmallScreen()

  useEffect(() => {
    try {
      const recent: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
      const updated = [address, ...recent.filter((a) => a !== address)].slice(0, 5)
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated))
    } catch {}
  }, [address])

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['inbox', fullAddress],
    queryFn: () => api.listEmails(fullAddress, 1, 50, false),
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
      refetch()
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
    [fullAddress, chimeEnabled, refetch],
  )

  useInboxSSE({ address: fullAddress, onNewEmail, enabled: !needsPassword })

  const emailList = data?.emails ?? []
  const unreadEmails = emailList.filter((e) => !e.read)
  const displayList = tab === 'unread' ? unreadEmails : emailList

  function handleVerified(token: string) {
    setToken(fullAddress, token)
    setNeedsPassword(false)
    refetch()
  }

  const showList = !isSmall || !selectedId
  const showDetail = !isSmall || !!selectedId

  return (
    <>
      <PasswordDialog address={fullAddress} open={needsPassword} onVerified={handleVerified} />

      <ResizablePanelGroup direction="horizontal" className="h-full">
        {showList && (
          <ResizablePanel defaultSize={35} minSize={25}>
            <div className="flex h-full flex-col">
              <div className="flex h-[52px] items-center px-4">
                <h1 className="text-xl font-bold">Inbox</h1>
                <div className="ml-auto flex items-center gap-1 rounded-lg bg-muted p-1">
                  <button
                    onClick={() => setTab('all')}
                    className={cn(
                      'rounded-md px-2 py-1 text-sm font-medium transition-colors',
                      tab === 'all'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    All mail
                  </button>
                  <button
                    onClick={() => setTab('unread')}
                    className={cn(
                      'rounded-md px-2 py-1 text-sm font-medium transition-colors',
                      tab === 'unread'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    Unread
                  </button>
                </div>
              </div>
              <Separator />
              <EmailList
                emails={displayList}
                selectedId={selectedId}
                onSelect={setSelectedId}
                isLoading={isLoading}
              />
            </div>
          </ResizablePanel>
        )}

        {!isSmall && <ResizableHandle />}

        {showDetail && (
          <ResizablePanel defaultSize={65}>
            <EmailDetail
              address={fullAddress}
              emailId={selectedId}
              chimeEnabled={chimeEnabled}
              onChimeChange={setChimeEnabled}
              onBack={isSmall ? () => setSelectedId(null) : undefined}
            />
          </ResizablePanel>
        )}
      </ResizablePanelGroup>
    </>
  )
}
