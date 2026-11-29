// api/cashi-webhook.js
import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const signature = req.headers['x-cashi-signature']; // Sesuaikan dengan header dari Cashi
  const secret = process.env.CASHI_WEBHOOK_SECRET;

  if (!secret) {
    return res.status(500).json({ error: 'CASHI_WEBHOOK_SECRET belum dikonfigurasi' });
  }

  // 1. Verifikasi Signature (Sangat Penting!)
  const rawBody = JSON.stringify(req.body);
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  if (signature !== expectedSignature) {
    console.warn('Signature webhook tidak valid');
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // 2. Proses Notifikasi Pembayaran
  const { merchant_order_id, status, amount } = req.body;

  if (status === 'paid' || status === 'settlement') {
    console.log(`[CASHI WEBHOOK] Pesanan ${merchant_order_id} telah dibayar sebesar ${amount}.`);
    
    // TODO: Di sini kamu bisa update status database Supabase-mu
    // Contoh:
    // const { data, error } = await supabase
    //   .from('orders')
    //   .update({ status: 'paid', paid_at: new Date() })
    //   .eq('id', merchant_order_id);
  }

  return res.status(200).json({ status: 'success' });
}