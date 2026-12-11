import { createSupabaseServerClient } from '@/lib/supabase/server'
import StatCard from '@/components/admin/StatCard'
import { formatIDR } from '@/lib/utils'

export default async function AdminOverview() {
  const supabase = await createSupabaseServerClient()
  const [{ count: totalOrders }, { count: totalUsers }, { count: totalProducts }] =
    await Promise.all([
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*', { count: 'exact', head: true }),
    ])

  const { data: revenue } = await supabase.from('orders').select('total')
    .in('status', ['PAID', 'PROCESSING', 'COMPLETED'])
  const totalRevenue = revenue?.reduce((s, o) => s + o.total, 0) ?? 0

  const { count: pending } = await supabase.from('orders')
    .select('*', { count: 'exact', head: true }).in('status', ['PENDING', 'WAITING_PAYMENT'])
  const { count: paid } = await supabase.from('orders')
    .select('*', { count: 'exact', head: true }).in('status', ['PAID', 'PROCESSING', 'COMPLETED'])

  return (
    <div>
      <h1 className="text-xl font-semibold">Overview</h1>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Total Pendapatan" value={formatIDR(totalRevenue)} />
        <StatCard label="Total Transaksi" value={totalOrders ?? 0} />
        <StatCard label="Total Pengguna" value={totalUsers ?? 0} />
        <StatCard label="Total Produk" value={totalProducts ?? 0} />
        <StatCard label="Pending" value={pending ?? 0} />
        <StatCard label="Berhasil (PAID+)" value={paid ?? 0} />
      </div>
    </div>
  )
}