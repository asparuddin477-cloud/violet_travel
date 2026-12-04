import React from 'react';
import { useTravel } from '../context/TravelContext';

export const HeroBanner = () => {
  const { settings } = useTravel();

  const heroTitle = settings?.heroTitle || 'Pesan Tiket Travel Antar Kota dengan Mudah';
  const heroDesc = settings?.heroDesc || 'Pilih jadwal keberangkatan dan nikmati layanan antar jemput langsung ke alamat Anda.';

  return (
    <section className="hero-banner">
      <div className="container">
        <div className="hero-content">
          <span className="hero-eyebrow">
            {settings?.companyName || 'Violet Transport'}
          </span>
          <h1 className="hero-title">{heroTitle}</h1>
          <p className="hero-desc">{heroDesc}</p>
        </div>
      </div>
    </section>
  );
};
