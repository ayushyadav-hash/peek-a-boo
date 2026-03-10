'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import MetricsPanel from '@/components/MetricsPanel'
import { Loader2, GitCompare } from 'lucide-react'
import { computeMetrics } from '@/lib/utils'
import type { TrackedBrand, RawAd, AdMetrics } from '@/types'

export default function ComparePage() {
  const searchParams = useSearchParams()
  const supabase = createClient()

  const [user, setUser] = useState<{ email: string } | null>(null)
  const [brands, setBrands] = useState<TrackedBrand[]>([])
  const [selectedA, setSelectedA] = useState<string>(searchParams.get('a') || '')
  const [selectedB, setSelectedB] = useState<string>('')
  const [adsA, setAdsA] = useState<RawAd[]>([])
  const [adsB, setAdsB] = useState<RawAd[]>([])
  const [metricsA, setMetricsA] = useState<AdMetrics | null>(null)
  const [metricsB, setMetricsB] = useState<AdMetrics | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser({ email: data.user.email! })
    })
    supabase.from('tracked_brands').select('*').then(({ data }) => {
      setBrands(data || [])
    })
  }, [])

  async function loadAds(brandId: string): Promise<RawAd[]> {
    const { data } = await supabase
      .from('ad_snapshots')
      .select('ads')
      .eq('brand_id', brandId)
      .order('fetched_at', { ascending: false })
      .limit(1)
      .single()
    return (data?.ads as RawAd[]) || []
  }

  async function compare() {
    if (!selectedA || !selectedB || selectedA === selectedB) return
    setLoading(true)
    const [a, b] = await Promise.all([loadAds(selectedA), loadAds(selectedB)])
    setAdsA(a); setAdsB(b)
    setMetricsA(computeMetrics(a))
    setMetricsB(computeMetrics(b))
    setLoading(false)
  }

  const brandA = brands.find(b => b.id === selectedA)
  const brandB = brands.find(b => b.id === selectedB)

  return (
    <div className="min-h-screen bg-background">
      <Navbar email={user?.email || ''} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <GitCompare className="w-6 h-6 text-accent" />
            Compare Brands
          </h1>
          <p className="text-text-secondary text-sm mt-1">Side-by-side ad strategy comparison</p>
        </div>

        {/* Selectors */}
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-text-muted mb-1.5 uppercase tracking-wider">Brand A</label>
            <select
              value={selectedA}
              onChange={e => setSelectedA(e.target.value)}
              className="w-full bg-surface border border-border text-text-primary rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-accent"
            >
              <option value="">Select a brand</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.page_name}</option>)}
            </select>
          </div>

          <div className="text-text-muted text-lg font-bold mt-5">VS</div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-text-muted mb-1.5 uppercase tracking-wider">Brand B</label>
            <select
              value={selectedB}
              onChange={e => setSelectedB(e.target.value)}
              className="w-full bg-surface border border-border text-text-primary rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-accent"
            >
              <option value="">Select a brand</option>
              {brands.filter(b => b.id !== selectedA).map(b => <option key={b.id} value={b.id}>{b.page_name}</option>)}
            </select>
          </div>

          <div className="mt-5">
            <button
              onClick={compare}
              disabled={!selectedA || !selectedB || loading}
              className="flex items-center gap-2 bg-accent text-background font-bold px-5 py-2.5 rounded-lg hover:bg-accent/90 transition-all glow-accent-sm disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitCompare className="w-4 h-4" />}
              Compare
            </button>
          </div>
        </div>

        {/* Comparison results */}
        {metricsA && metricsB && brandA && brandB && (
          <>
            {/* Quick stat comparison */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { label: 'Total Ads', a: metricsA.total_ads, b: metricsB.total_ads },
                { label: 'Active Ads', a: metricsA.active_ads, b: metricsB.active_ads },
                { label: 'Avg Run Time', a: `${metricsA.avg_run_days}d`, b: `${metricsB.avg_run_days}d` },
                { label: 'Top Format', a: metricsA.formats[0]?.name || '—', b: metricsB.formats[0]?.name || '—' },
              ].map(row => (
                <div key={row.label} className="bg-surface border border-border rounded-xl p-4 col-span-2">
                  <div className="text-xs text-text-muted uppercase tracking-wider text-center mb-3">{row.label}</div>
                  <div className="flex items-center justify-between">
                    <div className="text-center flex-1">
                      <div className="text-xl font-bold text-accent">{row.a}</div>
                      <div className="text-xs text-text-muted mt-0.5">{brandA.page_name}</div>
                    </div>
                    <div className="text-text-muted">→</div>
                    <div className="text-center flex-1">
                      <div className="text-xl font-bold text-accent-purple">{row.b}</div>
                      <div className="text-xs text-text-muted mt-0.5">{brandB.page_name}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Side by side metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h2 className="text-lg font-bold text-accent mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 bg-accent rounded-full" />
                  {brandA.page_name}
                </h2>
                <MetricsPanel metrics={metricsA} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-accent-purple mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 bg-accent-purple rounded-full" />
                  {brandB.page_name}
                </h2>
                <MetricsPanel metrics={metricsB} />
              </div>
            </div>
          </>
        )}

        {!metricsA && !loading && (
          <div className="text-center py-16 bg-surface border border-border border-dashed rounded-2xl">
            <GitCompare className="w-10 h-10 text-text-muted mx-auto mb-3" />
            <p className="text-text-secondary font-medium">Select two brands to compare their ad strategies</p>
          </div>
        )}
      </main>
    </div>
  )
}
