import { FIELDS, type Brief, type BriefRecord, type Category } from '../types'

export function toText(b: Brief, title: string): string {
  const body = FIELDS.map(({ key, label, list }) => {
    const v = b[key]
    return `${label}\n${list ? (v as string[]).map((i) => `- ${i}`).join('\n') : v}`
  })
  return [title, ...body].join('\n\n')
}

export function timeAgo(ts: number): string {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`
}

export function briefTitle(record: BriefRecord): string {
  return record.generationMode ? record.title : deriveTitle(record.input, record.category)
}

export function deriveTitle(input: string, category: Category): string {
  const text = input.replace(/\s+/g, ' ').trim()
  const client = text.match(/\b(?:I'm|I’m|I am|this is) [^,.!?]{1,45}? from ([^,.!?]{1,48})(?=[,.!?]|$)/i)?.[1].trim()
  const project = category === 'General Business' ? 'Business Project' : `${category} Project`
  return client ? `${client} — ${project}` : project
}
