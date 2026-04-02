'use client'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { Profile } from '@/lib/types'

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  const [user, setUser] = useState<Profile | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user: u } }) => {
      if (!u) return
      const { data } = await supabase.from('profiles').select('*').eq('id', u.id).single()
      if (data) setUser(data)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
        if (data) setUser(data)
      } else { setUser(null) }
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) router.push(`/vitrine?q=${encodeURIComponent(search.trim())}`)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  const initials = user?.nome ? user.nome.slice(0, 2).toUpperCase() : '?'

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 500,
      background: '#fff', borderBottom: '1px solid var(--border)',
      boxShadow: 'var(--shadow-sm)', height: 64,
      display: 'flex', alignItems: 'center', padding: '0 24px', gap: 20
    }}>
      <span
        onClick={() => router.push('/vitrine')}
        style={{ fontSize: 22, fontWeight: 900, color: 'var(--blue)', letterSpacing: '-.03em', cursor: 'pointer', fontStyle: 'italic', flexShrink: 0 }}
      >GGMAX</span>

      <form onSubmit={handleSearch} style={{
        flex: 1, maxWidth: 480, display: 'flex', alignItems: 'center', gap: 10,
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--r-full)', padding: '0 16px', height: 40
      }}>
        <svg width="15" height="15" fill="none" stroke="var(--text-3)" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Anúncio, usuário ou categoria"
          style={{ background: 'none', border: 'none', outline: 'none', fontSize: 14, fontFamily: 'Inter,sans-serif', color: 'var(--text)', width: '100%' }}
        />
      </form>

      <nav style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
        {user?.role === 'vendedor' ? (
          <button
            onClick={() => router.push('/upload')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'var(--blue)', color: '#fff', fontSize: 14, fontWeight: 600,
              padding: '9px 20px', borderRadius: 'var(--r-full)', border: 'none',
              cursor: 'pointer', whiteSpace: 'nowrap',
              boxShadow: pathname === '/upload' ? '0 0 0 3px rgba(0,123,255,.3)' : undefined
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14m-7-7h14"/></svg>
            Criar Anúncio
          </button>
        ) : (
          <button
            onClick={() => router.push('/vitrine')}
            style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 14, fontWeight: 500, color: 'var(--text-2)', padding: '8px 12px', borderRadius: 'var(--r)', background: 'none', border: 'none', cursor: 'pointer' }}
          >Explorar</button>
        )}

        {user ? (
          <>
            <button
              onClick={() => router.push('/dashboard')}
              style={{ width: 38, height: 38, borderRadius: 'var(--r-full)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}
              title="Minha conta"
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </button>
            <div
              onClick={() => router.push('/dashboard')}
              style={{
                width: 36, height: 36, borderRadius: '50%', background: 'var(--blue-light)',
                border: '2px solid var(--blue)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--blue)',
                cursor: 'pointer', flexShrink: 0
              }}
              title="Meu perfil"
            >{initials}</div>
            <button
              onClick={handleLogout}
              style={{ padding: '8px 12px', fontSize: 13, fontWeight: 600, color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 'var(--r)' }}
            >Sair</button>
          </>
        ) : (
          <button
            onClick={() => router.push('/auth')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--blue)', color: '#fff', fontSize: 14, fontWeight: 600, padding: '9px 20px', borderRadius: 'var(--r-full)', border: 'none', cursor: 'pointer' }}
          >Entrar</button>
        )}
      </nav>
    </header>
  )
}
