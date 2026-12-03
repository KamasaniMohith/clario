import { CATEGORIES, type Category } from '../types'
import { SAMPLES } from '../lib/generator'
import { MAX_MESSAGE_LENGTH } from '../lib/generation-contract'
import Icon from './Icon'

export interface ComposerProps {
  category: Category
  onCategory: (category: Category) => void
  input: string
  onInput: (value: string) => void
  loading: boolean
  error: string
  demoMode: boolean
  onGenerate: () => void
}

interface Props extends ComposerProps {
  layout: 'overview' | 'new' | 'editor'
}

export default function InputPanel({ category, onCategory, input, onInput, loading, error, demoMode, onGenerate, layout }: Props) {
  const overview = layout === 'overview'
  const oversized = !demoMode && input.length > MAX_MESSAGE_LENGTH
  const disabled = loading || !input.trim() || oversized
  return (
    <section className={`surface composer composer-${layout}`} aria-labelledby="composer-heading">
      <div className="composer-heading">
        <span className="icon-tile"><Icon name="message" /></span>
        <div>
          <h2 id="composer-heading" className="section-heading">Client message</h2>
          <p>{layout === 'editor' ? 'Update the source and regenerate your brief.' : 'Paste an email, conversation or meeting notes.'}</p>
        </div>
      </div>
      <form onSubmit={(event) => { event.preventDefault(); if (!disabled) onGenerate() }}>
        {!overview && (
          <label className="composer-category">
            <span>Project category</span>
            <select className="field" value={category} disabled={loading} onChange={(event) => onCategory(event.target.value as Category)}>
              {CATEGORIES.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        )}

        <label className="sr-only" htmlFor="client-message">Client message</label>
        <div className="message-field">
          <textarea
            id="client-message"
            value={input}
            readOnly={loading}
            aria-invalid={oversized || undefined}
            aria-describedby="message-count"
            onChange={(event) => onInput(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                event.preventDefault()
                if (!disabled) onGenerate()
              }
            }}
            placeholder="Paste your client's message here…"
          />
          <div className="message-meta">
            <button type="button" className="text-button" disabled={loading} onClick={() => onInput(SAMPLES[category])}>
              <Icon name="file" /> Use an example
            </button>
            <div className="message-meta-end">
              {input && <button type="button" className="text-button quiet" disabled={loading} onClick={() => onInput('')}>Clear</button>}
              <span id="message-count" className={oversized ? 'over-limit' : undefined}>
                {demoMode ? `${input.length.toLocaleString()} characters` : `${input.length.toLocaleString()} / ${MAX_MESSAGE_LENGTH.toLocaleString()}`}
              </span>
            </div>
          </div>
        </div>
        <div className="composer-actions">
          <span className="composer-hint">{demoMode ? 'Demo mode · Local samples' : <><kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Enter</kbd></>}</span>
          <button type="submit" className="action-button action-primary" disabled={disabled}>
            {loading ? <span className="spinner" aria-hidden="true" /> : <Icon name="arrow-right" />}
            {loading ? 'Generating brief…' : error ? 'Retry generation' : demoMode ? 'Generate demo brief' : layout === 'editor' ? 'Regenerate brief' : 'Generate brief'}
          </button>
        </div>
        {error && <div className="error-notice" role="alert"><Icon name="alert" /><div><strong>Brief generation failed</strong><p>{error}</p></div></div>}
      </form>
    </section>
  )
}
