import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { differenceInDays, parseISO, format } from 'date-fns'
import type { RawAd, AdMetrics } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function computeMetrics(ads: RawAd[]): AdMetrics {
  const active = ads.filter(a => a.status === 'active')

  const formatCounts: Record<string, number> = {}
  const platformCounts: Record<string, number> = {}
  const ctaCounts: Record<string, number> = {}
  const countryCounts: Record<string, number> = {}
  const weekCounts: Record<string, number> = {}

  let totalDays = 0
  let datedAds = 0
  let longestDays = 0
  let longest: RawAd | null = null

  ads.forEach(ad => {
    // Format
    formatCounts[ad.creative_type] = (formatCounts[ad.creative_type] || 0) + 1

    // Platforms
    ad.platforms.forEach(p => {
      platformCounts[p] = (platformCounts[p] || 0) + 1
    })

    // CTA
    if (ad.cta_text) {
      ctaCounts[ad.cta_text] = (ctaCounts[ad.cta_text] || 0) + 1
    }

    // Countries
    ad.countries.forEach(c => {
      countryCounts[c] = (countryCounts[c] || 0) + 1
    })

    // Duration + weekly launches
    if (ad.start_date) {
      const start = parseISO(ad.start_date)
      const days = differenceInDays(new Date(), start)
      totalDays += days
      datedAds++

      if (days > longestDays) {
        longestDays = days
        longest = ad
      }

      const weekKey = format(start, 'yyyy-MM-dd')
      weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1
    }
  })

  const toArr = (obj: Record<string, number>) =>
    Object.entries(obj)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

  const weekly = Object.entries(weekCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([week, count]) => ({ week, count }))

  return {
    total_ads: ads.length,
    active_ads: active.length,
    formats: toArr(formatCounts),
    platforms: toArr(platformCounts),
    ctas: toArr(ctaCounts).slice(0, 6),
    top_countries: toArr(countryCounts).slice(0, 8),
    weekly_launches: weekly,
    longest_running: longest,
    avg_run_days: datedAds ? Math.round(totalDays / datedAds) : 0,
  }
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return n.toString()
}

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return url
  }
}

export function daysRunning(startDate: string | null): number {
  if (!startDate) return 0
  try {
    return differenceInDays(new Date(), parseISO(startDate))
  } catch {
    return 0
  }
}
