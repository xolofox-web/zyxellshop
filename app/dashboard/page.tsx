import { createSupabaseServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import OrderStatusBadge from '@/components/dashboard/OrderStatusBadge'
import { formatIDR, formatDate } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: orders } = await supabase
    .from('orders').select('*, order_items(product_name, variant_name)')
    .eq('user_id', user.id).order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-xl font-semibold text-graphite">Riwayat Transaksi</h1>
      <div className="mt-4 space-y-3">
        {orders?.length ? orders.map((o: any) => (
          <Link key={o.id} href={`/dashboard/orders/${o.id}`}
            className="block rounded-xl border border-silver/60 bg-white p-4 transition hover:shadow">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{o.order_id}</span>
              <OrderStatusBadge status={o.status} />
            </div>
            <p className="mt-1 text-xs text-silver-dark">
              {o.order_items.map((it: any) => it.product_name).join(', ')}
            </p>
            <div className="mt-2 flex items-center justify-between text-xs text-silver-dark">
              <span>{formatDate(o.created_at)}</span>
              <span className="text-sm font-semibold text-graphite">{formatIDR(o.total)}</span>
            </div>
          </Link>
        )) : (
          <p className="rounded-xl border border-dashed border-silver bg-white p-6 text-center text-sm text-silver-dark">
            Belum ada transaksi.
          </p>
        )}
      </div>
    </div>
  )
}