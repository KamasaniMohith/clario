import { CATEGORIES, FIELDS, type Brief, type Category } from '../types'

export const MAX_MESSAGE_LENGTH = 8000
export const NOT_SPECIFIED = 'Not specified'

export interface GeneratedBrief {
  title: string
  brief: Brief
}

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((category) => category === value)
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max && value.trim().length > 0 && !value.includes('\0')
}

export function parseGeneratedBrief(value: unknown): GeneratedBrief | null {
  const result = validateGeneratedBrief(value)
  return 'data' in result ? result.data : null
}

export function validateGeneratedBrief(value: unknown): { data: GeneratedBrief } | { field: 'response' | 'title' | 'brief' | keyof Brief } {
  if (!isObject(value)) return { field: 'response' }
  if (!isText(value.title, 100) || /[\r\n]/.test(value.title)) return { field: 'title' }
  if (!isObject(value.brief)) return { field: 'brief' }

  const brief = value.brief
  const entries = []
  for (const { key, list } of FIELDS) {
    const field = brief[key]
    if (list) {
      if (!Array.isArray(field) || field.length > 12 || !field.every((item) => isText(item, 500))) return { field: key }
      if (field.length === 0 && (key === 'objectives' || key === 'deliverables')) return { field: key }
      entries.push([key, field.map((item: string) => item.trim())])
    } else {
      if (!isText(field, key === 'overview' ? 1800 : 500)) return { field: key }
      entries.push([key, field.trim()])
    }
  }

  return { data: { title: value.title.trim(), brief: Object.fromEntries(entries) as Brief } }
}
