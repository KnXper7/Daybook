import { BookOpen, CalendarDays, CalendarRange, HardDriveDownload, LogIn, NotebookPen, Search, Tags } from 'lucide-react'
import { cloudAvailable, useAuth } from '../lib/auth'
import { ACCENT, bstyle } from '../lib/colors'
import { monthKey, today } from '../lib/dates'
import { useStore, useUI, type View } from '../lib/store'
import { SyncStatus } from './Account'

const BOOKMARKS: { view: View; label: string; icon: typeof NotebookPen; key: string }[] = [
  { view: 'daily', label: 'Daily Log', icon: NotebookPen, key: '1' },
  { view: 'calendar', label: 'Calendar', icon: CalendarDays, key: '2' },
  { view: 'monthly', label: 'Monthly Log', icon: CalendarRange, key: '3' },
]

export default function Sidebar() {
  const { view, query, set } = useUI()
  const buckets = useStore((s) => s.buckets)
  const user = useAuth((s) => s.user)
  const go = (v: View) => set({ view: v, ...(v === 'daily' && view === 'daily' ? { date: today() } : {}), ...(v === 'monthly' && view === 'monthly' ? { month: monthKey(today()) } : {}) })

  return (
    <>
      {/* Desktop dock */}
      <aside className="titlebar-pad hidden w-60 shrink-0 flex-col gap-5 p-4 pr-0 md:flex" style={bstyle(ACCENT)}>
        <div className="flex items-center gap-2.5 px-2 pt-1">
          <span className="grid h-9 w-9 place-items-center rounded-[13px] b-fill shadow-pill">
            <BookOpen size={18} strokeWidth={2.3} />
          </span>
          <span className="text-[17px] font-extrabold tracking-tight">Daybook</span>
        </div>

        <div className="card p-2">
          <label className="flex h-10 items-center gap-2.5 rounded-full bg-well px-4">
            <Search size={16} className="shrink-0 text-mute" />
            <input
              value={query}
              onFocus={() => set({ view: 'index' })}
              onChange={(e) => set({ query: e.target.value, view: 'index' })}
              placeholder="Search index"
              aria-label="Search index"
              className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold placeholder:font-medium placeholder:text-mute"
            />
            <kbd className="text-[10px] font-bold text-mute">⌘K</kbd>
          </label>
        </div>

        <nav className="card space-y-1 p-2" aria-label="Bookmarks">
          {BOOKMARKS.map((b) => (
            <button
              key={b.view}
              onClick={() => go(b.view)}
              aria-current={view === b.view ? 'page' : undefined}
              className={`flex h-11 w-full items-center gap-3 rounded-full px-3.5 text-[13px] font-bold transition ${view === b.view ? 'b-fill shadow-pill' : 'text-ink hover:bg-well'}`}
            >
              <b.icon size={17} strokeWidth={2.2} />
              <span className="flex-1 text-left">{b.label}</span>
              <kbd className={`text-[10px] font-bold ${view === b.view ? 'opacity-80' : 'text-mute'}`}>⌘{b.key}</kbd>
            </button>
          ))}
        </nav>

        <div className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[11px] font-bold tracking-wide text-mute uppercase">Buckets</h2>
            <button onClick={() => set({ modal: 'buckets' })} className="text-[11px] font-bold b-text hover:underline">
              Manage
            </button>
          </div>
          {buckets.length === 0 ? (
            <p className="text-xs text-mute">No buckets yet.</p>
          ) : (
            <ul className="space-y-2">
              {buckets.map((b) => (
                <li key={b.id} style={bstyle(b.color)} className="flex items-center gap-2.5 text-[13px] font-semibold">
                  <span className="h-3 w-3 rounded-full b-fill" />
                  <span className="truncate">{b.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cloudAvailable && (
          <button onClick={() => set({ modal: 'backup' })} className="mt-auto flex h-11 items-center gap-2.5 rounded-full bg-white px-2 text-left shadow-pill hover:bg-well">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full b-fill text-[11px] font-extrabold">{user ? (user.name[0] ?? '?').toUpperCase() : <LogIn size={14} />}</span>
            <span className="min-w-0 flex-1 truncate text-xs font-bold">{user ? user.name : 'Sign in to sync'}</span>
            {user && (
              <span className="pr-2">
                <SyncStatus />
              </span>
            )}
          </button>
        )}
        <div className={`flex gap-2 pb-1 ${cloudAvailable ? '' : 'mt-auto'}`}>
          <button onClick={() => set({ modal: 'buckets' })} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-white text-xs font-bold shadow-pill hover:bg-well">
            <Tags size={15} /> Buckets
          </button>
          <button onClick={() => set({ modal: 'backup' })} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-white text-xs font-bold shadow-pill hover:bg-well">
            <HardDriveDownload size={15} /> Backup
          </button>
        </div>
      </aside>

      {/* Mobile dock */}
      <nav
        aria-label="Bookmarks"
        style={bstyle(ACCENT)}
        className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-between rounded-full bg-white p-1.5 shadow-soft md:hidden"
      >
        {BOOKMARKS.map((b) => (
          <button key={b.view} onClick={() => go(b.view)} aria-label={b.label} aria-current={view === b.view ? 'page' : undefined} className={`grid h-11 flex-1 place-items-center rounded-full ${view === b.view ? 'b-fill' : 'text-mute'}`}>
            <b.icon size={19} strokeWidth={2.2} />
          </button>
        ))}
        <button onClick={() => set({ view: 'index' })} aria-label="Index" className={`grid h-11 flex-1 place-items-center rounded-full ${view === 'index' ? 'b-fill' : 'text-mute'}`}>
          <Search size={19} strokeWidth={2.2} />
        </button>
        <button onClick={() => set({ modal: 'buckets' })} aria-label="Buckets" className="grid h-11 flex-1 place-items-center rounded-full text-mute">
          <Tags size={19} strokeWidth={2.2} />
        </button>
        <button onClick={() => set({ modal: 'backup' })} aria-label="Backup" className="grid h-11 flex-1 place-items-center rounded-full text-mute">
          <HardDriveDownload size={19} strokeWidth={2.2} />
        </button>
      </nav>
    </>
  )
}
