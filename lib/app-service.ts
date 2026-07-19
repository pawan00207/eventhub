import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const signUpSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  department: z.string().optional(),
  year: z.string().optional(),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

export const resetPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export type UserRole = 'STUDENT' | 'ADMIN'

export interface AppUser {
  id: string
  name: string
  email: string
  role: UserRole
  department?: string
  year?: string
  phone?: string
  avatar?: string
}

export interface AppSession {
  user: AppUser
  expiresAt: string
}

export interface EventItem {
  id: string
  title: string
  description: string
  category: string
  venue: string
  organizer: string
  date: string
  start_time: string
  end_time: string
  registration_deadline: string
  total_seats: number
  available_seats: number
  banner_image: string | null
  status: string
  created_by: string
  created_at: string
  updated_at: string
  fee?: number
}

export interface RegistrationRecord {
  id: string
  user_id: string
  event_id: string
  qr_code: string
  checked_in: boolean
  checked_in_at: string | null
  created_at: string
  updated_at: string
  event?: EventItem
}

export interface AnnouncementItem {
  id: string
  title: string
  content: string
  priority: string
  pinned: boolean
  created_by: string
  created_at: string
  updated_at: string
}

export interface NotificationItem {
  id: string
  user_id: string
  title: string
  message: string
  type: string
  read: boolean
  link?: string | null
  created_at: string
}

interface DemoStore {
  users: AppUser[]
  events: EventItem[]
  registrations: RegistrationRecord[]
  announcements: AnnouncementItem[]
  notifications: NotificationItem[]
  viewCounts: Record<string, number>
}

const STORAGE_KEY = 'eventhub-demo-store-v2'
const SESSION_KEY = 'eventhub-session-v1'

const seedEvents: EventItem[] = [
  {
    id: 'event-1',
    title: 'Launch Lab Summit',
    description: 'An immersive evening of startup pitches, design sessions, and networking with founders.',
    category: 'TECH',
    venue: 'Innovation Hall',
    organizer: 'Innovation Club',
    date: '2026-09-12',
    start_time: '19:30',
    end_time: '21:30',
    registration_deadline: '2026-09-10',
    total_seats: 120,
    available_seats: 78,
    banner_image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
    status: 'PUBLISHED',
    created_by: 'admin-user',
    created_at: '2026-07-01T10:00:00.000Z',
    updated_at: '2026-07-01T10:00:00.000Z',
    fee: 150,
  },
  {
    id: 'event-2',
    title: 'Midnight Showcase',
    description: 'Live performances, visual installations, and a cinematic way to celebrate campus creativity.',
    category: 'CULTURAL',
    venue: 'The Loft',
    organizer: 'Arts Society',
    date: '2026-09-18',
    start_time: '20:00',
    end_time: '23:00',
    registration_deadline: '2026-09-16',
    total_seats: 80,
    available_seats: 64,
    banner_image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
    status: 'PUBLISHED',
    created_by: 'admin-user',
    created_at: '2026-07-02T10:00:00.000Z',
    updated_at: '2026-07-02T10:00:00.000Z',
    fee: 200,
  },
  {
    id: 'event-3',
    title: 'Wellness Sprint',
    description: 'A calm, premium experience focused on movement, mindfulness, and connection.',
    category: 'SOCIAL',
    venue: 'Riverside Deck',
    organizer: 'Wellness Circle',
    date: '2026-09-24',
    start_time: '06:30',
    end_time: '08:30',
    registration_deadline: '2026-09-20',
    total_seats: 60,
    available_seats: 49,
    banner_image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
    status: 'PUBLISHED',
    created_by: 'admin-user',
    created_at: '2026-07-03T10:00:00.000Z',
    updated_at: '2026-07-03T10:00:00.000Z',
    fee: 0,
  },
]

const seedAnnouncements: AnnouncementItem[] = [
  {
    id: 'announcement-1',
    title: 'Campus-wide orientation update',
    content: 'Please confirm your profile before the welcome event.',
    priority: 'high',
    pinned: true,
    created_by: 'admin-user',
    created_at: '2026-07-10T12:00:00.000Z',
    updated_at: '2026-07-10T12:00:00.000Z',
  },
]

function daysAgoISO(days: number, hour: number, minute = 0): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

const seedRegistrations: RegistrationRecord[] = [
  { id: 'sreg-1', user_id: 'student-2', event_id: 'event-1', qr_code: 'EVENT-event-1-student-2', checked_in: true,  checked_in_at: daysAgoISO(26, 20), created_at: daysAgoISO(28, 9,  30), updated_at: daysAgoISO(28, 9) },
  { id: 'sreg-2', user_id: 'student-3', event_id: 'event-1', qr_code: 'EVENT-event-1-student-3', checked_in: false, checked_in_at: null,               created_at: daysAgoISO(25, 19,  0), updated_at: daysAgoISO(25, 19) },
  { id: 'sreg-3', user_id: 'student-4', event_id: 'event-2', qr_code: 'EVENT-event-2-student-4', checked_in: true,  checked_in_at: daysAgoISO(21, 21), created_at: daysAgoISO(22, 20,  0), updated_at: daysAgoISO(22, 20) },
  { id: 'sreg-4', user_id: 'student-5', event_id: 'event-2', qr_code: 'EVENT-event-2-student-5', checked_in: false, checked_in_at: null,               created_at: daysAgoISO(21, 15,  0), updated_at: daysAgoISO(21, 15) },
  { id: 'sreg-5', user_id: 'student-2', event_id: 'event-2', qr_code: 'EVENT-event-2-student-2', checked_in: true,  checked_in_at: daysAgoISO(18, 21), created_at: daysAgoISO(19, 11,  0), updated_at: daysAgoISO(19, 11) },
  { id: 'sreg-6', user_id: 'student-3', event_id: 'event-3', qr_code: 'EVENT-event-3-student-3', checked_in: false, checked_in_at: null,               created_at: daysAgoISO(14, 18,  0), updated_at: daysAgoISO(14, 18) },
  { id: 'sreg-7', user_id: 'student-4', event_id: 'event-3', qr_code: 'EVENT-event-3-student-4', checked_in: true,  checked_in_at: daysAgoISO(11, 8),  created_at: daysAgoISO(12, 14,  0), updated_at: daysAgoISO(12, 14) },
  { id: 'sreg-8', user_id: 'student-5', event_id: 'event-1', qr_code: 'EVENT-event-1-student-5', checked_in: true,  checked_in_at: daysAgoISO(6,  20), created_at: daysAgoISO(7,  21,  0), updated_at: daysAgoISO(7,  21) },
  { id: 'sreg-9', user_id: 'student-2', event_id: 'event-3', qr_code: 'EVENT-event-3-student-2', checked_in: false, checked_in_at: null,               created_at: daysAgoISO(5,  8,   0), updated_at: daysAgoISO(5,  8) },
  { id: 'sreg-10',user_id: 'student-5', event_id: 'event-3', qr_code: 'EVENT-event-3-student-5', checked_in: false, checked_in_at: null,               created_at: daysAgoISO(2,  19,  0), updated_at: daysAgoISO(2,  19) },
]

function createSeedStore(): DemoStore {
  const admin: AppUser = {
    id: 'admin-user',
    name: 'Admin User',
    email: 'admin@college.edu',
    role: 'ADMIN',
    department: 'Administration',
    year: 'Admin',
  }

  const student: AppUser = {
    id: 'student-user',
    name: 'Ava Patel',
    email: 'student@college.edu',
    role: 'STUDENT',
    department: 'Computer Science',
    year: '3rd year',
  }

  const extraStudents: AppUser[] = [
    { id: 'student-2', name: 'Rahul Sharma',  email: 'rahul@college.edu',  role: 'STUDENT', department: 'Electrical Engineering', year: '2nd year' },
    { id: 'student-3', name: 'Priya Singh',   email: 'priya@college.edu',  role: 'STUDENT', department: 'Mechanical Engineering',  year: '1st year' },
    { id: 'student-4', name: 'Arjun Nair',    email: 'arjun@college.edu',  role: 'STUDENT', department: 'Mathematics',             year: '4th year' },
    { id: 'student-5', name: 'Meera Iyer',    email: 'meera@college.edu',  role: 'STUDENT', department: 'Physics',                  year: '3rd year' },
  ]

  return {
    users: [admin, student, ...extraStudents],
    events: seedEvents,
    registrations: seedRegistrations,
    announcements: seedAnnouncements,
    notifications: [],
    viewCounts: { 'event-1': 89, 'event-2': 145, 'event-3': 67 },
  }
}

function getStorage(): DemoStore {
  if (typeof window === 'undefined') {
    return createSeedStore()
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const fresh = createSeedStore()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
      return fresh
    }

    const parsed = JSON.parse(raw) as DemoStore
    return {
      users: parsed.users ?? [],
      events: parsed.events ?? [],
      registrations: parsed.registrations ?? [],
      announcements: parsed.announcements ?? [],
      notifications: parsed.notifications ?? [],
      viewCounts: parsed.viewCounts ?? {},
    }
  } catch {
    const fresh = createSeedStore()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
    return fresh
  }
}

function persistStorage(store: DemoStore) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

function readSession(): AppSession | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AppSession
  } catch {
    return null
  }
}

function persistSession(session: AppSession) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  document.cookie = `eventhub-session=${encodeURIComponent(JSON.stringify(session))}; path=/; max-age=86400`
}

function clearSession() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(SESSION_KEY)
  document.cookie = 'eventhub-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

function getDefaultPasswordForEmail(email: string) {
  if (email.includes('admin')) return 'Admin123!'
  return 'Student123!'
}

export async function signInWithPassword(input: { email: string; password: string }) {
  const parsed = signInSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'Invalid credentials')
  }

  const store = getStorage()
  const user = store.users.find((entry) => entry.email.toLowerCase() === input.email.toLowerCase())
  if (!user) {
    const fallbackPassword = getDefaultPasswordForEmail(input.email)
    if (input.password !== fallbackPassword) {
      throw new Error('Invalid email or password')
    }
    const created = {
      id: input.email.includes('admin') ? 'admin-user' : 'student-user',
      name: input.email.includes('admin') ? 'Admin User' : 'Ava Patel',
      email: input.email,
      role: input.email.includes('admin') ? 'ADMIN' : 'STUDENT',
      department: input.email.includes('admin') ? 'Administration' : 'Computer Science',
      year: input.email.includes('admin') ? 'Admin' : '3rd year',
    }
    store.users.push(created)
    persistStorage(store)
    const session = { user: created, expiresAt: new Date(Date.now() + 8_640_000_000).toISOString() }
    persistSession(session)
    return session
  }

  if (user.email === 'admin@college.edu' && input.password !== 'Admin123!') {
    throw new Error('Invalid email or password')
  }

  if (user.email === 'student@college.edu' && input.password !== 'Student123!') {
    throw new Error('Invalid email or password')
  }

  const session = { user, expiresAt: new Date(Date.now() + 8_640_000_000).toISOString() }
  persistSession(session)
  return session
}

export async function signUpWithPassword(input: { name: string; email: string; password: string; department?: string; year?: string }) {
  const parsed = signUpSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'Invalid signup data')
  }

  const store = getStorage()
  if (store.users.some((entry) => entry.email.toLowerCase() === input.email.toLowerCase())) {
    throw new Error('An account with this email already exists')
  }

  const user: AppUser = {
    id: makeId('user'),
    name: input.name,
    email: input.email,
    role: 'STUDENT',
    department: input.department,
    year: input.year,
  }

  store.users.push(user)
  persistStorage(store)

  const session = { user, expiresAt: new Date(Date.now() + 8_640_000_000).toISOString() }
  persistSession(session)
  return session
}

export async function requestPasswordReset(input: { email: string }) {
  const parsed = forgotPasswordSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'Invalid email')
  }

  const store = getStorage()
  const user = store.users.find((entry) => entry.email.toLowerCase() === input.email.toLowerCase())
  if (!user) {
    return { success: true }
  }

  return { success: true, email: input.email }
}

export async function resetPassword(input: { password: string }) {
  const parsed = resetPasswordSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'Invalid password')
  }

  return { success: true }
}

export async function getCurrentSession() {
  return readSession()
}

export async function signOut() {
  clearSession()
  return { success: true }
}

export async function getCurrentUser() {
  const session = await getCurrentSession()
  return session?.user ?? null
}

export async function getAllEvents() {
  const store = getStorage()
  return [...store.events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export async function getEvents(filters?: { category?: string; searchQuery?: string; upcomingOnly?: boolean }) {
  const store = getStorage()
  let events = [...store.events].filter((event) => event.status === 'PUBLISHED')

  if (filters?.category && filters.category !== 'ALL') {
    events = events.filter((event) => event.category === filters.category)
  }

  if (filters?.upcomingOnly) {
    events = events.filter((event) => new Date(event.date) >= new Date())
  }

  if (filters?.searchQuery) {
    const term = filters.searchQuery.toLowerCase()
    events = events.filter((event) => event.title.toLowerCase().includes(term) || event.description.toLowerCase().includes(term))
  }

  return events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export async function getEventById(eventId: string) {
  const store = getStorage()
  return store.events.find((event) => event.id === eventId) ?? null
}

export async function createEvent(input: Partial<EventItem> & { title: string; description: string; venue: string; date: string; total_seats: number }) {
  const store = getStorage()
  const event: EventItem = {
    id: makeId('event'),
    title: input.title,
    description: input.description,
    category: input.category ?? 'OTHER',
    venue: input.venue,
    organizer: input.organizer ?? 'Campus Team',
    date: input.date,
    start_time: input.start_time ?? '09:00',
    end_time: input.end_time ?? '10:00',
    registration_deadline: input.registration_deadline ?? input.date,
    total_seats: input.total_seats,
    available_seats: input.total_seats,
    banner_image: input.banner_image ?? null,
    status: input.status ?? 'DRAFT',
    created_by: input.created_by ?? 'admin-user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  store.events.unshift(event)
  persistStorage(store)
  return event
}

export async function updateEvent(eventId: string, input: Partial<EventItem>) {
  const store = getStorage()
  const event = store.events.find((entry) => entry.id === eventId)
  if (!event) throw new Error('Event not found')
  Object.assign(event, input, { updated_at: new Date().toISOString() })
  persistStorage(store)
  return event
}

export async function deleteEvent(eventId: string) {
  const store = getStorage()
  store.events = store.events.filter((entry) => entry.id !== eventId)
  store.registrations = store.registrations.filter((entry) => entry.event_id !== eventId)
  persistStorage(store)
  return { success: true }
}

export async function getUserRegistrations(userId: string) {
  const store = getStorage()
  return store.registrations
    .filter((registration) => registration.user_id === userId)
    .map((registration) => ({
      ...registration,
      event: store.events.find((event) => event.id === registration.event_id),
    }))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export async function registerForEvent(userId: string, eventId: string) {
  const store = getStorage()
  const event = store.events.find((entry) => entry.id === eventId)
  if (!event) throw new Error('Event not found')
  if (event.available_seats <= 0) throw new Error('No seats available')
  if (new Date(event.registration_deadline) < new Date()) throw new Error('Registration deadline has passed')
  const existing = store.registrations.find((registration) => registration.user_id === userId && registration.event_id === eventId)
  if (existing) throw new Error('You are already registered')

  const registration: RegistrationRecord = {
    id: makeId('registration'),
    user_id: userId,
    event_id: eventId,
    qr_code: `EVENT-${eventId}-${userId}`,
    checked_in: false,
    checked_in_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  store.registrations.push(registration)
  event.available_seats -= 1
  store.notifications.push({
    id: makeId('notification'),
    user_id: userId,
    title: 'Registration confirmed',
    message: `You registered for ${event.title}`,
    type: 'success',
    read: false,
    created_at: new Date().toISOString(),
  })
  persistStorage(store)
  return registration
}

export async function cancelRegistration(userId: string, eventId: string) {
  const store = getStorage()
  const registration = store.registrations.find((entry) => entry.user_id === userId && entry.event_id === eventId)
  if (!registration) throw new Error('Registration not found')
  const event = store.events.find((entry) => entry.id === eventId)
  if (event) event.available_seats += 1
  store.registrations = store.registrations.filter((entry) => entry.id !== registration.id)
  store.notifications.push({
    id: makeId('notification'),
    user_id: userId,
    title: 'Registration cancelled',
    message: `Your registration for ${event?.title ?? 'the event'} was cancelled`,
    type: 'warning',
    read: false,
    created_at: new Date().toISOString(),
  })
  persistStorage(store)
  return { success: true }
}

export async function getAnnouncements() {
  const store = getStorage()
  return [...store.announcements].sort((a, b) => Number(b.pinned) - Number(a.pinned))
}

export async function createAnnouncement(input: { title: string; content: string; priority?: string; pinned?: boolean }) {
  const store = getStorage()
  const announcement: AnnouncementItem = {
    id: makeId('announcement'),
    title: input.title,
    content: input.content,
    priority: input.priority ?? 'normal',
    pinned: input.pinned ?? false,
    created_by: 'admin-user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  store.announcements.unshift(announcement)
  persistStorage(store)
  return announcement
}

export async function updateAnnouncement(announcementId: string, input: Partial<AnnouncementItem>) {
  const store = getStorage()
  const announcement = store.announcements.find((entry) => entry.id === announcementId)
  if (!announcement) throw new Error('Announcement not found')
  Object.assign(announcement, input, { updated_at: new Date().toISOString() })
  persistStorage(store)
  return announcement
}

export async function deleteAnnouncement(announcementId: string) {
  const store = getStorage()
  store.announcements = store.announcements.filter((entry) => entry.id !== announcementId)
  persistStorage(store)
  return { success: true }
}

export async function getNotifications(userId: string) {
  const store = getStorage()
  return store.notifications.filter((notification) => notification.user_id === userId).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export async function markNotificationAsRead(notificationId: string) {
  const store = getStorage()
  const notification = store.notifications.find((entry) => entry.id === notificationId)
  if (!notification) throw new Error('Notification not found')
  notification.read = true
  persistStorage(store)
  return notification
}

export async function deleteNotification(notificationId: string) {
  const store = getStorage()
  store.notifications = store.notifications.filter((entry) => entry.id !== notificationId)
  persistStorage(store)
  return { success: true }
}

export async function trackEventView(eventId: string) {
  if (typeof window === 'undefined') return
  const store = getStorage()
  if (!store.viewCounts) store.viewCounts = {}
  store.viewCounts[eventId] = (store.viewCounts[eventId] ?? 0) + 1
  persistStorage(store)
}

export async function getAnalytics(filters?: { from?: string; to?: string }) {
  const store = getStorage()

  // Apply date range filter to registrations
  let regs = store.registrations
  if (filters?.from) regs = regs.filter(r => r.created_at >= filters.from!)
  if (filters?.to)   regs = regs.filter(r => r.created_at <= filters.to! + 'T23:59:59')

  const totalStudents   = store.users.filter(u => u.role === 'STUDENT').length
  const totalEvents     = store.events.filter(e => e.status === 'PUBLISHED').length
  const upcomingEvents  = store.events.filter(e => e.status === 'PUBLISHED' && new Date(e.date) >= new Date()).length
  const totalRegs       = regs.length
  const checkedInTotal  = regs.filter(r => r.checked_in).length
  const attendanceRate  = totalRegs > 0 ? Math.round((checkedInTotal / totalRegs) * 100) : 0

  // ── Registration trend (last 30 days) ──────────────────────────────────
  const last30: string[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    last30.push(d.toISOString().split('T')[0])
  }
  const registrationTrend = last30.map(date => ({
    date,
    label: new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count: regs.filter(r => r.created_at.startsWith(date)).length,
  }))

  // ── Students by category (registrations per event category) ────────────
  const catCounts: Record<string, number> = {}
  for (const reg of regs) {
    const ev = store.events.find(e => e.id === reg.event_id)
    if (ev) catCounts[ev.category] = (catCounts[ev.category] ?? 0) + 1
  }
  const studentsByCategory = Object.entries(catCounts).map(([name, value]) => ({ name, value }))

  // ── Event popularity table ──────────────────────────────────────────────
  const eventPopularity = store.events.map(ev => {
    const evRegs      = regs.filter(r => r.event_id === ev.id)
    const evCheckedIn = evRegs.filter(r => r.checked_in).length
    const registered  = evRegs.length
    const capacity    = ev.total_seats
    const fee         = ev.fee ?? 0
    const title       = ev.title
    const shortTitle  = title.length > 18 ? title.slice(0, 18) + '…' : title
    return {
      id: ev.id,
      title,
      shortTitle,
      category: ev.category,
      registered,
      capacity,
      available: ev.available_seats,
      checkedIn: evCheckedIn,
      attendanceRate: registered > 0 ? Math.round((evCheckedIn / registered) * 100) : 0,
      fillRate: capacity > 0 ? Math.round(((capacity - ev.available_seats) / capacity) * 100) : 0,
      fee,
      revenue: registered * fee,
      views: store.viewCounts?.[ev.id] ?? 0,
    }
  }).sort((a, b) => b.registered - a.registered)

  // ── Peak registration hours ─────────────────────────────────────────────
  const hourBuckets = Array.from({ length: 24 }, (_, h) => {
    const label = h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`
    return { hour: h, label, count: 0 }
  })
  for (const reg of regs) {
    const h = new Date(reg.created_at).getHours()
    hourBuckets[h].count++
  }

  // ── Revenue ─────────────────────────────────────────────────────────────
  const revenueTotal    = eventPopularity.reduce((s, e) => s + e.revenue, 0)
  const revenueByEvent  = eventPopularity
    .filter(e => e.fee > 0)
    .map(e => ({ title: e.shortTitle, revenue: e.revenue, fee: e.fee, registered: e.registered }))

  // ── Conversion rate (views → registrations) ──────────────────────────
  const conversionData = eventPopularity.map(e => ({
    title: e.shortTitle,
    views: e.views,
    registered: e.registered,
    rate: e.views > 0 ? Math.round((e.registered / e.views) * 100) : 0,
  }))

  // ── Legacy compat ───────────────────────────────────────────────────────
  const categoryCounts = store.events.reduce<Record<string, number>>((acc, ev) => {
    acc[ev.category] = (acc[ev.category] ?? 0) + 1
    return acc
  }, {})
  const popularCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const seatUtilization   = store.events.reduce(
    (acc, ev) => acc + ((ev.total_seats - ev.available_seats) / Math.max(ev.total_seats, 1)) * 100, 0
  ) / Math.max(store.events.length, 1)

  return {
    // Core KPIs
    totalStudents,
    totalEvents,
    upcomingEvents,
    attendanceRate,
    registrations: totalRegs,
    totalRegistrations: totalRegs,
    checkedIn: checkedInTotal,
    revenueTotal,
    seatUtilization,
    // Charts
    registrationTrend,
    studentsByCategory,
    eventPopularity,
    peakHours: hourBuckets,
    revenueByEvent,
    conversionData,
    // Legacy
    popularCategories,
    topEvents: [...store.events].sort((a, b) => b.available_seats - a.available_seats).slice(0, 3),
  }
}

export async function getAttendees(eventId: string) {
  const store = getStorage()
  return store.registrations
    .filter((registration) => registration.event_id === eventId)
    .map((registration) => {
      const user = store.users.find((entry) => entry.id === registration.user_id)
      return {
        id: registration.id,
        name: user?.name ?? 'Unknown',
        email: user?.email ?? 'Unknown',
        qr_code: registration.qr_code,
        checked_in: registration.checked_in,
        checked_in_at: registration.checked_in_at,
      }
    })
}

export async function checkInRegistration(registrationId: string) {
  const store = getStorage()
  const registration = store.registrations.find((entry) => entry.id === registrationId)
  if (!registration) throw new Error('Registration not found')
  registration.checked_in = true
  registration.checked_in_at = new Date().toISOString()
  persistStorage(store)
  return registration
}

export async function updateProfile(input: Partial<AppUser>) {
  const session = await getCurrentSession()
  if (!session) throw new Error('Please sign in first')
  const store = getStorage()
  const user = store.users.find((entry) => entry.id === session.user.id)
  if (!user) throw new Error('User not found')
  Object.assign(user, input)
  session.user = { ...user }
  persistSession(session)
  persistStorage(store)
  return user
}

export async function getProfile() {
  const session = await getCurrentSession()
  const store = getStorage()
  if (!session) return null
  return store.users.find((entry) => entry.id === session.user.id) ?? null
}
