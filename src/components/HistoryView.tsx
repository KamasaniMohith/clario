import { useState } from 'react'
import type { BriefRecord } from '../types'
import { briefTitle, timeAgo } from '../lib/format'
import { CATEGORY_INFO } from './Categories'
import Icon from './Icon'

interface ListProps {
  items: BriefRecord[]
  onOpen: (record: BriefRecord) => void
  onDelete?: (id: string) => void
}

export function BriefList({ items, onOpen, onDelete }: ListProps) {
  return (
    <ul className="brief-list">
      {items.map((record) => (
        <li className="history-card surface" key={record.id}>
          <button className="history-open" onClick={() => onOpen(record)}>
            <span className="icon-tile"><Icon name={CATEGORY_INFO[record.category].icon} /></span>
            <span className="history-card-text">
              <strong>{briefTitle(record)}</strong>
              <span>{record.category} · {timeAgo(record.createdAt)}{record.generationMode === 'demo' && ' · Demo'}{record.generationMode === 'ai' && ' · Groq AI'}</span>
            </span>
            <Icon name="arrow-up-right" className="history-arrow" />
          </button>
          {onDelete && (
            <button className="icon-button delete-button" aria-label={`Delete ${briefTitle(record)}`} onClick={() => onDelete(record.id)}>
              <Icon name="trash" />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function HistoryView({ items, onOpen, onDelete, onNew }: ListProps & { onNew: () => void }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const matches = items.filter((record) =>
    [briefTitle(record), record.category, record.input, record.brief.overview].some((value) => value.toLowerCase().includes(needle))
  )

  return (
    <div className="page-frame">
      <header className="page-intro page-intro-row">
        <div><h1 className="page-heading">Brief history</h1><p>Find and reopen briefs saved in this browser.</p></div>
        <button className="action-button action-primary" onClick={onNew}><Icon name="plus" /> New Brief</button>
      </header>
      {items.length > 0 && (
        <label className="history-search">
          <span className="sr-only">Search briefs</span><Icon name="search" />
          <input type="search" className="field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search briefs…" />
        </label>
      )}
      {matches.length > 0 ? <BriefList items={matches} onOpen={onOpen} onDelete={onDelete} /> : (
        <div className="surface empty-state">
          <span className="icon-tile"><Icon name={items.length ? 'search' : 'clock'} /></span>
          <h2 className="section-heading">{items.length ? 'No matching briefs' : 'No saved briefs yet'}</h2>
          <p>{items.length ? 'Try a different title, category or phrase.' : 'Create a brief to start building your history.'}</p>
          {items.length > 0 && <button className="action-button" onClick={() => setQuery('')}>Clear search</button>}
        </div>
      )}
    </div>
  )
}
