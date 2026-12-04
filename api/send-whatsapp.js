// Vercel Serverless Function - Fonnte WhatsApp API Integration
// Docs: https://docs.fonnte.com/api-send-message/

const DEFAULT_ADMIN_WA = '6282158097766';

function normalizePhone(raw) {
  if (!raw) return '';
  const digits = String(raw).replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('8')) return '62' + digits;
  return digits;
}

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(Number(num) || 0);
}

function buildAdminMessage(booking, companyName) {
  const pax = booking.passengerCount || booking.selectedSeats?.length || 1;
  const total = Number(booking.totalPrice) || 0;

  return [
    `*PEMESANAN BARU - ${companyName || 'Violet Transport'}*`,
    '',
    `*Kode Booking:* ${booking.bookingCode || '-'}`,
    `*Rute:* ${booking.routeName || '-'}`,
    `*Jadwal:* ${booking.travelDate || '-'} (${booking.departureTime || '-'})`,
    `*Armada:* ${booking.vehicleName || '-'}`,
    `*Penumpang:* ${pax} orang`,
    `*Nama:* ${booking.passengerName || '-'}`,
    `*No. WhatsApp:* ${booking.passengerPhone || '-'}`,
    `*Layanan Jemput:* ${booking.pickupType || 'Door to Door'}`,
    `*Titik Jemput:* ${booking.pickupAddress || '-'}`,
    `*Titik Tujuan:* ${booking.dropoffAddress || '-'}`,
    booking.notes ? `*Catatan:* ${booking.notes}` : null,
    `*Pembayaran:* ${booking.paymentMethod || '-'} (${booking.paymentStatus || '-'})`,
    total > 0 ? `*Total Bayar:* ${formatRupiah(total)}` : null,
    `*Status:* ${booking.bookingStatus || 'Dikonfirmasi'}`
  ]
    .filter((line) => line !== null)
    .join('\n');
}

async function sendViaFonnte(token, target, message) {
  const body = new URLSearchParams({
    target,
    message,
    countryCode: '62'
  });

  const response = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: {
      Authorization: token,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: body.toString()
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok && data?.status !== false, status: response.status, data };
}

const ALLOWED_ORIGINS = [
  'https://violet-travel.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const token = process.env.FONNTE_TOKEN;
  if (!token) {
    return res.status(503).json({
      success: false,
      configured: false,
      error: 'FONNTE_TOKEN belum diatur di Environment Variables.'
    });
  }

  try {
    const { booking, companyName, targetPhone } = req.body || {};

    if (!booking || !booking.passengerName) {
      return res.status(400).json({ success: false, error: 'Data booking tidak lengkap.' });
    }

    const adminTarget = normalizePhone(targetPhone || process.env.ADMIN_WA_NUMBER || DEFAULT_ADMIN_WA);
    const adminMessage = buildAdminMessage(booking, companyName);

    const adminResult = await sendViaFonnte(token, adminTarget, adminMessage);

    if (!adminResult.ok) {
      return res.status(502).json({
        success: false,
        error: adminResult.data?.reason || 'Gagal mengirim pesan melalui Fonnte.',
        detail: adminResult.data
      });
    }

    return res.status(200).json({
      success: true,
      target: adminTarget,
      detail: adminResult.data
    });
  } catch (err) {
    console.error('Fonnte API error:', err);
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan saat menghubungi server Fonnte.'
    });
  }
}
