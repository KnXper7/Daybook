import { initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { doc, getDoc, getFirestore, onSnapshot, setDoc } from 'firebase/firestore'
import { getStorage, ref as fileRef, uploadString } from 'firebase/storage'
import { firebaseConfig } from '../firebase.config'
import { useAuth } from './auth'
import { buildICS } from './ics'
import { emptyData, snapshot, useStore } from './store'
import type { Data } from './types'

/**
 * Whole-journal sync: one Firestore document per person at users/{uid}/journal/main,
 * holding the journal as a JSON string. Last write wins.
 *
 * `link` remembers which account this device is synced with and the revision it last saw,
 * so offline edits are pushed (not overwritten) when the cloud copy hasn't moved on.
 */
const LINK_KEY = 'daybook.sync'
type Link = { uid: string; rev: number }
type Remote = { json: string; updatedAt: number }

const readLink = (): Link | null => {
  try {
    return JSON.parse(localStorage.getItem(LINK_KEY) ?? 'null')
  } catch {
    return null
  }
}
const writeLink = (link: Link) => localStorage.setItem(LINK_KEY, JSON.stringify(link))
const localJson = () => JSON.stringify(snapshot())
const isEmpty = (d: Data) => !d.entries.length && !d.buckets.length && !d.monthPlan.length && !d.habits.length && !Object.keys(d.timeline).length

const message = (e: unknown) => {
  const code = (e as { code?: string })?.code ?? ''
  if (code === 'storage/unauthorized' || code === 'storage/unknown' || code === 'storage/bucket-not-found')
    return 'The calendar feed needs Firebase Storage: enable it in the console and publish storage.rules.'
  if (code === 'permission-denied') return 'Firestore refused access. Check that the security rules are published.'
  if (code === 'auth/unauthorized-domain') return "This site's domain isn't authorised in Firebase Authentication settings."
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return "That email and password don't match an account."
  if (code === 'auth/email-already-in-use') return 'An account with that email already exists. Sign in instead.'
  if (code === 'auth/weak-password') return 'Use a password of at least 6 characters.'
  if (code === 'auth/invalid-email') return "That doesn't look like an email address."
  if (code === 'auth/operation-not-allowed') return "This sign-in method isn't enabled in Firebase Authentication yet."
  if (code === 'auth/popup-blocked') return 'The sign-in popup was blocked. Allow popups for this site and try again.'
  return e instanceof Error ? e.message : String(e)
}

export function start() {
  const app = initializeApp(firebaseConfig!)
  const auth = getAuth(app)
  const db = getFirestore(app)
  const storage = getStorage(app)
  const set = useAuth.setState

  let stopDoc: (() => void) | undefined
  let stopStore: (() => void) | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let applying = false
  let pending: Remote | null = null

  const stop = () => {
    stopDoc?.()
    stopStore?.()
    clearTimeout(timer)
    stopDoc = stopStore = undefined
    pending = null
  }

  set({
    signIn: async () => {
      try {
        set({ error: undefined })
        await signInWithPopup(auth, new GoogleAuthProvider())
      } catch (e) {
        const code = (e as { code?: string })?.code
        if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') set({ error: message(e) })
      }
    },
    signInEmail: async (email, password, create) => {
      try {
        set({ error: undefined })
        await (create ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password)
      } catch (e) {
        set({ error: message(e) })
      }
    },
    signOut: () => signOut(auth),
  })

  onAuthStateChanged(auth, (user) => {
    stop()
    if (!user) {
      set({ ready: true, user: null, sync: 'idle', conflict: false, feedUrl: undefined })
      return
    }
    const uid = user.uid
    set({ ready: true, user: { uid, name: user.displayName ?? user.email?.split('@')[0] ?? 'Signed in', email: user.email ?? '' }, error: undefined })
    const ref = doc(db, 'users', uid, 'journal', 'main')
    const linked = () => readLink()?.uid === uid

    // Calendar feed: an .ics file in Storage under a long random name, refreshed with every save.
    const feedDoc = doc(db, 'users', uid, 'journal', 'feed')
    let feedSecret: string | undefined
    const feedPath = () => `feeds/${uid}/${feedSecret}.ics`
    const uploadFeed = () => uploadString(fileRef(storage, feedPath()), buildICS(snapshot().entries), 'raw', { contentType: 'text/calendar; charset=utf-8', cacheControl: 'no-cache' })
    const showFeed = () =>
      set({ feedUrl: `https://firebasestorage.googleapis.com/v0/b/${storage.app.options.storageBucket}/o/${encodeURIComponent(feedPath())}?alt=media` })
    getDoc(feedDoc)
      .then((d) => {
        if (auth.currentUser?.uid !== uid || !d.exists()) return
        feedSecret = d.data().secret
        showFeed()
      })
      .catch(() => {})

    const push = async () => {
      const updatedAt = Date.now()
      set({ sync: 'saving' })
      try {
        writeLink({ uid, rev: updatedAt })
        await setDoc(ref, { json: localJson(), updatedAt })
        if (feedSecret) await uploadFeed()
        set({ sync: 'saved', error: undefined })
      } catch (e) {
        set({ sync: 'error', error: message(e) })
      }
    }

    const apply = (remote: Remote) => {
      applying = true
      try {
        useStore.getState().replaceAll({ ...emptyData(), ...(JSON.parse(remote.json) as Data) })
      } finally {
        applying = false
      }
      writeLink({ uid, rev: remote.updatedAt })
      set({ sync: 'saved', error: undefined })
    }

    set({
      enableFeed: async () => {
        try {
          const secret = feedSecret ?? Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('')
          feedSecret = secret
          await uploadFeed()
          await setDoc(feedDoc, { secret })
          showFeed()
          set({ error: undefined })
        } catch (e) {
          feedSecret = undefined
          set({ error: message(e) })
        }
      },
      resolveConflict: (keep) => {
        if (keep === 'cloud' && pending) apply(pending)
        else void push()
        pending = null
        set({ conflict: false })
      },
    })

    stopDoc = onSnapshot(
      ref,
      (snap) => {
        if (snap.metadata.hasPendingWrites) return // our own write, still on its way
        const remote = snap.exists() ? (snap.data() as Remote) : null

        if (!linked()) {
          // First time this device meets this account.
          if (!remote) void push()
          else if (isEmpty(snapshot()) || remote.json === localJson()) apply(remote)
          else {
            pending = remote
            set({ conflict: true })
          }
          return
        }
        if (!remote) return void push()
        if (remote.updatedAt === readLink()!.rev) {
          // Cloud hasn't changed since we last synced: send up anything edited offline.
          if (remote.json !== localJson()) void push()
          else set({ sync: 'saved' })
        } else if (remote.json !== localJson()) {
          apply(remote) // another device wrote more recently
        } else {
          writeLink({ uid, rev: remote.updatedAt })
          set({ sync: 'saved' })
        }
      },
      (e) => set({ sync: 'error', error: message(e) }),
    )

    // Save local edits a moment after typing stops.
    stopStore = useStore.subscribe(() => {
      if (applying || !linked()) return
      set({ sync: 'saving' })
      clearTimeout(timer)
      timer = setTimeout(push, 1200)
    })
  })
}
