import { Resend } from 'resend'
import type { RawAd, TrackedBrand } from '@/types'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.RESEND_FROM_EMAIL || 'alerts@peek-a-boo.io'

export async function sendNewAdsAlert({
  to,
  brand,
  newAds,
  totalAds,
}: {
  to: string
  brand: TrackedBrand
  newAds: RawAd[]
  totalAds: number
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const brandUrl = `${appUrl}/brand/${brand.id}`

  const adsList = newAds.slice(0, 5).map(ad => `
    <tr>
      <td style="padding:8px 0;border-bottom:1px solid #1F2937">
        <div style="font-weight:600;color:#F9FAFB">${ad.headline || 'No headline'}</div>
        <div style="color:#9CA3AF;font-size:13px;margin-top:2px">${(ad.body || '').slice(0, 100)}${(ad.body?.length || 0) > 100 ? '…' : ''}</div>
        <div style="color:#00D4FF;font-size:12px;margin-top:4px">${ad.cta_text || ''} · ${ad.creative_type} · ${ad.platforms.join(', ')}</div>
      </td>
    </tr>
  `).join('')

  await resend.emails.send({
    from: FROM,
    to,
    subject: `👀 ${brand.page_name} launched ${newAds.length} new ad${newAds.length > 1 ? 's' : ''}`,
    html: `
      <!DOCTYPE html>
      <html>
      <body style="background:#0A0E1A;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;margin:0;padding:40px 0">
        <div style="max-width:560px;margin:0 auto;background:#111827;border-radius:16px;overflow:hidden;border:1px solid #1F2937">

          <!-- Header -->
          <div style="background:linear-gradient(135deg,#0A0E1A 0%,#1C2333 100%);padding:32px;border-bottom:1px solid #1F2937">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
              <div style="width:36px;height:36px;background:#00D4FF;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px">👀</div>
              <span style="color:#00D4FF;font-weight:700;font-size:18px">Peek-a-boo</span>
            </div>
            <h1 style="color:#F9FAFB;margin:0 0 8px;font-size:22px">New ads detected</h1>
            <p style="color:#9CA3AF;margin:0;font-size:15px">
              <strong style="color:#00D4FF">${brand.page_name}</strong> launched
              <strong style="color:#F9FAFB">${newAds.length} new ad${newAds.length > 1 ? 's' : ''}</strong>
              since your last check
            </p>
          </div>

          <!-- Stats -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;border-bottom:1px solid #1F2937">
            <div style="padding:20px 24px;border-right:1px solid #1F2937">
              <div style="color:#9CA3AF;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">New Ads</div>
              <div style="color:#00D4FF;font-size:28px;font-weight:700">${newAds.length}</div>
            </div>
            <div style="padding:20px 24px">
              <div style="color:#9CA3AF;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">Total Active</div>
              <div style="color:#F9FAFB;font-size:28px;font-weight:700">${totalAds}</div>
            </div>
          </div>

          <!-- New Ads Preview -->
          <div style="padding:24px">
            <div style="color:#9CA3AF;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:16px">New Ads Preview</div>
            <table style="width:100%;border-collapse:collapse">
              ${adsList}
            </table>
            ${newAds.length > 5 ? `<div style="color:#9CA3AF;font-size:13px;margin-top:12px">+${newAds.length - 5} more ads</div>` : ''}
          </div>

          <!-- CTA -->
          <div style="padding:0 24px 32px">
            <a href="${brandUrl}" style="display:block;text-align:center;background:#00D4FF;color:#0A0E1A;font-weight:700;font-size:15px;padding:14px;border-radius:10px;text-decoration:none">
              View All Ads →
            </a>
          </div>

          <!-- Footer -->
          <div style="padding:20px 24px;border-top:1px solid #1F2937;text-align:center">
            <p style="color:#6B7280;font-size:12px;margin:0">
              You're receiving this because you track <strong>${brand.page_name}</strong> on Peek-a-boo.
              <a href="${appUrl}/alerts" style="color:#00D4FF;text-decoration:none">Manage alerts</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  })
}
