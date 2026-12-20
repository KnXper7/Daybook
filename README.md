# Daybook

A calm, local-first bullet journal. One codebase, two targets: a web app (Vite) and a native macOS app (Tauri).

## Run the web app

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build in dist/
```

Data is stored in `localStorage` under the key `daybook.v1`. Use **Backup** in the sidebar to export or import a JSON file.

## Publish on GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`.

1. Create an empty repository on GitHub (for example `daybook`). Pages on a free account needs it to be public.
2. From this folder:

```bash
git init -b main && git add -A && git commit -m "Daybook"
```

```bash
git remote add origin https://github.com/<username>/daybook.git
```

```bash
git push -u origin main
```

3. In the repository: Settings → Pages → Source → **GitHub Actions**.
4. The site appears at `https://<username>.github.io/daybook/` once the Actions run finishes.

The workflow passes the right base path to Vite automatically, so the repository can have any name.

## Google sign-in and cloud sync (Firebase)

Off by default. While `src/firebase.config.ts` exports `null`, the app is local-only.

1. At console.firebase.google.com create a project, then add a **Web app** and copy its config object.
2. Authentication → Sign-in method → enable **Google**.
3. Authentication → Settings → Authorized domains → add `<username>.github.io`.
4. Firestore Database → Create database, then paste the contents of `firestore.rules` into the Rules tab and publish.
5. Paste the config into `src/firebase.config.ts` (replace `null`), commit and push.

How it behaves:

- Signed in, the whole journal is saved to one document, `users/{uid}/journal/main`, about a second after each edit,
  and other signed-in devices pick the change up live. Last write wins.
- The first time a device with its own journal signs in to an account that already has one, you choose which to keep.
- Signing out keeps the local copy. "Start over" while signed in erases the cloud copy too.
- A Firestore document is capped at 1 MB, which is several years of entries. Export a backup before it gets close.
- The Firebase config is not a secret; `firestore.rules` is what keeps each journal private to its owner.
### Google Calendar link

Backup & sync → Google Calendar. **.ics** downloads your events for a one-off import. When signed in, **Create link**
publishes a feed you can paste into Google Calendar → Other calendars → From URL; it is refreshed on every save, and
Google re-reads it a few times a day. The link needs Firebase Storage:

1. Firebase console → Storage → Get started (Storage requires the Blaze plan on new projects; normal use stays in the free quota).
2. Paste `storage.rules` into the Storage Rules tab and publish.
3. Make sure `storageBucket` is in `src/firebase.config.ts`.

The feed file has a long random name, so only someone with the link can read it. It contains event titles and times only.

- The macOS app doesn't offer sign-in (Google's popup doesn't work in the Tauri window). Use Backup export/import there.

## Structure

```
src/
  main.tsx, App.tsx        entry, layout shell, ⌘1/2/3/K shortcuts
  index.css                design tokens + bucket-colour utilities (b-fill, b-soft, b-text, hand)
  lib/
    types.ts               Bucket, Entry, PlanItem, Habit, Data
    store.ts               zustand store (persisted journal) + ephemeral UI store
    dates.ts               local-date helpers (no timezone maths)
    colors.ts              pastel palette, moods, bstyle() theming helper
    habits.ts              planned/done/streak maths
    sample.ts              sample journal generated around today
    backup.ts              JSON export/import (native save dialog under Tauri)
    auth.ts, sync.ts       Google sign-in state + Firestore sync (loaded only when configured)
  components/
    ui.tsx                 Frame, Checkbox, Toggle, Ring, Pill, FloatBadge, Segmented, Modal,
                           ColorPicker, BucketPicker, AutoText
    Sidebar.tsx            3 bookmarks + index search + bucket legend (bottom dock on mobile)
    Composer.tsx           rapid-log bar: action / event / note / mood
    EntryRow.tsx           one journal line with its signifier
    HabitRingCard.tsx      squircle progress-ring card
    BucketManager.tsx      create / rename / recolour / delete buckets
    Onboarding.tsx         first-launch bucket setup + sample-data toggle
    BackupPanel.tsx        account, calendar link, export / import / sample / reset
    FocusMode.tsx          distraction-free top 3 + deep-work timer (⌘.)
    WeeklyReview.tsx       weekly scorecard: done / dropped / attention by bucket / waiting on
    Account.tsx            Google button, account card, sync status, conflict chooser
  views/
    DailyLog.tsx           review drawer, the one thing, log stream, top 3, habit rings
    CalendarView.tsx       week time-blocking grid + month grid
    MonthlyLog.tsx         timeline + habit grid | action plan, habit rings
    IndexView.tsx          search across everything, filter by type and bucket
src-tauri/                 macOS wrapper (config, capabilities, Rust entry, icons)
```

How theming works: every themed element reads the CSS variable `--b`. `bstyle(bucket.color)` sets it on any
subtree, so checkboxes, rings, badges and calendar blocks inherit the bucket colour with no per-component colour logic.
Uncategorised items fall back to a neutral grey.

## Package as a macOS app (Tauri 2)

One-time setup:

```bash
xcode-select --install
```

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Then restart the terminal (or run `source "$HOME/.cargo/env"`) and, from this folder:

```bash
npm install
```

```bash
npm run tauri dev
```

```bash
npm run tauri build
```

`tauri dev` opens the native window against the Vite dev server. `tauri build` produces:

- `src-tauri/target/release/bundle/macos/Daybook.app`
- `src-tauri/target/release/bundle/dmg/Daybook_0.1.0_aarch64.dmg`

For a build that runs on both Apple Silicon and Intel:

```bash
rustup target add x86_64-apple-darwin
```

```bash
npm run tauri build -- --target universal-apple-darwin
```

Notes:

- **Titlebar**: `titleBarStyle: "Overlay"` + `hiddenTitle` in `src-tauri/tauri.conf.json` give the native traffic lights
  floating over the app's own canvas. `main.tsx` adds a `tauri` class to `<html>`, which pads the layout and enables
  the drag strip at the top of the window.
- **Fonts** are bundled from `@fontsource-variable/*`, so the app works offline.
- **Permissions** (`src-tauri/capabilities/default.json`) are limited to dragging the window and writing the backup
  file you pick in the save dialog.
- **Icon**: regenerate from `app-icon.svg` with `npm run tauri icon app-icon.svg`.
- **Sharing the app**: an unsigned build runs on your own Mac. To give it to others without Gatekeeper warnings you
  need an Apple Developer ID; set `bundle.macOS.signingIdentity` and notarise.
- The desktop app keeps its own storage, separate from the browser. Move data between them with Backup export/import.
