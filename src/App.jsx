import React, { useState, useEffect, useRef } from 'react';
import { 
  Navbar 
} from './components/Navbar';
import { 
  HeroBanner 
} from './components/HeroBanner';
import { 
  RouteSearchCard 
} from './components/booking/RouteSearchCard';
import { 
  VehicleCard 
} from './components/booking/VehicleCard';
import { 
  PassengerForm 
} from './components/booking/PassengerForm';
import { 
  ETicketModal 
} from './components/booking/ETicketModal';
import { 
  CheckTicketView 
} from './components/booking/CheckTicketView';
import { 
  AdminDashboard 
} from './components/admin/AdminDashboard';
import { 
  DriverPortal 
} from './components/driver/DriverPortal';
import { 
  LoginModal 
} from './components/auth/LoginModal';
import { 
  useTravel, 
  TravelProvider 
} from './context/TravelContext';
import { 
  useAuth, 
  AuthProvider 
} from './context/AuthContext';
import { 
  MapPin, 
  Calendar, 
  Users, 
  ArrowRight, 
  Phone, 
  Mail, 
  Clock, 
  ShieldCheck, 
  Award, 
  HelpCircle,
  Bus
} from 'lucide-react';

function TravelApp() {
  const { routes, vehicles, schedules, settings, bookings, formatRupiah } = useTravel();
  const { currentUser, isSopir, isAdmin } = useAuth();

  const [currentTab, setCurrentTab] = useState('booking'); // 'booking' | 'check-ticket'
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isDriverPortal, setIsDriverPortal] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Automatically activate Driver Portal if Sopir logs in
  useEffect(() => {
    if (currentUser?.role === 'sopir') {
      setIsDriverPortal(true);
      setIsAdminMode(false);
    } else if (currentUser?.role === 'admin' || currentUser?.role === 'superadmin') {
      setIsDriverPortal(false);
    }
  }, [currentUser]);

  // Tomorrow's date default
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];

  const activeRoutesList = routes.filter(r => r.active !== false);
  const activeVehiclesList = vehicles.filter(v => v.status !== 'Nonaktif');
  const firstRoute = activeRoutesList[0] || routes[0];

  const [searchParams, setSearchParams] = useState({
    origin: firstRoute?.origin || 'Samarinda',
    destination: firstRoute?.destination || 'Balikpapan (Bandara / Kota)',
    travelDate: defaultDateStr,
    departureTime: schedules[0]?.time || '08:30 WITA',
    passengers: 1
  });

  // Automatically synchronize searchParams when routes are added, updated, or removed by admin
  useEffect(() => {
    if (activeRoutesList.length > 0) {
      const match = activeRoutesList.some(
        r => r.origin === searchParams.origin && r.destination === searchParams.destination
      );
      if (!match) {
        setSearchParams(prev => ({
          ...prev,
          origin: activeRoutesList[0].origin,
          destination: activeRoutesList[0].destination
        }));
      }
    }
  }, [routes]);

  const handleSelectRouteFromFooter = (r) => {
    setSearchParams(prev => ({
      ...prev,
      origin: r.origin,
      destination: r.destination
    }));
    setSelectedVehicle(null);
    setCurrentTab('booking');
    setIsAdminMode(false);
    setIsDriverPortal(false);
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [activeTicketModal, setActiveTicketModal] = useState(null);

  const passengerSectionRef = useRef(null);

  // Guard against accidental back swipe / browser closure on mobile devices
  useEffect(() => {
    // Push dummy history entry so swipe-back gesture does not exit the app
    window.history.pushState({ app: 'violet_travel' }, '');

    const handlePopState = () => {
      if (activeTicketModal) {
        setActiveTicketModal(null);
        window.history.pushState({ app: 'violet_travel' }, '');
        return;
      }
      if (isLoginModalOpen) {
        setIsLoginModalOpen(false);
        window.history.pushState({ app: 'violet_travel' }, '');
        return;
      }
      if (selectedVehicle) {
        setSelectedVehicle(null);
        window.history.pushState({ app: 'violet_travel' }, '');
        return;
      }
      if (isAdminMode || isDriverPortal) {
        setIsAdminMode(false);
        setIsDriverPortal(false);
        setCurrentTab('booking');
        window.history.pushState({ app: 'violet_travel' }, '');
        return;
      }
      if (currentTab !== 'booking') {
        setCurrentTab('booking');
        window.history.pushState({ app: 'violet_travel' }, '');
        return;
      }

      // If already at initial view, absorb the back gesture so the app stays open
      window.history.pushState({ app: 'violet_travel' }, '');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeTicketModal, isLoginModalOpen, selectedVehicle, isAdminMode, isDriverPortal, currentTab]);

  // Find matching route (consistent with activeRoutesList filter)
  const activeRoute = activeRoutesList.find(
    r => r.origin === searchParams.origin && r.destination === searchParams.destination
  ) || activeRoutesList[0] || routes[0];

  // Auto-scroll directly to passenger form when selecting a vehicle
  const handleSelectVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setTimeout(() => {
      passengerSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleBookingSuccess = async (createdBooking) => {
    const resolvedBooking = (createdBooking instanceof Promise) ? await createdBooking : createdBooking;
    setActiveTicketModal(resolvedBooking);
    setSelectedVehicle(null);
  };

  return (
    <div className="travel-app">
      {/* Header & Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        isAdminMode={isAdminMode}
        setIsAdminMode={setIsAdminMode}
        isDriverPortal={isDriverPortal}
        setIsDriverPortal={setIsDriverPortal}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
      />

      {/* Main Content Area */}
      {isDriverPortal ? (
        <DriverPortal />
      ) : isAdminMode ? (
        <AdminDashboard
          onBackToCustomer={() => {
            setIsAdminMode(false);
            setCurrentTab('booking');
          }}
          onOpenTicketModal={(booking) => setActiveTicketModal(booking)}
        />
      ) : currentTab === 'check-ticket' ? (
        <CheckTicketView onSelectTicket={(booking) => setActiveTicketModal(booking)} />
      ) : (
        <>
          {/* Hero Banner */}
          <HeroBanner />

          {/* Booking Flow */}
          <main className="container" style={{ position: 'relative' }}>
            {/* Search Card */}
            <RouteSearchCard
              searchParams={searchParams}
              setSearchParams={setSearchParams}
              onSearch={() => {
                setSelectedVehicle(null);
              }}
            />

            {/* Vehicle Selection Section */}
            <section className="booking-section">
              <div className="section-title-wrap">
                <div>
                  <h2 className="section-title">Pilihan Armada</h2>
                  <p className="section-subtitle">
                    Pilih armada yang tersedia untuk rute dan jadwal Anda.
                  </p>
                </div>

                <div className="active-route-pill">
                  <MapPin size={15} color="var(--primary)" />
                  <span>{searchParams.origin}</span>
                  <span>→</span>
                  <span>{searchParams.destination}</span>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>· {searchParams.departureTime}</span>
                </div>
              </div>

              {/* Vehicle Cards List */}
              <div className="vehicles-list-grid">
                {activeVehiclesList.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem', background: 'white', borderRadius: 'var(--radius-lg)', gridColumn: '1 / -1', border: '1px dashed var(--border)' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Belum ada armada aktif. Silakan tambahkan armada di menu Pengaturan & Admin.</p>
                  </div>
                ) : (
                  activeVehiclesList.map((vehicle) => {
                    const bookedCount = bookings
                      .filter(
                        b =>
                          b.vehicleId === vehicle.id &&
                          b.travelDate === searchParams.travelDate &&
                          b.departureTime === searchParams.departureTime &&
                          b.bookingStatus !== 'Dibatalkan'
                      )
                      .reduce((sum, b) => sum + (b.selectedSeats?.length || Number(b.passengerCount) || 1), 0);
                    const availableCount = Math.max(0, vehicle.capacity - bookedCount);
                    const isSelected = selectedVehicle?.id === vehicle.id;

                    return (
                      <VehicleCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        activeRoute={activeRoute}
                        isSelected={isSelected}
                        onSelect={() => handleSelectVehicle(vehicle)}
                        searchParams={searchParams}
                        availableSeatsCount={availableCount}
                      />
                    );
                  })
                )}
              </div>

              {/* Passenger Checkout & Payment Form */}
              {selectedVehicle && (
                <div ref={passengerSectionRef}>
                  <PassengerForm
                    vehicle={selectedVehicle}
                    activeRoute={activeRoute}
                    searchParams={searchParams}
                    onBookingSuccess={handleBookingSuccess}
                  />
                </div>
              )}
            </section>
          </main>
        </>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          if (user.role === 'sopir') {
            setIsDriverPortal(true);
            setIsAdminMode(false);
          } else if (user.role === 'admin' || user.role === 'superadmin') {
            setIsAdminMode(true);
            setIsDriverPortal(false);
          }
        }}
      />

      {/* Digital Boarding Pass / E-Ticket Modal */}
      {activeTicketModal && (
        <ETicketModal
          booking={activeTicketModal}
          onClose={() => setActiveTicketModal(null)}
        />
      )}

      {/* Global Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.65rem' }}>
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
                <h4 style={{ margin: 0 }}>
                  {settings.companyName || 'Violet Transport'}
                </h4>
              </div>
              <p style={{ fontSize: '0.85rem', lineHeight: '1.6', maxWidth: '300px' }}>
                Violet Transport melayani travel Bontang, transport mobil rute Balikpapan–Bontang &amp; Samarinda, serta antar jemput wisata Bontang (Beras Basah, Pulau Segajah, Tihi-Tihi, Bontang Kuala, dan Kampung Wisata).
              </p>
              <div style={{ marginTop: '0.85rem', fontSize: '0.83rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={14} /> {settings.address || 'Jl. Cinta Gg Damai'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={14} /> {settings.csPhone || '082158097766'}
                </span>
              </div>
            </div>

            <div className="footer-col">
              <h5>Rute Populer</h5>
              <ul>
                {activeRoutesList.length === 0 ? (
                  <li>Belum ada rute aktif</li>
                ) : (
                  activeRoutesList.slice(0, 6).map((r) => (
                    <li
                      key={r.id}
                      onClick={() => handleSelectRouteFromFooter(r)}
                      className="footer-route-link"
                      title={`Cari rute ${r.origin} ke ${r.destination}`}
                    >
                      <span>{r.origin}</span>
                      <span>→</span>
                      <span>{r.destination}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="footer-col">
              <h5>Armada</h5>
              <ul>
                {activeVehiclesList.length === 0 ? (
                  <li>Belum ada armada aktif</li>
                ) : (
                  activeVehiclesList.slice(0, 6).map((v) => (
                    <li key={v.id}>{v.name}</li>
                  ))
                )}
              </ul>
            </div>

            <div className="footer-col">
              <h5>Bantuan</h5>
              <ul>
                <li>Syarat & Ketentuan</li>
                <li>Kebijakan Privasi</li>
                <li>Cara Pembayaran</li>
                <li>WhatsApp CS: {settings.csWhatsApp}</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} {settings.legalName || settings.companyName || 'Violet Transport'}. Seluruh hak cipta dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TravelProvider>
        <TravelApp />
      </TravelProvider>
    </AuthProvider>
  );
}
