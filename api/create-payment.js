// api/create-payment.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { orderId, amount, customerEmail, customerName } = req.body || {};
  const apiKey = process.env.CASHI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'CASHI_API_KEY belum dikonfigurasi di Vercel.' });
  }

  // Validasi input wajib
  if (!orderId || typeof orderId !== 'string') {
    return res.status(400).json({ error: 'orderId wajib diisi' });
  }
  const amountNum = Number(amount);
  if (!Number.isFinite(amountNum) || amountNum <= 0) {
    return res.status(400).json({ error: 'amount harus angka > 0' });
  }

  // VERCEL_URL TIDAK mengandung protokol (contoh: "myapp.vercel.app").
  // Kalau ada custom domain, prioritaskan itu.
  const baseUrl =
    process.env.CASHI_CALLBACK_BASE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://domainmu.com');

  // Timeout 15 detik supaya function tidak menggantung
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    // Sesuaikan endpoint URL di bawah dengan dokumentasi resmi Cashi.id
    const response = await fetch('https://api.cashi.id/v1/transactions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        merchant_order_id: orderId,
        amount: amountNum,
        customer_email: customerEmail,
        customer_name: customerName,
        // URL webhook yang akan dipanggil Cashi setelah pembayaran sukses
        callback_url: `${baseUrl}/api/cashi-webhook`,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Cek Content-Type sebelum parse JSON (hindari crash kalau Cashi balas HTML)
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : { message: await response.text() };

    if (!response.ok) {
      // Teruskan status code dari Cashi (4xx/5xx), jangan ditelan jadi 500
      return res.status(response.status).json({
        error: data.message || 'Gagal membuat transaksi di Cashi',
        detail: data,
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('Cashi API Error:', error);
    const msg = error?.name === 'AbortError'
      ? 'Request ke Cashi timeout'
      : (error?.message || 'Terjadi kesalahan');
    return res.status(500).json({ error: msg });
  }
}