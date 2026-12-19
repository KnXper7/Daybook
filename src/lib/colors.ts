import type { CSSProperties } from 'react'

export const ACCENT = '#937DF7'
export const NEUTRAL = '#A3A3AE'

/** Curated soft-vibrant pastels, tuned to sit at the same saturation/lightness as the lavender. */
export const PALETTE: { name: string; hex: string }[] = [
  { name: 'Lavender', hex: '#937DF7' },
  { name: 'Orchid', hex: '#C47DF7' },
  { name: 'Rose', hex: '#F27DB6' },
  { name: 'Coral', hex: '#F77D7D' },
  { name: 'Peach', hex: '#F79A6B' },
  { name: 'Honey', hex: '#EDB84A' },
  { name: 'Leaf', hex: '#8FCB5E' },
  { name: 'Mint', hex: '#55CFA0' },
  { name: 'Aqua', hex: '#52C7DB' },
  { name: 'Sky', hex: '#6BA6F7' },
]

export const MOODS: { key: string; emoji: string; label: string; color: string }[] = [
  { key: 'great', emoji: '😄', label: 'Great', color: '#EDB84A' },
  { key: 'good', emoji: '🙂', label: 'Good', color: '#8FCB5E' },
  { key: 'calm', emoji: '😌', label: 'Calm', color: '#55CFA0' },
  { key: 'meh', emoji: '😐', label: 'Meh', color: '#A3A3AE' },
  { key: 'tired', emoji: '😴', label: 'Tired', color: '#6BA6F7' },
  { key: 'anxious', emoji: '😟', label: 'Anxious', color: '#C47DF7' },
  { key: 'low', emoji: '😔', label: 'Low', color: '#937DF7' },
  { key: 'frustrated', emoji: '😤', label: 'Frustrated', color: '#F77D7D' },
]

export const moodOf = (key?: string) => MOODS.find((m) => m.key === key) ?? MOODS[1]

/** White on most pastels; dark ink on very light custom colours. */
export function onColor(hex: string) {
  const h = hex.replace('#', '')
  if (h.length !== 6) return '#ffffff'
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return lum > 0.78 ? '#26262E' : '#ffffff'
}

/** Inline style that themes any subtree with a bucket colour. */
export const bstyle = (color?: string): CSSProperties =>
  ({ '--b': color ?? NEUTRAL, '--b-on': onColor(color ?? NEUTRAL) }) as CSSProperties
