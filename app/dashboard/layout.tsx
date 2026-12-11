import { createSupabaseServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        <Link href="/dashboard" className="font-medium hover:text-emerald">Transaksi</Link>
        <Link href="/dashboard/profile" className="hover:text-emerald">Profil</Link>
      </div>
      {children}
    </div>
  )
}