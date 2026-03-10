'use client'

import { useState } from 'react'
import { Sparkles, Loader2, ChevronDown, ChevronUp, Lightbulb, Target, TrendingUp, Zap, Clock, ArrowRight } from 'lucide-react'
import type { AISummary, RawAd } from '@/types'

export default function AISummary({ brandName, ads }: { brandName: string; ads: RawAd[] }) {
  const [summary, setSummary] = useState<AISummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(true)

  async function generateSummary() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/ai-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandName, ads: ads.slice(0, 30) }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setSummary(data)
    } catch (err: any) {
      setError(err.message || 'Failed to generate summary')
    }
    setLoading(false)
  }

  if (!summary && !loading) {
    return (
      <div className="bg-surface border border-border rounded-xl p-6 text-center">
        <div className="w-12 h-12 bg-accent-purple/10 border border-accent-purple/20 rounded-xl flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-6 h-6 text-accent-purple" />
        </div>
        <h3 className="font-semibold text-text-primary mb-2">AI Strategy Analysis</h3>
        <p className="text-text-secondary text-sm mb-4 max-w-sm mx-auto">
          Let Claude analyze {brandName}'s ad patterns, hooks, and strategy to reveal actionable insights.
        </p>
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2 text-red-400 text-sm mb-4">
            {error}
          </div>
        )}
        <button
          onClick={generateSummary}
          className="inline-flex items-center gap-2 bg-accent-purple text-white font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-accent-purple/90 transition-all glow-purple"
        >
          <Sparkles className="w-4 h-4" />
          Analyze with AI
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-surface border border-border rounded-xl p-8 text-center">
        <Loader2 className="w-8 h-8 text-accent-purple animate-spin mx-auto mb-4" />
        <p className="text-text-secondary text-sm">Analyzing {ads.length} ads with Claude AI…</p>
        <p className="text-text-muted text-xs mt-1">This takes about 5–10 seconds</p>
      </div>
    )
  }

  if (!summary) return null

  return (
    <div className="bg-surface border border-accent-purple/20 rounded-xl overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 bg-accent-purple/5 border-b border-accent-purple/20 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent-purple" />
          <span className="font-semibold text-text-primary">AI Strategy Analysis</span>
          <span className="text-xs bg-accent-purple/10 border border-accent-purple/20 text-accent-purple px-2 py-0.5 rounded-full">
            Powered by Claude
          </span>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
      </div>

      {expanded && (
        <div className="p-5 space-y-5">
          {/* Overall summary */}
          <div className="bg-surface-2 rounded-xl p-4 border border-border">
            <p className="text-text-secondary text-sm leading-relaxed">{summary.overall_summary}</p>
          </div>

          {/* Grid of insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Dominant hook */}
            <div className="bg-surface-2 rounded-xl p-4 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Dominant Hook</span>
              </div>
              <p className="text-sm text-text-primary">{summary.dominant_hook}</p>
            </div>

            {/* Format strategy */}
            <div className="bg-surface-2 rounded-xl p-4 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Format Strategy</span>
              </div>
              <p className="text-sm text-text-primary">{summary.top_formats}</p>
            </div>

            {/* Content cadence */}
            <div className="bg-surface-2 rounded-xl p-4 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-accent-green" />
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Content Cadence</span>
              </div>
              <p className="text-sm text-text-primary">{summary.content_cadence}</p>
            </div>

            {/* Strategy insight */}
            <div className="bg-surface-2 rounded-xl p-4 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-accent-purple" />
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Strategy Insight</span>
              </div>
              <p className="text-sm text-text-primary">{summary.strategy_insight}</p>
            </div>
          </div>

          {/* Themes */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Top Messaging Themes</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {summary.themes.map((theme, i) => (
                <span
                  key={i}
                  className="bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>

          {/* Recommended angles */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ArrowRight className="w-4 h-4 text-accent-green" />
              <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Angles to Test Against Them</span>
            </div>
            <div className="space-y-2">
              {summary.recommended_angles.map((angle, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-accent-green/10 border border-accent-green/20 rounded-full flex items-center justify-center text-accent-green text-xs font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-sm text-text-secondary">{angle}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Regenerate */}
          <div className="pt-2 border-t border-border flex justify-end">
            <button
              onClick={generateSummary}
              className="flex items-center gap-1.5 text-xs text-text-muted hover:text-accent-purple transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Regenerate analysis
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
