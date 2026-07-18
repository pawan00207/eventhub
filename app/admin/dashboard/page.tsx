'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, Calendar, Ticket, TrendingUp, LogOut } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface Analytics {
  totalEvents: number
  totalRegistrations: number
  totalUsers: number
  eventsByCategory: Array<{ name: string; value: number }>
  registrationsTrend: Array<{ date: string; registrations: number }>
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = createClient()

  const [user, setUser] = useState<any>(null)
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const initAdmin = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
          router.push('/auth/login')
          return
        }

        setUser(session.user)

        // Check if user is admin
        const { data: userData } = await supabase
          .from('users')
          .select('role')
          .eq('id', session.user.id)
          .single()

        if (userData?.role !== 'ADMIN') {
          router.push('/dashboard')
          return
        }

        setIsAdmin(true)
        await fetchAnalytics()
      } catch (error) {
        console.error('Error initializing admin dashboard:', error)
        router.push('/auth/login')
      } finally {
        setLoading(false)
      }
    }

    initAdmin()
  }, [])

  const fetchAnalytics = async () => {
    try {
      // Total events
      const { count: eventCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })

      // Total registrations
      const { count: registrationCount } = await supabase
        .from('registrations')
        .select('*', { count: 'exact', head: true })

      // Total users
      const { count: userCount } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })

      // Events by category
      const { data: categoryData } = await supabase
        .from('events')
        .select('category')
        .eq('status', 'PUBLISHED')

      const categoryStats = categoryData?.reduce((acc: any, event: any) => {
        const existing = acc.find((c: any) => c.name === event.category)
        if (existing) {
          existing.value += 1
        } else {
          acc.push({ name: event.category, value: 1 })
        }
        return acc
      }, []) || []

      // Registrations trend (last 7 days)
      const { data: registrationsData } = await supabase
        .from('registrations')
        .select('created_at')
        .order('created_at', { ascending: true })

      const trendData = Array.from({ length: 7 }, (_, i) => {
        const date = new Date()
        date.setDate(date.getDate() - (6 - i))
        const dateStr = date.toLocaleDateString()
        const count = registrationsData?.filter((r: any) =>
          new Date(r.created_at).toLocaleDateString() === dateStr
        ).length || 0
        return { date: dateStr, registrations: count }
      })

      setAnalytics({
        totalEvents: eventCount || 0,
        totalRegistrations: registrationCount || 0,
        totalUsers: userCount || 0,
        eventsByCategory: categoryStats,
        registrationsTrend: trendData,
      })
    } catch (error) {
      console.error('Error fetching analytics:', error)
      toast.error('Failed to load analytics')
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="text-center">Loading admin dashboard...</div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-slate-600 dark:text-slate-400">Campus Event Portal Administration</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin/events">
              <Button variant="outline">Manage Events</Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* KPI Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                Total Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{analytics?.totalEvents || 0}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Published events</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Ticket className="w-4 h-4 text-green-600" />
                Total Registrations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{analytics?.totalRegistrations || 0}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Across all events</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{analytics?.totalUsers || 0}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Registered students</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-600" />
                Avg per Event
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {analytics && analytics.totalEvents > 0
                  ? Math.round(analytics.totalRegistrations / analytics.totalEvents)
                  : 0}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Registrations</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Registrations Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Registrations Trend (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {analytics?.registrationsTrend && analytics.registrationsTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.registrationsTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="registrations" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-300 flex items-center justify-center text-slate-600">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Events by Category */}
          <Card>
            <CardHeader>
              <CardTitle>Events by Category</CardTitle>
            </CardHeader>
            <CardContent>
              {analytics?.eventsByCategory && analytics.eventsByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.eventsByCategory}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analytics.eventsByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-300 flex items-center justify-center text-slate-600">
                  No events yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <Link href="/admin/events/create">
                <Button className="w-full">Create New Event</Button>
              </Link>
              <Link href="/admin/events">
                <Button variant="outline" className="w-full">Manage Events</Button>
              </Link>
              <Link href="/admin/announcements">
                <Button variant="outline" className="w-full">Send Announcement</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
