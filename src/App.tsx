import { useEffect } from 'react'
import { ConflictModal } from './components/Account'
import BackupPanel from './components/BackupPanel'
import FocusMode from './components/FocusMode'
import WeeklyReview from './components/WeeklyReview'
import BucketManager from './components/BucketManager'
import Onboarding from './components/Onboarding'
import Sidebar from './components/Sidebar'
import { Modal } from './components/ui'
import { startCloud } from './lib/auth'
import { useStore, useUI, type View } from './lib/store'
import CalendarView from './views/CalendarView'
import DailyLog from './views/DailyLog'
import IndexView from './views/IndexView'
import MonthlyLog from './views/MonthlyLog'

const KEYS: Record<string, View> = { '1': 'daily', '2': 'calendar', '3': 'monthly', k: 'index' }

export default function App() {
  const onboarded = useStore((s) => s.onboarded)
  const view = useUI((s) => s.view)
  const modal = useUI((s) => s.modal)
  const set = useUI((s) => s.set)

  useEffect(() => void startCloud(), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '.') {
        e.preventDefault()
        return set({ focus: !useUI.getState().focus })
      }
      const v = (e.metaKey || e.ctrlKey) && KEYS[e.key.toLowerCase()]
      if (!v) return
      e.preventDefault()
      set({ view: v })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [set])

  return (
    <>
      <div className="drag-strip" data-tauri-drag-region />
      <ConflictModal />
      {!onboarded ? (
        <Onboarding />
      ) : (
        <div className="flex h-full">
          <Sidebar />
          <main className="titlebar-pad min-w-0 flex-1 overflow-y-auto px-4 pt-6 pb-28 md:px-8 md:pb-10">
            {view === 'daily' && <DailyLog />}
            {view === 'calendar' && <CalendarView />}
            {view === 'monthly' && <MonthlyLog />}
            {view === 'index' && <IndexView />}
          </main>
          <Modal open={modal === 'buckets'} onClose={() => set({ modal: null })} title="Task buckets">
            <BucketManager />
          </Modal>
          <Modal open={modal === 'backup'} onClose={() => set({ modal: null })} title="Backup & sync" wide>
            <BackupPanel onDone={() => set({ modal: null })} />
          </Modal>
          <Modal open={modal === 'review'} onClose={() => set({ modal: null })} title="Weekly review" wide>
            <WeeklyReview />
          </Modal>
          <FocusMode />
        </div>
      )}
    </>
  )
}
