import { createFileRoute } from '@tanstack/react-router'
import { WebhookPanel } from '../../components/WebhookPanel'

export const Route = createFileRoute('/box/$address/webhooks')({ component: WebhooksPage })

function WebhooksPage() {
  const { address } = Route.useParams()
  const fullAddress = `${address}@maile.uk`
  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Webhooks</h1>
      <p className="text-sm text-muted-foreground mb-8">{fullAddress}</p>
      <WebhookPanel address={fullAddress} />
    </div>
  )
}
