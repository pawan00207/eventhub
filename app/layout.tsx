import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

export const metadata: Metadata = {
  title: 'EventHub — Premium College Event Experience',
  description: 'Discover, register, and manage college events with a polished SaaS-style experience.',
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafb' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
}

// Prevent flash of wrong theme before React hydrates
const themeScript = `
  try {
    const t = localStorage.getItem('eventhub-theme');
    const sys = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved = t === 'dark' || (!t || t === 'system') && sys ? 'dark' : 'light';
    document.documentElement.classList.add(resolved);
  } catch(e) {}
`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider>
          {children}
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
