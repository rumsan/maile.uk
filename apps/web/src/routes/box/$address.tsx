import { createFileRoute, Outlet, Link, useParams, useNavigate } from '@tanstack/react-router'
import { InboxIcon, Search, Settings, Webhook, Heart } from 'lucide-react'
import { useState } from 'react'
import { Separator } from '@workspace/ui/components/separator'
import { Input } from '@workspace/ui/components/input'
import { Button } from '@workspace/ui/components/button'
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '../../components/resizable'

export const Route = createFileRoute('/box/$address')({
  component: BoxLayout,
})

function BoxLayout() {
  const { address } = useParams({ from: '/box/$address' })
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  function goToMailbox() {
    const inbox = search.trim().toLowerCase().split('@')[0]
    if (!inbox) return
    setSearch('')
    navigate({ to: '/box/$address', params: { address: inbox } })
  }

  return (
    <div className="flex h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 sm:py-3">
        <div className="relative mr-auto flex-1 md:grow-0">
          <Link to="/">
            <span style={{ fontFamily: "'Amita', cursive" }} className="text-2xl font-bold">
              maile
            </span>
          </Link>
        </div>
        <div className="relative flex-1 md:grow-0">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Get Mailbox..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && goToMailbox()}
            className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[300px]"
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          className="overflow-hidden rounded-full"
          onClick={() => navigate({ to: '/' })}
        >
          <InboxIcon className="h-4 w-4" />
        </Button>
      </header>

      <main className="flex flex-1 flex-col sm:px-6 sm:pb-4 overflow-hidden">
        <div className="border rounded-lg flex-1 overflow-hidden">
          <ResizablePanelGroup direction="horizontal" className="h-full">
            <ResizablePanel defaultSize={18} minSize={12} maxSize={22} className="max-sm:hidden flex flex-col">
              <div className="flex h-[52px] items-center justify-center px-2">
                <h3 className="text-sm font-bold text-blue-600 truncate">{`${address}@maile.uk`}</h3>
              </div>
              <Separator />
              <div className="flex flex-col py-2 flex-1">
                <nav className="grid gap-1 px-2">
                  <Link
                    to="/box/$address"
                    params={{ address }}
                    activeOptions={{ exact: true }}
                    className="flex items-center justify-start gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors text-foreground/70 hover:bg-muted hover:text-foreground [&.active]:bg-primary [&.active]:text-primary-foreground [&.active]:hover:bg-primary"
                  >
                    <InboxIcon className="h-4 w-4" />
                    Inbox
                  </Link>
                  <Link
                    to="/box/$address/webhooks"
                    params={{ address }}
                    className="flex items-center justify-start gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors text-foreground/70 hover:bg-muted hover:text-foreground [&.active]:bg-muted [&.active]:text-foreground"
                  >
                    <Webhook className="h-4 w-4" />
                    Webhooks
                  </Link>
                  <Link
                    to="/box/$address/settings"
                    params={{ address }}
                    className="flex items-center justify-start gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors text-foreground/70 hover:bg-muted hover:text-foreground [&.active]:bg-muted [&.active]:text-foreground"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                </nav>
              </div>
              <Separator />
              <div className="px-2 py-3 text-center">
                <a href="https://rumsan.com" target="_blank" rel="noopener noreferrer" className="border rounded-md p-2 flex items-center justify-center gap-2 hover:bg-muted transition-colors text-xs text-muted-foreground hover:text-foreground">
                  <span>Made with</span>
                  <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                  <span>by rumsan.com</span>
                </a>
              </div>
            </ResizablePanel>

            <ResizableHandle className="max-sm:hidden" />

            <ResizablePanel defaultSize={82}>
              <Outlet />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </main>
    </div>
  )
}
