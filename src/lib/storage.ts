import type { BriefRecord, Settings } from '../types'

const H = 'clario:history'
const S = 'clario:settings'

function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full or blocked */ }
}

export const loadHistory = () => read<BriefRecord[]>(H, [])
export const saveHistory = (h: BriefRecord[]) => write(H, h.slice(0, 25))
export const loadSettings = () => read<Settings>(S, { agency: 'Your agency' })
export const saveSettings = (s: Settings) => write(S, s)
