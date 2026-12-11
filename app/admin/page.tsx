import { createSupabaseServerClient } from '@/lib/supabase/server'
import StatCard from '@/components/admin/StatCard'
import { formatIDR } from '@/lib/utils'

export default async function AdminOverview() {
  const supabase = await createSupabaseServerClient()

  const [
    { count: totalOrders },
    { count: totalUsers },
    { count: totalProducts },
    { count: pending },
    { count: paid },
  ] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true })
      .in('status', ['PENDING', 'WAITING_PAYMENT']),
    supabase.from('orders').select('*', { count: 'exact', head: true })
      .in('status', ['PAID', 'PROCESSING', 'COMPLETED']),
  ])

  const { data: revenue } = await supabase
    .from('orders').select('total')
    .in('status', ['PAID', 'PROCESSING', 'COMPLETED'])
  const totalRevenue = revenue?.reduce((s, o) => s + (o.total ?? 0), 0) ?? 0

  return (
    <div>
      <h1 className="text-xl font-semibold text-graphite">Overview</h1>
      <p className="mt-1 text-xs text-silver-dark">Ringkasan performa toko Anda.</p>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Total Pendapatan" value={formatIDR(totalRevenue)}
          hint="Dari order berstatus PAID/PROCESSING/COMPLETED" />
        <StatCard label="Total Transaksi" value={totalOrders ?? 0} />
        <StatCard label="Total Pengguna" value={totalUsers ?? 0} />
        <StatCard label="Total Produk" value={totalProducts ?? 0} />
        <StatCard label="Transaksi Pending" value={pending ?? 0}
          hint="PENDING / WAITING_PAYMENT" />
        <StatCard label="Transaksi Berhasil" value={paid ?? 0}
          hint="PAID / PROCESSING / COMPLETED" />
      </div>
    </div>
  )
}