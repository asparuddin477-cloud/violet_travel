import React from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

export const RouteSearchCard = ({ searchParams, setSearchParams, onSearch }) => {
  const { routes, schedules } = useTravel();

  const origins = Array.from(new Set(routes.filter(r => r.active !== false).map(r => r.origin)));
  const destinations = Array.from(new Set(routes.filter(r => r.active !== false).map(r => r.destination)));

  const handleSwap = () => {
    setSearchParams(prev => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin
    }));
  };

  const handleChange = (field, value) => {
    setSearchParams(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch();
  };

  return (
    <div className="search-box-card">
      <form onSubmit={handleSubmit} className="search-form-grid">
        <div className="form-group">
          <label>Asal</label>
          <select
            className="form-select"
            value={searchParams.origin}
            onChange={(e) => handleChange('origin', e.target.value)}
            required
          >
            {origins.length === 0 ? (
              <option value="">Belum ada rute</option>
            ) : (
              origins.map(origin => (
                <option key={origin} value={origin}>{origin}</option>
              ))
            )}
          </select>
        </div>

        <div className="btn-swap-wrap" style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn-swap-route"
            onClick={handleSwap}
            title="Tukar asal dan tujuan"
            aria-label="Tukar asal dan tujuan"
          >
            <ArrowLeftRight size={16} />
          </button>
        </div>

        <div className="form-group">
          <label>Tujuan</label>
          <select
            className="form-select"
            value={searchParams.destination}
            onChange={(e) => handleChange('destination', e.target.value)}
            required
          >
            {destinations.length === 0 ? (
              <option value="">Belum ada rute</option>
            ) : (
              destinations.map(dest => (
                <option key={dest} value={dest}>{dest}</option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label>Tanggal</label>
          <input
            type="date"
            className="form-control"
            value={searchParams.travelDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => handleChange('travelDate', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Jam Berangkat</label>
          <select
            className="form-select"
            value={searchParams.departureTime}
            onChange={(e) => handleChange('departureTime', e.target.value)}
            required
          >
            {schedules.map(sch => (
              <option key={sch.id} value={sch.time}>
                {sch.time} ({sch.label})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Penumpang</label>
          <select
            className="form-select"
            value={searchParams.passengers}
            onChange={(e) => handleChange('passengers', Number(e.target.value))}
          >
            <option value={1}>1 Penumpang</option>
            <option value={2}>2 Penumpang</option>
            <option value={3}>3 Penumpang</option>
            <option value={4}>4 Penumpang</option>
            <option value={5}>5 Penumpang</option>
            <option value={6}>6 Penumpang</option>
          </select>
        </div>

        <button type="submit" className="btn-search-tickets">
          <Search size={16} />
          <span>Cari</span>
        </button>
      </form>
    </div>
  );
};
