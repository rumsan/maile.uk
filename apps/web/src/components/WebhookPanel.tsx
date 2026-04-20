import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@workspace/ui/components/tabs'
import { Input } from '@workspace/ui/components/input'
import { Button } from '@workspace/ui/components/button'
import { Switch } from '@workspace/ui/components/switch'
import { Separator } from '@workspace/ui/components/separator'
import { api } from '../lib/api'
import {
  getLocalWebhooks,
  addLocalWebhook,
  removeLocalWebhook,
  testLocalWebhook,
} from '../lib/local-webhooks'
import type { LocalWebhookEntry } from '@maile/shared'

interface Props {
  address: string
}

const SAMPLE_PAYLOAD = (address: string) =>
  JSON.stringify(
    {
      id: 'abc123',
      from: 'sender@example.com',
      to: address,
      subject: 'Hello from maile.uk',
      receivedAt: Date.now(),
      inbox: address,
    },
    null,
    2,
  )

export function WebhookPanel({ address }: Props) {
  return (
    <Tabs defaultValue="local">
      <TabsList>
        <TabsTrigger value="local">Local</TabsTrigger>
        <TabsTrigger value="remote">Remote</TabsTrigger>
      </TabsList>
      <TabsContent value="local" className="mt-4">
        <LocalWebhooks address={address} />
      </TabsContent>
      <TabsContent value="remote" className="mt-4">
        <RemoteWebhooks address={address} />
      </TabsContent>
    </Tabs>
  )
}

function LocalWebhooks({ address }: { address: string }) {
  const [webhooks, setWebhooks] = useState<LocalWebhookEntry[]>([])
  const [url, setUrl] = useState('')
  const [label, setLabel] = useState('')
  const [testStatus, setTestStatus] = useState<Record<string, 'ok' | 'fail'>>({})

  useEffect(() => {
    setWebhooks(getLocalWebhooks(address))
  }, [address])

  function add() {
    if (!url.trim()) return
    const entry = addLocalWebhook(address, url.trim(), label.trim() || undefined)
    setWebhooks((prev) => [...prev, entry])
    setUrl('')
    setLabel('')
  }

  function remove(id: string) {
    removeLocalWebhook(address, id)
    setWebhooks((prev) => prev.filter((w) => w.id !== id))
  }

  async function test(webhook: LocalWebhookEntry) {
    const ok = await testLocalWebhook(webhook.url, address)
    setTestStatus((s) => ({ ...s, [webhook.id]: ok ? 'ok' : 'fail' }))
  }

  return (
    <div className="space-y-6">
      <WebhookForm url={url} label={label} onUrl={setUrl} onLabel={setLabel} onAdd={add} />

      {webhooks.map((w) => (
        <WebhookRow
          key={w.id}
          url={w.url}
          label={w.label}
          testStatus={testStatus[w.id]}
          onTest={() => test(w)}
          onRemove={() => remove(w.id)}
        />
      ))}

      <WebhookDocs address={address} note="Fired client-side when new mail arrives via SSE. Use ngrok or similar to test locally." />
    </div>
  )
}

function RemoteWebhooks({ address }: { address: string }) {
  const queryClient = useQueryClient()
  const [url, setUrl] = useState('')
  const [label, setLabel] = useState('')

  const { data: webhooks = [] } = useQuery({
    queryKey: ['webhooks', address],
    queryFn: () => api.listRemoteWebhooks(address),
  })

  const addMutation = useMutation({
    mutationFn: () => api.addRemoteWebhook(address, url.trim(), label.trim() || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhooks', address] })
      setUrl('')
      setLabel('')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      api.toggleRemoteWebhook(address, id, enabled),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['webhooks', address] }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteRemoteWebhook(address, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['webhooks', address] }),
  })

  return (
    <div className="space-y-6">
      <WebhookForm
        url={url}
        label={label}
        onUrl={setUrl}
        onLabel={setLabel}
        onAdd={() => addMutation.mutate()}
        loading={addMutation.isPending}
      />

      {webhooks.map((w) => (
        <div key={w.id} className="flex items-center gap-3 border rounded-lg p-3">
          <div className="flex-1 min-w-0">
            <div className="font-mono text-sm truncate">{w.url}</div>
            {w.label && <div className="text-xs text-muted-foreground">{w.label}</div>}
          </div>
          <Switch
            checked={w.enabled}
            onCheckedChange={(enabled) => toggleMutation.mutate({ id: w.id, enabled })}
            title={w.enabled ? 'Disable' : 'Enable'}
          />
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={() => deleteMutation.mutate(w.id)}
          >
            Remove
          </Button>
        </div>
      ))}

      <WebhookDocs address={address} note="Fired server-side immediately when email arrives. Works even when the browser is closed." />
    </div>
  )
}

function WebhookForm({
  url, label, onUrl, onLabel, onAdd, loading,
}: {
  url: string; label: string; onUrl: (v: string) => void
  onLabel: (v: string) => void; onAdd: () => void; loading?: boolean
}) {
  return (
    <div className="flex gap-2">
      <Input placeholder="Webhook URL" value={url} onChange={(e) => onUrl(e.target.value)} className="flex-1" />
      <Input placeholder="Label (optional)" value={label} onChange={(e) => onLabel(e.target.value)} className="w-40" />
      <Button onClick={onAdd} disabled={loading || !url.trim()}>Add</Button>
    </div>
  )
}

function WebhookRow({
  url, label, testStatus, onTest, onRemove,
}: {
  url: string; label?: string; testStatus?: 'ok' | 'fail'
  onTest: () => void; onRemove: () => void
}) {
  return (
    <div className="flex items-center gap-3 border rounded-lg p-3">
      <div className="flex-1 min-w-0">
        <div className="font-mono text-sm truncate">{url}</div>
        {label && <div className="text-xs text-muted-foreground">{label}</div>}
      </div>
      <Button size="sm" variant="outline" onClick={onTest}>
        {testStatus === 'ok' ? '✓ OK' : testStatus === 'fail' ? '✗ Failed' : 'Test'}
      </Button>
      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={onRemove}>
        Remove
      </Button>
    </div>
  )
}

function WebhookDocs({ address, note }: { address: string; note: string }) {
  return (
    <div className="border rounded-lg p-4 bg-muted/30 space-y-3">
      <Separator />
      <h3 className="font-medium text-sm">Webhook payload</h3>
      <pre className="text-xs overflow-auto bg-background border rounded p-3">
        {SAMPLE_PAYLOAD(address)}
      </pre>
      <div className="text-xs text-muted-foreground space-y-1">
        <p><strong>id</strong> — unique email ID</p>
        <p><strong>from</strong> — sender email address</p>
        <p><strong>to</strong> — recipient (inbox) address</p>
        <p><strong>subject</strong> — email subject line</p>
        <p><strong>receivedAt</strong> — Unix timestamp in milliseconds</p>
        <p><strong>inbox</strong> — inbox address (same as to)</p>
        <p className="mt-2 italic">{note}</p>
      </div>
    </div>
  )
}
