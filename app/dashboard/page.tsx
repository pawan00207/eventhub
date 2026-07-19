'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Bell, CalendarDays, ChevronRight, Clock3, LogOut, Sparkles, Ticket, Users2, Trophy, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ThemeToggle } from '@/components/theme-toggle'
import { PageTransition } from '@/components/page-transition'
import {
  StatCardSkeleton,
  RegistrationRowSkeleton,
  ProfileSkeleton,
  Skeleton
} from '@/components/ui/skeleton'
import {
  getCurrentSession,
  getCurrentUser,
  getUserRegistrations,
  getNotifications,
  cancelRegistration,
  markNotificationAsRead,
  signOut,
  RegistrationRecord,
  NotificationItem
} from '@/lib/app-service'

interface UserProfile {
  id: string
  name: string
  email: string
  department: string
  year: string
  role?: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      // Simulate natural loading delay
      const [session, currentUser] = await Promise.all([
        getCurrentSession(),
        getCurrentUser(),
        new Promise(resolve => setTimeout(resolve, 550))
      ])

      if (!session || !currentUser) {
        router.push('/auth/login')
        return
      }

      setUser({
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        department: currentUser.department || 'Computer Science',
        year: currentUser.year || '3rd year',
        role: currentUser.role
      })

      const regs = await getUserRegistrations(currentUser.id)
      setRegistrations(regs)

      const notifs = await getNotifications(currentUser.id)
      setNotifications(notifs)

      setLoading(false)
    }
    init()
  }, [router])

  const handleCancelRegistration = async (eventId: string) => {
    if (!user) return
    try {
      await cancelRegistration(user.id, eventId)
      const regs = await getUserRegistrations(user.id)
      setRegistrations(regs)
      const notifs = await getNotifications(user.id)
      setNotifications(notifs)
    } catch (error) {
      console.error(error)
    }
  }

  const handleMarkNotificationAsRead = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId)
      if (user) {
        const notifs = await getNotifications(user.id)
        setNotifications(notifs)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/auth/login')
  }

  const upcomingEvents = registrations.filter(
    (reg) => reg.event && new Date(reg.event.date) >= new Date()
  )
  const pastEvents = registrations.filter(
    (reg) => reg.event && new Date(reg.event.date) < new Date()
  )
  const unreadCount = notifications.filter((notif) => !notif.read).length

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.14),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] p-4 text-slate-600 dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.1),_transparent_40%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)] sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <Skeleton className="h-24 w-full rounded-[2rem]" />
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <StatCardSkeleton key={i} />
                ))}
              </div>
              <div className="glass-panel rounded-[2rem] p-6 space-y-4">
                <Skeleton className="h-6 w-32" />
                {Array.from({ length: 2 }).map((_, i) => (
                  <RegistrationRowSkeleton key={i} />
                ))}
              </div>
            </div>
            <ProfileSkeleton />
          </div>
        </div>
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.14),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] p-4 text-slate-900 dark:text-slate-100 sm:p-6 lg:p-8 dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.1),_transparent_40%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)]">
        <div className="mx-auto max-w-7xl space-y-6">
          
          {/* Header Dashboard Banner */}
          <div className="glass-panel rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Student dashboard</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome back, {user?.name}.</h1>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">Your campus moment is already organized. Pick your next experience and keep your schedule in focus.</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {user?.role === 'ADMIN' && (
                  <Link href="/admin/dashboard">
                    <Button className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95">
                      Admin Panel
                    </Button>
                  </Link>
                )}
                <Button variant="outline" className="rounded-full">
                  <Bell className="mr-2 h-4 w-4" /> {unreadCount} updates
                </Button>
                <ThemeToggle />
                <Link href="/events">
                  <Button className="rounded-full active:scale-95">Browse Events</Button>
                </Link>
                <Button variant="ghost" onClick={handleSignOut} className="rounded-full text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 active:scale-95">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6">
              
              {/* Stat Cards Row */}
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { label: 'Upcoming', value: String(upcomingEvents.length), icon: CalendarDays },
                  { label: 'Registered', value: String(registrations.length), icon: Ticket },
                  { label: 'Certificates', value: '3', icon: Trophy },
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: index * 0.06 }}
                    className="glass-panel rounded-[1.5rem] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                        <p className="mt-2 text-3xl font-semibold">{item.value}</p>
                      </div>
                      <div className="rounded-2xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10">
                        <item.icon className="h-5 w-5" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Tabs Section */}
              <div className="glass-panel rounded-[2rem] p-6">
                <Tabs defaultValue="schedule" className="w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div>
                      <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Your Activities</p>
                      <h2 className="mt-2 text-2xl font-semibold">Stay in the loop.</h2>
                    </div>
                    <TabsList className="grid w-full max-w-[400px] grid-cols-3 rounded-full bg-slate-100/80 p-1 dark:bg-zinc-900/80">
                      <TabsTrigger value="schedule" className="rounded-full py-2 text-xs font-semibold">
                        Schedule
                      </TabsTrigger>
                      <TabsTrigger value="history" className="rounded-full py-2 text-xs font-semibold">
                        History
                      </TabsTrigger>
                      <TabsTrigger value="notifications" className="rounded-full py-2 text-xs font-semibold">
                        Alerts {unreadCount > 0 && (
                          <span className="ml-1.5 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            {unreadCount}
                          </span>
                        )}
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="schedule" className="space-y-4 outline-none">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {upcomingEvents.length > 0 ? (
                        upcomingEvents.map((reg) => (
                          <motion.div
                            key={reg.id}
                            layout
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col md:flex-row md:items-center justify-between rounded-[1.25rem] border border-slate-200/70 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-zinc-900/60 gap-4 transition hover:bg-slate-100/50 dark:hover:bg-zinc-900/80"
                          >
                            <div className="flex gap-4">
                              {reg.event?.banner_image && (
                                <img
                                  src={reg.event.banner_image}
                                  alt={reg.event.title}
                                  className="hidden sm:block w-16 h-16 object-cover rounded-xl flex-shrink-0"
                                />
                              )}
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-base">{reg.event?.title}</span>
                                  <Badge variant="secondary" className="rounded-full text-[10px] py-0 px-2">
                                    {reg.event?.category}
                                  </Badge>
                                </div>
                                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="flex items-center gap-1">
                                    <CalendarDays className="h-3.5 w-3.5" /> 
                                    {reg.event ? new Date(reg.event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock3 className="h-3.5 w-3.5" /> 
                                    {reg.event?.start_time || '09:30'}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" /> 
                                    {reg.event?.venue}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Link href={`/events/${reg.event?.id}`}>
                                <Button variant="outline" size="sm" className="rounded-full text-xs h-9 active:scale-95">
                                  Details
                                </Button>
                              </Link>
                              <Link href={`/events/${reg.event?.id}/qr`}>
                                <Button variant="outline" size="sm" className="rounded-full text-xs h-9 active:scale-95">
                                  <Ticket className="h-3.5 w-3.5 mr-1" /> QR Code
                                </Button>
                              </Link>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="rounded-full text-xs h-9 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 active:scale-95"
                                onClick={() => handleCancelRegistration(reg.event?.id ?? '')}
                              >
                                Cancel
                              </Button>
                            </div>
                          </motion.div>
                        ))
                      ) : (
                        <div className="rounded-[1.25rem] border border-dashed border-slate-200 p-8 text-center dark:border-white/10">
                          <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming events registered.</p>
                          <Link href="/events" className="mt-4 inline-block">
                            <Button size="sm" className="rounded-full active:scale-95">Explore events</Button>
                          </Link>
                        </div>
                      )}
                    </AnimatePresence>
                  </TabsContent>

                  <TabsContent value="history" className="space-y-4 outline-none">
                    {pastEvents.length > 0 ? (
                      pastEvents.map((reg) => (
                        <div key={reg.id} className="flex items-center justify-between rounded-[1.25rem] border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-zinc-900/60 transition hover:bg-slate-100/50 dark:hover:bg-zinc-900/80">
                          <div>
                            <p className="font-semibold text-slate-700 dark:text-slate-300">{reg.event?.title}</p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {reg.event ? new Date(reg.event.date).toLocaleDateString() : ''} • {reg.event?.venue}
                            </p>
                          </div>
                          <div>
                            {reg.checked_in ? (
                              <Badge className="rounded-full bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20 hover:bg-green-500/10">
                                Attended
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="rounded-full">
                                Missed
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-[1.25rem] border border-dashed border-slate-200 p-8 text-center dark:border-white/10">
                        <p className="text-sm text-slate-500 dark:text-slate-400">No past event history.</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="notifications" className="space-y-3 outline-none">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {notifications.length > 0 ? (
                        notifications.map((notif) => (
                          <motion.div
                            key={notif.id}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className={`flex items-start justify-between rounded-[1.25rem] border p-4 transition gap-4 ${notif.read ? 'border-slate-200/70 bg-slate-50/50 dark:border-white/5 dark:bg-zinc-900/30' : 'border-blue-200 bg-blue-50/50 dark:border-blue-500/20 dark:bg-blue-500/5'}`}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className={`h-1.5 w-1.5 rounded-full ${notif.read ? 'bg-slate-300' : 'bg-blue-600'}`} />
                                <h4 className="font-semibold text-sm">{notif.title}</h4>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 pl-3.5">
                                {notif.message}
                              </p>
                              <p className="mt-2 text-[10px] text-slate-400 pl-3.5">
                                {new Date(notif.created_at).toLocaleString()}
                              </p>
                            </div>
                            {!notif.read && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="rounded-full text-[10px] h-7 px-3 bg-white/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-950 active:scale-95"
                                onClick={() => handleMarkNotificationAsRead(notif.id)}
                              >
                                Mark read
                              </Button>
                            )}
                          </motion.div>
                        ))
                      ) : (
                        <div className="rounded-[1.25rem] border border-dashed border-slate-200 p-8 text-center dark:border-white/10">
                          <p className="text-sm text-slate-500 dark:text-slate-400">No alerts.</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </TabsContent>
                </Tabs>
              </div>

            </div>

            {/* Profile + Quick Actions Panel */}
            <div className="space-y-6">
              
              {/* Profile Card */}
              <div className="glass-panel rounded-[2rem] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Profile</p>
                    <h2 className="mt-2 text-2xl font-semibold">Campus profile</h2>
                  </div>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Sparkles className="h-4 w-4 text-blue-600" />
                  </Button>
                </div>
                <div className="mt-6 rounded-[1.5rem] border border-slate-200/70 bg-gradient-to-br from-blue-600 via-indigo-500 to-slate-900 p-5 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xl font-semibold">{user?.name}</p>
                      <p className="mt-2 text-sm text-blue-100">{user?.department} • {user?.year}</p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-xl font-semibold">{user?.name?.charAt(0) ?? 'A'}</div>
                  </div>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[1.25rem] border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-zinc-900/60">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Department</p>
                    <p className="mt-1 font-semibold">{user?.department}</p>
                  </div>
                  <div className="rounded-[1.25rem] border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-zinc-900/60">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Email</p>
                    <p className="mt-1 font-semibold">{user?.email}</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions Card */}
              <div className="glass-panel rounded-[2rem] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-600">Quick actions</p>
                    <h2 className="mt-2 text-2xl font-semibold">Stay one step ahead.</h2>
                  </div>
                  <Button variant="outline" className="rounded-full">Manage</Button>
                </div>
                <div className="mt-6 grid gap-3">
                  {['View certificates', 'Edit preferences', 'Share schedule'].map((action) => (
                    <div key={action} className="flex items-center justify-between rounded-[1.25rem] border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-zinc-900/60 transition hover:bg-slate-100/50 cursor-pointer group active:scale-98">
                      <p className="font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400">{action}</p>
                      <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5" />
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
