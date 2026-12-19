import { ArrowRight, BookOpen } from 'lucide-react'
import { useState } from 'react'
import { ACCENT, bstyle, PALETTE } from '../lib/colors'
import { useStore } from '../lib/store'
import { cloudAvailable } from '../lib/auth'
import { AccountCard } from './Account'
import BucketManager from './BucketManager'
import { Btn, Pill, Toggle } from './ui'

const IDEAS = ['Work', 'Health', 'Home', 'Learning', 'Money', 'People', 'Creative']

export default function Onboarding() {
  const buckets = useStore((s) => s.buckets)
  const { addBucket, loadSample, finishOnboarding } = useStore.getState()
  const [sample, setSample] = useState(false)
  const ideas = IDEAS.filter((n) => !buckets.some((b) => b.name.toLowerCase() === n.toLowerCase()))
  const freeColor = (i: number) => PALETTE.filter((p) => !buckets.some((b) => b.color === p.hex))[0]?.hex ?? PALETTE[i % PALETTE.length].hex

  const start = () => {
    if (sample) loadSample()
    finishOnboarding()
  }

  return (
    <div className="titlebar-pad grid min-h-full place-items-center p-5" style={bstyle(ACCENT)}>
      <div className="w-full max-w-lg">
        <div className="card p-2.5">
          <div className="rounded-[20px] b-fill px-7 py-7">
            <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-white/20">
              <BookOpen size={22} strokeWidth={2.2} />
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight">Welcome to Daybook</h1>
            <p className="hand mt-1 opacity-95">A calm place for actions, events, thoughts and feelings.</p>
          </div>
        </div>

        {cloudAvailable && (
          <div className="mt-5 card p-2.5">
            <AccountCard />
          </div>
        )}

        <div className="mt-5 card p-6">
          <h2 className="text-base font-bold">Start with your buckets</h2>
          <p className="mt-1 mb-4 text-[13px] text-mute">
            Buckets are the few areas of life your actions belong to. Each gets a colour that follows it everywhere. Two or three is plenty, and you can change them any time.
          </p>
          {ideas.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {ideas.map((n, i) => (
                <Pill key={n} onClick={() => addBucket(n, freeColor(i))}>
                  + {n}
                </Pill>
              ))}
            </div>
          )}
          <BucketManager />

          <div className="mt-5 flex items-center justify-between gap-4 rounded-[22px] bg-well p-4">
            <div>
              <p className="text-sm font-bold">Load sample data</p>
              <p className="text-xs text-mute">Fills a week of entries so you can preview every view.</p>
            </div>
            <Toggle on={sample} onChange={setSample} label="Load sample data" />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-xs text-mute">{cloudAvailable ? 'Stays on this device unless you sign in.' : 'Everything stays on this device.'}</p>
            <Btn onClick={start} disabled={!sample && buckets.length === 0}>
              Open my journal <ArrowRight size={16} strokeWidth={2.6} />
            </Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
