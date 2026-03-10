'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import AdCard from '@/components/AdCard'
import MetricsPanel from '@/components/MetricsPanel'
import AISummary from '@/components/AISummary'
import {
  RefreshCw, FileDown, Trash2, Loader2, Search, SlidersHorizontal,
  BarChart3, LayoutGrid, X, Filter, GitCompare
} from 'lucide-react'
import { computeMetrics } from '@/lib/utils'
import type { RawAd, TrackedBrand, AdMetrics, FilterState } from '@/types'

const TABS = ['ads', 'metrics', 'ai-analysis'] as const
type Tab = typeof TABS[number]

export default function BrandPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()

  const [user, setUser] = useState<{ email: string; id: string } | null>(null)
  const [brand, setBrand] = useState<TrackedBrand | null>(null)
  const [ads, setAds] = useState<RawAd[]>([])
  const [filteredAds, setFilteredAds] = useState<RawAd[]>([])
  const [metrics, setMetrics] = useState<AdMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [scraping, setScraping] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('ads')
  const [selectedAd, setSelectedAd] = useState<RawAd | null>(null)

  const [filters, setFilters] = useState<FilterState>({
    format: 'all',
    status: 'all',
    platform: 'all',
    cta: 'all',
    sort: 'newest',
    search: '',
  })

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser({ email: data.user.email!, id: data.user.id })
    })
  }, [])

  const loadBrand = useCallback(async () => {
    setLoading(true)
    const { data: brandData } = await supabase.from('tracked_brands').select('*').eq('id', id).single()
    if (!brandData) { router.push('/dashboard'); return }
    setBrand(brandData)

    // Load latest snapshot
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
      setFilteredAds(adList)
      setMetrics(computeMetrics(adList))
    }
    setLoading(false)
  }, [id])

  useEffect(() => { loadBrand() }, [loadBrand])

  // Auto-scrape if fresh=true
  useEffect(() => {
    if (searchParams.get('fresh') === 'true' && brand && !scraping) {
      triggerScrape()
    }
  }, [brand])

  // Apply filters
  useEffect(() => {
    let result = [...ads]

    if (filters.status !== 'all') result = result.filter(a => a.status === filters.status)
    if (filters.format !== 'all') result = result.filter(a => a.creative_type === filters.format)
    if (filters.platform !== 'all') result = result.filter(a => a.platforms.includes(filters.platform))
    if (filters.cta !== 'all') result = result.filter(a => a.cta_text === filters.cta)
    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(a =>
        a.headline?.toLowerCase().includes(q) ||
        a.body?.toLowerCase().includes(q) ||
        a.cta_text?.toLowerCase().includes(q)
      )
    }

    if (filters.sort === 'newest') result.sort((a, b) => new Date(b.start_date || 0).getTime() - new Date(a.start_date || 0).getTime())
    else if (filters.sort === 'oldest') result.sort((a, b) => new Date(a.start_date || 0).getTime() - new Date(b.start_date || 0).getTime())
    else if (filters.sort === 'longest') {
      result.sort((a, b) => {
        const da = a.start_date ? Date.now() - new Date(a.start_date).getTime() : 0
        const db = b.start_date ? Date.now() - new Date(b.start_date).getTime() : 0
        return db - da
      })
    }

    setFilteredAds(result)
  }, [ads, filters])

  async function triggerScrape() {
    setScraping(true)
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: id }),
      })
      if (res.ok) await loadBrand()
    } catch {}
    setScraping(false)
  }

  async function deleteBrand() {
    if (!confirm(`Delete tracking for "${brand?.page_name}"? This cannot be undone.`)) return
    await supabase.from('tracked_brands').delete().eq('id', id)
    router.push('/dashboard')
  }

  const uniqueValues = (key: keyof RawAd) => {
    const vals = ads.flatMap(a => {
      const v = a[key]
      return Array.isArray(v) ? v : [v]
    }).filter(Boolean) as string[]
    return Array.from(new Set(vals))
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

      <main className="max-w-7xl mx-auto px-6 py-6">

        {/* Brand header */}
        <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-xl flex items-center justify-center text-accent font-bold text-xl flex-shrink-0">
              {brand.page_name[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-text-primary">{brand.page_name}</h1>
                <span className="text-xs bg-accent-green/10 border border-accent-green/20 text-accent-green px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-accent-green rounded-full" />
                  Tracking
                </span>
              </div>
              <p className="text-text-muted text-sm">
                {ads.length} ads found
                {brand.last_scraped_at && ` · Updated ${new Date(brand.last_scraped_at).toLocaleDateString()}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/brand/${id}/report`}
              className="flex items-center gap-1.5 bg-surface border border-border text-text-secondary hover:text-text-primary text-sm px-3 py-2 rounded-lg transition-all hover:border-border-2"
            >
              <FileDown className="w-4 h-4" />
              Report
            </Link>
            <Link
              href={`/compare?a=${id}`}
              className="flex items-center gap-1.5 bg-surface border border-border text-text-secondary hover:text-text-primary text-sm px-3 py-2 rounded-lg transition-all hover:border-border-2"
            >
              <GitCompare className="w-4 h-4" />
              Compare
            </Link>
            <button
              onClick={triggerScrape}
              disabled={scraping}
              className="flex items-center gap-1.5 bg-accent text-background font-semibold text-sm px-3 py-2 rounded-lg hover:bg-accent/90 transition-all glow-accent-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${scraping ? 'animate-spin' : ''}`} />
              {scraping ? 'Refreshing…' : 'Refresh'}
            </button>
            <button
              onClick={deleteBrand}
              className="p-2 text-text-muted hover:text-red-400 hover:bg-red-400/5 rounded-lg transition-all"
              title="Stop tracking"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-surface-2 rounded-lg p-1 mb-6 w-fit">
          {([
            { key: 'ads', label: 'Ads', icon: <LayoutGrid className="w-4 h-4" /> },
            { key: 'metrics', label: 'Metrics', icon: <BarChart3 className="w-4 h-4" /> },
            { key: 'ai-analysis', label: 'AI Analysis', icon: '✨' },
          ] as const).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as Tab)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-accent text-background shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {typeof tab.icon === 'string' ? tab.icon : tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Ads tab */}
        {activeTab === 'ads' && (
          <>
            {/* Filter bar */}
            <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-surface border border-border rounded-xl">
              <SlidersHorizontal className="w-4 h-4 text-text-muted flex-shrink-0" />

              {/* Search */}
              <div className="relative flex-1 min-w-[160px]">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search ad copy..."
                  value={filters.search}
                  onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                  className="w-full bg-surface-2 border border-border rounded-lg pl-8 pr-3 py-1.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
                />
              </div>

              {/* Format filter */}
              <select
                value={filters.format}
                onChange={e => setFilters(f => ({ ...f, format: e.target.value }))}
                className="bg-surface-2 border border-border text-sm text-text-secondary rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent"
              >
                <option value="all">All Formats</option>
                {['image', 'video', 'carousel', 'text'].map(v => (
                  <option key={v} value={v}>{v.charAt(0).toUpperCase() + v.slice(1)}</option>
                ))}
              </select>

              {/* Status filter */}
              <select
                value={filters.status}
                onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                className="bg-surface-2 border border-border text-sm text-text-secondary rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              {/* Platform filter */}
              <select
                value={filters.platform}
                onChange={e => setFilters(f => ({ ...f, platform: e.target.value }))}
                className="bg-surface-2 border border-border text-sm text-text-secondary rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent"
              >
                <option value="all">All Platforms</option>
                {uniqueValues('platforms').map(p => <option key={p} value={p}>{p}</option>)}
              </select>

              {/* Sort */}
              <select
                value={filters.sort}
                onChange={e => setFilters(f => ({ ...f, sort: e.target.value as FilterState['sort'] }))}
                className="bg-surface-2 border border-border text-sm text-text-secondary rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="longest">Longest Running</option>
              </select>

              {/* Clear */}
              {(filters.format !== 'all' || filters.status !== 'all' || filters.search) && (
                <button
                  onClick={() => setFilters({ format: 'all', status: 'all', platform: 'all', cta: 'all', sort: 'newest', search: '' })}
                  className="flex items-center gap-1 text-xs text-text-muted hover:text-red-400 transition-colors"
                >
                  <X className="w-3 h-3" /> Clear
                </button>
              )}

              <span className="text-xs text-text-muted ml-auto">{filteredAds.length} ads</span>
            </div>

            {/* Scraping notice */}
            {scraping && (
              <div className="flex items-center gap-2 bg-accent/5 border border-accent/20 rounded-lg px-4 py-3 mb-4 text-sm text-accent">
                <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                Scraping Meta Ad Library for {brand.page_name}… This can take 30–60 seconds.
              </div>
            )}

            {/* Ad grid */}
            {filteredAds.length === 0 ? (
              <div className="text-center py-16 bg-surface border border-border border-dashed rounded-xl">
                <Filter className="w-8 h-8 text-text-muted mx-auto mb-3" />
                <p className="text-text-secondary font-medium mb-1">No ads match your filters</p>
                <p className="text-text-muted text-sm">Try adjusting your filters or refresh to pull new ads.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {filteredAds.map(ad => (
                  <AdCard key={ad.ad_id} ad={ad} onClick={setSelectedAd} />
                ))}
              </div>
            )}
          </>
        )}

        {/* Metrics tab */}
        {activeTab === 'metrics' && metrics && (
          <MetricsPanel metrics={metrics} />
        )}

        {/* AI Analysis tab */}
        {activeTab === 'ai-analysis' && (
          <AISummary brandName={brand.page_name} ads={ads} />
        )}
      </main>

      {/* Ad detail modal */}
      {selectedAd && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedAd(null)}
        >
          <div
            className="bg-surface border border-border rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <span className="font-semibold text-text-primary">{selectedAd.page_name}</span>
              <button onClick={() => setSelectedAd(null)} className="text-text-muted hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {selectedAd.thumbnail_url && (
                <img src={selectedAd.thumbnail_url} alt="" className="w-full rounded-xl object-cover" />
              )}
              {selectedAd.headline && <h3 className="font-bold text-text-primary text-lg">{selectedAd.headline}</h3>}
              {selectedAd.body && <p className="text-text-secondary text-sm leading-relaxed whitespace-pre-line">{selectedAd.body}</p>}
              <div className="grid grid-cols-2 gap-3 text-sm">
                {selectedAd.cta_text && (
                  <div><span className="text-text-muted text-xs">CTA</span><p className="text-text-primary font-medium">{selectedAd.cta_text}</p></div>
                )}
                {selectedAd.start_date && (
                  <div><span className="text-text-muted text-xs">Started</span><p className="text-text-primary font-medium">{selectedAd.start_date}</p></div>
                )}
                {selectedAd.platforms.length > 0 && (
                  <div><span className="text-text-muted text-xs">Platforms</span><p className="text-text-primary font-medium">{selectedAd.platforms.join(', ')}</p></div>
                )}
                {selectedAd.impressions_range && (
                  <div><span className="text-text-muted text-xs">Impressions</span><p className="text-text-primary font-medium">{selectedAd.impressions_range}</p></div>
                )}
              </div>
              {selectedAd.landing_url && (
                <a
                  href={selectedAd.landing_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-accent text-background font-semibold py-2.5 rounded-lg hover:bg-accent/90 transition-all text-sm"
                >
                  Visit Landing Page →
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
