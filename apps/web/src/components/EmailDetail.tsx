import { useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { ArrowLeft, MoreVertical, Trash } from "lucide-react"
import { useEffect, useState } from "react"
import { api } from "../lib/api"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import { ScrollArea } from "@workspace/ui/components/scroll-area"
import { Switch } from "@workspace/ui/components/switch"
import type { PaginatedEmails } from "@maile/shared"

interface Props {
  address: string
  emailId: string | null
  chimeEnabled: boolean
  onChimeChange: (v: boolean) => void
  onBack?: () => void
}

function getInitials(from: string): string {
  return from.substring(0, 2).toUpperCase() || "RS"
}

function getAvatarColor(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const r = Math.min(255, ((hash >> 16) & 0xff) + 180)
  const g = Math.min(255, ((hash >> 8) & 0xff) + 180)
  const b = Math.min(255, (hash & 0xff) + 180)
  return `rgb(${r}, ${g}, ${b})`
}

function addNewWindowToLinks(html: string): string {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, "text/html")
  const links = doc.querySelectorAll("a")

  links.forEach((link) => {
    link.setAttribute("target", "_blank")
    link.setAttribute("rel", "noopener noreferrer")
  })

  return doc.documentElement.outerHTML
}

export function EmailDetail({
  address,
  emailId,
  chimeEnabled,
  onChimeChange,
  onBack,
}: Props) {
  const queryClient = useQueryClient()
  const [bodyContent, setBodyContent] = useState<string | null>(null)

  const { data: email, isLoading } = useQuery({
    queryKey: ["email", address, emailId],
    queryFn: () => api.getEmail(address, emailId!),
    enabled: !!emailId,
  })

  useEffect(() => {
    if (!email) return

    queryClient.setQueryData<PaginatedEmails>(["inbox", address], (current) => {
      if (!current) return current
      return {
        ...current,
        emails: current.emails.map((entry) =>
          entry.id === email.id ? { ...entry, read: true } : entry
        ),
      }
    })
  }, [address, email, queryClient])

  useEffect(() => {
    if (!email) return
    setBodyContent(null)
    const url = email.htmlUrl || email.textUrl
    if (!url) return

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`)
        return res.text()
      })
      .then((text) => {
        if (email.htmlUrl) {
          setBodyContent(addNewWindowToLinks(text))
        } else {
          const escaped = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
          const textHtml = `<html><body style="margin:0;padding:16px;font-family:sans-serif;font-size:14px;white-space:pre-wrap;word-break:break-word">${escaped}</body></html>`
          setBodyContent(addNewWindowToLinks(textHtml))
        }
      })
      .catch(() =>
        setBodyContent(
          '<html><body style="padding:16px;color:#666">Failed to load email content.</body></html>'
        )
      )
  }, [email?.id, email?.htmlUrl, email?.textUrl])

  async function handleDelete() {
    if (!emailId) return
    await api.deleteEmail(address, emailId)
    queryClient.invalidateQueries({ queryKey: ["inbox", address] })
    queryClient.removeQueries({ queryKey: ["email", address, emailId] })
  }

  if (!emailId) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex flex-1 flex-col items-center justify-center p-10 text-center text-muted-foreground">
          <p>Send mail to this address</p>
          <p className="mt-1 font-semibold text-foreground">{address}</p>
        </div>
        <Separator />
        <Footer chimeEnabled={chimeEnabled} onChimeChange={onChimeChange} />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-4 p-8">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!email) return null

  const initials = getInitials(email.fromAddress)
  const avatarColor = getAvatarColor(initials)

  return (
    <div className="flex h-full flex-col">
      {/* Mobile back button */}
      {onBack && (
        <>
          <div className="flex items-center px-2 py-1">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back</span>
            </Button>
            <div className="ml-auto text-xs text-muted-foreground">
              {format(new Date(email.receivedAt), "PPpp")}
            </div>
            <Separator orientation="vertical" className="mx-2" />
            <Button variant="ghost" size="icon" onClick={handleDelete}>
              <Trash className="h-4 w-4" />
            </Button>
          </div>
          <Separator />
        </>
      )}

      {/* Header */}
      <div className="flex items-start p-4">
        <div className="flex items-start gap-4 text-sm">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
            style={{ backgroundColor: avatarColor }}
          >
            {initials}
          </div>
          <div className="grid gap-1">
            <div className="font-semibold">{email.fromAddress}</div>
            <div className="line-clamp-1 text-xs text-muted-foreground">
              {email.subject || "(no subject)"}
            </div>
          </div>
        </div>
        {!onBack && (
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <div className="text-xs text-muted-foreground">
              {format(new Date(email.receivedAt), "PPpp")}
            </div>
            <Separator orientation="vertical" className="h-4" />
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleDelete}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <Separator />

      {/* Content */}
      <ScrollArea className="flex-1">
        {email.htmlUrl || email.textUrl ? (
          bodyContent === null ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
          ) : (
            <iframe
              srcDoc={bodyContent}
              sandbox="allow-same-origin allow-popups"
              title="Email content"
              className="h-full w-full border-0"
            />
          )
        ) : (
          <div className="p-6 text-sm text-muted-foreground">No content</div>
        )}
      </ScrollArea>

      {email.attachments?.length > 0 && (
        <div className="border-t px-6 py-3">
          <p className="mb-2 text-xs text-muted-foreground">Attachments</p>
          <div className="flex flex-wrap gap-2">
            {email.attachments.map((a, i) => (
              <span key={i} className="rounded border px-2 py-1 text-xs">
                {a.filename} ({(a.size / 1024).toFixed(1)} KB)
              </span>
            ))}
          </div>
        </div>
      )}

      <Separator />
      <Footer chimeEnabled={chimeEnabled} onChimeChange={onChimeChange} />
    </div>
  )
}

function Footer({
  chimeEnabled,
  onChimeChange,
}: {
  chimeEnabled: boolean
  onChimeChange: (v: boolean) => void
}) {
  return (
    <div className="flex h-8 items-center justify-between px-2">
      <div className="flex items-center space-x-2">
        <Switch
          id="chime"
          checked={chimeEnabled}
          onCheckedChange={onChimeChange}
        />
        <label
          htmlFor="chime"
          className="cursor-pointer text-xs text-muted-foreground"
        >
          Play Chime
        </label>
      </div>
      <div
        className="text-right text-muted-foreground"
        style={{ fontSize: "0.7rem" }}
      >
        © 2024 Maile.uk. All rights reserved.
      </div>
    </div>
  )
}
