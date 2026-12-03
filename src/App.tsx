import { useEffect, useRef, useState } from 'react'
import type { Brief, BriefRecord, Category, View } from './types'
import { generateBrief } from './lib/api'
import { MAX_MESSAGE_LENGTH } from './lib/generation-contract'
import { generateDemoBrief } from './lib/generator'
import { briefTitle, deriveTitle } from './lib/format'
import { loadHistory, loadSettings, saveHistory, saveSettings } from './lib/storage'
import Sidebar from './components/Sidebar'
import InputPanel, { type ComposerProps } from './components/InputPanel'
import BriefPanel from './components/BriefPanel'
import HistoryView from './components/HistoryView'
import SettingsView from './components/SettingsView'
import Overview from './components/Overview'

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const PAGE_LABELS: Record<View, string> = { overview: 'Overview', new: 'New Brief', history: 'History', settings: 'Settings' }

export default function App() {
  const [view, setView] = useState<View>('overview')
  const [category, setCategory] = useState<Category>('Web Development')
  const [input, setInput] = useState('')
  const [record, setRecord] = useState<BriefRecord | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [runs, setRuns] = useState(0)
  const [history, setHistory] = useState<BriefRecord[]>(loadHistory)
  const [settings, setSettings] = useState(loadSettings)
  const output = useRef<HTMLDivElement>(null)

  useEffect(() => saveHistory(history), [history])
  useEffect(() => saveSettings(settings), [settings])
  useEffect(() => { window.scrollTo(0, 0) }, [view])
  useEffect(() => {
    if (runs > 0 && window.matchMedia('(max-width: 1119px)').matches) {
      output.current?.scrollIntoView({ block: 'start' })
    }
  }, [runs])

  async function generate() {
    if (!input.trim() || loading || (!settings.demoMode && input.length > MAX_MESSAGE_LENGTH)) return
    setLoading(true)
    setError('')
    setView('new')
    const generationMode = settings.demoMode ? 'demo' : 'ai'
    try {
      const result = generationMode === 'demo'
        ? { title: deriveTitle(input, category), brief: await generateDemoBrief(input, category, runs + 1) }
        : await generateBrief(input, category)
      const id = record?.id ?? newId()
      const next: BriefRecord = { ...result, id, input, category, generationMode, createdAt: Date.now() }
      setRecord(next)
      setRuns((count) => count + 1)
      setHistory((items) => [next, ...items.filter((item) => item.id !== id)])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Generation failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  function edit(brief: Brief) {
    if (!record) return
    const next = { ...record, brief }
    setRecord(next)
    setHistory((items) => items.map((item) => item.id === next.id ? next : item))
  }

  function open(saved: BriefRecord) {
    setCategory(saved.category)
    setInput(saved.input)
    setRecord(saved)
    setError('')
    setRuns(0)
    setView('new')
  }

  function goTo(next: View) {
    if (record && (next === 'overview' || next === 'new')) {
      setInput('')
      setRecord(null)
      setRuns(0)
    }
    setError('')
    setView(next)
  }

  const composer: ComposerProps = {
    category,
    onCategory: (value) => { setCategory(value); setError('') },
    input,
    onInput: (value) => { setInput(value); setError('') },
    loading,
    error,
    demoMode: settings.demoMode === true,
    onGenerate: generate,
  }
  const inEditor = loading || Boolean(record)
  const pageLabel = view === 'new' && inEditor ? 'Brief Editor' : PAGE_LABELS[view]

  return (
    <div className="app-shell">
      <Sidebar view={view} onView={goTo} loading={loading} />
      <div className="app-content">
        <header className="topbar">
          <div className="breadcrumb"><span className="breadcrumb-root">Workspace</span><span className="breadcrumb-separator" aria-hidden="true">/</span><span>{pageLabel}</span></div>
          <button className="mode-button" onClick={() => goTo('settings')} disabled={loading}>{settings.demoMode ? 'Demo mode' : 'Groq AI'}</button>
        </header>
        <main>
          {view === 'overview' && <Overview {...composer} items={history} onOpen={open} onHistory={() => goTo('history')} />}
          {view === 'new' && (
            <div className={`page-frame ${inEditor ? 'editor-page' : 'new-page'}`}>
              <header className="page-intro">
                <h1 className="page-heading">{inEditor ? 'Brief editor' : 'New brief'}</h1>
                <p>{inEditor ? 'Review, refine and share the brief.' : 'Choose a project category and add the original client message.'}</p>
              </header>
              <div className={inEditor ? 'editor-grid' : undefined}>
                <InputPanel {...composer} layout={inEditor ? 'editor' : 'new'} />
                {inEditor && (
                  <div className="editor-output" ref={output}>
                    <BriefPanel
                      key={`${record?.id ?? 'new'}-${runs}`}
                      brief={record?.brief ?? null}
                      loading={loading}
                      title={record ? briefTitle(record) : ''}
                      category={record?.category ?? category}
                      generationMode={record?.generationMode}
                      agency={settings.agency}
                      onChange={edit}
                      onRegenerate={generate}
                      canRegenerate={Boolean(input.trim()) && (settings.demoMode || input.length <= MAX_MESSAGE_LENGTH)}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          {view === 'history' && <HistoryView items={history} onOpen={open} onNew={() => goTo('new')} onDelete={(id) => setHistory((items) => items.filter((item) => item.id !== id))} />}
          {view === 'settings' && <SettingsView settings={settings} onChange={setSettings} onClear={() => setHistory([])} />}
        </main>
      </div>
    </div>
  )
}
