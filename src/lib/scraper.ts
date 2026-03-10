import type { RawAd } from '@/types'

// ─── Meta Ad Library Scraper ──────────────────────────────────────────────────
// Uses Playwright to scrape the public Meta Ad Library.
// Handles cookie consent, infinite scroll, and ad extraction.

export interface ScrapeOptions {
  query: string          // Brand name to search
  metaUrl?: string       // Direct Meta Ad Library URL (optional)
  limit?: number         // Max ads to collect (default: 50)
  status?: 'active' | 'all'
}

export interface ScrapeResult {
  ads: RawAd[]
  page_name: string
  page_id: string | null
  total_found: number
  scraped_at: string
  error?: string
}

export async function scrapeAdLibrary(opts: ScrapeOptions): Promise<ScrapeResult> {
  const { chromium } = await import('playwright')

  const limit = opts.limit ?? 50
  const statusFilter = opts.status ?? 'active'

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
    ],
  })

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
  })

  const page = await context.newPage()

  try {
    // Build URL
    let url = opts.metaUrl
    if (!url) {
      const params = new URLSearchParams({
        active_status: statusFilter === 'active' ? 'active' : 'all',
        ad_type: 'all',
        country: 'ALL',
        q: opts.query,
        search_type: 'keyword_unordered',
      })
      url = `https://www.facebook.com/ads/library/?${params.toString()}`
    }

    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 })

    // Accept cookies if banner appears
    try {
      const cookieBtn = page.locator('[data-testid="cookie-policy-manage-dialog-accept-button"]')
      if (await cookieBtn.isVisible({ timeout: 3000 })) {
        await cookieBtn.click()
        await page.waitForTimeout(1000)
      }
    } catch {}

    // Close login prompts
    try {
      const closeBtn = page.locator('[aria-label="Close"]').first()
      if (await closeBtn.isVisible({ timeout: 2000 })) {
        await closeBtn.click()
      }
    } catch {}

    // Wait for ads to load
    await page.waitForTimeout(2000)

    const ads: RawAd[] = []
    let prevCount = 0
    let noNewAdsRounds = 0

    // Scroll and collect ads
    while (ads.length < limit && noNewAdsRounds < 3) {
      const collected = await extractAdsFromPage(page)

      // Merge new ads (deduplicate by ad_id)
      const existingIds = new Set(ads.map(a => a.ad_id))
      for (const ad of collected) {
        if (!existingIds.has(ad.ad_id) && ads.length < limit) {
          ads.push(ad)
          existingIds.add(ad.ad_id)
        }
      }

      if (ads.length === prevCount) {
        noNewAdsRounds++
      } else {
        noNewAdsRounds = 0
        prevCount = ads.length
      }

      // Scroll down
      await page.evaluate(() => window.scrollBy(0, 1200))
      await page.waitForTimeout(1500)

      // Click "Show more" if present
      try {
        const showMore = page.locator('button:has-text("Show more")').first()
        if (await showMore.isVisible({ timeout: 1000 })) {
          await showMore.click()
          await page.waitForTimeout(1000)
        }
      } catch {}
    }

    // Get page name from first ad or title
    const pageName = ads[0]?.page_name ?? opts.query
    const pageId = ads[0]?.page_id ?? null

    return {
      ads,
      page_name: pageName,
      page_id: pageId,
      total_found: ads.length,
      scraped_at: new Date().toISOString(),
    }
  } catch (err) {
    console.error('Scraper error:', err)
    return {
      ads: [],
      page_name: opts.query,
      page_id: null,
      total_found: 0,
      scraped_at: new Date().toISOString(),
      error: err instanceof Error ? err.message : 'Unknown scraper error',
    }
  } finally {
    await browser.close()
  }
}

async function extractAdsFromPage(page: import('playwright').Page): Promise<RawAd[]> {
  return await page.evaluate(() => {
    const ads: any[] = []

    // Meta Ad Library renders ads in divs with specific structure
    // We look for the main ad containers
    const adContainers = document.querySelectorAll('[data-testid="ad-archive-ad"]')

    adContainers.forEach((container, index) => {
      try {
        const ad: any = {
          ad_id: `ad_${Date.now()}_${index}`,
          page_name: '',
          page_id: null,
          creative_type: 'image',
          creative_url: null,
          thumbnail_url: null,
          headline: null,
          body: null,
          cta_text: null,
          landing_url: null,
          start_date: null,
          status: 'active',
          platforms: [],
          countries: [],
          impressions_range: null,
        }

        // Page name (advertiser)
        const nameEl = container.querySelector('[data-testid="ad-archive-ad-link"]') ||
                       container.querySelector('a[role="link"] span')
        if (nameEl) ad.page_name = nameEl.textContent?.trim() || ''

        // Ad body copy
        const bodyEl = container.querySelector('[data-testid="preview-card-body"]') ||
                       container.querySelector('._7jyr') ||
                       container.querySelectorAll('div > span')[2]
        if (bodyEl) ad.body = bodyEl.textContent?.trim() || null

        // Headline
        const headlineEl = container.querySelector('h2, [data-testid="preview-card-headline"]')
        if (headlineEl) ad.headline = headlineEl.textContent?.trim() || null

        // CTA button
        const ctaEl = container.querySelector('[data-testid="preview-card-cta"] span') ||
                      container.querySelector('._4jy1')
        if (ctaEl) ad.cta_text = ctaEl.textContent?.trim() || null

        // Creative
        const imgEl = container.querySelector('img[src*="fbcdn"]') ||
                      container.querySelector('img[src*="facebook"]')
        if (imgEl) {
          ad.creative_url = imgEl.getAttribute('src')
          ad.thumbnail_url = imgEl.getAttribute('src')
          ad.creative_type = 'image'
        }

        const videoEl = container.querySelector('video')
        if (videoEl) {
          ad.creative_url = videoEl.getAttribute('src') || videoEl.querySelector('source')?.getAttribute('src')
          ad.thumbnail_url = videoEl.getAttribute('poster')
          ad.creative_type = 'video'
        }

        // Start date - look for date strings
        const allText = container.textContent || ''
        const dateMatch = allText.match(/Started running on ([A-Z][a-z]+ \d+, \d{4})/)
        if (dateMatch) {
          const parsed = new Date(dateMatch[1])
          if (!isNaN(parsed.getTime())) {
            ad.start_date = parsed.toISOString().split('T')[0]
          }
        }

        // Platforms
        const platformIcons = container.querySelectorAll('[data-testid*="platform"]')
        if (platformIcons.length === 0) {
          // Default to Facebook if we can't detect
          ad.platforms = ['Facebook']
        }

        // Status - active if found in active search
        ad.status = 'active'

        // Impressions
        const impressionEl = container.querySelector('[data-testid="ad-archive-ad-impressions"]')
        if (impressionEl) {
          ad.impressions_range = impressionEl.textContent?.trim() || null
        }

        // Only add if we got at least a page name
        if (ad.page_name || ad.body) {
          ads.push(ad)
        }
      } catch (e) {
        // Skip malformed ad
      }
    })

    return ads
  })
}

// ─── Mock data for development ─────────────────────────────────────────────────
export function getMockAds(brandName: string, count = 20): RawAd[] {
  const formats: Array<'image' | 'video' | 'carousel' | 'text'> = ['image', 'video', 'carousel', 'image', 'image', 'video']
  const ctas = ['Learn More', 'Shop Now', 'Sign Up', 'Get Offer', 'Download', 'Contact Us']
  const platforms = [['Facebook', 'Instagram'], ['Facebook'], ['Instagram'], ['Facebook', 'Instagram', 'Messenger']]
  const countries = ['IN', 'US', 'UK', 'AU', 'CA']

  const headlines = [
    `${brandName}: Transform Your Life Today`,
    `Join 10,000+ happy ${brandName} customers`,
    `Exclusive offer — ${brandName} membership`,
    `The #1 ${brandName} experience`,
    `Start your ${brandName} journey for free`,
    `${brandName}: Limited time offer 🔥`,
    `Why everyone is choosing ${brandName}`,
    `${brandName} — See the difference`,
  ]

  const bodies = [
    'Start your 14-day free trial. No credit card required. Cancel anytime.',
    '🌟 Over 50,000 people have transformed their lives with us. Join the movement.',
    'Don\'t miss out — prices go up in 24 hours. Lock in your rate today.',
    'Built by experts, loved by users. See why we have a 4.9★ rating.',
    'Get instant access to everything. Start seeing results from day one.',
    'Limited spots available. Our last batch sold out in 48 hours.',
    '✅ Verified by 10,000+ users ✅ Money-back guarantee ✅ Cancel anytime',
    'The simplest way to achieve your goals. We handle everything else.',
  ]

  return Array.from({ length: count }, (_, i) => {
    const daysAgo = Math.floor(Math.random() * 180) + 1
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - daysAgo)

    return {
      ad_id: `mock_${brandName.toLowerCase()}_${i + 1}`,
      page_name: brandName,
      page_id: `page_${Math.floor(Math.random() * 9000000) + 1000000}`,
      creative_type: formats[i % formats.length],
      creative_url: `https://picsum.photos/seed/${brandName}${i}/800/600`,
      thumbnail_url: `https://picsum.photos/seed/${brandName}${i}/400/300`,
      headline: headlines[i % headlines.length],
      body: bodies[i % bodies.length],
      cta_text: ctas[i % ctas.length],
      landing_url: `https://www.${brandName.toLowerCase().replace(/\s+/g, '')}.com/lp/${i + 1}`,
      start_date: startDate.toISOString().split('T')[0],
      status: Math.random() > 0.2 ? 'active' : 'inactive',
      platforms: platforms[i % platforms.length],
      countries: countries.slice(0, Math.floor(Math.random() * 3) + 1),
      impressions_range: ['< 1K', '1K–5K', '5K–50K', '50K–200K', '200K–1M'][Math.floor(Math.random() * 5)],
    }
  })
}
