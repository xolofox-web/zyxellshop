// api/cashi-webhook.js
import crypto from 'crypto';

// Wajib: nonaktifkan body parser agar kita bisa baca raw body untuk verifikasi HMAC
export const config = {
  api: { bodyParser: false },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const signature = req.headers['x-cashi-signature']; // Sesuaikan dengan header dari Cashi
  const secret = process.env.CASHI_WEBHOOK_SECRET;

  if (!secret) {
    return res.status(500).json({ error: 'CASHI_WEBHOOK_SECRET belum dikonfigurasi' });
  }

  if (!signature) {
    return res.status(401).json({ error: 'Missing signature header' });
  }

  try {
    // 1. Verifikasi Signature (Sangat Penting!)
    //    Pakai RAW BODY, jangan JSON.stringify(req.body) — urutan key/spasi bisa beda.
    const rawBody = await readRawBody(req);
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(String(signature), 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');

    // timingSafeEqual butuh panjang sama — kalau beda, langsung invalid
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      console.warn('Signature webhook tidak valid');
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // 2. Proses Notifikasi Pembayaran
    const body = JSON.parse(rawBody.toString('utf8'));
    const { merchant_order_id, status, amount } = body;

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
  } catch (error) {
    console.error('Cashi webhook error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}