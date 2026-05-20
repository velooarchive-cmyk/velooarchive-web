import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'VELOOARCHIVE - AI-Powered Reselling & Brand Tools',
  description: 'Premium AI workspace for Vinted sellers and brand builders. Create listings, optimize prices, and build your brand with AI assistance.',
  generator: 'VELOOARCHIVE',
  keywords: ['Vinted', 'AI', 'reselling', 'brand building', 'description generator', 'listing optimizer'],
}

export const viewport: Viewport = {
  themeColor: '#0c0c0c',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark bg-background">
      <body className="font-sans antialiased min-h-screen">
        {children}
        <Toaster />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
