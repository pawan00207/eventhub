// ─── Chart Color Palette ─────────────────────────────────────────────────────
export const CHART_COLORS = [
  '#3b82f6', // blue-500
  '#8b5cf6', // violet-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#ec4899', // pink-500
  '#14b8a6', // teal-500
  '#f97316', // orange-500
  '#06b6d4', // cyan-500
  '#84cc16', // lime-500
]

export const CATEGORY_COLORS: Record<string, string> = {
  TECH: '#3b82f6',
  CULTURAL: '#ec4899',
  SOCIAL: '#10b981',
  SPORTS: '#f97316',
  ACADEMIC: '#8b5cf6',
  OTHER: '#6b7280',
}

export function getColorForIndex(i: number): string {
  return CHART_COLORS[i % CHART_COLORS.length]
}

export function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? '#6b7280'
}

// ─── Date Utilities ───────────────────────────────────────────────────────────
export function getLast30Days(): string[] {
  const days: string[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

export function getLast7Days(): string[] {
  return getLast30Days().slice(-7)
}

export function formatDateLabel(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function getHourLabel(hour: number): string {
  if (hour === 0) return '12am'
  if (hour < 12) return `${hour}am`
  if (hour === 12) return '12pm'
  return `${hour - 12}pm`
}

export function formatTimeSince(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  return `${Math.floor(minutes / 60)}h ago`
}

// ─── Number Formatting ────────────────────────────────────────────────────────
export function formatCurrency(amount: number, symbol = '₹'): string {
  if (amount === 0) return `${symbol}0`
  if (amount >= 100_000) return `${symbol}${(amount / 100_000).toFixed(1)}L`
  if (amount >= 1_000) return `${symbol}${(amount / 1_000).toFixed(1)}k`
  return `${symbol}${amount.toLocaleString()}`
}

export function truncateLabel(str: string, maxLen = 18): string {
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str
}

// ─── CSV Export ───────────────────────────────────────────────────────────────
type CsvRow = Record<string, string | number | boolean | null | undefined>

export function exportToCSV(rows: CsvRow[], filename: string): void {
  if (typeof window === 'undefined' || rows.length === 0) return

  const escape = (v: CsvRow[string]): string => {
    const s = v === null || v === undefined ? '' : String(v)
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s
  }

  const headers = Object.keys(rows[0])
  const csvLines = [
    headers.join(','),
    ...rows.map(row => headers.map(h => escape(row[h])).join(',')),
  ]

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
