import type { Data } from './types'
import { today } from './dates'
import { buildICS } from './ics'
import { emptyData, snapshot, useStore } from './store'

const isTauri = () => '__TAURI_INTERNALS__' in window

async function saveText(name: string, text: string, mime: string, ext: string) {
  if (isTauri()) {
    // The macOS webview can't download blobs, so use the native save dialog.
    const { save } = await import('@tauri-apps/plugin-dialog')
    const { writeTextFile } = await import('@tauri-apps/plugin-fs')
    const path = await save({ defaultPath: name, filters: [{ name: ext.toUpperCase(), extensions: [ext] }] })
    if (path) await writeTextFile(path, text)
    return
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export const exportJSON = () =>
  saveText(`daybook-backup-${today()}.json`, JSON.stringify({ app: 'daybook', version: 1, exportedAt: new Date().toISOString(), data: snapshot() }, null, 2), 'application/json', 'json')

export const exportICS = () => saveText('daybook-calendar.ics', buildICS(snapshot().entries), 'text/calendar', 'ics')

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
