import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Peek-a-boo — See every ad your competitors run',
  description: 'Spy on competitor ads from the Meta Ad Library. Get AI-powered insights, track brands, and export beautiful reports.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans bg-background text-text-primary`}>
        {children}
      </body>
    </html>
  )
}
