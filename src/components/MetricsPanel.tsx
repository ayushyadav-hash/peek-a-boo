'use client'

import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts'
import type { AdMetrics } from '@/types'
import { daysRunning } from '@/lib/utils'

const COLORS = ['#00D4FF', '#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#EC4899']

function MetricCard({ label, value, sub, color = 'text-accent' }: {
  label: string; value: string | number; sub?: string; color?: string
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <div className="text-text-muted text-xs uppercase tracking-wider mb-2">{label}</div>
      <div className={`text-2xl font-bold ${color} mb-0.5`}>{value}</div>
      {sub && <div className="text-text-muted text-xs">{sub}</div>}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-2 border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-text-muted mb-1">{label}</p>
      <p className="text-accent font-bold">{payload[0].value} ads</p>
    </div>
  )
}

export default function MetricsPanel({ metrics }: { metrics: AdMetrics }) {
  const longestDays = daysRunning(metrics.longest_running?.start_date ?? null)

  return (
    <div className="space-y-6">
      {/* Key stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Total Ads" value={metrics.total_ads} color="text-accent" />
        <MetricCard label="Active Now" value={metrics.active_ads} color="text-accent-green" />
        <MetricCard label="Avg Run Time" value={`${metrics.avg_run_days}d`} sub="days per ad" color="text-accent-purple" />
        <MetricCard
          label="Longest Running"
          value={`${longestDays}d`}
          sub={metrics.longest_running?.headline?.slice(0, 20) + '...' || '—'}
          color="text-yellow-400"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Format breakdown */}
        <div className="bg-surface border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Format Breakdown</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={metrics.formats} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={60} paddingAngle={3}>
                {metrics.formats.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {metrics.formats.map((f, i) => (
              <div key={f.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-text-secondary capitalize">{f.name}</span>
                </div>
                <span className="text-text-primary font-medium">{f.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Platform split */}
        <div className="bg-surface border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Platform Split</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={metrics.platforms} layout="vertical">
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#9CA3AF', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#00D4FF" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly launches */}
        <div className="bg-surface border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Weekly Launches</h3>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={metrics.weekly_launches}>
              <XAxis dataKey="week" hide />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="count" stroke="#00D4FF" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CTAs + Countries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top CTAs */}
        <div className="bg-surface border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Top CTAs Used</h3>
          <div className="space-y-2">
            {metrics.ctas.slice(0, 6).map((cta, i) => (
              <div key={cta.name} className="flex items-center gap-3">
                <div className="text-xs text-text-muted w-4">{i + 1}</div>
                <div className="flex-1 bg-surface-2 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${(cta.count / (metrics.ctas[0]?.count || 1)) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-text-secondary min-w-[80px] text-right">{cta.name}</span>
                <span className="text-xs text-text-muted w-6 text-right">{cta.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Countries */}
        <div className="bg-surface border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Countries Targeted</h3>
          <div className="flex flex-wrap gap-2">
            {metrics.top_countries.slice(0, 12).map((c, i) => (
              <div
                key={c.name}
                className="flex items-center gap-1 bg-surface-2 border border-border rounded-lg px-2.5 py-1"
              >
                <span className="text-xs text-text-primary font-medium">{c.name}</span>
                <span className="text-[10px] text-text-muted">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
