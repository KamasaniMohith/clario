import type { BriefRecord } from '../types'
import Categories from './Categories'
import { BriefList } from './HistoryView'
import Icon from './Icon'
import InputPanel, { type ComposerProps } from './InputPanel'

interface Props extends ComposerProps {
  items: BriefRecord[]
  onOpen: (record: BriefRecord) => void
  onHistory: () => void
}

export default function Overview({ items, onOpen, onHistory, ...composer }: Props) {
  return (
    <div className="page-frame overview">
      <header className="editorial-welcome">
        <h1>Give every project a clear starting point.</h1>
        <p>Turn client emails, chats and notes into structured briefs your team can review, edit and share.</p>
      </header>

      <Categories category={composer.category} onCategory={composer.onCategory} />
      <InputPanel {...composer} layout="overview" />

      <section className="recent-section" aria-labelledby="recent-heading">
        <div className="section-bar">
          <h2 id="recent-heading" className="section-heading">Recent briefs</h2>
          {items.length > 0 && <button className="text-button" onClick={onHistory}>View history <Icon name="arrow-right" /></button>}
        </div>
        {items.length > 0 ? (
          <BriefList items={items.slice(0, 3)} onOpen={onOpen} />
        ) : (
          <div className="recent-empty">
            <span className="icon-tile"><Icon name="clock" /></span>
            <div><p>No briefs yet</p><p>Briefs you generate will appear here.</p></div>
          </div>
        )}
      </section>
    </div>
  )
}
