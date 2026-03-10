import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendNewAdsAlert } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const { brand_id, new_ads, total_ads } = await req.json()
    const supabase = createServiceClient()

    // Get alert configs for this brand
    const { data: alerts } = await supabase
      .from('alerts')
      .select('*, tracked_brands(*)')
      .eq('brand_id', brand_id)
      .eq('enabled', true)

    if (!alerts?.length) return NextResponse.json({ sent: 0 })

    let sent = 0
    for (const alert of alerts) {
      const brand = alert.tracked_brands
      if (!brand) continue

      await sendNewAdsAlert({
        to: alert.email,
        brand,
        newAds: new_ads,
        totalAds: total_ads,
      })

      // Update last_notified_at
      await supabase
        .from('alerts')
        .update({ last_notified_at: new Date().toISOString() })
        .eq('id', alert.id)

      sent++
    }

    return NextResponse.json({ sent })
  } catch (err: any) {
    console.error('Alert error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

// Cron: POST /api/alerts?cron=1 — check all tracked brands and send alerts
export async function GET(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()

  // Get all brands that have alerts enabled and haven't been checked in 24h
  const { data: brands } = await supabase
    .from('tracked_brands')
    .select('id, page_name, last_scraped_at')
    .lt('last_scraped_at', new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString())

  let triggered = 0
  for (const brand of brands || []) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    await fetch(`${appUrl}/api/scrape`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brand_id: brand.id }),
    })
    triggered++
  }

  return NextResponse.json({ triggered })
}
