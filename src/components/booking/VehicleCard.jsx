import React, { useState } from 'react';
import { Check, ChevronRight, X } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

export const VehicleCard = ({
  vehicle,
  activeRoute,
  isSelected,
  onSelect,
  searchParams,
  availableSeatsCount
}) => {
  const { formatRupiah } = useTravel();
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const basePrice = Number(activeRoute?.basePrice ?? 150000);
  const extraFee = Number(vehicle.extraFee) || 0;
  const totalPricePerSeat = basePrice + extraFee;

  return (
    <>
      <div className={`vehicle-card ${isSelected ? 'selected-vehicle' : ''}`}>
        {/* Vehicle Photo */}
        <div
          className="vehicle-thumb-box"
          style={{ cursor: 'pointer' }}
          onClick={() => setShowPhotoModal(true)}
          title="Klik untuk memperbesar foto"
        >
          <img
            src={vehicle.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'}
            alt={vehicle.name}
            loading="lazy"
          />
        </div>

        {/* Vehicle Details */}
        <div className="vehicle-details">
          <div className="vehicle-header-line">
            <h3 className="vehicle-name">{vehicle.name}</h3>
            {vehicle.category && (
              <span className="vehicle-cat-inline">{vehicle.category}</span>
            )}
          </div>

          <div className="vehicle-meta-row">
            <span>{vehicle.capacity} kursi</span>
            <span>·</span>
            <span style={{ color: availableSeatsCount > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
              {availableSeatsCount > 0 ? `Tersisa ${availableSeatsCount} kursi` : 'Penuh'}
            </span>
          </div>

          {vehicle.facilities && vehicle.facilities.length > 0 && (
            <div className="facilities-tags">
              {vehicle.facilities.slice(0, 5).map((facility, idx) => (
                <span key={idx} className="facility-chip">
                  {facility}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Pricing & Action */}
        <div className="vehicle-pricing-action">
          {totalPricePerSeat > 0 && (
            <div style={{ textAlign: 'right' }}>
              <div className="price-value">{formatRupiah(totalPricePerSeat)}</div>
              <span className="price-unit">
                {extraFee > 0
                  ? `termasuk +${formatRupiah(extraFee)} kelas`
                  : 'per orang'}
              </span>
            </div>
          )}

          <button
            type="button"
            className={`btn-select-vehicle ${isSelected ? 'selected-btn' : ''}`}
            onClick={onSelect}
            disabled={availableSeatsCount < searchParams.passengers}
          >
            {isSelected ? (
              <>
                <Check size={16} />
                <span>Dipilih</span>
              </>
            ) : (
              <>
                <span>Pilih Armada</span>
                <ChevronRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Photo Preview Modal */}
      {showPhotoModal && (
        <div className="modal-backdrop" onClick={() => setShowPhotoModal(false)}>
          <div
            className="ticket-modal-card"
            style={{ maxWidth: '680px', overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ position: 'relative', height: '380px', background: '#0f172a' }}>
              <img
                src={vehicle.imageUrl}
                alt={vehicle.name}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
              <button
                onClick={() => setShowPhotoModal(false)}
                aria-label="Tutup"
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  background: 'rgba(15, 23, 42, 0.7)',
                  border: 'none',
                  color: 'white',
                  width: '34px',
                  height: '34px',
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

            <div style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', margin: '0 0 2px' }}>{vehicle.name}</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {vehicle.category} · {vehicle.capacity} kursi{totalPricePerSeat > 0 ? ` · ${formatRupiah(totalPricePerSeat)}` : ''}
                </span>
              </div>

              <button
                type="button"
                className="btn-select-vehicle"
                style={{ width: 'auto', padding: '0.6rem 1.15rem' }}
                onClick={() => {
                  setShowPhotoModal(false);
                  onSelect();
                }}
              >
                <span>Pilih Armada</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
