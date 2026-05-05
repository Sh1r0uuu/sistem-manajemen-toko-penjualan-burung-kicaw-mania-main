// src/component/Navbar.js
'use client'
import { createClientComponent } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { User } from 'lucide-react'

export default function Navbar() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [supabase, setSupabase] = useState(null)

  useEffect(() => {
    const sb = createClientComponent()
    setSupabase(sb)

    const getInitialAuth = async () => {
      const { data: { session } } = await sb.auth.getSession()
      setUser(session?.user ?? null)
      if (session?.user) {
        const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single()
        setProfile(data)
      }
    }
    getInitialAuth()

    const { data: authListener } = sb.auth.onAuthStateChange((event, session) => {
      if (session) {
        setUser(session.user)
        // Mengambil profil terkini jika berlaku perubahan sesi
        sb.from('profiles').select('*').eq('id', session.user.id).single().then(({ data }) => {
          setProfile(data)
        })
      } else {
        setUser(null)
        setProfile(null)
      }
    })

    return () => authListener.subscription.unsubscribe()
  }, [])

  return (
    <nav className="bg-blue-600 text-white p-4 shadow-lg sticky top-0 z-40">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-xl font-bold tracking-tighter">Kicau Mania</Link>
        
        <div className="flex items-center space-x-6">
          {user ? (
            <>
              <Link href="/user" className="hover:text-blue-200 transition font-medium">Katalog</Link>
              
              {/* Ikon Profil & Username di Penjuru Kanan Atas */}
              <Link href="/profile" className="group flex items-center gap-3 hover:bg-blue-700 py-1.5 px-3 rounded-full transition-all">
                {/* Username dipaparkan di sebelah kiri ikon */}
                <span className="text-sm font-bold hidden sm:inline tracking-wide">
                  {profile?.username || "User"}
                </span>
                
                <div className="w-9 h-9 rounded-full border-2 border-white/50 overflow-hidden group-hover:border-white transition-all bg-blue-500 flex items-center justify-center shadow-sm">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User size={20} />
                  )}
                </div>
              </Link>
            </>
          ) : (
            <Link href="/auth/login" className="bg-white text-blue-600 px-5 py-2 rounded-full font-bold hover:bg-gray-100 transition">Login</Link>
          )}
        </div>
      </div>
    </nav>
  )
}