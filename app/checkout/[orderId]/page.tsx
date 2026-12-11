import { createSupabaseServerClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import QRISPanel from '@/components/checkout/QRISPanel'
import { formatIDR } from '@/lib/format'

export default async function CheckoutPage({
  params,
}: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Ambil order HANYA milik user ini (RLS juga memblokir, tapi defense-in-depth)
  const { data: order } = await supabase
    .from('orders')
    .select('*, order_items(*), payments(*)')
    .eq('order_id', orderId)
    .eq('user_id', user.id)
    .single()

  if (!order) notFound()
  const payment = order.payments?.[0]

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-xl font-semibold text-graphite">Pembayaran</h1>
      <p className="mt-1 text-sm text-silver-dark">Order ID: {order.order_id}</p>

      <QRISPanel
        orderId={order.order_id}
        total={order.total}
        qrString={payment?.qr_string ?? null}
        expiresAt={order.expires_at}
        status={order.status}
      />

      <div className="mt-6 rounded-xl border border-silver/60 bg-white p-4 text-sm">
        <p className="font-medium">Rincian Pesanan</p>
        {order.order_items.map((it: any) => (
          <div key={it.id} className="mt-2 flex justify-between text-silver-dark">
            <span>{it.product_name} — {it.variant_name}</span>
            <span>{formatIDR(it.line_total)}</span>
          </div>
        ))}
        <div className="mt-3 flex justify-between border-t border-silver/60 pt-3 font-semibold">
          <span>Total</span>
          <span>{formatIDR(order.total)}</span>
        </div>
      </div>
    </div>
  )
}