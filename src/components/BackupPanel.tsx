import { CalendarDays, Check, Copy, Download, Link2, RotateCcw, Sparkles, Upload } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../lib/auth'
import { exportICS, exportJSON, importJSON } from '../lib/backup'
import { ACCENT, bstyle } from '../lib/colors'
import { useStore } from '../lib/store'
import { AccountCard } from './Account'
import { Btn } from './ui'

function Row({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[22px] bg-well p-4">
      <div className="min-w-0">
        <p className="text-sm font-bold">{title}</p>
        <p className="text-xs text-mute">{body}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export default function BackupPanel({ onDone }: { onDone: () => void }) {
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>()
  const [confirmReset, setConfirmReset] = useState(false)
  const count = useStore((s) => s.entries.length)
  const { loadSample, reset } = useStore.getState()
  const signedIn = useAuth((s) => !!s.user)
  const feedUrl = useAuth((s) => s.feedUrl)
  const enableFeed = useAuth((s) => s.enableFeed)
  const [copied, setCopied] = useState(false)

  const run = async (fn: () => Promise<void>, ok: string) => {
    try {
      await fn()
      setMsg({ ok: true, text: ok })
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) })
    }
  }

  return (
    <div className="space-y-3" style={bstyle(ACCENT)}>
      <AccountCard />
      <p className="px-1 text-[13px] text-mute">
        {signedIn ? `Your journal (${count} entries) is saved on this device and synced to your account.` : `Your journal lives only on this device (${count} entries). Export a copy now and then.`}
      </p>
      <Row title="Export backup" body="Saves everything as one JSON file.">
        <Btn onClick={() => run(exportJSON, 'Backup exported.')}>
          <Download size={15} strokeWidth={2.4} /> Export
        </Btn>
      </Row>
      <Row title="Import backup" body="Replaces the current journal with a backup file.">
        <Btn variant="soft" onClick={() => file.current?.click()}>
          <Upload size={15} strokeWidth={2.4} /> Import
        </Btn>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) run(() => importJSON(f), 'Backup restored.')
          }}
        />
      </Row>
      <div className="rounded-[22px] bg-well p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold">Google Calendar</p>
            <p className="text-xs text-mute">
              {feedUrl
                ? 'Paste this link into Google Calendar → Other calendars → From URL. Google refreshes it a few times a day.'
                : signedIn
                  ? 'Create a private link that Google Calendar can subscribe to.'
                  : 'Download your events to import by hand. Sign in above for a link that stays up to date.'}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {signedIn && !feedUrl && (
              <Btn onClick={enableFeed}>
                <Link2 size={15} strokeWidth={2.4} /> Create link
              </Btn>
            )}
            <Btn variant="ghost" onClick={() => run(exportICS, 'Calendar file downloaded.')}>
              <CalendarDays size={15} strokeWidth={2.4} /> .ics
            </Btn>
          </div>
        </div>
        {feedUrl && (
          <div className="mt-3 flex items-center gap-2 rounded-full bg-white py-1 pr-1 pl-4">
            <input readOnly value={feedUrl} aria-label="Calendar feed link" onFocus={(e) => e.target.select()} className="min-w-0 flex-1 truncate bg-transparent text-xs font-medium text-mute" />
            <button
              onClick={() => navigator.clipboard.writeText(feedUrl).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full b-fill px-3.5 text-xs font-bold"
            >
              {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </div>
      <Row title="Sample data" body="Adds example entries around today, next to your own.">
        <Btn variant="ghost" onClick={() => run(async () => loadSample(), 'Sample data added.')}>
          <Sparkles size={15} strokeWidth={2.4} /> Load
        </Btn>
      </Row>
      <Row title="Start over" body={signedIn ? "Erases everything here and in your account. Can't be undone." : "Erases everything on this device. Can't be undone."}>
        {confirmReset ? (
          <Btn
            variant="danger"
            onClick={() => {
              reset()
              onDone()
            }}
          >
            Erase everything
          </Btn>
        ) : (
          <Btn variant="ghost" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} strokeWidth={2.4} /> Reset
          </Btn>
        )}
      </Row>
      {msg && (
        <p role="status" className={`px-1 text-xs font-bold ${msg.ok ? 'text-[#3fae82]' : 'text-[#d85c5c]'}`}>
          {msg.text}
        </p>
      )}
    </div>
  )
}
