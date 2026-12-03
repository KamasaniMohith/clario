export const CATEGORIES = ['Influencer Marketing', 'Digital Marketing', 'Web Development', 'Graphic Design', 'General Business'] as const
export type Category = (typeof CATEGORIES)[number]
export type View = 'overview' | 'new' | 'history' | 'settings'

export interface Brief {
  overview: string
  objectives: string[]
  audience: string
  deliverables: string[]
  budget: string
  timeline: string
  missing: string[]
  questions: string[]
}

export type GenerationMode = 'ai' | 'demo'

export interface BriefRecord {
  id: string
  title: string
  category: Category
  input: string
  brief: Brief
  createdAt: number
  generationMode?: GenerationMode
}

export interface Settings { agency: string; demoMode?: boolean }

export const FIELDS: { key: keyof Brief; label: string; list: boolean }[] = [
  { key: 'overview', label: 'Project overview', list: false },
  { key: 'objectives', label: 'Objectives', list: true },
  { key: 'audience', label: 'Target audience', list: false },
  { key: 'deliverables', label: 'Deliverables', list: true },
  { key: 'budget', label: 'Budget', list: false },
  { key: 'timeline', label: 'Timeline', list: false },
  { key: 'missing', label: 'Missing requirements', list: true },
  { key: 'questions', label: 'Clarification questions', list: true },
]
