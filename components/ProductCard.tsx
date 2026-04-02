'use client'
import type { Listing } from '@/lib/types'

type Props = { listing: Listing; onBuy: (listing: Listing) => void }

export default function ProductCard({ listing, onBuy }: Props) {
  const isFree = listing.price === 0

  return (
    <div className="prod-card" style={{
      background: '#fff', border: '1px solid var(--border)',
      borderRadius: 'var(--r)', overflow: 'hidden',
      boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column'
    }}>
      {/* Thumbnail */}
      <div style={{
        aspectRatio: '16/9', background: listing.thumbnail_url ? undefined : '#EBF4FF',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 48, position: 'relative', borderBottom: '1px solid var(--border)',
        overflow: 'hidden'
      }}>
        {listing.thumbnail_url
          ? <img src={listing.thumbnail_url} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} />
          : <span>{listing.emoji}</span>
        }
        {/* Badge */}
        {isFree && (
          <span style={{
            position: 'absolute', top: 8, left: 8, background: 'var(--green)', color: '#fff',
            fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 'var(--r-full)'
          }}>GRÁTIS</span>
        )}
        {listing.price_old && listing.price_old > listing.price && (
          <span style={{
            position: 'absolute', top: 8, left: 8, background: 'var(--red)', color: '#fff',
            fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 'var(--r-full)'
          }}>OFERTA</span>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{listing.niche}</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.02em', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {listing.title}
        </div>

        {/* Seller */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: 'var(--blue)', flexShrink: 0 }}>
            {listing.profiles?.nome?.slice(0, 2).toUpperCase() || 'VD'}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{listing.profiles?.nome || 'Vendedor'}</span>
        </div>

        {/* Tags */}
        {listing.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
            {listing.tags.slice(0, 3).map(tag => (
              <span key={tag} style={{ fontSize: 10, fontWeight: 600, background: 'var(--surface)', color: 'var(--text-3)', padding: '1px 7px', borderRadius: 'var(--r-full)', border: '1px solid var(--border)' }}>
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10 }}>
          <span style={{ color: '#F59E0B', fontSize: 11 }}>{'★'.repeat(Math.round(listing.rating || 5))}</span>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{Number(listing.rating || 5).toFixed(1)} ({listing.reviews_count || 0})</span>
        </div>

        <div style={{ marginTop: 'auto' }}></div>
      </div>

      {/* Footer */}
      <div style={{ padding: '10px 14px', borderTop: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div>
          {listing.price_old && listing.price_old > listing.price && (
            <div style={{ fontSize: 10, color: 'var(--text-3)', textDecoration: 'line-through' }}>
              R$ {Number(listing.price_old).toFixed(2).replace('.', ',')}
            </div>
          )}
          <div style={{ fontSize: 17, fontWeight: 800, color: isFree ? 'var(--green)' : 'var(--blue)', letterSpacing: '-.02em' }}>
            {isFree ? 'Grátis' : `R$ ${Number(listing.price).toFixed(2).replace('.', ',')}`}
          </div>
        </div>
        <button
          onClick={() => onBuy(listing)}
          style={{
            background: 'var(--blue)', color: '#fff', border: 'none', borderRadius: 'var(--r-full)',
            padding: '7px 16px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            transition: 'background .15s'
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--blue-dark)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--blue)')}
        >
          {isFree ? 'Obter' : 'Comprar'}
        </button>
      </div>
    </div>
  )
}
