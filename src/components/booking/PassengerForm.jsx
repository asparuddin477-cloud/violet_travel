import React, { useState } from 'react';
import {
  ArrowRight,
  QrCode,
  Building2,
  Banknote
} from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { INITIAL_SETTINGS } from '../../data/initialData';
import { sendBookingViaWhatsAppAPI } from '../../services/whatsapp';

export const PassengerForm = ({
  vehicle,
  activeRoute,
  searchParams,
  onBookingSuccess
}) => {
  const { settings, drivers, addBooking, formatRupiah } = useTravel();
  const passengerCount = Number(searchParams.passengers) || 1;

  const availablePickupTypes = (settings.pickupServiceTypes && settings.pickupServiceTypes.length > 0)
    ? settings.pickupServiceTypes.filter(pt => pt.active !== false)
    : (INITIAL_SETTINGS.pickupServiceTypes || []);

  const defaultPickupName = availablePickupTypes.find(pt => pt.name === activeRoute?.pickupType)?.name
    || availablePickupTypes[0]?.name
    || 'Door to Door (Alamat Rumah / Hotel)';

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    pickupType: defaultPickupName,
    pickupAddress: '',
    dropoffAddress: '',
    notes: '',
    paymentMethod: 'QRIS'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const driver = drivers.find(d => d.id === vehicle.assignedDriverId) || {
    name: 'Sopir Terjadwal',
    phone: '0812-3456-7890'
  };

  const selectedPickupObj = availablePickupTypes.find(pt => pt.name === formData.pickupType);
  const pickupExtraFee = Number(selectedPickupObj?.extraFee) || 0;
  const baseRate = Number(activeRoute?.basePrice ?? 150000);
  const vehicleExtra = Number(vehicle?.extraFee) || 0;
  const pricePerSeat = baseRate + vehicleExtra;
  const grandTotal = (pricePerSeat * passengerCount) + pickupExtraFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.pickupAddress || !formData.dropoffAddress) {
      alert('Mohon lengkapi Nama, No. WhatsApp, Alamat Jemput, dan Alamat Tujuan.');
      return;
    }

    setIsSubmitting(true);

    const bookingPayload = {
      passengerName: formData.name,
      passengerPhone: formData.phone,
      passengerEmail: formData.email,
      passengerCount,
      routeId: activeRoute?.id,
      routeName: `${activeRoute?.origin} → ${activeRoute?.destination}`,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      plateNumber: vehicle.plateNumber,
      driverName: driver.name,
      driverPhone: driver.phone,
      travelDate: searchParams.travelDate,
      departureTime: searchParams.departureTime,
      selectedSeats: [],
      pickupType: formData.pickupType,
      pickupAddress: formData.pickupAddress,
      dropoffAddress: formData.dropoffAddress,
      notes: formData.notes,
      totalPrice: grandTotal,
      paymentMethod: formData.paymentMethod,
      paymentStatus: formData.paymentMethod === 'Bayar di Sopir (Cash)' ? 'Belum Lunas' : 'Lunas'
    };

    let finalBooking;
    try {
      const created = await addBooking(bookingPayload);
      finalBooking = created || bookingPayload;
    } catch (err) {
      console.error('Error adding booking:', err);
      finalBooking = {
        ...bookingPayload,
        id: `BK-${Date.now()}`,
        bookingCode: `VT-${Math.floor(10000 + Math.random() * 90000)}`,
        bookingStatus: 'Dikonfirmasi',
        createdAt: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })
      };
    }

    // Send booking notification automatically to 082158097766 via Fonnte API
    const waResult = await sendBookingViaWhatsAppAPI(finalBooking, settings.companyName);

    setIsSubmitting(false);
    onBookingSuccess({
      ...finalBooking,
      waSent: waResult.success,
      waError: waResult.success ? null : (waResult.error || 'Gagal mengirim otomatis ke WhatsApp admin.')
    });
  };

  return (
    <div className="checkout-card" id="passenger-form-view">
      <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '2px' }}>
          Data Penumpang & Pembayaran
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Lengkapi kontak dan alamat penjemputan untuk menyelesaikan pemesanan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="checkout-grid">
        {/* Left: Passenger Details */}
        <div className="passenger-form-fields">
          <div className="form-group">
            <label>Nama Lengkap *</label>
            <input
              type="text"
              className="form-control"
              placeholder="Contoh: Budi Prasetyo"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label>Nomor WhatsApp *</label>
              <input
                type="tel"
                className="form-control"
                placeholder="0812-xxxx-xxxx"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email (Opsional)</label>
              <input
                type="email"
                className="form-control"
                placeholder="email@anda.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          {/* Pickup Service Type */}
          <div className="form-group">
            <label>Layanan Penjemputan *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.65rem' }}>
              {availablePickupTypes.map((pt) => {
                const isSelected = formData.pickupType === pt.name;
                return (
                  <div
                    key={pt.id || pt.name}
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        pickupType: pt.name,
                        pickupAddress: pt.name.toLowerCase().includes('pool') && !prev.pickupAddress
                          ? (settings.address || 'Kantor Pusat Violet Transport')
                          : prev.pickupAddress
                      }));
                    }}
                    style={{
                      border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border-strong)',
                      background: isSelected ? 'var(--primary-light)' : '#ffffff',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.75rem 0.9rem',
                      cursor: 'pointer',
                      transition: 'border-color var(--transition), background var(--transition)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                      <strong style={{ fontSize: '0.85rem', color: isSelected ? 'var(--primary)' : 'var(--text-primary)' }}>
                        {pt.name}
                      </strong>
                      {pt.extraFee > 0 && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          +{formatRupiah(pt.extraFee)}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
                      {pt.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Alamat Penjemputan *</label>
              {settings.address && (
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, pickupAddress: settings.address }))}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--primary)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Gunakan alamat pool
                </button>
              )}
            </div>
            <textarea
              className="form-control"
              rows={2}
              placeholder={
                formData.pickupType?.toLowerCase().includes('bandara')
                  ? 'Contoh: Bandara SAMS Sepinggan Balikpapan (Gate Kedatangan Domestik)'
                  : formData.pickupType?.toLowerCase().includes('pool')
                  ? `Contoh: Pool Utama (${settings.address || 'Kantor Cabang'})`
                  : 'Nama jalan, nomor rumah, hotel, atau patokan jelas'
              }
              value={formData.pickupAddress}
              onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Alamat Tujuan *</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="Alamat pengantaran akhir atau nama gedung tujuan"
              value={formData.dropoffAddress}
              onChange={(e) => setFormData({ ...formData, dropoffAddress: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Catatan untuk Sopir (Opsional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="Contoh: Bawa 1 koper besar, hubungi 15 menit sebelum tiba"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          {/* Payment Method */}
          <div className="form-group">
            <label>Metode Pembayaran</label>
            <div className="payment-options-grid">
              <div
                className={`payment-method-card ${formData.paymentMethod === 'QRIS' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, paymentMethod: 'QRIS' })}
              >
                <QrCode size={18} color="var(--primary)" />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.86rem' }}>QRIS</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>GoPay, OVO, m-Banking</span>
                </div>
              </div>

              <div
                className={`payment-method-card ${formData.paymentMethod === 'Transfer Bank BCA' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, paymentMethod: 'Transfer Bank BCA' })}
              >
                <Building2 size={18} color="var(--text-secondary)" />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.86rem' }}>Transfer BCA</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cek otomatis</span>
                </div>
              </div>

              <div
                className={`payment-method-card ${formData.paymentMethod === 'Transfer Bank Mandiri' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, paymentMethod: 'Transfer Bank Mandiri' })}
              >
                <Building2 size={18} color="var(--text-secondary)" />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.86rem' }}>Mandiri / BRI</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Virtual Account</span>
                </div>
              </div>

              <div
                className={`payment-method-card ${formData.paymentMethod === 'Bayar di Sopir (Cash)' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, paymentMethod: 'Bayar di Sopir (Cash)' })}
              >
                <Banknote size={18} color="var(--success)" />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.86rem' }}>Tunai (COD)</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Bayar ke sopir</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div>
          <div className="order-summary-box">
            <h4 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.65rem' }}>
              Ringkasan Pemesanan
            </h4>

            <div className="summary-row">
              <span>Rute</span>
              <strong style={{ textAlign: 'right', color: 'var(--text-primary)' }}>
                {activeRoute?.origin} → {activeRoute?.destination}
              </strong>
            </div>

            <div className="summary-row">
              <span>Armada</span>
              <span>{vehicle.name}</span>
            </div>

            <div className="summary-row">
              <span>Jadwal</span>
              <span>{searchParams.travelDate} · {searchParams.departureTime}</span>
            </div>

            <div className="summary-row">
              <span>Jumlah Penumpang</span>
              <strong>{passengerCount} orang</strong>
            </div>

            <div className="summary-row">
              <span>Pengemudi</span>
              <span>Pak {driver.name}</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

            <div className="summary-row">
              <span>Harga Tiket ({passengerCount} penumpang)</span>
              <span>{formatRupiah(pricePerSeat * passengerCount)}</span>
            </div>

            {pickupExtraFee > 0 && (
              <div className="summary-row">
                <span>Biaya Layanan Jemput</span>
                <span>+{formatRupiah(pickupExtraFee)}</span>
              </div>
            )}

            <div className="summary-row total">
              <span>Total</span>
              <span>{formatRupiah(grandTotal)}</span>
            </div>

            <button
              type="submit"
              className="btn-confirm-booking"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span>Memproses...</span>
              ) : (
                <>
                  <span>Konfirmasi Pemesanan</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
