import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'

export const metadata: Metadata = {
  title: 'LegalEase - Premium Legal Services Platform',
  description: 'Connect with experienced lawyers and manage your legal matters effortlessly',
  generator: 'v0.app',
  keywords: ['legal services', 'lawyers', 'appointments', 'legal consultation'],
  openGraph: {
    title: 'LegalEase - Premium Legal Services Platform',
    description: 'Connect with experienced lawyers and manage your legal matters effortlessly',
    type: 'website',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#7C3AED',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body>
        <AuthProvider>
          {children}
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </AuthProvider>
      </body>
    </html>
  )
}
