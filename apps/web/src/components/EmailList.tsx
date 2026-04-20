import { formatDistanceToNow } from 'date-fns'
import { Skeleton } from '@workspace/ui/components/skeleton'
import type { Email } from '@maile/shared'

interface Props {
  emails: Email[]
  selectedId: string | null
  onSelect: (id: string) => void
  isLoading: boolean
}

export function EmailList({ emails, selectedId, onSelect, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="p-4 space-y-3 flex-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-md" />
        ))}
      </div>
    )
  }

  if (!emails.length) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground p-4">
        No emails yet
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto">
      {emails.map((email) => (
        <button
          key={email.id}
          onClick={() => onSelect(email.id)}
          className={`w-full text-left px-4 py-3 border-b hover:bg-muted/50 transition-colors ${
            selectedId === email.id ? 'bg-muted' : ''
          }`}
        >
          <div className={`text-sm truncate ${!email.read ? 'font-semibold' : ''}`}>
            {email.fromAddress}
          </div>
          <div className={`text-sm truncate ${!email.read ? 'font-medium' : 'text-muted-foreground'}`}>
            {email.subject || '(no subject)'}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {formatDistanceToNow(new Date(email.receivedAt), { addSuffix: true })}
          </div>
        </button>
      ))}
    </div>
  )
}
