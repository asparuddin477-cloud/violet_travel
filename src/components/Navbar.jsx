import React, { useState, useRef, useEffect } from 'react';
import {
  Settings,
  Ticket,
  Calendar,
  Menu,
  X,
  PhoneCall,
  LogIn,
  LogOut,
  Car,
  ChevronDown
} from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({
  currentTab,
  setCurrentTab,
  isAdminMode,
  setIsAdminMode,
  isDriverPortal,
  setIsDriverPortal,
  onOpenLoginModal
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

  const { settings } = useTravel();
  const { currentUser, logout, isSuperAdmin, isAdmin, isSopir } = useAuth();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTabClick = (tabKey) => {
    setCurrentTab(tabKey);
    setIsAdminMode(false);
    setIsDriverPortal(false);
    setMobileMenuOpen(false);
  };

  const handleAdminClick = () => {
    if (!currentUser) {
      onOpenLoginModal();
      return;
    }
    setIsDriverPortal(false);
    setIsAdminMode(true);
    setCurrentTab('admin-routes');
    setMobileMenuOpen(false);
  };

  const handleDriverPortalClick = () => {
    if (!currentUser) {
      onOpenLoginModal();
      return;
    }
    setIsAdminMode(false);
    setIsDriverPortal(true);
    setMobileMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        {/* Brand */}
        <div className="nav-brand" onClick={() => handleTabClick('booking')}>
          <img
            src="/logo.png"
            alt="Violet Transport"
            className="nav-brand-logo"
          />
          <span className="brand-main-title">
            {settings.companyName || (
              <><span>Violet</span> Transport</>
            )}
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="nav-tabs">
          <button
            className={`nav-tab-btn ${currentTab === 'booking' && !isAdminMode && !isDriverPortal ? 'active' : ''}`}
            onClick={() => handleTabClick('booking')}
          >
            <Calendar size={15} />
            <span>Pesan Tiket</span>
          </button>

          <button
            className={`nav-tab-btn ${currentTab === 'check-ticket' && !isAdminMode && !isDriverPortal ? 'active' : ''}`}
            onClick={() => handleTabClick('check-ticket')}
          >
            <Ticket size={15} />
            <span>Cek Tiket</span>
          </button>

          {isSopir && (
            <button
              className={`nav-tab-btn ${isDriverPortal ? 'active' : ''}`}
              onClick={handleDriverPortalClick}
            >
              <Car size={15} />
              <span>Portal Sopir</span>
            </button>
          )}
        </nav>

        {/* Actions */}
        <div className="nav-actions">
          {currentUser ? (
            <div className="user-menu-container" ref={accountMenuRef}>
              <button
                type="button"
                className="user-pill-btn"
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                title="Menu Akun"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ textAlign: 'left', lineHeight: 1.15 }}>
                  <div className="user-pill-name" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {currentUser.name}
                  </div>
                  <span className="user-pill-role" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    {currentUser.roleLabel}
                  </span>
                </div>
                <ChevronDown size={14} color="var(--text-muted)" />
              </button>

              {accountMenuOpen && (
                <div className="user-dropdown-menu">
                  <div className="user-dropdown-header">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {currentUser.name}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>
                        {currentUser.role === 'superadmin' ? 'Super Admin' : currentUser.roleLabel}
                      </span>
                    </div>
                  </div>

                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        className={`user-dropdown-item ${isAdminMode ? 'active' : ''}`}
                        onClick={() => {
                          handleAdminClick();
                          setAccountMenuOpen(false);
                        }}
                      >
                        <Settings size={15} />
                        <span>Panel Admin</span>
                      </button>

                      <button
                        type="button"
                        className={`user-dropdown-item ${!isAdminMode && currentTab === 'booking' ? 'active' : ''}`}
                        onClick={() => {
                          handleTabClick('booking');
                          setAccountMenuOpen(false);
                        }}
                      >
                        <Calendar size={15} />
                        <span>Halaman Pemesanan</span>
                      </button>
                      <div style={{ height: '1px', background: 'var(--border)', margin: '0.3rem 0' }} />
                    </>
                  )}

                  {isSopir && (
                    <>
                      <button
                        type="button"
                        className={`user-dropdown-item ${isDriverPortal ? 'active' : ''}`}
                        onClick={() => {
                          handleDriverPortalClick();
                          setAccountMenuOpen(false);
                        }}
                      >
                        <Car size={15} />
                        <span>Portal Sopir</span>
                      </button>
                      <div style={{ height: '1px', background: 'var(--border)', margin: '0.3rem 0' }} />
                    </>
                  )}

                  <button
                    type="button"
                    className="user-dropdown-item logout"
                    onClick={() => {
                      logout();
                      setAccountMenuOpen(false);
                      setIsAdminMode(false);
                      setCurrentTab('booking');
                    }}
                  >
                    <LogOut size={15} />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              className="btn-login-nav"
              onClick={onOpenLoginModal}
            >
              <LogIn size={15} />
              <span>Masuk</span>
            </button>
          )}

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu Navigasi"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer">
          {currentUser && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.65rem', background: 'var(--bg-page)', borderRadius: 'var(--radius-md)', marginBottom: '0.25rem' }}>
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{currentUser.name}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {currentUser.roleLabel}
                </div>
              </div>
              <button
                onClick={logout}
                style={{ background: 'var(--danger-light)', border: 'none', color: 'var(--danger)', padding: '6px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Keluar
              </button>
            </div>
          )}

          <button
            className={`mobile-nav-item ${currentTab === 'booking' && !isAdminMode && !isDriverPortal ? 'active' : ''}`}
            onClick={() => handleTabClick('booking')}
          >
            <Calendar size={18} />
            <span>Pesan Tiket</span>
          </button>

          <button
            className={`mobile-nav-item ${currentTab === 'check-ticket' && !isAdminMode && !isDriverPortal ? 'active' : ''}`}
            onClick={() => handleTabClick('check-ticket')}
          >
            <Ticket size={18} />
            <span>Cek Tiket</span>
          </button>

          {isSopir && (
            <button
              className={`mobile-nav-item ${isDriverPortal ? 'active' : ''}`}
              onClick={handleDriverPortalClick}
            >
              <Car size={18} />
              <span>Portal Sopir</span>
            </button>
          )}

          {isAdmin && (
            <button
              className={`mobile-nav-item ${isAdminMode ? 'active' : ''}`}
              onClick={handleAdminClick}
            >
              <Settings size={18} />
              <span>Panel Admin ({isSuperAdmin ? 'Super Admin' : 'Admin'})</span>
            </button>
          )}

          {!currentUser && (
            <button
              className="mobile-nav-item"
              onClick={() => { setMobileMenuOpen(false); onOpenLoginModal(); }}
            >
              <LogIn size={18} />
              <span>Masuk Akun</span>
            </button>
          )}

          <div style={{ padding: '0.65rem 0.9rem 0.25rem', borderTop: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PhoneCall size={14} />
            <span>CS: {settings.csPhone}</span>
          </div>
        </div>
      )}
    </header>
  );
};
