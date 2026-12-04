import React, { useState } from 'react';
import { Search, Ticket, Calendar, User, Eye } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

export const CheckTicketView = ({ onSelectTicket }) => {
  const { bookings, formatRupiah } = useTravel();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBookings = bookings.filter(b => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase().trim();
    return (
      b.bookingCode?.toLowerCase().includes(query) ||
      b.passengerPhone?.toLowerCase().includes(query) ||
      b.passengerName?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.3rem' }}>
            Cek Tiket & Riwayat
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Masukkan kode booking, nomor WhatsApp, atau nama pemesan untuk melihat e-ticket Anda.
          </p>
        </div>

        <div style={{
          background: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '0.85rem',
          border: '1px solid var(--border)',
          marginBottom: '1.5rem',
          display: 'flex',
          gap: '0.6rem'
        }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={17} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '38px' }}
              placeholder="Cari kode booking (misal: VT-78912), nomor WA, atau nama..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {searchQuery && (
            <button
              className="btn-login-nav"
              onClick={() => setSearchQuery('')}
            >
              Reset
            </button>
          )}
        </div>

        {filteredBookings.length === 0 ? (
          <div style={{ textAlign: 'center', background: '#ffffff', padding: '3rem 1.5rem', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-strong)' }}>
            <Ticket size={36} color="#94a3b8" style={{ marginBottom: '0.75rem' }} />
            <h4 style={{ fontSize: '1.05rem', color: 'var(--text-secondary)' }}>Tiket tidak ditemukan</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: '0.35rem' }}>
              Pastikan kode booking atau nomor WhatsApp yang dimasukkan sudah benar.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                style={{
                  background: '#ffffff',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  padding: '1.15rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {booking.bookingCode}
                    </span>
                    <span className="badge-status active">{booking.bookingStatus}</span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{booking.createdAt}</span>
                  </div>

                  <h4 style={{ fontSize: '1rem', marginBottom: '0.3rem' }}>
                    {booking.routeName}
                  </h4>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} />
                      {booking.travelDate} ({booking.departureTime})
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <User size={13} />
                      {booking.passengerName}
                    </span>
                    <span>
                      Penumpang: <strong style={{ color: 'var(--text-primary)' }}>{booking.passengerCount || booking.selectedSeats?.length || 1} orang</strong>
                    </span>
                    <span>
                      <strong style={{ color: 'var(--text-primary)' }}>{formatRupiah(booking.totalPrice)}</strong>
                    </span>
                  </div>
                </div>

                <button
                  className="btn-select-vehicle"
                  style={{ width: 'auto', padding: '0.55rem 1rem', fontSize: '0.85rem' }}
                  onClick={() => onSelectTicket(booking)}
                >
                  <Eye size={15} />
                  <span>Lihat Tiket</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
