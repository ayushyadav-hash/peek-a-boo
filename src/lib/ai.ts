import Anthropic from '@anthropic-ai/sdk'
import type { RawAd, AISummary } from '@/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function generateAISummary(
  brandName: string,
  ads: RawAd[]
): Promise<AISummary> {
  const activeAds = ads.filter(a => a.status === 'active')
  const adSample = activeAds.slice(0, 30) // limit context

  const adData = adSample.map(ad => ({
    headline: ad.headline,
    body: ad.body,
    cta: ad.cta_text,
    format: ad.creative_type,
    platforms: ad.platforms,
    days_running: ad.start_date
      ? Math.floor((Date.now() - new Date(ad.start_date).getTime()) / 86400000)
      : null,
    landing_url: ad.landing_url,
  }))

  const prompt = `You are an expert digital advertising strategist analyzing Meta ad library data for competitive intelligence.

Brand: ${brandName}
Total active ads: ${activeAds.length}
Sample ads (JSON):
${JSON.stringify(adData, null, 2)}

Analyze this brand's advertising strategy and return a JSON response with EXACTLY this structure:
{
  "themes": ["theme 1", "theme 2", "theme 3"],
  "dominant_hook": "one sentence describing their most used psychological hook",
  "top_formats": "one sentence about their format strategy",
  "content_cadence": "description of how frequently they launch new ads and patterns",
  "strategy_insight": "2-3 sentence deep insight into their overall strategy",
  "recommended_angles": ["angle 1 to test against them", "angle 2", "angle 3"],
  "overall_summary": "3-4 sentence executive summary of their ad strategy"
}

Be specific, data-driven, and actionable. Focus on what's actually in the ads, not generic advice.`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]+\}/)
  if (!jsonMatch) throw new Error('AI did not return valid JSON')

  return JSON.parse(jsonMatch[0]) as AISummary
}
