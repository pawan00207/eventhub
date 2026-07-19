'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ThemeToggle } from '@/components/theme-toggle'
import { PageTransition } from '@/components/page-transition'
import { Skeleton } from '@/components/ui/skeleton'
import {
  getCurrentSession,
  getEventById,
  registerForEvent,
  cancelRegistration,
  getUserRegistrations,
  trackEventView
} from '@/lib/app-service'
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

  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [isRegistered, setIsRegistered] = useState(false)
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    const checkAuth = async () => {
      const session = await getCurrentSession()
      if (!session) {
        router.push('/auth/login')
        return
      }
      setSession(session)
      
      // Track page views for admin conversion funnel
      await trackEventView(eventId)
      
      await fetchEventDetails()
      await checkRegistration(session.user.id)
    }
    checkAuth()
  }, [eventId, router])

  const fetchEventDetails = async () => {
    try {
      // Simulate loading state
      await new Promise(resolve => setTimeout(resolve, 450))
      const data = await getEventById(eventId)
      if (!data) {
        router.push('/events')
        return
      }
      setEvent(data as Event)
    } catch (error) {
      console.error('Error fetching event:', error)
      router.push('/events')
    } finally {
      setLoading(false)
    }
  }

  const checkRegistration = async (userId: string) => {
    try {
      const registrations = await getUserRegistrations(userId)
      setIsRegistered(registrations.some((registration) => registration.event_id === eventId))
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
      await registerForEvent(session.user.id, eventId)
      toast.success('Successfully registered for the event!')
      setIsRegistered(true)
      await fetchEventDetails()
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
      await cancelRegistration(session.user.id, eventId)
      toast.success('Registration cancelled')
      setIsRegistered(false)
      await fetchEventDetails()
    } catch (error) {
      toast.error('Failed to cancel registration')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-36 rounded-full" />
          <Skeleton className="h-96 w-full rounded-3xl" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!event) return null

  return (
    <PageTransition>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.08),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.05),_transparent_40%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)] pb-12">
        
        {/* Header Navigation */}
        <div className="bg-white/80 dark:bg-zinc-950/80 border-b border-slate-200 dark:border-white/10 sticky top-0 z-35 backdrop-blur">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/events" className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors font-medium text-sm">
              <ArrowLeft className="w-4 h-4" />
              Back to Events
            </Link>
            <ThemeToggle />
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          
          {/* Banner */}
          {event.banner_image && (
            <div className="mb-8 h-80 sm:h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl overflow-hidden shadow-md">
              <img
                src={event.banner_image}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="rounded-full tracking-wider px-3 py-1 font-semibold uppercase text-[10px] bg-blue-100 text-blue-800 dark:bg-blue-500/10 dark:text-blue-300">
                  {event.category}
                </Badge>
                {isRegistered && (
                  <Badge className="rounded-full bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-300 px-3 py-1 text-[10px]">
                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                    Registered
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{event.title}</h1>

              <Card className="glass-panel border-none shadow-md overflow-hidden rounded-2xl">
                <CardContent className="pt-6 space-y-4 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Date</p>
                      <p className="text-slate-500 dark:text-slate-400">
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
                    <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Time</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {event.start_time} - {event.end_time || '21:30'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Venue</p>
                      <p className="text-slate-500 dark:text-slate-400">{event.venue}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Organizer</p>
                      <p className="text-slate-500 dark:text-slate-400">{event.organizer}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-3">
                <h2 className="text-xl font-bold tracking-tight">About this event</h2>
                <p className="text-slate-600 dark:text-slate-300 leading-7 whitespace-pre-wrap text-sm">{event.description}</p>
              </div>
            </div>

            {/* Sidebar Details Ticket Card */}
            <div>
              <Card className="glass-panel border-none shadow-lg sticky top-24 rounded-[2rem]">
                <CardHeader>
                  <CardTitle className="text-lg">Event Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Seats Available</p>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex-1 bg-slate-200 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full"
                          style={{
                            width: `${((event.total_seats - event.available_seats) / event.total_seats) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {event.available_seats} of {event.total_seats} available
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Registration Deadline</p>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {new Date(event.registration_deadline).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  {isRegistered ? (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center gap-2 p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                        <span className="text-xs font-semibold text-green-700 dark:text-green-300">
                          You are registered!
                        </span>
                      </div>
                      <Link href={`/events/${event.id}/qr`} className="block">
                        <Button className="w-full rounded-full active:scale-95 bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-10">
                          View QR Ticket
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        className="w-full rounded-full active:scale-95 text-xs h-10"
                        onClick={handleCancel}
                      >
                        Cancel Registration
                      </Button>
                    </div>
                  ) : (
                    <Button
                      className="w-full rounded-full active:scale-95 text-xs h-10"
                      onClick={handleRegister}
                      disabled={registering || event.available_seats <= 0}
                    >
                      {registering ? 'Registering...' : 'Register Now'}
                    </Button>
                  )}

                  {event.available_seats <= 0 && !isRegistered && (
                    <p className="text-xs text-red-600 dark:text-red-400 text-center font-medium">
                      This event is fully booked
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </div>
    </PageTransition>
  )
}
