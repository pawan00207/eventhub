'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, CheckCircle, AlertCircle, Users } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface Attendee {
  id: string
  name: string
  email: string
  qr_code: string
  checked_in: boolean
  checked_in_at: string | null
}

interface Event {
  id: string
  title: string
  date: string
  venue: string
}

export default function AttendancePage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string
  const supabase = createClient()

  const [event, setEvent] = useState<Event | null>(null)
  const [attendees, setAttendees] = useState<Attendee[]>([])
  const [qrInput, setQrInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const initPage = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
          router.push('/auth/login')
          return
        }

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
        await fetchEvent()
        await fetchAttendees()
      } catch (error) {
        console.error('Error initializing page:', error)
        router.push('/auth/login')
      } finally {
        setLoading(false)
      }
    }

    initPage()
  }, [])

  const fetchEvent = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single()

      if (error) throw error
      setEvent(data)
    } catch (error) {
      console.error('Error fetching event:', error)
      toast.error('Event not found')
      router.push('/admin/events')
    }
  }

  const fetchAttendees = async () => {
    try {
      const { data, error } = await supabase
        .from('registrations')
        .select(`
          id,
          qr_code,
          checked_in,
          checked_in_at,
          user:users(name, email)
        `)
        .eq('event_id', eventId)
        .order('created_at', { ascending: false })

      if (error) throw error

      const formattedData = data?.map((reg: any) => ({
        id: reg.id,
        name: reg.user?.name || 'Unknown',
        email: reg.user?.email || 'Unknown',
        qr_code: reg.qr_code,
        checked_in: reg.checked_in,
        checked_in_at: reg.checked_in_at,
      })) || []

      setAttendees(formattedData)
    } catch (error) {
      console.error('Error fetching attendees:', error)
      toast.error('Failed to load attendees')
    }
  }

  const handleQrScan = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!qrInput.trim()) return

    try {
      // Find the registration by QR code
      const attendee = attendees.find((a) => a.qr_code === qrInput)

      if (!attendee) {
        toast.error('Invalid QR code')
        setQrInput('')
        return
      }

      if (attendee.checked_in) {
        toast.info('Already checked in')
        setQrInput('')
        return
      }

      // Update attendance
      const { error } = await supabase
        .from('registrations')
        .update({
          checked_in: true,
          checked_in_at: new Date().toISOString(),
        })
        .eq('id', attendee.id)

      if (error) throw error

      // Update local state
      setAttendees((prev) =>
        prev.map((a) =>
          a.id === attendee.id
            ? { ...a, checked_in: true, checked_in_at: new Date().toISOString() }
            : a
        )
      )

      toast.success(`${attendee.name} checked in successfully!`)
      setQrInput('')
    } catch (error) {
      console.error('Error checking in:', error)
      toast.error('Failed to check in')
      setQrInput('')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (!isAdmin || !event) {
    return null
  }

  const checkedInCount = attendees.filter((a) => a.checked_in).length
  const totalCount = attendees.length

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Link href="/admin/events" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Link>
          <h1 className="text-2xl font-bold">{event.title} - Attendance</h1>
          <p className="text-slate-600 dark:text-slate-400">
            {new Date(event.date).toLocaleDateString()} at {event.venue}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Scanner */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>QR Scanner</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleQrScan} className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold">Scan QR Code</label>
                    <Input
                      type="text"
                      placeholder="Paste QR code here..."
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Check In
                  </Button>
                </form>

                {/* Stats */}
                <div className="mt-6 space-y-3">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                      <Users className="w-4 h-4" />
                      <span className="font-semibold">{totalCount} Total</span>
                    </div>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                      <CheckCircle className="w-4 h-4" />
                      <span className="font-semibold">{checkedInCount} Checked In</span>
                    </div>
                  </div>
                  <div className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2">
                    {Math.round((checkedInCount / totalCount) * 100)}% attendance
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Attendees List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Attendees</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {attendees.length > 0 ? (
                    attendees.map((attendee) => (
                      <div
                        key={attendee.id}
                        className={`p-3 rounded-lg border ${
                          attendee.checked_in
                            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1">
                            <p className="font-semibold">{attendee.name}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {attendee.email}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {attendee.checked_in ? (
                              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Checked In
                              </Badge>
                            ) : (
                              <Badge variant="outline">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Pending
                              </Badge>
                            )}
                          </div>
                        </div>
                        {attendee.checked_in_at && (
                          <p className="text-xs text-slate-500 mt-2">
                            {new Date(attendee.checked_in_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-slate-600 dark:text-slate-400 py-8">
                      No registrations yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
