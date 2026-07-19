'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarDays, Clock3, MapPin, Search, Sparkles, Users2,
  SlidersHorizontal, X, ArrowUpDown, Calendar as CalendarIcon,
  Grid, List, Check, RotateCcw, AlertCircle, ChevronLeft, ChevronRight
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { EventCardSkeleton } from '@/components/ui/skeleton'
import { ThemeToggle } from '@/components/theme-toggle'
import { PageTransition } from '@/components/page-transition'
import { getEvents, registerForEvent, getCurrentUser, getCurrentSession } from '@/lib/app-service'
import { getCategoryColor } from '@/lib/analytics-utils'
import { toast } from 'sonner'

interface EventItem {
  id: string
  title: string
  description: string
  category: string
  venue: string
  date: string
  start_time: string
  available_seats: number
  total_seats: number
  banner_image: string | null
  fee?: number
}

// Helper function to highlight search keywords
function HighlightText({ text, highlight }: { text: string; highlight: string }) {
  if (!highlight.trim()) return <span>{text}</span>
  const regex = new RegExp(`(${highlight.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi')
  const parts = text.split(regex)
  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-blue-100 text-blue-900 rounded-[2px] px-0.5 dark:bg-blue-500/30 dark:text-blue-200">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </span>
  )
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  
  // Layout states
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'calendar'>('grid')
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'full'>('all')
  const [sortBy, setSortBy] = useState<'trending' | 'newest' | 'earliest' | 'most_registered'>('earliest')

  // Calendar specific state
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 8, 1)) // September 2026 based on seed data

  const categories = ['TECH', 'SPORTS', 'CULTURAL', 'ACADEMIC', 'SOCIAL']

  // Load events & user data
  useEffect(() => {
    const init = async () => {
      // Simulate natural loading delay
      const [eventsData, session] = await Promise.all([
        getEvents(),
        getCurrentSession(),
        new Promise(resolve => setTimeout(resolve, 600))
      ])
      setEvents(eventsData as EventItem[])
      if (session?.user) {
        setUserId(session.user.id)
      }
      setLoading(false)
    }
    init()
  }, [])

  // Toggle category select (multi-select)
  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    )
  }

  // Clear all filters
  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedCategories([])
    setStartDate('')
    setEndDate('')
    setStatusFilter('all')
    setSortBy('earliest')
    toast.success('Filters cleared')
  }

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0
    if (selectedCategories.length > 0) count++
    if (startDate) count++
    if (endDate) count++
    if (statusFilter !== 'all') count++
    return count
  }, [selectedCategories, startDate, endDate, statusFilter])

  // Filter and sort events
  const filteredEvents = useMemo(() => {
    let result = [...events]

    // Search query matching (title, description, venue)
    if (searchQuery) {
      const term = searchQuery.toLowerCase()
      result = result.filter(
        e =>
          e.title.toLowerCase().includes(term) ||
          e.description.toLowerCase().includes(term) ||
          e.venue.toLowerCase().includes(term)
      )
    }

    // Category filter (multi-select)
    if (selectedCategories.length > 0) {
      result = result.filter(e => selectedCategories.includes(e.category))
    }

    // Date range filter
    if (startDate) {
      result = result.filter(e => e.date >= startDate)
    }
    if (endDate) {
      result = result.filter(e => e.date <= endDate)
    }

    // Status filter
    if (statusFilter === 'open') {
      result = result.filter(e => e.available_seats > 0)
    } else if (statusFilter === 'full') {
      result = result.filter(e => e.available_seats <= 0)
    }

    // Sorting
    if (sortBy === 'trending') {
      // Sort by seat fill rate (total_seats - available_seats)
      result.sort((a, b) => (b.total_seats - b.available_seats) - (a.total_seats - a.available_seats))
    } else if (sortBy === 'newest') {
      result.reverse() // Seed events are added in order, so reverse for newest
    } else if (sortBy === 'earliest') {
      result.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    } else if (sortBy === 'most_registered') {
      result.sort((a, b) => (b.total_seats - b.available_seats) - (a.total_seats - a.available_seats))
    }

    return result
  }, [events, searchQuery, selectedCategories, startDate, endDate, statusFilter, sortBy])

  // Calendar rendering computations
  const calendarCells = useMemo(() => {
    const year = calendarDate.getFullYear()
    const month = calendarDate.getMonth()

    const firstDayIndex = new Date(year, month, 1).getDay()
    const totalDays = new Date(year, month + 1, 0).getDate()

    const cells = []
    
    // Fill empty cells before first day of the month
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push({ day: null, dateString: '' })
    }

    // Fill days of the month
    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(year, month, day)
      const dateString = d.toISOString().split('T')[0]
      cells.push({ day, dateString })
    }

    return cells
  }, [calendarDate])

  const handlePrevMonth = () => {
    setCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  const handleRegister = async (eventId: string) => {
    if (!userId) {
      toast.error('Please sign in to reserve a seat')
      return
    }
    try {
      await registerForEvent(userId, eventId)
      toast.success('Seat reserved successfully!')
      // Refresh events
      const eventsData = await getEvents()
      setEvents(eventsData as EventItem[])
    } catch (err: any) {
      toast.error(err.message || 'Failed to register')
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.12),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] p-4 text-slate-900 dark:text-slate-100 sm:p-6 lg:p-8 dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.1),_transparent_40%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)]">
        <div className="mx-auto max-w-7xl space-y-6">
          
          {/* Header Panel */}
          <div className="glass-panel rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-medium uppercase tracking-[0.3em] text-blue-600">Explore events</p>
                  <ThemeToggle />
                </div>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">Discover Campus Life</h1>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  Find student-led experiences, design showcases, cultural nights, and academic workshops.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/dashboard">
                  <Button className="rounded-full active:scale-95">My Dashboard</Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Sticky Search & Filter Bar */}
          <div className="sticky top-4 z-40 glass-panel rounded-[2rem] p-4 shadow-lg backdrop-blur-xl">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              
              {/* Real-time search */}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by event name, description, venue..."
                  className="rounded-full pl-10 h-11 border-slate-200 focus:border-blue-400 dark:border-white/10 dark:bg-zinc-900/80"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Mobile Filter Button */}
                <Button
                  variant="outline"
                  className="rounded-full h-11 px-4 lg:hidden relative active:scale-95"
                  onClick={() => setShowMobileFilters(true)}
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>

                {/* Desktop Category Quick Select */}
                <div className="hidden lg:flex gap-1.5">
                  {categories.map((cat) => {
                    const isSelected = selectedCategories.includes(cat)
                    return (
                      <Button
                        key={cat}
                        variant={isSelected ? 'default' : 'outline'}
                        className="rounded-full h-11 text-xs px-4 active:scale-95"
                        onClick={() => handleCategoryToggle(cat)}
                      >
                        {cat}
                      </Button>
                    )
                  })}
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center rounded-full bg-slate-100 dark:bg-zinc-900 p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`rounded-full h-9 w-9 ${viewMode === 'grid' ? 'bg-white shadow-sm dark:bg-zinc-800' : ''}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`rounded-full h-9 w-9 ${viewMode === 'list' ? 'bg-white shadow-sm dark:bg-zinc-800' : ''}`}
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`rounded-full h-9 w-9 ${viewMode === 'calendar' ? 'bg-white shadow-sm dark:bg-zinc-800' : ''}`}
                    onClick={() => setViewMode('calendar')}
                  >
                    <CalendarIcon className="h-4 w-4" />
                  </Button>
                </div>

                {/* Sorting Select */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e: any) => setSortBy(e.target.value)}
                    className="appearance-none rounded-full border border-slate-200 bg-white dark:bg-zinc-900/80 dark:border-white/10 px-4 pr-8 h-11 text-xs font-medium outline-none focus:border-blue-400 cursor-pointer"
                  >
                    <option value="earliest">Earliest Date</option>
                    <option value="newest">Newest First</option>
                    <option value="trending">Trending Now</option>
                    <option value="most_registered">Most Registrations</option>
                  </select>
                  <ArrowUpDown className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>

                {/* Clear filters */}
                {activeFilterCount > 0 && (
                  <Button
                    variant="ghost"
                    className="rounded-full h-11 text-xs px-3 hover:text-blue-600 dark:hover:text-blue-400"
                    onClick={handleClearFilters}
                  >
                    <RotateCcw className="h-3.5 w-3.5 mr-1" />
                    Reset
                  </Button>
                )}
              </div>

            </div>
          </div>

          {/* Result Count Strip */}
          <div className="flex items-center justify-between px-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Showing {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
            </p>
          </div>

          {/* Grid View */}
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel rounded-[2rem] p-12 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center justify-center gap-4"
            >
              <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-600" />
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No events found</h3>
                <p className="text-sm mt-1">Try expanding your filters or search terms.</p>
              </div>
              <Button onClick={handleClearFilters} className="rounded-full mt-2">
                Clear Filters
              </Button>
            </motion.div>
          ) : viewMode === 'grid' ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event, idx) => (
                <motion.article
                  key={event.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="group overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white/80 shadow-[0_20px_80px_-35px_rgba(15,23,42,0.15)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_100px_-30px_rgba(37,99,235,0.35)] dark:border-white/10 dark:bg-zinc-900/70"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={event.banner_image ?? 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80'}
                      alt={event.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute left-4 top-4 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md shadow-sm"
                      style={{ backgroundColor: `${getCategoryColor(event.category)}cc` }}
                    >
                      {event.category}
                    </div>
                  </div>
                  <Card className="border-none bg-transparent shadow-none">
                    <CardContent className="space-y-4 p-5">
                      <div className="space-y-1">
                        <h2 className="text-lg font-semibold tracking-tight line-clamp-1">
                          <HighlightText text={event.title} highlight={searchQuery} />
                        </h2>
                        <p className="text-xs leading-5 text-slate-500 dark:text-slate-400 line-clamp-2">
                          <HighlightText text={event.description} highlight={searchQuery} />
                        </p>
                      </div>
                      <div className="space-y-2 text-[13px] text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-white/5 pt-3">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                          <span>{new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock3 className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                          <span>{event.start_time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                          <span className="truncate">
                            <HighlightText text={event.venue} highlight={searchQuery} />
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users2 className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                          <span>{event.available_seats} of {event.total_seats} seats left</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-2">
                        <Link href={`/events/${event.id}`} className="flex-1">
                          <Button variant="outline" className="w-full rounded-full text-xs h-10 active:scale-95">
                            Details
                          </Button>
                        </Link>
                        {event.available_seats > 0 ? (
                          <Button
                            className="flex-1 rounded-full text-xs h-10 active:scale-95"
                            onClick={() => handleRegister(event.id)}
                          >
                            Reserve Seat
                          </Button>
                        ) : (
                          <Button disabled className="flex-1 rounded-full text-xs h-10 bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-600">
                            Fully Booked
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.article>
              ))}
            </div>
          ) : viewMode === 'list' ? (
            <div className="space-y-4">
              {filteredEvents.map((event, idx) => (
                <motion.article
                  key={event.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="group flex flex-col md:flex-row overflow-hidden rounded-[1.5rem] border border-slate-200/70 bg-white/80 shadow-[0_15px_60px_-30px_rgba(15,23,42,0.15)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_20px_80px_-25px_rgba(37,99,235,0.3)] dark:border-white/10 dark:bg-zinc-900/70"
                >
                  <div className="relative w-full md:w-64 h-48 md:h-auto flex-shrink-0 overflow-hidden">
                    <img
                      src={event.banner_image ?? 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80'}
                      alt={event.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge
                          className="rounded-full text-[10px] font-semibold tracking-wider"
                          style={{ backgroundColor: `${getCategoryColor(event.category)}18`, color: getCategoryColor(event.category), border: `1px solid ${getCategoryColor(event.category)}35` }}
                        >
                          {event.category}
                        </Badge>
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                          {event.available_seats} / {event.total_seats} seats left
                        </span>
                      </div>
                      <h2 className="text-xl font-bold tracking-tight">
                        <HighlightText text={event.title} highlight={searchQuery} />
                      </h2>
                      <p className="text-sm leading-6 text-slate-500 dark:text-slate-400 line-clamp-2">
                        <HighlightText text={event.description} highlight={searchQuery} />
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-white/5">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
                        <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-slate-400" /> {new Date(event.date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1.5"><Clock3 className="h-4 w-4 text-slate-400" /> {event.start_time}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" /> <HighlightText text={event.venue} highlight={searchQuery} /></span>
                      </div>
                      <div className="flex items-center gap-2 min-w-[200px] md:min-w-0">
                        <Link href={`/events/${event.id}`} className="flex-1 md:flex-initial">
                          <Button variant="outline" className="rounded-full text-xs h-9 px-4 active:scale-95 w-full">Details</Button>
                        </Link>
                        {event.available_seats > 0 ? (
                          <Button className="rounded-full text-xs h-9 px-4 active:scale-95 flex-1 md:flex-initial" onClick={() => handleRegister(event.id)}>Reserve</Button>
                        ) : (
                          <Button disabled className="rounded-full text-xs h-9 px-4 flex-1 md:flex-initial bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-600">Full</Button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            /* Premium Custom Calendar Month Grid */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel rounded-[2rem] p-6 shadow-xl"
            >
              {/* Calendar Month Selector */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    {calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </h2>
                  <p className="text-xs text-slate-400">Click any event block to check details or register</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="rounded-full h-9 w-9" onClick={handlePrevMonth}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" className="rounded-full px-3" onClick={() => setCalendarDate(new Date(2026, 8, 1))}>
                    Current Month
                  </Button>
                  <Button variant="outline" size="icon" className="rounded-full h-9 w-9" onClick={handleNextMonth}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 border-b border-slate-100 dark:border-white/5 pb-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                  <div key={d} className="py-1">{d}</div>
                ))}
              </div>

              {/* Day Cells Grid */}
              <div className="grid grid-cols-7 gap-2 auto-rows-[120px]">
                {calendarCells.map((cell, idx) => {
                  const dayEvents = cell.day
                    ? events.filter(e => e.date === cell.dateString && e.status !== 'DRAFT')
                    : []
                  
                  return (
                    <div
                      key={idx}
                      className={`relative rounded-xl border p-2 flex flex-col justify-between overflow-hidden transition-colors ${
                        cell.day
                          ? 'border-slate-200/50 bg-white/40 hover:bg-slate-50/50 dark:border-white/5 dark:bg-zinc-950/20 dark:hover:bg-zinc-950/40'
                          : 'border-transparent bg-transparent opacity-20'
                      }`}
                    >
                      {cell.day && (
                        <>
                          <span className="text-xs font-bold text-slate-400">{cell.day}</span>
                          <div className="flex-1 overflow-y-auto space-y-1 mt-1 scrollbar-none">
                            {dayEvents.map(e => (
                              <Link key={e.id} href={`/events/${e.id}`}>
                                <div
                                  className="text-[10px] font-semibold p-1 rounded-md truncate transition hover:brightness-95 active:scale-95 cursor-pointer block border-l-2 mb-1"
                                  style={{
                                    backgroundColor: `${getCategoryColor(e.category)}15`,
                                    color: getCategoryColor(e.category),
                                    borderLeftColor: getCategoryColor(e.category)
                                  }}
                                  title={e.title}
                                >
                                  {e.start_time} - {e.title}
                                </div>
                              </Link>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* Desktop Sidebar / Filters Drawer (Overlay) */}
          <AnimatePresence>
            {showMobileFilters && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowMobileFilters(false)}
                  className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                />
                
                {/* Panel Drawer */}
                <motion.div
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                  className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-white dark:bg-zinc-950 shadow-2xl p-6 overflow-y-auto"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-4 mb-4">
                    <h3 className="font-bold text-lg">Filters</h3>
                    <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setShowMobileFilters(false)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>

                  <div className="space-y-6">
                    {/* Category Multi-select */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Categories</label>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => {
                          const isSelected = selectedCategories.includes(cat)
                          return (
                            <Button
                              key={cat}
                              variant={isSelected ? 'default' : 'outline'}
                              className="rounded-full text-xs h-9 px-3 active:scale-95"
                              onClick={() => handleCategoryToggle(cat)}
                            >
                              {cat}
                              {isSelected && <Check className="h-3 w-3 ml-1" />}
                            </Button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Date picker range */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Date Range</label>
                      <div className="grid gap-2">
                        <div>
                          <span className="text-[10px] text-slate-400">From</span>
                          <input
                            type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                            className="w-full mt-1 rounded-xl border border-slate-200 bg-white/80 dark:border-white/10 dark:bg-zinc-900/80 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-blue-400"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400">To</span>
                          <input
                            type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                            className="w-full mt-1 rounded-xl border border-slate-200 bg-white/80 dark:border-white/10 dark:bg-zinc-900/80 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-blue-400"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Status Filter */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Availability</label>
                      <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-zinc-900 p-1 rounded-full">
                        {(['all', 'open', 'full'] as const).map((s) => (
                          <Button
                            key={s}
                            variant="ghost"
                            className={`rounded-full text-xs h-8 capitalize ${statusFilter === s ? 'bg-white shadow-sm dark:bg-zinc-800' : ''}`}
                            onClick={() => setStatusFilter(s)}
                          >
                            {s}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="absolute bottom-6 left-6 right-6 flex gap-3">
                    <Button variant="outline" className="flex-1 rounded-full" onClick={handleClearFilters}>
                      Reset All
                    </Button>
                    <Button className="flex-1 rounded-full" onClick={() => setShowMobileFilters(false)}>
                      Apply Filters
                    </Button>
                  </div>

                </motion.div>
              </>
            )}
          </AnimatePresence>

        </div>
      </div>
    </PageTransition>
  )
}
