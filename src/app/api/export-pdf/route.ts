import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { brand_id } = await req.json()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const reportUrl = `${appUrl}/brand/${brand_id}/report`

    const { chromium } = await import('playwright')

    const browser = await chromium.launch({ headless: true })
    const page = await browser.newPage()

    // Set print-optimized viewport
    await page.setViewportSize({ width: 1200, height: 900 })
    await page.goto(reportUrl, { waitUntil: 'networkidle', timeout: 30000 })

    // Wait for charts to render
    await page.waitForTimeout(2000)

    const pdf = await page.pdf({
      format: 'A4',
      margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' },
      printBackground: true,
      preferCSSPageSize: false,
    })

    await browser.close()

    return new NextResponse(pdf as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="peek-a-boo-report-${brand_id}.pdf"`,
      },
    })
  } catch (err: any) {
    console.error('PDF export error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
