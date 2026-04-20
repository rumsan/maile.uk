import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@workspace/ui/components/dialog'
import { Input } from '@workspace/ui/components/input'
import { Button } from '@workspace/ui/components/button'
import { api } from '../lib/api'

interface Props {
  address: string
  open: boolean
  onVerified: (token: string) => void
}

export function PasswordDialog({ address, open, onVerified }: Props) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function verify() {
    if (!password) return
    setLoading(true)
    setError('')
    try {
      const res = await api.verifyPassword(address, password)
      if (res.verified) {
        onVerified(res.token ?? '')
        setPassword('')
      } else {
        setError('Invalid password')
      }
    } catch {
      setError('Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm" >
        <DialogHeader>
          <DialogTitle>Protected inbox</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">This inbox is password protected.</p>
          <Input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && verify()}
            autoFocus
          />
          {error && <p className="text-destructive text-sm">{error}</p>}
          <Button onClick={verify} disabled={loading} className="w-full">
            {loading ? 'Verifying…' : 'Unlock'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
