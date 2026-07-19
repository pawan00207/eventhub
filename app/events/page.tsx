'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CalendarDays, Clock3, MapPin, Search, Sparkles, Users2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getEvents } from '@/lib/app-service'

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
}

const mockEvents: EventItem[] = [
  {
    id: '1',
    title: 'Launch Lab Summit',
    description: 'An immersive evening of startup pitches, design sessions, and networking with founders.',
    category: 'TECH',
    venue: 'Innovation Hall',
    date: '2026-09-12',
    start_time: '19:30',
    available_seats: 42,
    total_seats: 120,
    banner_image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: '2',
    title: 'Midnight Showcase',
    description: 'Live performances, visual installations, and a cinematic way to celebrate campus creativity.',
    category: 'CULTURAL',
    venue: 'The Loft',
    date: '2026-09-18',
    start_time: '20:00',
    available_seats: 18,
    total_seats: 80,
    banner_image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: '3',
    title: 'Wellness Sprint',
    description: 'A calm, premium experience focused on movement, mindfulness, and connection.',
    category: 'SOCIAL',
    venue: 'Riverside Deck',
    date: '2026-09-24',
    start_time: '06:30',
    available_seats: 26,
    total_seats: 60,
    banner_image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
  },
]

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>(mockEvents)
  const [filteredEvents, setFilteredEvents] = useState<EventItem[]>(mockEvents)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [loading, setLoading] = useState(true)

  const categories = ['ALL', 'TECH', 'SPORTS', 'CULTURAL', 'ACADEMIC', 'SOCIAL']

  useEffect(() => {
    const loadEvents = async () => {
      const data = await getEvents()
      setEvents(data as EventItem[])
      setFilteredEvents(data as EventItem[])
      setLoading(false)
    }
    loadEvents()
  }, [])

  useEffect(() => {
    let filtered = events
    if (searchQuery) {
      filtered = filtered.filter((event) => event.title.toLowerCase().includes(searchQuery.toLowerCase()) || event.description.toLowerCase().includes(searchQuery.toLowerCase()))
    }
    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter((event) => event.category === selectedCategory)
    }
    setFilteredEvents(filtered)
  }, [events, searchQuery, selectedCategory])

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.12),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] p-4 text-slate-900 dark:text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Explore events</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Discover the next moment that matters.</h1>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">Find student-led experiences, design showcases, cultural nights, and wellness rituals that feel worthy of your time.</p>
            </div>
            <Link href="/dashboard">
              <Button className="rounded-full">My dashboard</Button>
            </Link>
          </div>
        </div>

        <div className="glass-panel rounded-[2rem] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search events" className="rounded-full pl-9" />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button key={category} variant={selectedCategory === category ? 'default' : 'outline'} className="rounded-full" onClick={() => setSelectedCategory(category)}>
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="glass-panel h-[360px] animate-pulse rounded-[1.75rem]" />
            ))}
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event, index) => (
              <motion.article key={event.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: index * 0.05 }} className="group overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white/80 shadow-[0_20px_80px_-35px_rgba(15,23,42,0.3)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_100px_-30px_rgba(37,99,235,0.35)] dark:border-white/10 dark:bg-zinc-900/70">
                <div className="relative h-48 overflow-hidden">
                  <img src={event.banner_image ?? 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80'} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.25em] text-white backdrop-blur">
                    {event.category}
                  </div>
                </div>
                <Card className="border-none bg-transparent shadow-none">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-semibold">{event.title}</h2>
                        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{event.description}</p>
                      </div>
                      <Badge className="rounded-full">{event.available_seats} seats</Badge>
                    </div>
                    <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-blue-600" /> {new Date(event.date).toLocaleDateString()}</div>
                      <div className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-blue-600" /> {event.start_time}</div>
                      <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-blue-600" /> {event.venue}</div>
                      <div className="flex items-center gap-2"><Users2 className="h-4 w-4 text-blue-600" /> {event.available_seats}/{event.total_seats} remaining</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button className="flex-1 rounded-full">Reserve</Button>
                      <Button variant="outline" className="rounded-full">Save</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-[2rem] p-10 text-center text-slate-600 dark:text-slate-300">No events matched your search. Try a wider filter or return soon for fresh updates.</div>
        )}
      </div>
    </div>
  )
}
