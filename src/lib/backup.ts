import type { Data } from './types'
import { today } from './dates'
import { emptyData, snapshot, useStore } from './store'

const isTauri = () => '__TAURI_INTERNALS__' in window

export async function exportJSON() {
  const json = JSON.stringify({ app: 'daybook', version: 1, exportedAt: new Date().toISOString(), data: snapshot() }, null, 2)
  const name = `daybook-backup-${today()}.json`

  if (isTauri()) {
    // The macOS webview can't download blobs, so use the native save dialog.
    const { save } = await import('@tauri-apps/plugin-dialog')
    const { writeTextFile } = await import('@tauri-apps/plugin-fs')
    const path = await save({ defaultPath: name, filters: [{ name: 'JSON', extensions: ['json'] }] })
    if (path) await writeTextFile(path, json)
    return
  }

  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

/** Replaces the whole journal with the backup. Throws a readable error if the file isn't one. */
export async function importJSON(file: File) {
  let parsed: unknown
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    throw new Error("That file isn't valid JSON.")
  }
  const data = (parsed as { data?: Partial<Data> })?.data
  if (!data || !Array.isArray(data.entries) || !Array.isArray(data.buckets)) {
    throw new Error("That doesn't look like a Daybook backup.")
  }
  useStore.getState().replaceAll({ ...emptyData(), ...data } as Data)
}
