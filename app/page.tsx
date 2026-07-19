'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  Clock3,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Users2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ThemeToggle } from '@/components/theme-toggle'

const stats = [
  { label: 'Events hosted', value: '2.4k+' },
  { label: 'Student registrations', value: '87k' },
  { label: 'Average attendance', value: '94%' },
]

const featuredEvents = [
  {
    name: 'Launch Lab Summit',
    meta: 'Tech • 12 Sep',
    description: 'An intimate evening of product demos, founder talks, and startup networking.',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Midnight Showcase',
    meta: 'Culture • 18 Sep',
    description: 'A cinematic showcase of student art, music, and design with live installations.',
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Wellness Sprint',
    meta: 'Wellness • 24 Sep',
    description: 'A calm, premium experience focused on movement, mindfulness, and connection.',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
  },
]

const categories = ['Innovation', 'Design', 'Sports', 'Culture', 'Career', 'Community']

const benefits = [
  'One-tap registration with a calm, polished experience.',
  'Live updates, reminders, and QR check-ins for every event.',
  'A premium dashboard designed for students, clubs, and admins alike.',
]

const testimonials = [
  {
    quote: 'It feels like a product I would happily pay for. Every interaction is deliberate and refined.',
    person: 'Ava Patel',
    role: 'Computer Science Lead',
  },
  {
    quote: 'The experience is incredibly smooth, from discovery to attendance. It feels premium from the first click.',
    person: 'Jordan Kim',
    role: 'Student Council VP',
  },
]

const faqs = [
  {
    question: 'Can clubs manage registrations without technical help?',
    answer: 'Yes. The admin experience is designed to be effortless, with simple event creation, attendee management, and polished controls.',
  },
  {
    question: 'Is the portal mobile-friendly?',
    answer: 'Absolutely. The UI is built mobile-first and adapts beautifully for phones, tablets, and large displays.',
  },
  {
    question: 'Does the product include premium visuals and motion?',
    answer: 'Yes. Motion, glass effects, and layered cards are used throughout to create a rich yet minimal experience.',
  },
]

export default function Page() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.16),_transparent_45%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] text-slate-900 dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.18),_transparent_45%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)] dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-8%] top-[-10%] h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-10 right-[-5%] h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
      </div>

      <nav className="sticky top-0 z-50 border-b border-white/60 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight transition-opacity hover:opacity-80">
            <span className="rounded-full bg-gradient-to-br from-blue-600 to-indigo-500 p-2 text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            EventHub
          </Link>
          <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
            <Link href="/events" className="hidden rounded-full px-3 py-2 transition hover:bg-slate-100 sm:inline-flex dark:hover:bg-white/10">
              Explore
            </Link>
            <ThemeToggle />
            <Link href="/auth/login">
              <Button variant="ghost" className="rounded-full active:scale-95">
                Login
              </Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button className="rounded-full active:scale-95">
                Create account
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="max-w-2xl">
          <Badge className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
            <BadgeCheck className="mr-2 h-3.5 w-3.5" /> Premium campus experiences, reimagined
          </Badge>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Make every college event feel effortless and unforgettable.
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300">
            EventHub blends refined design with powerful event discovery, registration, attendance, and planning workflows for student life communities.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/auth/sign-up" className="flex-1">
              <Button size="lg" className="w-full rounded-full px-6">
                Get started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/events" className="flex-1">
              <Button variant="outline" size="lg" className="w-full rounded-full px-6">
                <Play className="mr-2 h-4 w-4" /> Explore events
              </Button>
            </Link>
          </div>

          <div className="mt-8 rounded-3xl border border-slate-200/70 bg-white/80 p-4 shadow-[0_20px_80px_-30px_rgba(15,23,42,0.25)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3 py-3 dark:border-white/10 dark:bg-zinc-800/80">
              <Search className="h-4 w-4 text-slate-500" />
              <span className="flex-1 text-sm text-slate-600 dark:text-slate-300">Search hackathons, speakers, socials, and cultural nights</span>
              <Button size="sm" className="rounded-full">Search</Button>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 }} className="glass-panel rounded-[2rem] p-4 sm:p-5">
          <div className="rounded-[1.5rem] bg-gradient-to-br from-blue-600 via-indigo-500 to-slate-900 p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between text-sm text-blue-100">
              <span>Live signal</span>
              <span className="rounded-full border border-white/20 px-2 py-1">+24% this week</span>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur">
                  <p className="text-2xl font-semibold">{stat.value}</p>
                  <p className="mt-1 text-sm text-blue-100">{stat.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-2xl border border-white/15 bg-black/20 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-medium">Next summit</p>
                  <p className="mt-1 text-sm text-blue-100">Innovation Lab • 7:30 PM</p>
                </div>
                <div className="rounded-full bg-white/15 px-3 py-2 text-sm">Live</div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge key={category} variant="secondary" className="rounded-full border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-700 dark:border-white/10 dark:bg-zinc-900/70 dark:text-slate-200">
              {category}
            </Badge>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Featured events</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Curated for the momentum of student life.</h2>
          </div>
          <Link href="/events" className="flex items-center gap-1 text-sm font-medium text-slate-600 dark:text-slate-300">
            View all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {featuredEvents.map((event, index) => (
            <motion.article key={event.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.35, delay: index * 0.08 }} className="group overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white/80 shadow-[0_20px_80px_-35px_rgba(15,23,42,0.3)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_100px_-30px_rgba(37,99,235,0.35)] dark:border-white/10 dark:bg-zinc-900/70">
              <img src={event.image} alt={event.name} className="h-44 w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="p-5">
                <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                  <span>{event.meta}</span>
                  <Badge variant="secondary" className="rounded-full">New</Badge>
                </div>
                <h3 className="mt-3 text-xl font-semibold">{event.name}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{event.description}</p>
                <div className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600">
                  <Clock3 className="h-4 w-4" /> Reserve your seat
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="glass-panel rounded-[2rem] p-8">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Why EventHub</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Built to feel premium at every touchpoint.</h2>
            <div className="mt-6 space-y-4">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 text-blue-600" />
                  <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-panel rounded-[2rem] p-8">
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <Users2 className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium">Loved by student leaders</span>
            </div>
            <div className="mt-6 grid gap-4">
              {testimonials.map((item) => (
                <div key={item.person} className="rounded-[1.25rem] border border-slate-200/70 bg-white/70 p-5 dark:border-white/10 dark:bg-zinc-900/60">
                  <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">“{item.quote}”</p>
                  <div className="mt-4">
                    <p className="font-semibold">{item.person}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
        <div className="glass-panel rounded-[2rem] p-8 lg:p-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Frequently asked questions</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Everything you need to launch beautifully.</h2>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {faqs.map((faq) => (
              <details key={faq.question} className="rounded-[1.25rem] border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-zinc-900/60">
                <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-slate-100">{faq.question}</summary>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/70 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-600 dark:text-slate-300 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>© 2026 EventHub. Designed to feel like a premium product from the first interaction.</p>
          <div className="flex gap-4">
            <Link href="/events" className="transition hover:text-blue-600">Events</Link>
            <Link href="/auth/login" className="transition hover:text-blue-600">Login</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
