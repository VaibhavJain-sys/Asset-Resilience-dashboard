import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Asset Resilience Dashboard',
  description: 'Bain Asset Resilience Dashboard — Cross-sector lifecycle and geographic analysis',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-white">
      <body style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: 13, WebkitFontSmoothing: 'antialiased' }}>
        {children}
      </body>
    </html>
  )
}
