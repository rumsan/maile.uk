import { useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { Skeleton } from '@workspace/ui/components/skeleton'
import { Button } from '@workspace/ui/components/button'

interface Props {
  address: string
  emailId: string
}

export function EmailDetail({ address, emailId }: Props) {
  const queryClient = useQueryClient()

  const { data: email, isLoading } = useQuery({
    queryKey: ['email', address, emailId],
    queryFn: () => api.getEmail(address, emailId),
  })

  async function handleDelete() {
    await api.deleteEmail(address, emailId)
    queryClient.invalidateQueries({ queryKey: ['inbox', address] })
    queryClient.removeQueries({ queryKey: ['email', address, emailId] })
  }

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!email) return null

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold truncate">{email.subject || '(no subject)'}</h2>
          <div className="text-sm text-muted-foreground mt-1">
            <span>From: {email.fromAddress}</span>
            <span className="mx-2">·</span>
            <span>{format(new Date(email.receivedAt), 'MMM d, yyyy, h:mm a')}</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={handleDelete} title="Delete email">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto">
        {email.htmlUrl ? (
          <iframe
            src={email.htmlUrl}
            sandbox="allow-same-origin"
            title="Email content"
            className="w-full h-full border-0"
          />
        ) : email.textUrl ? (
          <iframe
            src={email.textUrl}
            sandbox="allow-same-origin"
            title="Email content"
            className="w-full h-full border-0"
          />
        ) : (
          <div className="p-6 text-sm text-muted-foreground">No content</div>
        )}
      </div>

      {email.attachments?.length > 0 && (
        <div className="px-6 py-3 border-t">
          <p className="text-xs text-muted-foreground mb-2">Attachments</p>
          <div className="flex flex-wrap gap-2">
            {email.attachments.map((a, i) => (
              <span key={i} className="text-xs border rounded px-2 py-1">
                {a.filename} ({(a.size / 1024).toFixed(1)} KB)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
