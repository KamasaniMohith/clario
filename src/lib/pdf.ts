import { jsPDF } from 'jspdf'
import { FIELDS, type Brief } from '../types'

const INK = '#242824'
const MUTED = '#6B716B'
const ACCENT = '#365B48'
const ACCENT_SOFT = '#DDE5DA'
const BORDER = '#E0DED7'

// jsPDF's built-in fonts have no rupee glyph, so write it as "INR".
const clean = (s: string) => s.replace(/₹/g, 'INR ')

export function exportPdf(b: Brief, title: string, category: string, agency: string) {
  const d = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = d.internal.pageSize.getWidth()
  const H = d.internal.pageSize.getHeight()
  const m = 56
  let y = m
  const room = (h: number) => { if (y + h > H - m) { d.addPage(); y = m } }

  d.setDrawColor(ACCENT)
  d.setLineWidth(1.25)
  d.line(m, y, m + 34, y)
  y += 19
  d.setFont('helvetica', 'bold')
  d.setFontSize(9)
  d.setTextColor(ACCENT)
  d.text(clean(`${agency} - Project brief`), m, y)
  y += 28
  d.setFont('times', 'bold')
  d.setFontSize(24)
  d.setTextColor(INK)
  const t = d.splitTextToSize(clean(title), W - 2 * m) as string[]
  d.text(t, m, y); y += t.length * 28
  d.setFont('helvetica', 'normal'); d.setFontSize(10); d.setTextColor(MUTED)
  d.text(`${category} - ${new Date().toLocaleDateString()}`, m, y); y += 14
  d.setDrawColor(BORDER)
  d.setLineWidth(0.7)
  d.line(m, y, W - m, y)
  y += 24

  for (const { key, label, list } of FIELDS) {
    room(50)
    if (key === 'budget' || key === 'timeline') {
      d.setFillColor(ACCENT_SOFT)
      d.rect(m, y - 10, W - 2 * m, 16, 'F')
      d.setTextColor(ACCENT)
    } else {
      d.setTextColor(INK)
    }
    d.setFont('helvetica', 'bold')
    d.setFontSize(11)
    d.text(label, key === 'budget' || key === 'timeline' ? m + 7 : m, y)
    y += 20
    d.setFont('helvetica', 'normal')
    d.setFontSize(10.5)
    d.setTextColor(INK)
    const v = b[key]
    const items = list ? (v as string[]) : [v as string]
    for (const item of items) {
      const lines = d.splitTextToSize(clean(item), W - 2 * m - (list ? 14 : 0)) as string[]
      lines.forEach((line, i) => {
        room(15)
        if (list && i === 0) d.text('\u2022', m, y)
        d.text(line, m + (list ? 14 : 0), y)
        y += 15
      })
      if (list) y += 3
    }
    y += 16
  }
  d.save(`${title.replace(/[^\w]+/g, '-').slice(0, 40).toLowerCase() || 'brief'}.pdf`)
}
