'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import { Bell, Loader2, Save, Trash2, Plus } from 'lucide-react'
import type { TrackedBrand } from '@/types'

interface AlertRow {
  id?: string
  brand_id: string
  email: string
  enabled: boolean
  frequency: 'daily' | 'weekly'
  brand_name?: string
}

export default function AlertsPage() {
  const supabase = createClient()
  const [user, setUser] = useState<{ email: string; id: string } | null>(null)
  const [brands, setBrands] = useState<TrackedBrand[]>([])
  const [alerts, setAlerts] = useState<AlertRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user: u } } = await supabase.auth.getUser()
      if (!u) return
      setUser({ email: u.email!, id: u.id })

      const [{ data: brandsData }, { data: alertsData }] = await Promise.all([
        supabase.from('tracked_brands').select('*').eq('user_id', u.id),
        supabase.from('alerts').select('*').eq('user_id', u.id),
      ])

      const b = brandsData || []
      setBrands(b)

      // Build alert rows
      const rows: AlertRow[] = b.map(brand => {
        const existing = (alertsData || []).find(a => a.brand_id === brand.id)
        return {
          id: existing?.id,
          brand_id: brand.id,
          email: existing?.email || u.email!,
          enabled: existing?.enabled ?? false,
          frequency: existing?.frequency || 'daily',
          brand_name: brand.page_name,
        }
      })
      setAlerts(rows)
      setLoading(false)
    }
    load()
  }, [])

  async function saveAlert(row: AlertRow) {
    setSaving(row.brand_id)
    if (row.id) {
      await supabase.from('alerts').update({
        email: row.email,
        enabled: row.enabled,
        frequency: row.frequency,
      }).eq('id', row.id)
    } else {
      const { data } = await supabase.from('alerts').insert({
        brand_id: row.brand_id,
        user_id: user?.id,
        email: row.email,
        enabled: row.enabled,
        frequency: row.frequency,
      }).select().single()
      if (data) {
        setAlerts(prev => prev.map(a => a.brand_id === row.brand_id ? { ...a, id: data.id } : a))
      }
    }
    setSaving(null)
  }

  function updateRow(brandId: string, updates: Partial<AlertRow>) {
    setAlerts(prev => prev.map(a => a.brand_id === brandId ? { ...a, ...updates } : a))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar email={user?.email || ''} />

      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <Bell className="w-6 h-6 text-accent" />
            Email Alerts
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Get notified by email whenever a tracked brand launches new ads.
          </p>
        </div>

        {brands.length === 0 ? (
          <div className="text-center py-16 bg-surface border border-border border-dashed rounded-2xl">
            <Bell className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-secondary font-medium">No brands tracked yet</p>
            <p className="text-text-muted text-sm mt-1">Add brands first to set up alerts</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map(row => (
              <div key={row.brand_id} className="bg-surface border border-border rounded-xl p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-accent/10 border border-accent/20 rounded-lg flex items-center justify-center text-accent font-bold">
                      {row.brand_name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary">{row.brand_name}</p>
                      <p className="text-xs text-text-muted">Notify when new ads are detected</p>
                    </div>
                  </div>

                  {/* Toggle */}
                  <button
                    onClick={() => updateRow(row.brand_id, { enabled: !row.enabled })}
                    className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
                      row.enabled ? 'bg-accent' : 'bg-surface-3'
                    }`}
                  >
                    <span className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                      row.enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>

                {row.enabled && (
                  <div className="mt-4 pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-text-muted mb-1.5">Email address</label>
                      <input
                        type="email"
                        value={row.email}
                        onChange={e => updateRow(row.brand_id, { email: e.target.value })}
                        className="w-full bg-surface-2 border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-text-muted mb-1.5">Frequency</label>
                      <select
                        value={row.frequency}
                        onChange={e => updateRow(row.brand_id, { frequency: e.target.value as any })}
                        className="w-full bg-surface-2 border border-border text-text-secondary rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => saveAlert(row)}
                    disabled={saving === row.brand_id}
                    className="flex items-center gap-1.5 bg-accent/10 border border-accent/20 text-accent text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-accent/20 transition-all disabled:opacity-50"
                  >
                    {saving === row.brand_id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 bg-surface-2 border border-border rounded-xl p-4">
          <p className="text-xs text-text-muted">
            <span className="text-accent font-medium">How alerts work:</span> We check tracked brands daily. When new ads are detected since your last check, you'll receive an email showing the new creatives. Alerts use{' '}
            <span className="text-text-secondary">Resend</span> for delivery.
          </p>
        </div>
      </main>
    </div>
  )
}
