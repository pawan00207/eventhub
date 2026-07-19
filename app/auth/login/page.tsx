'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signInWithPassword } from '@/lib/app-service'

export default function Page() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const session = await signInWithPassword({ email, password })
      if (session.user.role === 'ADMIN') {
        router.push('/admin/dashboard')
      } else {
        router.push('/dashboard')
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.16),_transparent_35%),linear-gradient(135deg,_#fafafb_0%,_#f8fbff_100%)] p-4 sm:p-6 lg:p-10 dark:bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.18),_transparent_35%),linear-gradient(135deg,_#09090b_0%,_#111114_100%)]">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white/70 shadow-[0_30px_120px_-40px_rgba(15,23,42,0.3)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/70 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-500 to-slate-900 p-8 text-white lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.2),_transparent_40%)]" />
          <div className="relative">
            <div className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm backdrop-blur">
              <Sparkles className="mr-2 h-4 w-4" /> Premium student portal
            </div>
            <h1 className="mt-6 text-3xl font-semibold leading-tight sm:text-4xl">Welcome back. Pick up where your campus life left off.</h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-blue-50/90 sm:text-base">Discover events, manage your registrations, and stay connected with the communities that matter.</p>
          </div>
          <div className="relative mt-8 rounded-[1.5rem] border border-white/20 bg-white/10 p-5 backdrop-blur">
            <p className="text-sm uppercase tracking-[0.3em] text-blue-100">Today at a glance</p>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/20 px-4 py-3">
              <div>
                <p className="text-xl font-semibold">4 upcoming events</p>
                <p className="text-sm text-blue-100">Two registrations confirmed · One reminder pending</p>
              </div>
              <ArrowRight className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="w-full max-w-md">
            <Card className="border-none bg-transparent shadow-none">
              <CardHeader className="px-0 pb-4">
                <CardTitle className="text-3xl font-semibold">Sign in</CardTitle>
                <CardDescription className="text-sm leading-7 text-slate-600 dark:text-slate-300">Access your dashboard and keep your campus plans in sync.</CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="student@college.edu" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <Link href="/auth/forgot-password" className="text-sm text-blue-600">Forgot password?</Link>
                    </div>
                    <div className="relative">
                      <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
                      <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-slate-50/80 px-3 py-2 text-sm text-slate-600 dark:border-white/10 dark:bg-zinc-900/70 dark:text-slate-300">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded border-slate-300" />
                      Remember me
                    </label>
                    <span className="text-blue-600">Secure sign in</span>
                  </div>
                  {error ? <p className="text-sm text-red-500">{error}</p> : null}
                  <Button type="submit" className="w-full rounded-full" disabled={isLoading}>
                    {isLoading ? 'Signing in…' : 'Continue'}
                  </Button>
                </form>

                <div className="mt-6 flex items-center gap-3 text-sm text-slate-500">
                  <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
                  <span>or continue with</span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Button variant="outline" className="rounded-full">Google</Button>
                  <Button variant="outline" className="rounded-full">Microsoft</Button>
                </div>
                <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
                  New here? <Link href="/auth/sign-up" className="font-semibold text-blue-600">Create account</Link>
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
