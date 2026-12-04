import React, { useState } from 'react';
import { Printer, Share2, X, QrCode, Check, AlertCircle } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { sendBookingViaWhatsAppAPI } from '../../services/whatsapp';

export const ETicketModal = ({ booking, onClose }) => {
  const { formatRupiah, settings } = useTravel();
  const [waState, setWaState] = useState(
    booking?.waSent ? 'sent' : booking?.waError ? 'error' : 'idle'
  ); // 'idle' | 'sending' | 'sent' | 'error'
  const [waErrorMsg, setWaErrorMsg] = useState(booking?.waError || '');

  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = async () => {
    setWaState('sending');
    setWaErrorMsg('');
    const result = await sendBookingViaWhatsAppAPI(booking, settings.companyName);
    if (result.success) {
      setWaState('sent');
    } else {
      setWaState('error');
      setWaErrorMsg(result.error || 'Gagal mengirim ke WhatsApp admin. Pastikan perangkat Fonnte terhubung.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="ticket-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ticket-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="/logo.png"
              alt="Violet Transport"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1px solid var(--border)'
              }}
            />
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                E-Ticket · {settings.companyName || 'Violet Transport'}
              </span>
              <h3 style={{ fontSize: '1.15rem', margin: 0 }}>
                {booking.bookingCode}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Tutup"
            style={{
              background: 'var(--bg-subtle)',
              border: 'none',
              color: 'var(--text-secondary)',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="ticket-body">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-page)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Status Pemesanan</span>
              <span className="badge-status active" style={{ marginTop: '3px' }}>{booking.bookingStatus}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Pembayaran</span>
              <strong style={{ fontSize: '0.88rem' }}>{booking.paymentStatus}</strong>
            </div>
          </div>

          <div className="ticket-grid">
            <div className="ticket-field">
              <label>Rute</label>
              <p>{booking.routeName}</p>
            </div>

            <div className="ticket-field">
              <label>Jadwal</label>
              <p>{booking.travelDate} · {booking.departureTime}</p>
            </div>

            <div className="ticket-field">
              <label>Penumpang</label>
              <p>{booking.passengerName}</p>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.passengerPhone}</span>
            </div>

            <div className="ticket-field">
              <label>Jumlah Penumpang</label>
              <p>{booking.passengerCount || booking.selectedSeats?.length || 1} orang</p>
            </div>

            <div className="ticket-field">
              <label>Armada</label>
              <p>{booking.vehicleName}</p>
            </div>

            <div className="ticket-field">
              <label>Pengemudi</label>
              <p>Pak {booking.driverName}</p>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.driverPhone}</span>
            </div>
          </div>

          {/* Addresses */}
          <div style={{ background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                Titik Jemput {booking.pickupType ? `(${booking.pickupType})` : ''}
              </span>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '2px' }}>{booking.pickupAddress}</p>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.6rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                Titik Tujuan
              </span>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '2px' }}>{booking.dropoffAddress}</p>
            </div>
          </div>

          {/* Total & QR */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Total ({booking.passengerCount || booking.selectedSeats?.length || 1} penumpang)</span>
              <h3 style={{ fontSize: '1.3rem', margin: '2px 0' }}>
                {formatRupiah(booking.totalPrice)}
              </h3>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{booking.paymentMethod}</span>
            </div>

            <div style={{ textAlign: 'center', background: 'var(--bg-page)', padding: '6px', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <QrCode size={52} color="#0f172a" />
            </div>
          </div>

          {waState === 'sent' && (
            <div style={{
              background: 'var(--success-light)',
              color: 'var(--success)',
              padding: '0.65rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <Check size={15} />
              <span>Pesanan terkirim otomatis ke WhatsApp Admin (082158097766). Silakan tunggu respon dari admin.</span>
            </div>
          )}

          {waState === 'error' && (
            <div style={{
              background: 'var(--danger-light)',
              color: 'var(--danger)',
              padding: '0.65rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{waErrorMsg}</span>
            </div>
          )}

          {/* Actions */}
          <div className="ticket-actions">
            <button type="button" className="btn-ticket-action btn-print" onClick={handlePrint}>
              <Printer size={16} />
              <span>Cetak</span>
            </button>

            <button
              type="button"
              className="btn-ticket-action btn-wa"
              onClick={handleShareWhatsApp}
              disabled={waState === 'sending' || waState === 'sent'}
            >
              {waState === 'sent' ? <Check size={16} /> : <Share2 size={16} />}
              <span>
                {waState === 'sending'
                  ? 'Mengirim...'
                  : waState === 'sent'
                  ? 'Terkirim ke WA'
                  : waState === 'error'
                  ? 'Kirim Ulang WA'
                  : 'Kirim WA'}
              </span>
            </button>

            <button type="button" className="btn-ticket-action btn-close-modal" onClick={onClose}>
              <span>Tutup</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
