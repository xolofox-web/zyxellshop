import { createSupabaseServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <nav className="mb-6 flex flex-wrap gap-4 border-b border-silver/60 pb-3 text-sm">
        <Link href="/admin" className="font-medium hover:text-emerald">Overview</Link>
        <Link href="/admin/products" className="hover:text-emerald">Produk</Link>
        <Link href="/admin/orders" className="hover:text-emerald">Pesanan</Link>
        <Link href="/admin/users" className="hover:text-emerald">Pengguna</Link>
        <Link href="/admin/settings" className="hover:text-emerald">Pengaturan</Link>
      </nav>
      {children}
    </div>
  )
}