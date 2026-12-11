import './globals.css'
import type { Metadata } from 'next'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: 'PremiumApps — Premium Apps Store',
  description: 'Toko aplikasi premium terpercaya.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }
  const { data: settings } = await supabase
    .from('site_settings').select('*').eq('id', 1).single()

  return (
    <html lang="id">
      <body className="min-h-screen bg-warmwhite font-sans text-graphite antialiased">
        <Header user={user} profile={profile} settings={settings} />
        <main className="min-h-[60vh]">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  )
}