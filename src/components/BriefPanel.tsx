import { useState } from 'react'
import { FIELDS, type Brief, type GenerationMode } from '../types'
import { toText } from '../lib/format'
import { exportPdf } from '../lib/pdf'
import Icon, { type IconName } from './Icon'

interface Props {
  brief: Brief | null
  loading: boolean
  generationMode?: GenerationMode
  title: string
  category: string
  agency: string
  onChange: (brief: Brief) => void
  onRegenerate: () => void
  canRegenerate: boolean
}

const toDraft = (brief: Brief) => Object.fromEntries(FIELDS.map(({ key, list }) => [key, list ? (brief[key] as string[]).join('\n') : brief[key] as string]))
const fromDraft = (draft: Record<string, string>) =>
  Object.fromEntries(FIELDS.map(({ key, list }) => [key, list ? draft[key].split('\n').map((line) => line.trim()).filter(Boolean) : draft[key].trim()])) as unknown as Brief
const SUMMARY_FIELDS = ['budget', 'timeline'] as const

function summarize(field: typeof SUMMARY_FIELDS[number], text: string) {
  const generated = field === 'budget'
    ? text.match(/^(.+), as stated by the client\. (.+)$/)
    : text.match(/^Client mentioned "([^"]+)"\. (.+)$/)
  if (generated) return { value: generated[1], detail: generated[2] }

  const unspecified = text.match(/^(Not stated|No deadline given)\. (.+)$/)
  if (unspecified) return { value: 'To be confirmed', detail: unspecified[2] }

  return { value: text || 'To be confirmed' }
}

function Action({ icon, label, onClick, disabled, primary }: { icon: IconName; label: string; onClick: () => void; disabled?: boolean; primary?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`action-button ${primary ? 'action-primary' : ''}`}>
      <Icon name={icon} />{label}
    </button>
  )
}

export default function BriefPanel({ brief, loading, title, category, agency, generationMode, onChange, onRegenerate, canRegenerate }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [copyStatus, setCopyStatus] = useState('')

  async function copy() {
    if (!brief) return
    try {
      await navigator.clipboard.writeText(toText(brief, title))
      setCopyStatus('Brief copied.')
    } catch {
      setCopyStatus('Could not copy the brief.')
    }
  }

  function toggleEdit() {
    if (!brief) return
    setCopyStatus('')
    if (editing) onChange(fromDraft(draft))
    else setDraft(toDraft(brief))
    setEditing(!editing)
  }

  return (
    <section className="surface brief-panel" aria-label="Project brief">
      <p className="sr-only" role="status">{loading ? 'Generating brief…' : brief ? 'Brief ready.' : ''}</p>
      {loading ? (
        <div aria-busy="true">
          <div className="composer-heading">
            <span className="icon-tile"><span className="spinner" aria-hidden="true" /></span>
            <div><h2 className="section-heading">Generating brief…</h2><p>Structuring the client message and identifying details to confirm.</p></div>
          </div>
          <div className="brief-skeleton" aria-hidden="true">
            <div className="summary-grid"><div /><div /></div>
            {[0, 1, 2].map((row) => <div className="skeleton-section" key={row}><span /><span /><span /></div>)}
          </div>
        </div>
      ) : brief && (
        <>
          <header className="brief-header">
            <div className="brief-category"><Icon name="file" /> {category}{generationMode === 'demo' && ' · Demo brief'}{generationMode === 'ai' && ' · Groq AI brief'}</div>
            <h2 className="brief-title">{title}</h2>
            <div className="brief-actions">
              <Action icon={editing ? 'check' : 'edit'} label={editing ? 'Save edits' : 'Edit'} onClick={toggleEdit} primary={editing} />
              <Action icon={copyStatus === 'Brief copied.' ? 'check' : 'copy'} label={copyStatus === 'Brief copied.' ? 'Copied' : 'Copy'} onClick={copy} />
              <Action icon="refresh" label="Regenerate" onClick={onRegenerate} disabled={editing || !canRegenerate} />
              <Action icon="download" label="Export PDF" onClick={() => exportPdf(brief, title, category, agency)} disabled={editing} primary />
            </div>
            <p role="status" className={copyStatus === 'Could not copy the brief.' ? 'copy-error' : 'sr-only'}>{copyStatus}</p>
          </header>
          {!editing && (
            <dl className="summary-grid">
              {SUMMARY_FIELDS.map((field) => {
                const { value, detail } = summarize(field, brief[field])
                return (
                  <div key={field} className="summary-card">
                    <dt><Icon name={field === 'budget' ? 'wallet' : 'calendar'} />{field === 'budget' ? 'Budget' : 'Timeline'}</dt>
                    <dd>{value}</dd>
                    {detail && <dd className="summary-detail">{detail}</dd>}
                  </div>
                )
              })}
            </dl>
          )}

          {editing && <p className="edit-note">Enter one item per line in list fields.</p>}
          <div className="brief-sections">
            {FIELDS.filter(({ key }) => editing || (key !== 'budget' && key !== 'timeline')).map(({ key, label, list }) => {
              const value = brief[key]
              const warn = key === 'missing' && brief.missing.length > 0 && !editing
              const List = key === 'questions' ? 'ol' : 'ul'
              return (
                <section key={key} className="brief-section">
                  <div className={warn ? 'missing-section' : undefined}>
                    <h3 id={`brief-${key}`}>
                      {warn && <Icon name="alert" />}{key === 'questions' && <Icon name="help" />}{label}
                    </h3>
                    {editing ? (
                      <textarea
                        aria-labelledby={`brief-${key}`}
                        value={draft[key]}
                        onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                        rows={list ? Math.max(3, Math.min((value as string[]).length + 1, 8)) : 3}
                        className="field brief-edit-field"
                      />
                    ) : list ? (
                      (value as string[]).length ? (
                        <List className="brief-items">
                          {(value as string[]).map((item, index) => <li key={index}>{item}</li>)}
                        </List>
                      ) : (
                        <p>{key === 'missing' ? 'No missing requirements listed.' : 'None listed.'}</p>
                      )
                    ) : (
                      <p>{value as string}</p>
                    )}
                  </div>
                </section>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
