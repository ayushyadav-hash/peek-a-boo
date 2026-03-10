'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import MetricsPanel from '@/components/MetricsPanel'
import AISummary from '@/components/AISummary'
import AdCard from '@/components/AdCard'
import { FileDown, Loader2, ArrowLeft, Printer } from 'lucide-react'
import { computeMetrics } from '@/lib/utils'
import type { RawAd, TrackedBrand, AdMetrics } from '@/types'

export default function ReportPage() {
  const { id } = useParams<{ id: string }>()
  const supabase = createClient()

  const [user, setUser] = useState<{ email: string } | null>(null)
  const [brand, setBrand] = useState<TrackedBrand | null>(null)
  const [ads, setAds] = useState<RawAd[]>([])
  const [metrics, setMetrics] = useState<AdMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser({ email: data.user.email! })
    })

    async function load() {
      const { data: brandData } = await supabase.from('tracked_brands').select('*').eq('id', id).single()
      if (!brandData) return
      setBrand(brandData)

      const { data: snapshot } = await supabase
        .from('ad_snapshots')
        .select('*')
        .eq('brand_id', id)
        .order('fetched_at', { ascending: false })
        .limit(1)
        .single()

      if (snapshot?.ads) {
        const adList = snapshot.ads as RawAd[]
        setAds(adList)
        setMetrics(computeMetrics(adList))
      }
      setLoading(false)
    }
    load()
  }, [id])

  async function exportPDF() {
    setExporting(true)
    try {
      const res = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: id }),
      })
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${brand?.page_name}-ad-report-${new Date().toISOString().split('T')[0]}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert('PDF export failed. Try using browser print (Ctrl+P) as a fallback.')
    }
    setExporting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    )
  }

  if (!brand) return null

  return (
    <div className="min-h-screen bg-background">
      <Navbar email={user?.email || ''} />

      <main className="max-w-5xl mx-auto px-6 py-8" id="report-content">
        {/* Report header */}
        <div className="flex items-center justify-between mb-8 print:hidden flex-wrap gap-4">
          <Link href={`/brand/${id}`} className="flex items-center gap-2 text-text-muted hover:text-text-primary text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to ads
          </Link>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 bg-surface border border-border text-text-secondary hover:text-text-primary text-sm px-3 py-2 rounded-lg transition-all"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={exportPDF}
              disabled={exporting}
              className="flex items-center gap-2 bg-accent text-background font-semibold text-sm px-4 py-2 rounded-lg hover:bg-accent/90 transition-all glow-accent-sm disabled:opacity-50"
            >
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
              {exporting ? 'Generating PDF…' : 'Download PDF'}
            </button>
          </div>
        </div>

        {/* Cover */}
        <div className="bg-surface border border-border rounded-2xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-background text-sm font-bold">👀</div>
              <span className="text-accent font-bold">Peek-a-boo</span>
              <span className="text-text-muted text-sm">· Ad Intelligence Report</span>
            </div>
            <div className="w-16 h-16 bg-accent/10 border border-accent/20 rounded-2xl flex items-center justify-center text-accent font-bold text-3xl mb-4">
              {brand.page_name[0].toUpperCase()}
            </div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">{brand.page_name}</h1>
            <p className="text-text-secondary">Ad Intelligence Report · Generated {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <div className="flex gap-4 mt-6 flex-wrap">
              {[
                { label: 'Total Ads', value: ads.length },
                { label: 'Active Ads', value: ads.filter(a => a.status === 'active').length },
                { label: 'Avg. Run Time', value: `${metrics?.avg_run_days ?? 0} days` },
              ].map(s => (
                <div key={s.label} className="bg-surface-2 border border-border rounded-xl px-5 py-3">
                  <div className="text-text-muted text-xs uppercase tracking-wider mb-1">{s.label}</div>
                  <div className="text-accent font-bold text-xl">{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Metrics */}
        {metrics && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-accent rounded-full" />
              Performance Metrics
            </h2>
            <MetricsPanel metrics={metrics} />
          </div>
        )}

        {/* AI Analysis */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-accent-purple rounded-full" />
            AI Strategy Analysis
          </h2>
          <AISummary brandName={brand.page_name} ads={ads} />
        </div>

        {/* Ad creatives grid */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-accent-green rounded-full" />
            All Ads ({ads.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {ads.slice(0, 40).map(ad => (
              <AdCard key={ad.ad_id} ad={ad} />
            ))}
          </div>
          {ads.length > 40 && (
            <p className="text-center text-text-muted text-sm mt-4">
              Showing 40 of {ads.length} ads. View full list on the brand page.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="text-center py-6 border-t border-border">
          <p className="text-text-muted text-xs">
            Report generated by Peek-a-boo · Uses publicly available Meta Ad Library data · {new Date().toLocaleDateString()}
          </p>
        </div>
      </main>
    </div>
  )
}
