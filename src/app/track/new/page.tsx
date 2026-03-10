'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import { Search, Link2, Loader2, ArrowRight, Info } from 'lucide-react'

export default function TrackNewPage() {
  const router = useRouter()
  const supabase = createClient()

  const [inputType, setInputType] = useState<'name' | 'url'>('name')
  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // We need the user email for Navbar - get it client-side
  const [email, setEmail] = useState('')
  useState(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email)
    })
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }

      // Check brand limit
      const { count } = await supabase
        .from('tracked_brands')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)

      if ((count ?? 0) >= 10) {
        setError('You\'ve reached the 10-brand limit. Remove a brand to add a new one.')
        setLoading(false)
        return
      }

      // Validate URL if URL mode
      if (inputType === 'url') {
        if (!value.includes('facebook.com/ads/library')) {
          setError('Please paste a valid Meta Ad Library URL (facebook.com/ads/library/...)')
          setLoading(false)
          return
        }
      }

      // Create brand entry
      const { data: brand, error: insertErr } = await supabase
        .from('tracked_brands')
        .insert({
          user_id: user.id,
          page_name: inputType === 'name' ? value.trim() : extractBrandFromUrl(value),
          meta_url: inputType === 'url' ? value.trim() : null,
          search_query: inputType === 'name' ? value.trim() : extractQueryFromUrl(value),
          added_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (insertErr) throw insertErr

      // Trigger initial scrape in background
      fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: brand.id, use_mock: process.env.NODE_ENV !== 'production' }),
      })

      router.push(`/brand/${brand.id}?fresh=true`)
    } catch (err: any) {
      setError(err.message || 'Failed to add brand')
    }

    setLoading(false)
  }

  function extractBrandFromUrl(url: string): string {
    try {
      const u = new URL(url)
      return u.searchParams.get('q') || u.searchParams.get('view_all_page_id') || 'Unknown Brand'
    } catch {
      return 'Unknown Brand'
    }
  }

  function extractQueryFromUrl(url: string): string {
    try {
      const u = new URL(url)
      return u.searchParams.get('q') || url
    } catch {
      return url
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar email={email} />

      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-8">
          <Link href="/dashboard" className="text-text-muted hover:text-text-secondary text-sm transition-colors">
            ← Back to dashboard
          </Link>
          <h1 className="text-2xl font-bold text-text-primary mt-4">Track a brand</h1>
          <p className="text-text-secondary text-sm mt-1">
            Enter a brand name or paste a Meta Ad Library URL to start tracking.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6">
          {/* Input type toggle */}
          <div className="flex bg-surface-2 rounded-lg p-1 mb-6">
            <button
              onClick={() => setInputType('name')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                inputType === 'name'
                  ? 'bg-accent text-background shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Search className="w-4 h-4" />
              Brand Name
            </button>
            <button
              onClick={() => setInputType('url')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                inputType === 'url'
                  ? 'bg-accent text-background shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Link2 className="w-4 h-4" />
              Meta Ad Library URL
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                {inputType === 'name' ? 'Brand or company name' : 'Meta Ad Library URL'}
              </label>

              {inputType === 'name' ? (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="text"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    required
                    placeholder="e.g. Nike, Zomato, Habuild..."
                    className="w-full bg-surface-2 border border-border rounded-lg pl-9 pr-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors text-sm"
                  />
                </div>
              ) : (
                <input
                  type="url"
                  value={value}
                  onChange={e => setValue(e.target.value)}
                  required
                  placeholder="https://www.facebook.com/ads/library/?q=nike&..."
                  className="w-full bg-surface-2 border border-border rounded-lg px-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors text-sm font-mono"
                />
              )}

              <div className="flex items-start gap-1.5 mt-2">
                <Info className="w-3.5 h-3.5 text-text-muted mt-0.5 flex-shrink-0" />
                <p className="text-xs text-text-muted">
                  {inputType === 'name'
                    ? 'We\'ll search Meta\'s Ad Library for this brand name and pull all their ads.'
                    : 'Open Meta Ad Library, search for a brand, then copy the URL from your browser.'}
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !value.trim()}
              className="w-full flex items-center justify-center gap-2 bg-accent text-background font-bold py-3 rounded-lg hover:bg-accent/90 transition-all glow-accent-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Adding brand...
                </>
              ) : (
                <>
                  Start tracking
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Examples */}
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-text-muted mb-3">Popular searches to try:</p>
            <div className="flex flex-wrap gap-2">
              {['Nike', 'Zomato', 'Zepto', 'Swiggy', 'MamaEarth', 'Nykaa', 'BoAt', 'Cred'].map(b => (
                <button
                  key={b}
                  onClick={() => { setInputType('name'); setValue(b) }}
                  className="text-xs bg-surface-2 border border-border hover:border-accent/40 hover:text-accent text-text-secondary px-3 py-1.5 rounded-lg transition-all"
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
