import { create } from 'zustand'
import { firebaseConfig } from '../firebase.config'

/** Cloud sync needs a Firebase config, and is web-only (Google's popup doesn't work in the Tauri window). */
export const cloudConfigured = !!firebaseConfig
export const cloudAvailable = cloudConfigured && !('__TAURI_INTERNALS__' in window)

export interface AuthState {
  ready: boolean
  user: null | { uid: string; name: string; email: string }
  sync: 'idle' | 'saving' | 'saved' | 'error'
  error?: string
  /** True when this device and the cloud both hold a journal and the user must pick one. */
  conflict: boolean
  /** Public link to the live calendar feed, once switched on. */
  feedUrl?: string
  enableFeed: () => Promise<void>
  signIn: () => Promise<void>
  /** Email + password; `create` makes a new account instead of signing in. */
  signInEmail: (email: string, password: string, create: boolean) => Promise<void>
  signOut: () => Promise<void>
  resolveConflict: (keep: 'cloud' | 'device') => void
}

export const useAuth = create<AuthState>()(() => ({
  ready: !cloudAvailable,
  user: null,
  sync: 'idle',
  conflict: false,
  signIn: async () => {},
  signInEmail: async () => {},
  signOut: async () => {},
  resolveConflict: () => {},
  enableFeed: async () => {},
}))

/** Loads Firebase only when it is configured, so the local-only build stays small. */
let started = false
export async function startCloud() {
  if (!cloudAvailable || started) return
  started = true
  const { start } = await import('./sync')
  start()
}
