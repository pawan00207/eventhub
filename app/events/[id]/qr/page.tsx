'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { QRCodeSVG } from 'qrcode.react'
import { Download, ArrowLeft, Printer, Share2 } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ThemeToggle } from '@/components/theme-toggle'
import { PageTransition } from '@/components/page-transition'
import { Skeleton } from '@/components/ui/skeleton'

interface Registration {
  id: string
  qr_code: string
  checked_in: boolean
  checked_in_at: string | null
  event: {
    id: string
    title: string
    date: string
    start_time: string
    venue: string
  }
}

export default function QRCodePage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string
  const supabase = createClient()

  const [registration, setRegistration] = useState<Registration | null>(null)
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    const fetchRegistration = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
          router.push('/auth/login')
          return
        }

        setSession(session)

        // Mock/Fetch registration
        const { data, error } = await supabase
          .from('registrations')
          .select(`
            id,
            qr_code,
            checked_in,
            checked_in_at,
            event:events(id, title, date, start_time, venue)
          `)
          .eq('user_id', session.user.id)
          .eq('event_id', eventId)
          .single()

        if (error) throw error
        setRegistration(data)
      } catch (error) {
        console.error('Error fetching registration:', error)
        toast.error('Registration not found')
        router.push('/dashboard')
      } finally {
        // Natural visual delay for loading
        await new Promise(resolve => setTimeout(resolve, 400))
        setLoading(false)
      }
    }

    fetchRegistration()
  }, [])

  const downloadQR = () => {
    if (!registration) return
    const element = document.getElementById('qr-code')
    const svg = element?.querySelector('svg')
    if (svg) {
      const svgString = new XMLSerializer().serializeToString(svg)
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
      const URL = window.URL || window.webkitURL || window
      const blobURL = URL.createObjectURL(svgBlob)
      const image = new Image()
      image.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = 300
        canvas.height = 300
        const context = canvas.getContext('2d')
        if (context) {
          context.fillStyle = '#ffffff'
          context.fillRect(0, 0, 300, 300)
          context.drawImage(image, 0, 0)
          const png = canvas.toDataURL('image/png')
          const downloadLink = document.createElement('a')
          downloadLink.href = png
          downloadLink.download = `${registration.event.title}-Ticket-QR.png`
          document.body.appendChild(downloadLink)
          downloadLink.click()
          document.body.removeChild(downloadLink)
        }
      }
      image.src = blobURL
    }
  }

  const handleShare = async () => {
    if (!registration) return
    const shareUrl = `${window.location.origin}/events/${registration.event.id}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Ticket: ${registration.event.title}`,
          text: `I'm attending ${registration.event.title}! Scan my ticket here.`,
          url: shareUrl,
        })
      } else {
        await navigator.clipboard.writeText(shareUrl)
        toast.success('Event link copied to clipboard!')
      }
    } catch {
      // User cancelled share
    }
  }

  const printQR = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 flex items-center justify-center">
        <div className="max-w-md w-full space-y-4">
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!registration) return null

  return (
    <PageTransition>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.08),_transparent_40%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.05),_transparent_40%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)] pb-12">
        {/* Header */}
        <div className="bg-white/80 dark:bg-zinc-950/80 border-b border-slate-200 dark:border-white/10 sticky top-0 z-40 backdrop-blur">
          <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors font-medium text-sm">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
            <ThemeToggle />
          </div>
        </div>

        {/* Content */}
        <div className="max-w-3xl mx-auto px-6 py-8">
          <Card className="glass-panel border-none shadow-xl overflow-hidden rounded-[2rem] p-6">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-2xl font-bold tracking-tight">{registration.event.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 p-0 pt-2">
              
              {/* Event Info */}
              <div className="bg-slate-100/50 dark:bg-zinc-900/60 p-5 rounded-2xl space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Event Date</p>
                  <p className="font-semibold text-base">
                    {new Date(registration.event.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Venue</p>
                  <p className="font-semibold text-base">{registration.event.venue}</p>
                </div>
              </div>

              {/* QR Code container */}
              <div className="flex justify-center p-8 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
                <div id="qr-code" className="print-only">
                  <QRCodeSVG
                    value={registration.qr_code}
                    size={240}
                    level="H"
                    includeMargin={true}
                    fgColor="#09090b"
                    bgColor="#ffffff"
                  />
                </div>
              </div>

              {/* QR Code ID */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
                <p className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider mb-1">Ticket Code</p>
                <p className="font-mono text-xs break-all text-slate-700 dark:text-slate-200">{registration.qr_code}</p>
              </div>

              {/* Check-in Status */}
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Check-in Status</p>
                {registration.checked_in ? (
                  <div className="bg-green-500/10 p-4 rounded-xl border border-green-500/20">
                    <p className="text-green-700 dark:text-green-400 font-bold">Checked In</p>
                    <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                      {registration.checked_in_at
                        ? `Checked in on ${new Date(registration.checked_in_at).toLocaleString()}`
                        : 'Status verified'}
                    </p>
                  </div>
                ) : (
                  <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20">
                    <p className="text-amber-700 dark:text-amber-400 font-bold">Not Checked In Yet</p>
                    <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
                      Present this QR code at the event entrance to check in.
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2.5 pt-4 print:hidden">
                <Button className="rounded-full active:scale-95 h-10 px-5 text-xs flex-1" onClick={downloadQR}>
                  <Download className="w-4 h-4 mr-2" />
                  Download Ticket
                </Button>
                <Button variant="outline" className="rounded-full active:scale-95 h-10 px-5 text-xs flex-1" onClick={handleShare}>
                  <Share2 className="w-4 h-4 mr-2" />
                  Share ticket
                </Button>
                <Button variant="outline" className="rounded-full active:scale-95 h-10 px-4 text-xs" onClick={printQR}>
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>

              {/* Print Styles */}
              <style>{`
                @media print {
                  body {
                    background: white;
                    color: black;
                  }
                  .print-only {
                    display: block !important;
                  }
                }
              `}</style>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  )
}
