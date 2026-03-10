import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/Navbar'
import { PlusCircle, Eye, TrendingUp, Clock, ExternalLink } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data: brands } = await supabase
    .from('tracked_brands')
    .select('*')
    .eq('user_id', user.id)
    .order('added_at', { ascending: false })

  const brandList = brands || []
  const totalAds = brandList.reduce((sum, b) => sum + (b.ad_count || 0), 0)

  return (
    <div className="min-h-screen bg-background">
      <Navbar email={user.email!} />

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
            <p className="text-text-secondary text-sm mt-1">
              Tracking {brandList.length} brand{brandList.length !== 1 ? 's' : ''} · {totalAds.toLocaleString()} ads indexed
            </p>
          </div>
          <Link
            href="/track/new"
            className="flex items-center gap-2 bg-accent text-background font-semibold text-sm px-4 py-2.5 rounded-lg hover:bg-accent/90 transition-all glow-accent-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Track Brand
          </Link>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Brands Tracked', value: `${brandList.length}/10`, icon: <Eye className="w-5 h-5" />, color: 'text-accent' },
            { label: 'Total Ads Found', value: totalAds.toLocaleString(), icon: <TrendingUp className="w-5 h-5" />, color: 'text-accent-green' },
            { label: 'Last Checked', value: brandList[0]?.last_scraped_at ? formatDistanceToNow(new Date(brandList[0].last_scraped_at), { addSuffix: true }) : '—', icon: <Clock className="w-5 h-5" />, color: 'text-accent-purple' },
          ].map(stat => (
            <div key={stat.label} className="bg-surface border border-border rounded-xl p-5">
              <div className={`${stat.color} mb-3`}>{stat.icon}</div>
              <div className={`text-2xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
              <div className="text-text-muted text-xs uppercase tracking-wide">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Brands grid */}
        {brandList.length === 0 ? (
          <div className="text-center py-20 bg-surface border border-border border-dashed rounded-2xl">
            <div className="text-5xl mb-4">👀</div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">No brands tracked yet</h2>
            <p className="text-text-secondary text-sm mb-6 max-w-xs mx-auto">
              Add your first competitor brand to start seeing their full ad strategy.
            </p>
            <Link
              href="/track/new"
              className="inline-flex items-center gap-2 bg-accent text-background font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-accent/90 transition-all glow-accent-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Track your first brand
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {brandList.map(brand => (
              <Link
                key={brand.id}
                href={`/brand/${brand.id}`}
                className="bg-surface border border-border rounded-xl p-5 hover:border-accent/30 hover:glow-accent-sm transition-all group block"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-lg flex items-center justify-center text-accent font-bold text-lg">
                    {brand.page_name[0].toUpperCase()}
                  </div>
                  <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-accent transition-colors" />
                </div>

                <h3 className="font-semibold text-text-primary text-base mb-1 truncate">
                  {brand.page_name}
                </h3>
                <p className="text-text-muted text-xs mb-4 truncate">
                  {brand.search_query}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-accent font-bold text-lg">{brand.ad_count ?? '—'}</span>
                    <span className="text-text-muted text-xs">ads</span>
                  </div>
                  <span className="text-text-muted text-xs">
                    {brand.last_scraped_at
                      ? formatDistanceToNow(new Date(brand.last_scraped_at), { addSuffix: true })
                      : 'Not scraped yet'}
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-border flex gap-2">
                  <span className="inline-flex items-center gap-1 bg-accent-green/10 border border-accent-green/20 text-accent-green text-xs px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 bg-accent-green rounded-full" />
                    Active
                  </span>
                </div>
              </Link>
            ))}

            {/* Add more card */}
            {brandList.length < 10 && (
              <Link
                href="/track/new"
                className="bg-surface border border-border border-dashed rounded-xl p-5 hover:border-accent/30 transition-all flex flex-col items-center justify-center gap-3 text-center min-h-[160px]"
              >
                <PlusCircle className="w-8 h-8 text-text-muted" />
                <div>
                  <p className="text-text-secondary text-sm font-medium">Track a new brand</p>
                  <p className="text-text-muted text-xs mt-0.5">{10 - brandList.length} slots remaining</p>
                </div>
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
