import { NOT_SPECIFIED } from '../src/lib/generation-contract'
import type { Brief } from '../src/types'

type GroundedField = 'budget' | 'timeline' | 'deliverables'

// Compare equivalent typography without changing currencies, digits, or words.
const normalize = (text: string) => text.normalize('NFC').toLowerCase()
  .replace(/[’]/g, "'").replace(/[“”]/g, '"').replace(/[‐‑‒–—]/g, '-')
  .replace(/\s+/g, ' ').trim()

const QUALIFIER_BEFORE = /\b(?:maybe|perhaps|roughly|approximately|around|about|up to|at (?:least|most)|tentatively|potentially|optionally|no more than|no earlier than|no later than|might|may|could|not)\s+(?:[\w\s]{0,24})$/u
const QUALIFIER_AFTER = /^(?:[,\s]+)(?:if\b|unless\b|subject to\b|pending\b|at the (?:earliest|latest)\b|or later\b|or earlier\b|depending on\b|is (?:not confirmed|ruled out|optional)\b|has been ruled out\b)/u
const ABSENT = /\b(?:not specified|not yet (?:set|known|confirmed|approved)|no (?:confirmed |approved |firm )?(?:\w+ ){0,2}(?:budget|deadline|date|timeline)|(?:has|have|is) not (?:been )?(?:approved|set|confirmed|agreed))\b/u

const OUT_OF_SCOPE = /\b(?:out of scope|ruled out|not (?:included|required|needed|requested|in scope))\b/u

function isExcerpt(value: string, source: string): boolean {
  const excerpt = normalize(value).replace(/^(["'])(.+)\1$/, '$2').trim().replace(/(?<=\p{L})[.!?]$/u, '')
  if (!excerpt || !/[\p{L}\p{N}]/u.test(excerpt)) return false
  // Also guard grouped numbers such as $1,500 against matches like 500.
  let start = source.indexOf(excerpt)
  while (start >= 0) {
    const before = source.slice(0, start)
    const after = source.slice(start + excerpt.length)
    const attached = /[\p{L}\p{N}]$/u.test(before) || /^[\p{L}\p{N}]/u.test(after)
    const partialNumber =
      (/^\p{N}/u.test(excerpt) && /(?:\p{N}[.,]|\p{Sc}\s*|[+\u2212-])$/u.test(before)) ||
      (/\p{N}$/u.test(excerpt) && /^(?:[.,]\p{N}|%|\p{Sc}|\s*-\s*\p{Sc}?\p{N})/u.test(after))
    const cutQualifier = QUALIFIER_BEFORE.test(before) || QUALIFIER_AFTER.test(after)
    if (!attached && !partialNumber && !cutQualifier) return true
    start = source.indexOf(excerpt, start + 1)
  }
  return false
}

const FOLLOW_UP: Record<GroundedField, [string, string]> = {
  budget: ['Budget needs confirmation', 'What budget should we use?'],
  timeline: ['Timeline needs confirmation', 'What timing or deadline should we plan around?'],
  deliverables: ['Deliverables need confirmation', 'Which deliverables are in scope?'],
}

export function groundBrief(brief: Brief, clientMessage: string) {
  const source = normalize(clientMessage)
  const unknown = (value: string) => normalize(value) === normalize(NOT_SPECIFIED)
  const verified = (value: string) => !unknown(value) && isExcerpt(value, source)
  const specified = (value: string) => verified(value) && !ABSENT.test(normalize(value))
  const budget = specified(brief.budget) ? brief.budget : NOT_SPECIFIED
  const timeline = specified(brief.timeline) ? brief.timeline : NOT_SPECIFIED
  const isDeliverable = (value: string) => verified(value) && !OUT_OF_SCOPE.test(normalize(value))
  const deliverables = brief.deliverables.filter(isDeliverable)
  const rejected: GroundedField[] = []
  if (!unknown(brief.budget) && budget === NOT_SPECIFIED) rejected.push('budget')
  if (!unknown(brief.timeline) && timeline === NOT_SPECIFIED) rejected.push('timeline')
  if (brief.deliverables.some((item) => !unknown(item) && !isDeliverable(item))) rejected.push('deliverables')

  const missing = rejected.map((field) => FOLLOW_UP[field][0])
  const questions = rejected.map((field) => FOLLOW_UP[field][1])
  return {
    rejected,
    brief: {
      ...brief,
      budget,
      timeline,
      deliverables: deliverables.length ? deliverables : [NOT_SPECIFIED],
      missing: [...new Set([...missing, ...brief.missing])].slice(0, 12),
      questions: [...new Set([...questions, ...brief.questions])].slice(0, 12),
    },
  }
}
