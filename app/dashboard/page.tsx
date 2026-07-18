'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, LogOut, Bell, User, Settings, Ticket, Clock, MapPin } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface Registration {
  id: string
  event_id: string
  checked_in: boolean
  created_at: string
  event: {
    id: string
    title: string
    date: string
    venue: string
    category: string
    banner_image: string | null
  }
}

interface Notification {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  created_at: string
}

interface User {
  id: string
  name: string
  email: string
  department: string
  year: string
}

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()

  const [user, setUser] = useState<User | null>(null)
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('registrations')

  useEffect(() => {
    const initDashboard = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
          router.push('/auth/login')
          return
        }

        // Fetch user profile
        const { data: userData } = await supabase.auth.getUser()
        setUser({
          id: session.user.id,
          name: session.user.user_metadata?.name || 'Student',
          email: session.user.email || '',
          department: session.user.user_metadata?.department || '',
          year: session.user.user_metadata?.year || '',
        })

        // Fetch registrations
        await fetchRegistrations(session.user.id)

        // Fetch notifications
        await fetchNotifications(session.user.id)
      } catch (error) {
        console.error('Error initializing dashboard:', error)
        router.push('/auth/login')
      } finally {
        setLoading(false)
      }
    }

    initDashboard()
  }, [])

  const fetchRegistrations = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('registrations')
        .select(`
          id,
          event_id,
          checked_in,
          created_at,
          event:events(id, title, date, venue, category, banner_image)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setRegistrations(data || [])
    } catch (error) {
      console.error('Error fetching registrations:', error)
    }
  }

  const fetchNotifications = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error
      const notifs = data || []
      setNotifications(notifs)
      setUnreadCount(notifs.filter((n) => !n.read).length)
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push('/')
    } catch (error) {
      toast.error('Failed to logout')
    }
  }

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const cancelRegistration = async (registrationId: string, eventId: string) => {
    try {
      await supabase
        .from('registrations')
        .delete()
        .eq('id', registrationId)

      // Increment seats
      await supabase.rpc('increment_event_seats', { event_id: eventId })

      toast.success('Registration cancelled')
      setRegistrations((prev) =>
        prev.filter((r) => r.id !== registrationId)
      )
    } catch (error) {
      toast.error('Failed to cancel registration')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="text-center">Loading dashboard...</div>
      </div>
    )
  }

  const upcomingEvents = registrations.filter(
    (r) => new Date(r.event.date) > new Date()
  )
  const pastEvents = registrations.filter(
    (r) => new Date(r.event.date) <= new Date()
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Dashboard</h1>
            <p className="text-slate-600 dark:text-slate-400">Welcome back, {user?.name}!</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/events">
              <Button variant="outline">Browse Events</Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* User Profile Card */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Name</p>
                  <p className="text-sm">{user?.name}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Email</p>
                  <p className="text-sm break-all">{user?.email}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Department</p>
                  <p className="text-sm">{user?.department}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Year</p>
                  <p className="text-sm">{user?.year}</p>
                </div>
                <Button variant="outline" className="w-full" size="sm">
                  <Settings className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle>Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-2xl font-bold">{registrations.length}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Registrations</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{upcomingEvents.length}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Upcoming Events</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{pastEvents.length}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Past Events</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="registrations" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="registrations">
                  <Ticket className="w-4 h-4 mr-2" />
                  Registrations
                </TabsTrigger>
                <TabsTrigger value="notifications">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications {unreadCount > 0 && <span className="ml-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs">{unreadCount}</span>}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="registrations" className="space-y-4">
                {/* Upcoming Events */}
                <div>
                  <h2 className="text-xl font-bold mb-4">Upcoming Events</h2>
                  {upcomingEvents.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingEvents.map((reg) => (
                        <Card key={reg.id}>
                          <CardContent className="pt-6">
                            <div className="flex gap-4">
                              {reg.event.banner_image && (
                                <img
                                  src={reg.event.banner_image}
                                  alt={reg.event.title}
                                  className="w-32 h-32 object-cover rounded-lg flex-shrink-0"
                                />
                              )}
                              <div className="flex-1">
                                <div className="flex items-start justify-between mb-2">
                                  <div>
                                    <h3 className="font-semibold text-lg">{reg.event.title}</h3>
                                    <Badge variant="secondary" className="mt-1">
                                      {reg.event.category}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(reg.event.date).toLocaleDateString()}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4" />
                                    {reg.event.venue}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Ticket className="w-4 h-4" />
                                    QR Code: {reg.id.slice(0, 8)}...
                                  </div>
                                </div>
                                <div className="flex gap-2 mt-4">
                                  <Link href={`/events/${reg.event.id}`}>
                                    <Button size="sm" variant="outline">
                                      View Details
                                    </Button>
                                  </Link>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => cancelRegistration(reg.id, reg.event.id)}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="pt-6 text-center">
                        <p className="text-slate-600 dark:text-slate-400 mb-4">
                          No upcoming events. Explore and register for events!
                        </p>
                        <Link href="/events">
                          <Button>Browse Events</Button>
                        </Link>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Past Events */}
                {pastEvents.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold mb-4">Past Events</h2>
                    <div className="space-y-2">
                      {pastEvents.map((reg) => (
                        <Card key={reg.id}>
                          <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold">{reg.event.title}</h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                  {new Date(reg.event.date).toLocaleDateString()}
                                </p>
                              </div>
                              {reg.checked_in && (
                                <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900">
                                  Attended
                                </Badge>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="notifications" className="space-y-4">
                {notifications.length > 0 ? (
                  <div className="space-y-3">
                    {notifications.map((notif) => (
                      <Card
                        key={notif.id}
                        className={notif.read ? '' : 'border-blue-500 bg-blue-50 dark:bg-blue-900/10'}
                      >
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <h3 className="font-semibold">{notif.title}</h3>
                              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                                {notif.message}
                              </p>
                              <p className="text-xs text-slate-500 mt-2">
                                {new Date(notif.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            {!notif.read && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => markNotificationAsRead(notif.id)}
                              >
                                Mark Read
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <p className="text-slate-600 dark:text-slate-400">
                        No notifications yet
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
