'use client'

import Link from 'next/link'
import { Eye, Zap, BarChart3, Bell, FileDown, ArrowRight, Check, Search } from 'lucide-react'

const FEATURES = [
  {
    icon: <Search className="w-6 h-6" />,
    title: 'Search Any Brand',
    desc: 'Enter a brand name or paste a Meta Ad Library URL. We\'ll pull every ad they\'ve ever run.',
  },
  {
    icon: <Eye className="w-6 h-6" />,
    title: 'See Every Creative',
    desc: 'Images, videos, carousels — every format, every copy variant, every CTA. Nothing hidden.',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'AI Strategy Analysis',
    desc: 'Claude AI decodes their hooks, themes, and winning angles so you can outmaneuver them.',
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: 'Deep Metrics',
    desc: 'Format breakdown, platform split, run duration, country targeting, and weekly launch cadence.',
  },
  {
    icon: <Bell className="w-6 h-6" />,
    title: 'Real-time Alerts',
    desc: 'Get emailed the moment a tracked competitor launches new ads. Never miss a move.',
  },
  {
    icon: <FileDown className="w-6 h-6" />,
    title: 'Export Reports',
    desc: 'Download a beautiful PDF of the full analysis to share with your team or clients.',
  },
]

const STATS = [
  { value: '50M+', label: 'Ads indexed' },
  { value: '10K+', label: 'Brands tracked' },
  { value: 'Real-time', label: 'Scrape speed' },
  { value: 'Free', label: 'Forever' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background grid-bg overflow-x-hidden">

      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-background font-bold text-sm">
              👀
            </div>
            <span className="font-bold text-lg text-text-primary">Peek-a-boo</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth" className="text-text-secondary hover:text-text-primary text-sm transition-colors">
              Sign in
            </Link>
            <Link
              href="/auth"
              className="bg-accent text-background font-semibold text-sm px-4 py-2 rounded-lg hover:bg-accent/90 transition-all glow-accent-sm"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-24 pb-20 px-6 text-center overflow-hidden">
        {/* Glow blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-[400px] h-[400px] bg-accent-purple/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-surface border border-border rounded-full px-4 py-1.5 text-sm text-text-secondary mb-8">
            <span className="w-2 h-2 bg-accent-green rounded-full animate-pulse" />
            Free forever — no credit card required
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-text-primary leading-[1.1] mb-6">
            See every ad your
            <br />
            <span className="text-accent text-glow">competitors run</span>
          </h1>

          <p className="text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
            Peek-a-boo pulls every ad from the Meta Ad Library, analyzes strategy with AI, and alerts you when competitors make a move.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth"
              className="flex items-center gap-2 bg-accent text-background font-bold text-base px-8 py-4 rounded-xl hover:bg-accent/90 transition-all glow-accent w-full sm:w-auto justify-center"
            >
              Start spying for free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auth"
              className="flex items-center gap-2 bg-surface border border-border text-text-primary font-semibold text-base px-8 py-4 rounded-xl hover:border-border-2 transition-all w-full sm:w-auto justify-center"
            >
              Watch demo
            </Link>
          </div>

          <p className="text-text-muted text-sm mt-5">
            Track up to 10 brands · Get email alerts · Export PDF reports
          </p>
        </div>
      </section>

      {/* Mock UI Preview */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="bg-surface border border-border rounded-2xl overflow-hidden glow-accent">
            {/* Fake browser bar */}
            <div className="bg-surface-2 border-b border-border px-4 py-3 flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 bg-red-500/60 rounded-full" />
                <div className="w-3 h-3 bg-yellow-500/60 rounded-full" />
                <div className="w-3 h-3 bg-green-500/60 rounded-full" />
              </div>
              <div className="flex-1 bg-background rounded-md px-3 py-1 text-text-muted text-xs">
                peek-a-boo.io/brand/nike
              </div>
            </div>
            {/* Mock content */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Active Ads', value: '142', color: 'text-accent' },
                { label: 'Avg. Run Time', value: '38 days', color: 'text-accent-green' },
                { label: 'Top Format', value: 'Video (61%)', color: 'text-accent-purple' },
              ].map(stat => (
                <div key={stat.label} className="bg-surface-2 rounded-xl p-4 border border-border">
                  <div className="text-text-muted text-xs uppercase tracking-wider mb-1">{stat.label}</div>
                  <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                </div>
              ))}
              {/* Mock ad cards */}
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-surface-2 rounded-xl overflow-hidden border border-border">
                  <div className="h-32 shimmer-bg" />
                  <div className="p-3">
                    <div className="h-3 bg-surface-3 rounded shimmer-bg mb-2 w-4/5" />
                    <div className="h-2.5 bg-surface-3 rounded shimmer-bg w-3/5" />
                    <div className="mt-2 flex gap-2">
                      <div className="h-5 w-16 bg-accent/10 border border-accent/20 rounded text-accent text-[10px] flex items-center justify-center">Video</div>
                      <div className="h-5 w-20 bg-surface-3 rounded shimmer-bg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-6 py-16 border-y border-border">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(s => (
            <div key={s.label} className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-accent mb-1">{s.value}</div>
              <div className="text-text-secondary text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
              Everything you need to outsmart competitors
            </h2>
            <p className="text-text-secondary text-lg max-w-2xl mx-auto">
              From raw ad data to AI-powered strategy analysis — all in one place.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div
                key={f.title}
                className="bg-surface border border-border rounded-2xl p-6 hover:border-accent/30 hover:glow-accent-sm transition-all group"
              >
                <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-xl flex items-center justify-center text-accent mb-4 group-hover:bg-accent/15 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-text-primary text-lg mb-2">{f.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-surface border border-accent/20 rounded-2xl p-10 glow-accent">
            <div className="text-4xl mb-4">👀</div>
            <h2 className="text-3xl font-bold text-text-primary mb-4">
              Start spying today — it's free
            </h2>
            <p className="text-text-secondary mb-8">
              Track up to 10 brands, get AI analysis, email alerts, and PDF reports. No card required.
            </p>
            <div className="space-y-3 text-left mb-8 inline-block">
              {['Track 10 competitor brands', 'AI strategy summaries', 'Email alerts on new ads', 'PDF report export', 'Side-by-side comparisons'].map(item => (
                <div key={item} className="flex items-center gap-2 text-sm text-text-secondary">
                  <Check className="w-4 h-4 text-accent flex-shrink-0" />
                  {item}
                </div>
              ))}
            </div>
            <div>
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 bg-accent text-background font-bold text-base px-8 py-4 rounded-xl hover:bg-accent/90 transition-all glow-accent"
              >
                Create free account
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-accent rounded flex items-center justify-center text-background text-xs">👀</div>
            <span className="font-semibold text-text-primary text-sm">Peek-a-boo</span>
          </div>
          <p className="text-text-muted text-xs">
            Not affiliated with Meta. Uses publicly available ad library data.
          </p>
        </div>
      </footer>
    </div>
  )
}
