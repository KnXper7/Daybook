import type { FirebaseOptions } from 'firebase/app'

/**
 * Paste the config object from Firebase console → Project settings → Your apps → Web app.
 * These values identify the project and are safe to commit; the Firestore rules protect the data.
 * While this is null the app stays local-only and the sign-in button is hidden.
 *
 * export const firebaseConfig: FirebaseOptions | null = {
 *   apiKey: '...',
 *   authDomain: 'your-project.firebaseapp.com',
 *   projectId: 'your-project',
 *   storageBucket: 'your-project.firebasestorage.app', // needed for the Google Calendar link
 *   appId: '...',
 * }
 */
export const firebaseConfig: FirebaseOptions | null = {
  apiKey: 'AIzaSyD4TOl6yQzurUaqc5lvllL6mJcR_kOGOTo',
  authDomain: 'daybook-a2125.firebaseapp.com',
  projectId: 'daybook-a2125',
  storageBucket: 'daybook-a2125.firebasestorage.app',
  messagingSenderId: '1087727518154',
  appId: '1:1087727518154:web:7e036e6cf4e051ebae8f33',
}
