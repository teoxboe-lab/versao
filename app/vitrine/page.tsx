'use client'
import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Header from '@/components/Header'
import ToastRoot from '@/components/ToastRoot'
import ProductCard from '@/components/ProductCard'
import CheckoutModal from '@/components/CheckoutModal'
import type { Listing } from '@/lib/types'

const CATEGORIES = [
  { id: '', label: 'Tudo', emoji: '🌐' },
  { id: 'free-fire', label: 'Free Fire', emoji: '🔥' },
  { id: 'valorant', label: 'Valorant', emoji: '🎯' },
  { id: 'roblox', label: 'Roblox', emoji: '🧱' },
  { id: 'anime', label: 'Anime', emoji: '⛩️' },
  { id: 'vsl', label: 'Funis/VSL', emoji: '📈' },
  { id: 'outros', label: 'Outros', emoji: '📦' },
]

export default function VitrinePage() {
  const searchParams = useSearchParams()
  const supabase = createClient()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [niche, setNiche] = useState('')
  const [priceFilter, setPriceFilter] = useState('')
  const [sort, setSort] = useState('newest')
  const [checkoutItem, setCheckoutItem] = useState<Listing | null>(null)
  const [prodCount, setProdCount] = useState(840)

  const loadListings = useCallback(async () => {
    setLoading(true)
    let q = supabase
      .from('listings')
      .select('*, profiles(id,nome,role)')
      .eq('status', 'live')

    const search = searchParams.get('q')
    if (search) q = q.ilike('title', `%${search}%`)
    if (niche) q = q.eq('niche', niche)
    if (priceFilter === 'free') q = q.eq('price', 0)
    else if (priceFilter === 'u50')  q = q.gt('price', 0).lte('price', 50)
    else if (priceFilter === 'u100') q = q.gt('price', 0).lte('price', 100)
    else if (priceFilter === 'u200') q = q.gt('price', 0).lte('price', 200)
    else if (priceFilter === 'premium') q = q.gt('price', 200)

    if (sort === 'newest')    q = q.order('created_at', { ascending: false })
    else if (sort === 'price_asc')  q = q.order('price', { ascending: true })
    else if (sort === 'price_desc') q = q.order('price', { ascending: false })
    else if (sort === 'rating')     q = q.order('rating', { ascending: false })
    else q = q.order('sales_count', { ascending: false })

    const { data } = await q.limit(60)
    setListings(data || [])
    setLoading(false)
  }, [niche, priceFilter, sort, searchParams])

  useEffect(() => { loadListings() }, [loadListings])
  useEffect(() => {
    const iv = setInterval(() => setProdCount(c => Math.random() > .75 ? c + Math.floor(Math.random() * 2) + 1 : c), 9000)
    return () => clearInterval(iv)
  }, [])

  // Realtime: atualiza vitrine quando novo anúncio é publicado
  useEffect(() => {
    const channel = supabase.channel('listings-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'listings' }, () => loadListings())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [loadListings])

  return (
    <>
      <Header />
      <ToastRoot />
      {checkoutItem && <CheckoutModal listing={checkoutItem} onClose={() => setCheckoutItem(null)} />}

      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--blue) 0%, #0056B3 100%)', padding: '48px 24px', textAlign: 'center', color: '#fff' }}>
        <h1 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, letterSpacing: '-.03em', marginBottom: 10 }}>
          O marketplace de itens digitais<br />mais completo do Brasil
        </h1>
        <p style={{ fontSize: 'clamp(14px,2vw,18px)', opacity: .85, marginBottom: 24 }}>Contas, skins, funis, serviços e muito mais</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 32, flexWrap: 'wrap' }}>
          {[['🛒', prodCount + '+', 'Produtos'], ['⭐', '4.9', 'Avaliação'], ['⚡', '24h', 'Suporte'], ['🛡️', '100%', 'Seguro']].map(([e, v, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 22 }}>{e}</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{v}</div>
              <div style={{ fontSize: 12, opacity: .8 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '32px 24px 64px' }}>

        {/* Category chips */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 24 }}>
          {CATEGORIES.map(c => (
            <button key={c.id} onClick={() => setNiche(c.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 'var(--r-full)', border: `1px solid ${niche === c.id ? 'var(--blue)' : 'var(--border)'}`, background: niche === c.id ? 'var(--blue)' : '#fff', color: niche === c.id ? '#fff' : 'var(--text-2)', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all .15s', whiteSpace: 'nowrap', flexShrink: 0 }}>
              <span>{c.emoji}</span>{c.label}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-.03em' }}>
            {niche ? CATEGORIES.find(c => c.id === niche)?.label : 'Em destaque'}
            {!loading && <span style={{ fontSize: 14, color: 'var(--text-3)', fontWeight: 500, marginLeft: 10 }}>{listings.length} anúncios</span>}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'priceFilter', value: priceFilter, set: setPriceFilter, options: [['', 'Qualquer preço'], ['free', 'Grátis'], ['u50', 'Até R$50'], ['u100', 'Até R$100'], ['u200', 'Até R$200'], ['premium', 'R$200+']] },
              { id: 'sort', value: sort, set: setSort, options: [['popular', 'Mais vendidos'], ['newest', 'Mais recentes'], ['price_asc', 'Menor preço'], ['price_desc', 'Maior preço'], ['rating', 'Melhor avaliação']] }
            ].map(f => (
              <select key={f.id} value={f.value} onChange={e => f.set(e.target.value)}
                style={{ border: '1px solid var(--border-2)', borderRadius: 'var(--r)', padding: '8px 12px', fontSize: 13, fontFamily: 'Inter,sans-serif', background: '#fff', color: 'var(--text-2)', outline: 'none', cursor: 'pointer' }}>
                {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r)', aspectRatio: '3/4', animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '72px 24px', background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r)' }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>🔍</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Nenhum anúncio encontrado</div>
            <p style={{ fontSize: 14, color: 'var(--text-3)', marginBottom: 22 }}>Tente outro filtro ou seja o primeiro a anunciar nesta categoria!</p>
            <button onClick={() => { setNiche(''); setPriceFilter('') }}
              style={{ background: 'var(--blue)', color: '#fff', border: 'none', borderRadius: 'var(--r-full)', padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
              Ver todos os anúncios
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
            {listings.map(l => (
              <ProductCard key={l.id} listing={l} onBuy={setCheckoutItem} />
            ))}
          </div>
        )}

        {/* How it works */}
        <div style={{ marginTop: 56 }}>
          <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-.03em', marginBottom: 16 }}>Como funciona</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14 }}>
            {[['🔍','1. Encontre','Busque entre centenas de anúncios verificados.'],['💳','2. Compre','Pagamento seguro. Proteção total ao comprador.'],['⚡','3. Receba','Acesso imediato ao produto ou conta comprada.'],['🛡️','4. Protegido','Garantia de 7 dias. Suporte 24h.']].map(([e, t, d]) => (
              <div key={t} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20, textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>{e}</div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{t}</div>
                <p style={{ fontSize: 12, color: 'var(--text-3)' }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
