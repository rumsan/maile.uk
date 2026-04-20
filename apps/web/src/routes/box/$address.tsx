import { createFileRoute, Outlet, Link, useParams } from '@tanstack/react-router'
import { Mail, Webhook } from 'lucide-react'

export const Route = createFileRoute('/box/$address')({
  component: BoxLayout,
})

function BoxLayout() {
  const { address } = useParams({ from: '/box/$address' })

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-52 border-r flex flex-col shrink-0">
        <div className="p-4 border-b">
          <Link to="/" className="text-lg font-bold">maile</Link>
        </div>
        <div className="p-3 text-xs text-muted-foreground truncate">{address}@maile.uk</div>
        <nav className="flex flex-col gap-1 px-2">
          <Link
            to="/box/$address"
            params={{ address }}
            activeOptions={{ exact: true }}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-muted [&.active]:bg-muted [&.active]:font-medium"
          >
            <Mail className="w-4 h-4" />
            Inbox
          </Link>
          <Link
            to="/box/$address/webhooks"
            params={{ address }}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-muted [&.active]:bg-muted [&.active]:font-medium"
          >
            <Webhook className="w-4 h-4" />
            Webhooks
          </Link>
        </nav>
      </aside>
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  )
}
