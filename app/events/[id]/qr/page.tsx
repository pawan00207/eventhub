'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { QRCodeSVG } from 'qrcode.react'
import { Download, ArrowLeft, Printer } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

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
        setLoading(false)
      }
    }

    fetchRegistration()
  }, [])

  const downloadQR = () => {
    if (!registration) return
    const element = document.getElementById('qr-code')
    const canvas = (element as any)?.querySelector('canvas')
    if (canvas) {
      const url = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.href = url
      link.download = `${registration.event.title}-QR.png`
      link.click()
    }
  }

  const printQR = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="text-center">Loading QR code...</div>
      </div>
    )
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-lg text-slate-600 mb-4">Registration not found</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{registration.event.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Event Info */}
            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg space-y-2">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Event Date</p>
              <p className="text-lg">
                {new Date(registration.event.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mt-4">Venue</p>
              <p className="text-lg">{registration.event.venue}</p>
            </div>

            {/* QR Code */}
            <div className="flex justify-center p-8 bg-white dark:bg-slate-800 rounded-lg">
              <div id="qr-code" className="print-only">
                <QRCodeSVG
                  value={registration.qr_code}
                  size={300}
                  level="H"
                  includeMargin={true}
                  fgColor="#000000"
                  bgColor="#ffffff"
                />
              </div>
            </div>

            {/* QR Code ID */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-2">QR Code ID</p>
              <p className="font-mono text-sm break-all">{registration.qr_code}</p>
            </div>

            {/* Check-in Status */}
            <div>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">Check-in Status</p>
              {registration.checked_in ? (
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-green-700 dark:text-green-300 font-semibold">Checked In</p>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    {registration.checked_in_at
                      ? `Checked in on ${new Date(registration.checked_in_at).toLocaleString()}`
                      : 'Status recorded'}
                  </p>
                </div>
              ) : (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-yellow-700 dark:text-yellow-300 font-semibold">Not Checked In Yet</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    Show your QR code at the event to check in
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4 print:hidden">
              <Button onClick={downloadQR}>
                <Download className="w-4 h-4 mr-2" />
                Download QR
              </Button>
              <Button variant="outline" onClick={printQR}>
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>

            {/* Print Styles */}
            <style>{`
              @media print {
                body {
                  background: white;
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
  )
}
