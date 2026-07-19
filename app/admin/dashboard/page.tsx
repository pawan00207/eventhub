'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
  ComposedChart, Legend, Line, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import {
  ArrowLeft, ArrowUpDown, Calendar, CheckCircle2, ChevronDown,
  ChevronUp, Clock, DollarSign, Download, LogOut, RefreshCw,
  Sparkles, Ticket, TrendingUp, Users, Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChartSkeleton, Skeleton, StatCardSkeleton, AdminTableSkeleton } from '@/components/ui/skeleton'
import { ThemeToggle } from '@/components/theme-toggle'
import { getAnalytics, getCurrentSession, getCurrentUser, signOut } from '@/lib/app-service'
import { exportToCSV, formatCurrency, getCategoryColor, getColorForIndex, CHART_COLORS } from '@/lib/analytics-utils'
import { toast } from 'sonner'

// ─── Types ────────────────────────────────────────────────────────────────────
type SortCol = 'registered' | 'attendanceRate' | 'fillRate' | 'revenue'
type SortDir = 'asc' | 'desc'
type Analytics = Awaited<ReturnType<typeof getAnalytics>>

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label, prefix = '', suffix = '' }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-[130px] rounded-xl border border-slate-200/70 bg-white/95 p-3 shadow-xl backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/95">
      {label && <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>}
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-xs text-slate-600 dark:text-slate-300">{entry.name}</span>
          </div>
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {prefix}{typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}{suffix}
          </span>
        </div>
      ))}
    </div>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KPICard({
  label, value, sub, icon: Icon, color, delay = 0,
}: {
  label: string; value: string; sub?: string
  icon: React.ElementType; color: string; delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="glass-panel rounded-[1.5rem] p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-1.5 text-3xl font-semibold tracking-tight">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
        </div>
        <div className="flex-shrink-0 rounded-2xl p-3" style={{ backgroundColor: `${color}18` }}>
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
      </div>
    </motion.div>
  )
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ tag, title }: { tag: string; title: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-blue-600">{tag}</p>
      <h2 className="mt-1 text-xl font-semibold">{title}</h2>
    </div>
  )
}

// ─── Chart Card wrapper ───────────────────────────────────────────────────────
function ChartCard({ children, header }: { children: React.ReactNode; header: React.ReactNode }) {
  return (
    <div className="glass-panel rounded-[2rem] p-6 flex flex-col gap-5">
      {header}
      {children}
    </div>
  )
}

// ─── Pie Legend ───────────────────────────────────────────────────────────────
function CustomPieLegend({ data }: { data: Array<{ name: string; value: number }> }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-2">
      {data.map((entry, i) => (
        <div key={entry.name} className="flex items-center gap-2 text-xs">
          <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: getCategoryColor(entry.name) || getColorForIndex(i) }} />
          <span className="truncate text-slate-600 dark:text-slate-300">{entry.name}</span>
          <span className="ml-auto font-semibold">{total > 0 ? Math.round((entry.value / total) * 100) : 0}%</span>
        </div>
      ))}
    </div>
  )
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({ value, color = '#3b82f6' }: { value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-zinc-700 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(value, 100)}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-medium w-8 text-right">{value}%</span>
    </div>
  )
}

// ─── Skeleton Dashboard ───────────────────────────────────────────────────────
function SkeletonDashboard() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.12),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] p-4 sm:p-6 lg:p-8 dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.1),_transparent_40%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)]">
      <div className="mx-auto max-w-7xl space-y-6">
        <Skeleton className="h-20 w-full rounded-[2rem]" />
        <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartSkeleton height={260} /><ChartSkeleton height={260} />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartSkeleton height={220} /><ChartSkeleton height={220} />
        </div>
        <AdminTableSkeleton rows={4} />
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const router = useRouter()
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [timeSince, setTimeSince] = useState('just now')
  const [sortBy, setSortBy] = useState<SortCol>('registered')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const refreshRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchData = useCallback(async (dateFilters?: { from?: string; to?: string }) => {
    try {
      const data = await getAnalytics(dateFilters ?? { from: fromDate || undefined, to: toDate || undefined })
      setAnalytics(data)
      setLastUpdated(new Date())
    } catch {
      toast.error('Failed to load analytics')
    }
  }, [fromDate, toDate])

  // Auth check + initial load
  useEffect(() => {
    const init = async () => {
      const session = await getCurrentSession()
      if (!session) { router.push('/auth/login'); return }
      const user = await getCurrentUser()
      if (!user || user.role !== 'ADMIN') { router.push('/dashboard'); return }
      await fetchData()
      setLoading(false)
    }
    init()
  }, [router, fetchData])

  // Auto-refresh every 30s
  useEffect(() => {
    refreshRef.current = setInterval(fetchData, 30_000)
    return () => { if (refreshRef.current) clearInterval(refreshRef.current) }
  }, [fetchData])

  // Update "Updated X ago" counter
  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.floor((Date.now() - lastUpdated.getTime()) / 1000)
      setTimeSince(s < 10 ? 'just now' : s < 60 ? `${s}s ago` : `${Math.floor(s / 60)}m ago`)
    }, 5000)
    return () => clearInterval(t)
  }, [lastUpdated])

  const handleSort = (col: SortCol) => {
    if (sortBy === col) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortBy(col); setSortDir('desc') }
  }

  const handleSignOut = async () => { await signOut(); router.push('/') }

  const handleExportCSV = () => {
    if (!analytics?.eventPopularity) return
    exportToCSV(
      analytics.eventPopularity.map(e => ({
        Event: e.title, Category: e.category, Registered: e.registered,
        Capacity: e.capacity, CheckedIn: e.checkedIn, AttendanceRate: `${e.attendanceRate}%`,
        FillRate: `${e.fillRate}%`, Fee: e.fee, Revenue: e.revenue, Views: e.views,
      })),
      `eventhub-analytics-${new Date().toISOString().split('T')[0]}.csv`
    )
    toast.success('CSV exported successfully')
  }

  const sortedEvents = useMemo(() => {
    if (!analytics?.eventPopularity) return []
    return [...analytics.eventPopularity].sort((a, b) => {
      const av = a[sortBy], bv = b[sortBy]
      return sortDir === 'desc' ? (bv as number) - (av as number) : (av as number) - (bv as number)
    })
  }, [analytics?.eventPopularity, sortBy, sortDir])

  const SortIcon = ({ col }: { col: SortCol }) => (
    <span className="ml-1 inline-flex flex-col opacity-50">
      {sortBy === col
        ? sortDir === 'desc' ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />
        : <ArrowUpDown className="h-3 w-3" />}
    </span>
  )

  if (loading) return <SkeletonDashboard />

  const data = analytics!
  const hasRevenue = (data.revenueTotal ?? 0) > 0

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.12),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] p-4 sm:p-6 lg:p-8 dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.1),_transparent_40%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)] text-slate-900 dark:text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* ── Header ── */}
        <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="flex-shrink-0 rounded-full p-2 transition hover:bg-slate-100 dark:hover:bg-white/10">
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.3em] text-blue-600">Admin</p>
                <h1 className="text-2xl font-semibold tracking-tight">Analytics Dashboard</h1>
              </div>
              <span className="hidden items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-[11px] font-medium text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                Live · {timeSince}
              </span>
            </div>

            {/* Date filters */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-blue-400 dark:border-white/10 dark:bg-zinc-900/80 dark:text-slate-200"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-blue-400 dark:border-white/10 dark:bg-zinc-900/80 dark:text-slate-200"
              />
              <Button size="sm" className="rounded-full text-xs h-8 active:scale-95"
                onClick={() => fetchData({ from: fromDate || undefined, to: toDate || undefined })}>
                Apply
              </Button>
              {(fromDate || toDate) && (
                <Button variant="ghost" size="sm" className="rounded-full text-xs h-8"
                  onClick={() => { setFromDate(''); setToDate(''); fetchData({}) }}>
                  Clear
                </Button>
              )}
              <div className="flex items-center gap-1 ml-1">
                <ThemeToggle />
                <Button variant="outline" size="sm" className="rounded-full text-xs h-8 gap-1.5 active:scale-95" onClick={() => fetchData()}>
                  <RefreshCw className="h-3 w-3" /> Refresh
                </Button>
                <Button size="sm" className="rounded-full text-xs h-8 gap-1.5 active:scale-95" onClick={handleExportCSV}>
                  <Download className="h-3 w-3" /> Export CSV
                </Button>
                <Button variant="ghost" size="sm" className="rounded-full text-xs h-8 gap-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20" onClick={handleSignOut}>
                  <LogOut className="h-3 w-3" /> Sign out
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* ── KPI Strip ── */}
        <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
          <KPICard delay={0}    label="Students"      value={String(data.totalStudents)}     sub="Registered accounts" icon={Users}        color="#3b82f6" />
          <KPICard delay={0.05} label="Events"        value={String(data.totalEvents)}       sub={`${data.upcomingEvents} upcoming`}       icon={Calendar}     color="#8b5cf6" />
          <KPICard delay={0.1}  label="Registrations" value={String(data.totalRegistrations)} sub="Across all events"  icon={Ticket}       color="#10b981" />
          <KPICard delay={0.15} label="Attendance"    value={`${data.attendanceRate}%`}      sub={`${data.checkedIn} checked in`}          icon={CheckCircle2} color="#f59e0b" />
          <KPICard delay={0.2}  label="Revenue"       value={formatCurrency(data.revenueTotal ?? 0)} sub="Total collected"  icon={DollarSign}   color="#ec4899" />
        </div>

        {/* ── Row 1: Trend + Category ── */}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
          <ChartCard header={<SectionHeader tag="Trend" title="Registrations over 30 days" />}>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={data.registrationTrend} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }}
                  tickLine={false} axisLine={false}
                  interval={Math.floor(data.registrationTrend.length / 6)} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="count" name="Registrations" stroke="#3b82f6"
                  strokeWidth={2.5} fill="url(#trendGrad)" dot={false} activeDot={{ r: 4, fill: '#3b82f6' }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard header={<SectionHeader tag="Distribution" title="By category" />}>
            {data.studentsByCategory.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={data.studentsByCategory} cx="50%" cy="50%" innerRadius={42} outerRadius={72}
                      dataKey="value" paddingAngle={3} strokeWidth={0}>
                      {data.studentsByCategory.map((entry, i) => (
                        <Cell key={i} fill={getCategoryColor(entry.name) || getColorForIndex(i)} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <CustomPieLegend data={data.studentsByCategory} />
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400 py-12">No data yet</div>
            )}
          </ChartCard>
        </div>

        {/* ── Row 2: Popularity + Peak Hours ── */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard header={<SectionHeader tag="Popularity" title="Events by registrations" />}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.eventPopularity} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" />
                <XAxis dataKey="shortTitle" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="registered" name="Registered" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {data.eventPopularity.map((entry, i) => (
                    <Cell key={i} fill={getCategoryColor(entry.category) || getColorForIndex(i)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard header={<SectionHeader tag="Timing" title="Peak registration hours" />}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={data.peakHours.filter((_, i) => i % 2 === 0)}
                margin={{ top: 4, right: 4, bottom: 0, left: -20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Registrations" radius={[4, 4, 0, 0]} maxBarSize={28}>
                  {data.peakHours.filter((_, i) => i % 2 === 0).map((entry, i) => (
                    <Cell key={i} fill={entry.count === Math.max(...data.peakHours.map(h => h.count)) ? '#f59e0b' : '#3b82f6'} opacity={0.8 + entry.count * 0.04} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ── Revenue Chart (conditional) ── */}
        <AnimatePresence>
          {hasRevenue && (data.revenueByEvent?.length ?? 0) > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <ChartCard header={<SectionHeader tag="Revenue" title="Income by event" />}>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={data.revenueByEvent} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`} />
                    <YAxis type="category" dataKey="title" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} width={90} />
                    <Tooltip content={<ChartTooltip prefix="₹" />} />
                    <Bar dataKey="revenue" name="Revenue" radius={[0, 6, 6, 0]} maxBarSize={28} fill="#ec4899" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Attendance Table ── */}
        <div className="glass-panel rounded-[2rem] overflow-hidden">
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/50 dark:border-white/10">
            <SectionHeader tag="Performance" title="Event attendance rates" />
            <div className="flex items-center gap-2">
              <Link href="/admin/events"><Button variant="outline" size="sm" className="rounded-full text-xs h-8">Manage Events</Button></Link>
              <Link href="/admin/announcements"><Button variant="outline" size="sm" className="rounded-full text-xs h-8">Announcements</Button></Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100/80 dark:border-white/5">
                  {[
                    { label: 'Event', col: null },
                    { label: 'Category', col: null },
                    { label: 'Registered', col: 'registered' as SortCol },
                    { label: 'Capacity', col: null },
                    { label: 'Attendance', col: 'attendanceRate' as SortCol },
                    { label: 'Fill Rate', col: 'fillRate' as SortCol },
                    { label: 'Revenue', col: 'revenue' as SortCol },
                  ].map(({ label, col }) => (
                    <th key={label}
                      className={`px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 ${col ? 'cursor-pointer select-none hover:text-slate-600 dark:hover:text-slate-200' : ''}`}
                      onClick={() => col && handleSort(col)}
                    >
                      {label}{col && <SortIcon col={col} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {sortedEvents.map((event, i) => (
                    <motion.tr
                      key={event.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: i * 0.03 }}
                      className="border-b border-slate-100/60 dark:border-white/5 hover:bg-slate-50/60 dark:hover:bg-white/3 transition-colors last:border-0"
                    >
                      <td className="px-4 py-3.5">
                        <Link href={`/events/${event.id}`} className="font-medium text-slate-800 dark:text-slate-200 hover:text-blue-600 transition-colors">
                          {event.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          className="rounded-full text-[10px] font-medium"
                          style={{ backgroundColor: `${getCategoryColor(event.category)}18`, color: getCategoryColor(event.category), border: `1px solid ${getCategoryColor(event.category)}30` }}
                        >
                          {event.category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">{event.registered}</td>
                      <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">{event.capacity}</td>
                      <td className="px-4 py-3.5 min-w-[140px]">
                        <ProgressBar value={event.attendanceRate} color="#10b981" />
                      </td>
                      <td className="px-4 py-3.5 min-w-[140px]">
                        <ProgressBar value={event.fillRate} color="#3b82f6" />
                      </td>
                      <td className="px-4 py-3.5 font-medium">
                        {event.fee > 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400">{formatCurrency(event.revenue)}</span>
                        ) : (
                          <span className="text-slate-400">Free</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
                {sortedEvents.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">No events found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Conversion Rate ── */}
        {data.conversionData && data.conversionData.some(d => d.views > 0) && (
          <ChartCard header={<SectionHeader tag="Funnel" title="Views → Registrations conversion" />}>
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={data.conversionData} margin={{ top: 4, right: 24, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" />
                <XAxis dataKey="title" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="left" dataKey="views" name="Views" fill="#94a3b8" opacity={0.5} radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar yAxisId="left" dataKey="registered" name="Registered" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Line yAxisId="right" type="monotone" dataKey="rate" name="Conv. %" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4, fill: '#f59e0b' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* ── Quick Actions Footer ── */}
        <div className="glass-panel rounded-[2rem] p-6">
          <SectionHeader tag="Quick actions" title="Jump to management" />
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Link href="/admin/events/create">
              <Button className="w-full rounded-full h-11 active:scale-95">
                <Zap className="mr-2 h-4 w-4" /> Create Event
              </Button>
            </Link>
            <Link href="/admin/events">
              <Button variant="outline" className="w-full rounded-full h-11 active:scale-95">
                <Calendar className="mr-2 h-4 w-4" /> Manage Events
              </Button>
            </Link>
            <Link href="/admin/announcements">
              <Button variant="outline" className="w-full rounded-full h-11 active:scale-95">
                <Sparkles className="mr-2 h-4 w-4" /> Announcements
              </Button>
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
