export const ADMIN_WA_NUMBER = '6282158097766';

export function buildBookingWhatsAppText(booking, companyName, formatRupiah) {
  const pax = booking.passengerCount || booking.selectedSeats?.length || 1;
  const total = Number(booking.totalPrice) || 0;

  return [
    `Halo admin ${companyName || 'Violet Transport'}, saya ingin konfirmasi pemesanan tiket:`,
    `*Kode Booking:* ${booking.bookingCode || '-'}`,
    `*Rute:* ${booking.routeName || '-'}`,
    `*Tanggal:* ${booking.travelDate || '-'} (${booking.departureTime || '-'})`,
    `*Armada:* ${booking.vehicleName || '-'}`,
    `*Penumpang:* ${pax} orang`,
    `*Nama Penumpang:* ${booking.passengerName || '-'}`,
    `*No. HP:* ${booking.passengerPhone || '-'}`,
    `*Layanan Jemput:* ${booking.pickupType || 'Door to Door'}`,
    `*Titik Jemput:* ${booking.pickupAddress || '-'}`,
    `*Titik Tujuan:* ${booking.dropoffAddress || '-'}`,
    booking.notes ? `*Catatan:* ${booking.notes}` : null,
    `*Pembayaran:* ${booking.paymentMethod || '-'} (${booking.paymentStatus || '-'})`,
    total > 0 && formatRupiah ? `*Total Bayar:* ${formatRupiah(total)}` : null,
    `*Status:* ${booking.bookingStatus || 'Dikonfirmasi'}`
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function buildWhatsAppDirectUrl(booking, companyName, formatRupiah) {
  const text = buildBookingWhatsAppText(booking, companyName, formatRupiah);
  return `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

/**
 * Send booking notification silently via Vercel Serverless Function -> Fonnte API.
 * Never opens a new tab/window when Fonnte is configured.
 */
export async function sendBookingViaWhatsAppAPI(booking, companyName) {
  const isLocalDev =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const endpoint = isLocalDev
    ? 'https://violet-travel.vercel.app/api/send-whatsapp'
    : '/api/send-whatsapp';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        booking,
        companyName: companyName || 'Violet Transport',
        targetPhone: ADMIN_WA_NUMBER
      })
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { success: false, configured: false, error: 'Respon server API tidak valid.' };
    }

    const data = await response.json();
    return {
      success: Boolean(response.ok && data?.success),
      configured: data?.configured !== false,
      error: data?.error || (response.ok ? null : 'Gagal mengirim pesan WhatsApp.')
    };
  } catch (err) {
    return {
      success: false,
      configured: false,
      error: err?.message || 'Gagal menghubungi server API WhatsApp.'
    };
  }
}
