import type { Settings } from '../types'
import Icon from './Icon'

interface Props { settings: Settings; onChange: (settings: Settings) => void; onClear: () => void }

export default function SettingsView({ settings, onChange, onClear }: Props) {
  const configured = Boolean(import.meta.env.VITE_API_URL?.trim())
  return (
    <div className="page-frame settings-page">
      <header className="page-intro"><h1 className="page-heading">Settings</h1><p>Manage how Clario generates, exports and stores your briefs.</p></header>
      <section className="surface settings-card" aria-labelledby="generation-heading">
        <div className="settings-heading"><span className="icon-tile"><Icon name="sliders" /></span><div>
          <h2 id="generation-heading" className="section-heading">AI generation</h2>
          <p>Choose how Clario processes client messages.</p>
        </div></div>
        <label className="settings-field">
          <span>Generation mode</span>
          <select className="field" value={settings.demoMode ? 'demo' : 'ai'} onChange={(event) => onChange({ ...settings, demoMode: event.target.value === 'demo' })}>
            <option value="ai">Groq AI</option>
            <option value="demo">Demo mode (local mock)</option>
          </select>
        </label>
        <p className="settings-help">Groq AI sends the client message through the Clario API to Groq. Demo mode uses local sample logic.</p>
        {!configured && !settings.demoMode && <p className="settings-help api-notice"><Icon name="alert" /> API URL missing. Set VITE_API_URL in your build or select Demo mode.</p>}
      </section>
      <section className="surface settings-card" aria-labelledby="exports-heading">
        <div className="settings-heading"><span className="icon-tile"><Icon name="download" /></span><div>
          <h2 id="exports-heading" className="section-heading">PDF exports</h2>
          <p>Personalize the header on exported briefs.</p>
        </div></div>
        <label className="settings-field"><span>Agency name</span>
          <input className="field" value={settings.agency} onChange={(event) => onChange({ ...settings, agency: event.target.value })} />
        </label>
      </section>
      <section className="surface settings-card settings-storage" aria-labelledby="storage-heading">
        <div className="settings-heading"><span className="icon-tile"><Icon name="clock" /></span><div>
          <h2 id="storage-heading" className="section-heading">Local history</h2><p>Remove all saved briefs from this browser.</p>
        </div></div>
        <button className="action-button danger-button" onClick={() => { if (confirm('Delete all saved briefs?')) onClear() }}>Delete all briefs</button>
      </section>
    </div>
  )
}
