import { NextRequest, NextResponse } from 'next/server'
import { generateAISummary } from '@/lib/ai'
import type { RawAd } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { brandName, ads }: { brandName: string; ads: RawAd[] } = await req.json()

    if (!brandName || !ads?.length) {
      return NextResponse.json({ error: 'brandName and ads required' }, { status: 400 })
    }

    const summary = await generateAISummary(brandName, ads)
    return NextResponse.json(summary)
  } catch (err: any) {
    console.error('AI summary error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
