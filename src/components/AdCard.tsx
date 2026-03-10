'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Play, Image as ImageIcon, LayoutGrid, Type, ExternalLink, Clock, Globe, Monitor } from 'lucide-react'
import type { RawAd } from '@/types'
import { daysRunning, extractDomain } from '@/lib/utils'

const FORMAT_ICONS = {
  video: <Play className="w-3 h-3" />,
  image: <ImageIcon className="w-3 h-3" />,
  carousel: <LayoutGrid className="w-3 h-3" />,
  text: <Type className="w-3 h-3" />,
}

const FORMAT_COLORS = {
  video: 'bg-accent-purple/10 border-accent-purple/20 text-accent-purple',
  image: 'bg-accent/10 border-accent/20 text-accent',
  carousel: 'bg-accent-green/10 border-accent-green/20 text-accent-green',
  text: 'bg-surface-3 border-border text-text-muted',
}

export default function AdCard({ ad, onClick }: { ad: RawAd; onClick?: (ad: RawAd) => void }) {
  const [imgErr, setImgErr] = useState(false)
  const days = daysRunning(ad.start_date)

  return (
    <div
      className="bg-surface border border-border rounded-xl overflow-hidden hover:border-accent/25 hover:shadow-lg hover:shadow-accent/5 transition-all cursor-pointer group"
      onClick={() => onClick?.(ad)}
    >
      {/* Creative */}
      <div className="relative aspect-video bg-surface-2 overflow-hidden">
        {ad.thumbnail_url && !imgErr ? (
          <Image
            src={ad.thumbnail_url}
            alt={ad.headline || 'Ad creative'}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgErr(true)}
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-text-muted opacity-30">
              {FORMAT_ICONS[ad.creative_type]}
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-surface-2 to-surface-3" />
            <div className="relative z-10 text-text-muted text-4xl opacity-10">
              {ad.creative_type === 'video' ? '▶' : '🖼'}
            </div>
          </div>
        )}

        {/* Overlay badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border ${FORMAT_COLORS[ad.creative_type]}`}>
            {FORMAT_ICONS[ad.creative_type]}
            {ad.creative_type}
          </span>
        </div>

        <div className="absolute top-2 right-2">
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${
            ad.status === 'active'
              ? 'bg-accent-green/10 border-accent-green/20 text-accent-green'
              : 'bg-surface-3 border-border text-text-muted'
          }`}>
            {ad.status}
          </span>
        </div>

        {ad.creative_type === 'video' && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-10 h-10 bg-accent/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-accent/30">
              <Play className="w-5 h-5 text-accent fill-accent" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3">
        {/* Page name */}
        <p className="text-xs text-accent font-medium mb-1 truncate">{ad.page_name}</p>

        {/* Headline */}
        {ad.headline && (
          <p className="text-sm font-semibold text-text-primary leading-tight mb-1 line-clamp-2">
            {ad.headline}
          </p>
        )}

        {/* Body */}
        {ad.body && (
          <p className="text-xs text-text-secondary leading-relaxed line-clamp-2 mb-2">
            {ad.body}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
          <div className="flex items-center gap-2 flex-wrap">
            {/* CTA */}
            {ad.cta_text && (
              <span className="text-[10px] bg-surface-2 border border-border px-1.5 py-0.5 rounded text-text-secondary font-medium">
                {ad.cta_text}
              </span>
            )}
            {/* Platforms */}
            {ad.platforms.slice(0, 2).map(p => (
              <span key={p} className="text-[10px] text-text-muted flex items-center gap-0.5">
                <Monitor className="w-2.5 h-2.5" /> {p.slice(0, 2)}
              </span>
            ))}
          </div>

          {/* Duration */}
          {days > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-text-muted">
              <Clock className="w-2.5 h-2.5" />
              {days}d
            </div>
          )}
        </div>

        {/* Landing URL */}
        {ad.landing_url && (
          <a
            href={ad.landing_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="flex items-center gap-1 mt-1.5 text-[10px] text-text-muted hover:text-accent transition-colors truncate"
          >
            <Globe className="w-2.5 h-2.5 flex-shrink-0" />
            <span className="truncate">{extractDomain(ad.landing_url)}</span>
            <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
          </a>
        )}
      </div>
    </div>
  )
}
