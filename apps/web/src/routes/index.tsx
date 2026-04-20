import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'

export const Route = createFileRoute('/')({ component: LandingPage })

const RECENT_KEY = 'maile_recent'

function LandingPage() {
  const [address, setAddress] = useState('')
  const [recent, setRecent] = useState<string[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]'))
    } catch {}
  }, [])

  function go(addr: string) {
    const clean = addr.trim().toLowerCase()
    if (!clean) return
    const inbox = clean.includes('@') ? clean.split('@')[0] : clean
    navigate({ to: '/box/$address', params: { address: inbox } })
  }

  const examples = ['santosh', 'muse', 'baal', 'chatty', 'contact']

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-6">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">maile</h1>
        <p className="text-muted-foreground mt-2">Disposable email addresses for developers.</p>
      </div>

      <div className="flex gap-2 w-full max-w-md">
        <Input
          placeholder="Enter Mailbox… (without @maile.uk)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && go(address)}
          className="flex-1"
        />
        <Button onClick={() => go(address)}>Open</Button>
      </div>

      {recent.length > 0 && (
        <div className="w-full max-w-md">
          <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Recent</p>
          <div className="flex flex-wrap gap-2">
            {recent.map((addr) => (
              <button
                key={addr}
                onClick={() => go(addr)}
                className="text-sm text-primary hover:underline"
              >
                {addr}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="w-full max-w-md">
        <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Examples</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((name) => (
            <button
              key={name}
              onClick={() => go(`${name}@maile.uk`)}
              className="text-sm border rounded-full px-3 py-1 hover:bg-muted transition-colors"
            >
              {name}@maile.uk
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center max-w-md">
        maile.uk is a temporary and disposable email mailbox. It is open and accessible to
        anyone. <strong>Do NOT send secrets or sensitive data.</strong>
      </p>
    </div>
  )
}
