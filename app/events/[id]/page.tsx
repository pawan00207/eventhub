'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Users, Clock, ArrowLeft, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface Event {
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
  available_seats: number
  total_seats: number
  banner_image: string | null
}

export default function EventDetailPage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string
  const supabase = createClient()

  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [isRegistered, setIsRegistered] = useState(false)
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/auth/login')
        return
      }
      setSession(session)
      fetchEventDetails()
      checkRegistration(session.user.id)
    }
    checkAuth()
  }, [])

  const fetchEventDetails = async () => {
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
      router.push('/events')
    } finally {
      setLoading(false)
    }
  }

  const checkRegistration = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('registrations')
        .select('id')
        .eq('user_id', userId)
        .eq('event_id', eventId)
        .single()

      setIsRegistered(!!data)
    } catch (error) {
      setIsRegistered(false)
    }
  }

  const handleRegister = async () => {
    if (!session) {
      router.push('/auth/login')
      return
    }

    if (!event || event.available_seats <= 0) {
      toast.error('No seats available')
      return
    }

    try {
      setRegistering(true)

      // Register for event
      const { error: regError } = await supabase.from('registrations').insert({
        user_id: session.user.id,
        event_id: eventId,
        qr_code: `EVENT-${eventId}-${session.user.id}`,
      })

      if (regError) throw regError

      // Decrement seats
      await supabase.rpc('decrement_event_seats', { event_id: eventId })

      // Create notification
      await supabase.from('notifications').insert({
        user_id: session.user.id,
        title: 'Registration Confirmed',
        message: `You have successfully registered for ${event.title}`,
        type: 'success',
      })

      toast.success('Successfully registered for the event!')
      setIsRegistered(true)
      fetchEventDetails()
    } catch (error: any) {
      console.error('Registration error:', error)
      if (error.code === '23505') {
        toast.error('You are already registered for this event')
        setIsRegistered(true)
      } else {
        toast.error('Failed to register for event')
      }
    } finally {
      setRegistering(false)
    }
  }

  const handleCancel = async () => {
    if (!session) return

    try {
      // Cancel registration
      await supabase
        .from('registrations')
        .delete()
        .eq('user_id', session.user.id)
        .eq('event_id', eventId)

      // Increment seats
      await supabase.rpc('increment_event_seats', { event_id: eventId })

      toast.success('Registration cancelled')
      setIsRegistered(false)
      fetchEventDetails()
    } catch (error) {
      toast.error('Failed to cancel registration')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">Loading event details...</div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-lg text-slate-600">Event not found</p>
          <Link href="/events">
            <Button className="mt-4">Back to Events</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link href="/events" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Banner */}
        {event.banner_image && (
          <div className="mb-8 h-96 bg-slate-200 dark:bg-slate-800 rounded-lg overflow-hidden">
            <img
              src={event.banner_image}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <Badge>{event.category}</Badge>
              {isRegistered && (
                <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Registered
                </Badge>
              )}
            </div>

            <h1 className="text-4xl font-bold mb-4">{event.title}</h1>

            <Card className="mb-8">
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Date</p>
                    <p className="text-slate-600 dark:text-slate-400">
                      {new Date(event.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Time</p>
                    <p className="text-slate-600 dark:text-slate-400">
                      {new Date(event.start_time).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                      {' - '}
                      {new Date(event.end_time).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Venue</p>
                    <p className="text-slate-600 dark:text-slate-400">{event.venue}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Organizer</p>
                    <p className="text-slate-600 dark:text-slate-400">{event.organizer}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div>
              <h2 className="text-2xl font-bold mb-4">About this event</h2>
              <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{event.description}</p>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Event Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">Seats Available</p>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full"
                        style={{
                          width: `${((event.total_seats - event.available_seats) / event.total_seats) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {event.available_seats} of {event.total_seats} available
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">Registration Deadline</p>
                  <p className="text-sm">
                    {new Date(event.registration_deadline).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                {isRegistered ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-semibold text-green-700 dark:text-green-300">
                        You&apos;re registered!
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleCancel}
                    >
                      Cancel Registration
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    onClick={handleRegister}
                    disabled={registering || event.available_seats <= 0}
                  >
                    {registering ? 'Registering...' : 'Register Now'}
                  </Button>
                )}

                {event.available_seats <= 0 && !isRegistered && (
                  <p className="text-sm text-red-600 dark:text-red-400 text-center">
                    This event is fully booked
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
