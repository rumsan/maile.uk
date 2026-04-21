import { formatDistanceToNow } from "date-fns"
import { ScrollArea } from "@workspace/ui/components/scroll-area"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import type { Email } from "@maile/shared"

interface Props {
  emails: Email[]
  selectedId: string | null
  onSelect: (id: string) => void
  isLoading: boolean
}

export function EmailList({ emails, selectedId, onSelect, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="flex-1 space-y-3 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-md" />
        ))}
      </div>
    )
  }

  if (!emails.length) {
    return (
      <div className="flex flex-1 items-center justify-center p-4 text-sm text-muted-foreground">
        No emails yet
      </div>
    )
  }

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="flex flex-col gap-2 p-4 pt-2">
        {emails.map((email) => (
          <button
            key={email.id}
            onClick={() => onSelect(email.id)}
            className={cn(
              "flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent",
              selectedId === email.id && "bg-muted"
            )}
          >
            <div className="flex w-full flex-col gap-1">
              <div className="flex items-center">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "max-w-[160px] truncate",
                      !email.read && "font-semibold"
                    )}
                  >
                    {email.fromAddress}
                  </div>
                  {!email.read && (
                    <span className="flex h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                  )}
                </div>
                <div
                  className={cn(
                    "ml-auto shrink-0 text-xs",
                    selectedId === email.id
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {formatDistanceToNow(new Date(email.receivedAt), {
                    addSuffix: true,
                  })}
                </div>
              </div>
              <div className="text-xs font-medium">
                {email.subject || "(no subject)"}
              </div>
            </div>
          </button>
        ))}
      </div>
    </ScrollArea>
  )
}
