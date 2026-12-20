import { Check, CloudOff, LoaderCircle, LogOut, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { cloudAvailable, cloudConfigured, useAuth } from '../lib/auth'
import { ACCENT, bstyle } from '../lib/colors'
import { Btn, Modal } from './ui'

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" />
      <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.7 24c0-1.6.3-3.1.8-4.6l-7.9-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

export function SyncStatus() {
  const { sync } = useAuth()
  if (sync === 'saving')
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-mute">
        <LoaderCircle size={12} className="animate-spin" /> Saving…
      </span>
    )
  if (sync === 'error')
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#d85c5c]">
        <TriangleAlert size={12} /> Not synced
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3fae82]">
      <Check size={12} strokeWidth={3} /> Synced
    </span>
  )
}

export function GoogleButton({ className = '' }: { className?: string }) {
  const { ready, signIn } = useAuth()
  return (
    <button
      onClick={signIn}
      disabled={!ready}
      className={`inline-flex h-10 items-center justify-center gap-2.5 rounded-full bg-white px-5 text-[13px] font-bold shadow-pill transition hover:bg-well disabled:opacity-50 ${className}`}
    >
      <GoogleMark /> Continue with Google
    </button>
  )
}

/** Tucked behind a link so the default view stays one button. */
function EmailForm() {
  const signInEmail = useAuth((s) => s.signInEmail)
  const [open, setOpen] = useState(false)
  const [create, setCreate] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="mt-2 text-xs font-bold b-text hover:underline">
        Use email and password instead
      </button>
    )
  const field = 'h-10 min-w-0 flex-1 rounded-full bg-white px-4 text-[13px] font-medium placeholder:text-mute'
  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        await signInEmail(email.trim(), password, create)
        setBusy(false)
      }}
    >
      <div className="flex flex-wrap gap-2">
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" className={field} />
        <input
          type="password"
          required
          minLength={6}
          autoComplete={create ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          className={field}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => setCreate((c) => !c)} className="text-xs font-bold b-text hover:underline">
          {create ? 'I already have an account' : 'Create an account'}
        </button>
        <Btn type="submit" disabled={busy || !email || password.length < 6}>
          {create ? 'Create account' : 'Sign in'}
        </Btn>
      </div>
    </form>
  )
}

/** Sign-in / account row for the Backup panel and onboarding. */
export function AccountCard() {
  const { user, error, signOut } = useAuth()

  if (!cloudAvailable)
    return (
      <div className="flex items-center gap-3 rounded-[22px] bg-well p-4">
        <CloudOff size={18} className="shrink-0 text-mute" />
        <p className="text-xs text-mute">
          {cloudConfigured
            ? 'Cloud sync is available in the web version. This desktop app keeps your journal on this Mac.'
            : 'Cloud sync is off. Add your Firebase config to src/firebase.config.ts to turn on Google sign-in.'}
        </p>
      </div>
    )

  return (
    <div style={bstyle(ACCENT)} className="rounded-[22px] b-soft p-4">
      {user ? (
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full b-fill text-sm font-extrabold">{(user.name[0] ?? '?').toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-mute">{user.email}</p>
          </div>
          <SyncStatus />
          <button onClick={signOut} aria-label="Sign out" title="Sign out" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-mute hover:bg-white hover:text-ink">
            <LogOut size={16} />
          </button>
        </div>
      ) : (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold">Sync across devices</p>
              <p className="text-xs text-mute">Sign in to keep one journal everywhere.</p>
            </div>
            <GoogleButton />
          </div>
          <EmailForm />
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-xs font-semibold text-[#d85c5c]">
          {error}
        </p>
      )}
    </div>
  )
}

/** Shown once, when a device with its own journal signs in to an account that already has one. */
export function ConflictModal() {
  const { conflict, resolveConflict, signOut } = useAuth()
  return (
    <Modal open={conflict} onClose={signOut} title="Two journals found">
      <div style={bstyle(ACCENT)} className="space-y-4">
        <p className="text-[13px] text-mute">
          This device already has a journal, and so does your account. Pick the one to keep. The other is replaced and can't be recovered, so export a backup first if you're unsure.
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Btn variant="ghost" onClick={() => resolveConflict('device')}>
            Keep this device's
          </Btn>
          <Btn onClick={() => resolveConflict('cloud')}>Use my account's</Btn>
        </div>
        <p className="text-xs text-mute">Closing this signs you out and changes nothing.</p>
      </div>
    </Modal>
  )
}
