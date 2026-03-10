export interface TrackedBrand {
  id: string
  user_id: string
  page_name: string
  page_id: string | null
  meta_url: string | null
  search_query: string
  added_at: string
  last_scraped_at: string | null
  ad_count: number | null
}

export interface Ad {
  id: string
  brand_id: string
  snapshot_id: string
  ad_id: string
  page_name: string
  page_id: string | null
  // Creative
  creative_type: 'image' | 'video' | 'carousel' | 'text'
  creative_url: string | null
  thumbnail_url: string | null
  // Copy
  headline: string | null
  body: string | null
  cta_text: string | null
  landing_url: string | null
  // Meta
  start_date: string | null
  status: 'active' | 'inactive'
  platforms: string[]
  countries: string[]
  impressions_range: string | null
  // Timestamps
  created_at: string
}

export interface AdSnapshot {
  id: string
  brand_id: string
  fetched_at: string
  ad_count: number
  ads: RawAd[]
}

export interface RawAd {
  ad_id: string
  page_name: string
  page_id: string | null
  creative_type: 'image' | 'video' | 'carousel' | 'text'
  creative_url: string | null
  thumbnail_url: string | null
  headline: string | null
  body: string | null
  cta_text: string | null
  landing_url: string | null
  start_date: string | null
  status: 'active' | 'inactive'
  platforms: string[]
  countries: string[]
  impressions_range: string | null
}

export interface AdMetrics {
  total_ads: number
  active_ads: number
  formats: { name: string; count: number }[]
  platforms: { name: string; count: number }[]
  ctas: { name: string; count: number }[]
  top_countries: { name: string; count: number }[]
  weekly_launches: { week: string; count: number }[]
  longest_running: RawAd | null
  avg_run_days: number
}

export interface AISummary {
  themes: string[]
  dominant_hook: string
  top_formats: string
  content_cadence: string
  strategy_insight: string
  recommended_angles: string[]
  overall_summary: string
}

export interface AlertConfig {
  id: string
  brand_id: string
  user_id: string
  email: string
  enabled: boolean
  frequency: 'daily' | 'weekly'
  last_notified_at: string | null
}

export interface CompareResult {
  brand_a: TrackedBrand
  brand_b: TrackedBrand
  metrics_a: AdMetrics
  metrics_b: AdMetrics
}

export type FilterState = {
  format: string
  status: string
  platform: string
  cta: string
  sort: 'newest' | 'oldest' | 'longest'
  search: string
}
