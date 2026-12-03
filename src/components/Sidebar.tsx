import type { View } from '../types'
import Brand from './Brand'
import Icon, { type IconName } from './Icon'

const ITEMS: { id: View; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'new', label: 'New Brief', icon: 'plus' },
  { id: 'history', label: 'History', icon: 'clock' },
  { id: 'settings', label: 'Settings', icon: 'sliders' },
]

interface Props {
  view: View
  onView: (view: View) => void
  loading: boolean
}

export default function Sidebar({ view, onView, loading }: Props) {
  return (
    <aside className="sidebar">
      <button className="brand-button" disabled={loading} onClick={() => onView('overview')} aria-label="Clario overview"><Brand /></button>
      <nav aria-label="Workspace" className="workspace-nav">
        {ITEMS.map(({ id, label, icon }) => (
          <button key={id} className="nav-item" disabled={loading} aria-current={view === id ? 'page' : undefined} onClick={() => onView(id)}>
            <Icon name={icon} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
