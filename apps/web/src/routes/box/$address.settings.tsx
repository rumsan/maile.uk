import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format, formatDistanceToNowStrict } from 'date-fns'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { api } from '../../lib/api'
import type { InboxProtectionStatus } from '@maile/shared'

export const Route = createFileRoute('/box/$address/settings')({ component: InboxSettingsPage })

function InboxSettingsPage() {
  const { address } = Route.useParams()
  const fullAddress = `${address}@maile.uk`
  const queryClient = useQueryClient()
  const [password, setPassword] = useState('')

  const { data: settings } = useQuery({
    queryKey: ['inbox-settings', fullAddress],
    queryFn: () => api.getInboxSettings(fullAddress),
  })

  const setPasswordMutation = useMutation({
    mutationFn: () => api.setPassword(fullAddress, password.trim()),
    onSuccess: (result) => {
      setPassword('')
      queryClient.setQueryData<InboxProtectionStatus>(['inbox-settings', fullAddress], (current) => ({
        passwordProtected: true,
        passwordExpiresAt: result.expiresAt,
        inboxExpiryAt: current?.inboxExpiryAt ?? null,
      }))
      queryClient.invalidateQueries({ queryKey: ['inbox-settings', fullAddress] })
    },
  })

  const activeExpiry = settings?.passwordExpiresAt ?? null

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Inbox Settings</h1>
        <p className="text-sm text-muted-foreground mt-2">{fullAddress}</p>
      </div>

      <section className="rounded-xl border p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-muted p-2">
            <LockKeyhole className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <h2 className="font-semibold">Password protection</h2>
            <p className="text-sm text-muted-foreground">
              Set a password for this inbox. Visitors will need it before they can read emails.
            </p>
          </div>
        </div>

        <div className="flex gap-3 max-sm:flex-col">
          <Input
            type="password"
            placeholder="Enter a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && password.trim() && setPasswordMutation.mutate()}
            className="flex-1"
          />
          <Button
            onClick={() => setPasswordMutation.mutate()}
            disabled={setPasswordMutation.isPending || !password.trim()}
          >
            {setPasswordMutation.isPending ? 'Saving…' : settings?.passwordProtected ? 'Update password' : 'Set password'}
          </Button>
        </div>

        {activeExpiry && (
          <div className="rounded-lg border bg-muted/30 p-4 text-sm">
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4 text-green-700" />
              Password protection is active
            </div>
            <p className="mt-2 text-muted-foreground">
              Expires {formatDistanceToNowStrict(new Date(activeExpiry), { addSuffix: true })} on{' '}
              {format(new Date(activeExpiry), 'PPpp')}.
            </p>
          </div>
        )}

        {!activeExpiry && (
          <p className="text-sm text-muted-foreground">
            No active password protection is set for this inbox.
          </p>
        )}

        {setPasswordMutation.isError && (
          <p className="text-sm text-destructive">Failed to save password protection.</p>
        )}
      </section>
    </div>
  )
}
