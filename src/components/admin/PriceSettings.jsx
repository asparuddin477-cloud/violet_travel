import React, { useState, useEffect } from 'react';
import {
  Check,
  Save
} from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

export const PriceSettings = () => {
  const { routes, vehicles, updateRoute, updateVehicle, formatRupiah } = useTravel();

  const [routePrices, setRoutePrices] = useState(() => {
    const initial = {};
    routes.forEach(r => { initial[r.id] = r.basePrice; });
    return initial;
  });

  const [vehicleFees, setVehicleFees] = useState(() => {
    const initial = {};
    vehicles.forEach(v => { initial[v.id] = v.extraFee || 0; });
    return initial;
  });

  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Keep local inputs synchronized when routes/vehicles load or change from Firestore
  useEffect(() => {
    setRoutePrices(prev => {
      const next = {};
      routes.forEach(r => {
        next[r.id] = prev[r.id] !== undefined ? prev[r.id] : Number(r.basePrice) || 0;
      });
      return next;
    });
  }, [routes]);

  useEffect(() => {
    setVehicleFees(prev => {
      const next = {};
      vehicles.forEach(v => {
        next[v.id] = prev[v.id] !== undefined ? prev[v.id] : Number(v.extraFee) || 0;
      });
      return next;
    });
  }, [vehicles]);

  const handleRoutePriceChange = (routeId, newPrice) => {
    setRoutePrices(prev => ({ ...prev, [routeId]: Number(newPrice) || 0 }));
  };

  const handleVehicleFeeChange = (vehicleId, newFee) => {
    setVehicleFees(prev => ({ ...prev, [vehicleId]: Number(newFee) || 0 }));
  };

  const handleSaveAllPrices = async () => {
    const routeUpdates = routes.map(r =>
      updateRoute(r.id, { basePrice: Number(routePrices[r.id] ?? r.basePrice) || 0 })
    );

    const vehicleUpdates = vehicles.map(v =>
      updateVehicle(v.id, { extraFee: Number(vehicleFees[v.id] ?? v.extraFee) || 0 })
    );

    await Promise.all([...routeUpdates, ...vehicleUpdates]);

    setSaveSuccessMsg('Seluruh penyesuaian tarif tiket berhasil disimpan!');
    setTimeout(() => setSaveSuccessMsg(''), 3000);
  };

  return (
    <div>
      {/* Toast Notification */}
      {saveSuccessMsg && (
        <div style={{
          background: 'var(--success-light)',
          color: 'var(--success)',
          padding: '0.85rem 1.25rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Check size={20} />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Main Pricing Table */}
      <div className="admin-card" style={{ marginBottom: '2rem' }}>
        <div className="admin-card-header">
          <div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-primary)' }}>
              Pengaturan Tarif Dasar Rute
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Ubah tarif tiket per orang untuk masing-masing rute perjalanan.
            </p>
          </div>

          <button className="btn-add-entity" onClick={handleSaveAllPrices}>
            <Save size={18} />
            <span>Simpan Perubahan Tarif</span>
          </button>
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Rute Perjalanan</th>
                <th>Jarak & Waktu</th>
                <th>Tarif Saat Ini</th>
                <th style={{ width: '220px' }}>Input Tarif Baru (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((route) => (
                <tr key={route.id}>
                  <td>
                    <strong>{route.origin} ➜ {route.destination}</strong>
                  </td>
                  <td>
                    <span>{route.duration} ({route.distance})</span>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {formatRupiah(route.basePrice)}
                    </span>
                  </td>
                  <td>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '10px', top: '10px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Rp</span>
                      <input
                        type="number"
                        className="form-control"
                        style={{ paddingLeft: '34px', height: '40px', fontWeight: 700 }}
                        value={routePrices[route.id] ?? route.basePrice}
                        onChange={(e) => handleRoutePriceChange(route.id, e.target.value)}
                        step="5000"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vehicle Surcharge Setting */}
      <div className="admin-card" style={{ marginBottom: '2rem' }}>
        <div className="admin-card-header">
          <div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-primary)' }}>
              Tambahan Tarif Berdasarkan Kelas Armada
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Biaya tambahan opsional per kursi untuk armada luxury / VIP (misal: HiAce Premio, Innova Reborn).
            </p>
          </div>
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama Armada</th>
                <th>Plat Nomor</th>
                <th>Kategori Kelas</th>
                <th style={{ width: '220px' }}>Biaya Tambahan (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>{v.name}</strong>
                  </td>
                  <td>
                    <span className="vehicle-plate">{v.plateNumber}</span>
                  </td>
                  <td>
                    <span style={{ background: '#ede9fe', color: '#6d28d9', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 700 }}>
                      {v.category}
                    </span>
                  </td>
                  <td>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '10px', top: '10px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>+Rp</span>
                      <input
                        type="number"
                        className="form-control"
                        style={{ paddingLeft: '40px', height: '40px', fontWeight: 700 }}
                        value={vehicleFees[v.id] ?? (v.extraFee || 0)}
                        onChange={(e) => handleVehicleFeeChange(v.id, e.target.value)}
                        step="5000"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
          <button className="btn-add-entity" onClick={handleSaveAllPrices}>
            <Save size={18} />
            <span>Simpan Perubahan Biaya Kelas</span>
          </button>
        </div>
      </div>
    </div>
  );
};
