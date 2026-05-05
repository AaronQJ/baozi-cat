'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import AuthForm from '@/components/ui/AuthForm'
import ChatWindow from '@/components/chat/ChatWindow'

export default function Home() {
  const [user, setUser] = useState<{ id: string; name: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('name')
          .eq('id', user.id)
          .single()
        setUser({ id: user.id, name: profile?.name || 'Friend' })
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('name')
          .eq('id', session.user.id)
          .single()
        setUser({ id: session.user.id, name: profile?.name || 'Friend' })
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center">
        <div className="text-4xl animate-bounce">🐱</div>
      </div>
    )
  }

  if (!user) {
    return <AuthForm onSuccess={() => {}} />
  }

  return <ChatWindow userId={user.id} userName={user.name} />
}
