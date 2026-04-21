import { createFileRoute, useNavigate, Link } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Inbox, SearchIcon, Heart, BookOpen } from "lucide-react"

export const Route = createFileRoute("/")({ component: LandingPage })

const RECENT_KEY = "maile_recent"

function LandingPage() {
  const [address, setAddress] = useState("")
  const [recent, setRecent] = useState<string[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"))
    } catch {}
  }, [])

  function go(addr: string) {
    const clean = addr.trim().toLowerCase()
    if (!clean) return
    const inbox = clean.includes("@") ? clean.split("@")[0] : clean
    const updated = [inbox, ...recent.filter((a) => a !== inbox)].slice(0, 5)
    setRecent(updated)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated))
    } catch {}
    navigate({ to: "/box/$address", params: { address: inbox } })
  }

  return (
    <div className="relative overflow-hidden">
      <div className="py-24 lg:py-32">
        <div className="text-center">
          <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-6xl">
            <span style={{ fontFamily: "'Amita', cursive" }}><span className="text-red-600">m</span>aile</span>
          </h1>
          <p className="mt-3 text-xl text-muted-foreground">
            Disposable email addresses for developers.
          </p>

          <div className="relative mx-auto mt-7 max-w-xl sm:mt-12">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                go(address)
              }}
            >
              <div className="relative z-10 flex space-x-3 rounded-lg border bg-background p-3 shadow-lg">
                <div className="flex-[1_0_0%]">
                  <label htmlFor="mailbox" className="sr-only">
                    Enter Mailbox...
                  </label>
                  <Input
                    id="mailbox"
                    className="h-full"
                    placeholder="Enter Mailbox...  (without @maile.uk)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <div className="flex-[0_0_auto]">
                  <Button size="icon" type="submit">
                    <SearchIcon />
                  </Button>
                </div>
              </div>
            </form>

            {/* Orange SVG decoration */}
            <div className="absolute end-0 top-0 hidden translate-x-10 -translate-y-12 md:block">
              <svg
                className="h-auto w-16 text-orange-500"
                width={121}
                height={135}
                viewBox="0 0 121 135"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 16.4754C11.7688 27.4499 21.2452 57.3224 5 89.0164"
                  stroke="currentColor"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <path
                  d="M33.6761 112.104C44.6984 98.1239 74.2618 57.6776 83.4821 5"
                  stroke="currentColor"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <path
                  d="M50.5525 130C68.2064 127.495 110.731 117.541 116 78.0874"
                  stroke="currentColor"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Cyan SVG decoration */}
            <div className="absolute start-0 bottom-0 hidden -translate-x-32 translate-y-10 md:block">
              <svg
                className="h-auto w-40 text-cyan-500"
                width={347}
                height={188}
                viewBox="0 0 347 188"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 82.4591C54.7956 92.8751 30.9771 162.782 68.2065 181.385C112.642 203.59 127.943 78.57 122.161 25.5053C120.504 2.2376 93.4028 -8.11128 89.7468 25.5053C85.8633 61.2125 130.186 199.678 180.982 146.248L214.898 107.02C224.322 95.4118 242.9 79.2851 258.6 107.02C274.299 134.754 299.315 125.589 309.861 117.539L343 93.4426"
                  stroke="currentColor"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Recent mailboxes */}
          {recent.length > 0 && (
            <div className="fixed right-0 bottom-40 left-0 flex flex-wrap justify-center gap-4 text-gray-500">
              {recent.map((box) => (
                <Button variant="outline" key={box} onClick={() => go(box)}>
                  <Inbox className="mr-2 h-auto w-3 flex-shrink-0" />
                  {`${box}@maile.uk`}
                </Button>
              ))}
            </div>
          )}

          {/* Disclaimer */}
          <div className="fixed right-0 bottom-24 left-0 mx-auto px-4 text-center text-xs text-gray-500">
            Maile.uk is temporary and disposable email mailbox. It is open and
            can be accessed by anyone. Please DO NOT send any secrets or
            sensitive data. <br />
            By checking mailbox, you agree our&nbsp;
            <Link to="/terms" className="underline">
              Terms and Conditions
            </Link>
          </div>

          {/* Footer */}
          <div className="fixed right-0 bottom-0 left-0 py-4 pb-5 text-center">
            <div className="flex items-center justify-center gap-3">
              <a
                href="https://docs.maile.uk"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-md border p-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Docs</span>
              </a>
              <a
                href="https://rumsan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border p-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <span>Made with</span>
                <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                <span>by rumsan.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
