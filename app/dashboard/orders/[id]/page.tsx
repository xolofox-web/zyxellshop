import { createSupabaseServerClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import OrderStatusBadge from '@/components/dashboard/OrderStatusBadge'
import { formatIDR, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default async function OrderDetail({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: order } = await supabase
    .from('orders').select('*, order_items(*), payments(*)')
    .eq('id', id).eq('user_id', user.id).single()
  if (!order) notFound()
  const payment = order.payments?.[0]

  return (
    <div className="max-w-2xl">
      <Link href="/dashboard" className="text-xs text-silver-dark hover:text-emerald">&larr; Kembali</Link>
      <div className="mt-2 flex items-center justify-between">
        <h1 className="text-lg font-semibold">{order.order_id}</h1>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-xs text-silver-dark">Dibuat {formatDate(order.created_at)}</p>

      <div className="mt-4 rounded-xl border border-silver/60 bg-white p-4">
        <p className="text-sm font-medium">Item</p>
        {order.order_items.map((it: any) => (
          <div key={it.id} className="mt-2 flex justify-between text-sm">
            <span>{it.product_name} — {it.variant_name} ×{it.quantity}</span>
            <span>{formatIDR(it.line_total)}</span>
          </div>
        ))}
        <div className="mt-3 flex justify-between border-t border-silver/60 pt-3 text-sm font-semibold">
          <span>Total</span><span>{formatIDR(order.total)}</span>
        </div>
      </div>

      {payment && (
        <div className="mt-3 rounded-xl border border-silver/60 bg-white p-4 text-sm">
          <p className="font-medium">Pembayaran</p>
          <div className="mt-2 space-y-1 text-xs text-silver-dark">
            <div className="flex justify-between"><span>Gateway</span><span>{payment.gateway}</span></div>
            <div className="flex justify-between"><span>Status</span><span>{payment.status}</span></div>
            <div className="flex justify-between"><span>Amount</span><span>{formatIDR(payment.amount)}</span></div>
            <div className="flex justify-between"><span>Reference</span><span className="font-mono">{payment.gateway_reference_id ?? '-'}</span></div>
          </div>
        </div>
      )}

      {(order.status === 'PENDING' || order.status === 'WAITING_PAYMENT') && (
        <Link href={`/checkout/${order.order_id}`}>
          <Button className="mt-4 w-full">Lanjutkan Pembayaran</Button>
        </Link>
      )}
    </div>
  )
}