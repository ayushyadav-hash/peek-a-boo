'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, PlusCircle, GitCompare, Bell, LogOut, ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { href: '/track/new', label: 'Track Brand', icon: <PlusCircle className="w-4 h-4" /> },
  { href: '/compare', label: 'Compare', icon: <GitCompare className="w-4 h-4" /> },
  { href: '/alerts', label: 'Alerts', icon: <Bell className="w-4 h-4" /> },
]

export default function Navbar({ email }: { email: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [menuOpen, setMenuOpen] = useState(false)

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 bg-accent rounded-lg flex items-center justify-center text-sm">👀</div>
          <span className="font-bold text-base text-text-primary hidden sm:block">Peek-a-boo</span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1 flex-1 overflow-x-auto">
          {NAV_LINKS.map(link => {
            const active = pathname === link.href || pathname.startsWith(link.href + '/')
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'bg-accent/10 text-accent border border-accent/20'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-2'
                }`}
              >
                {link.icon}
                <span className="hidden md:block">{link.label}</span>
              </Link>
            )
          })}
        </div>

        {/* User menu */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:border-border-2 transition-all"
          >
            <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center text-accent text-xs font-bold">
              {email[0].toUpperCase()}
            </div>
            <span className="hidden sm:block max-w-[120px] truncate">{email}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-surface border border-border rounded-xl shadow-xl z-50 py-1">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-xs text-text-muted truncate">{email}</p>
              </div>
              <button
                onClick={signOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:text-red-400 hover:bg-red-400/5 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
