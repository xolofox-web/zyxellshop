// api/create-payment.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { orderId, amount, customerEmail, customerName } = req.body;
  const apiKey = process.env.CASHI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'CASHI_API_KEY belum dikonfigurasi di Vercel.' });
  }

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
        amount: amount,
        customer_email: customerEmail,
        customer_name: customerName,
        // URL webhook yang akan dipanggil Cashi setelah pembayaran sukses
        callback_url: `${process.env.VERCEL_URL || 'https://domainmu.com'}/api/cashi-webhook` 
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Gagal membuat transaksi di Cashi');
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error('Cashi API Error:', error);
    return res.status(500).json({ error: error.message });
  }
}