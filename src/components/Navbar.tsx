import { useState, useEffect } from 'react';
import { Menu, X, Shield, User, LogOut, Lock } from 'lucide-react';
import { useStore } from '../lib/store';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  onOpenLogin: () => void;
}

export default function Navbar({ onNavigate, activeSection, onOpenLogin }: NavbarProps) {
  const { currentUser, logout, state } = useStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const logoConfig = state.logoConfig || {
    badgeText: "5º",
    titleText: "QUINTO ÁNGULO",
    subtitleText: "STUDIO",
    logoUrl: ""
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Inicio', target: 'inicio' },
    { label: 'Galería', target: 'galeria' },
    { label: 'Sobre Mí', target: 'sobre-mi' },
    { label: 'Contacto', target: 'contacto' },
  ];

  const handleLinkClick = (target: string) => {
    setIsMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#0A0A0A]/90 backdrop-blur-md border-b border-white/10 py-3' 
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <button
          id="nav-logo-btn"
          onClick={() => handleLinkClick('inicio')}
          className="flex items-center gap-2.5 group text-left focus:outline-none"
        >
          {logoConfig.logoUrl ? (
            <img 
              src={logoConfig.logoUrl} 
              alt={logoConfig.titleText} 
              className="h-8 max-w-[180px] object-contain transition-transform group-hover:scale-105 duration-300"
            />
          ) : (
            <>
              {logoConfig.badgeText && (
                <div className="relative flex h-8 w-8 items-center justify-center rounded-sm bg-white text-black font-sans font-black text-xs transition-transform group-hover:rotate-12 duration-300">
                  {logoConfig.badgeText}
                </div>
              )}
              <div>
                <span className="block text-sm font-semibold tracking-[-0.03em] text-[#F5F5F5] font-serif italic uppercase">
                  {logoConfig.titleText}
                  {logoConfig.subtitleText && (
                    <span className="font-sans font-light not-italic opacity-50 text-[10px] tracking-[0.2em] ml-1 uppercase">
                      {logoConfig.subtitleText}
                    </span>
                  )}
                </span>
              </div>
            </>
          )}
        </button>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.2em] font-semibold text-white/50">
          {navLinks.map(link => (
            <button
              id={`nav-link-desktop-${link.target}`}
              key={link.target}
              onClick={() => handleLinkClick(link.target)}
              className={`relative py-1 transition-colors hover:text-white cursor-pointer ${
                activeSection === link.target ? 'text-white font-bold' : ''
              }`}
            >
              {link.label}
              {activeSection === link.target && (
                <motion.span
                  layoutId="activeNavLine"
                  className="absolute bottom-0 left-0 right-0 h-[1px] bg-white"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* User state or Login Button */}
        <div className="hidden md:flex items-center gap-4">
          {currentUser ? (
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-sm pl-3 pr-1 py-1">
              <div className="flex items-center gap-1.5 text-xs text-white/80">
                {currentUser.role === 'admin' ? (
                  <Shield size={13} className="text-white/80" />
                ) : (
                  <User size={13} className="text-white/60" />
                )}
                <span className="font-semibold text-[11px] truncate max-w-[100px]">
                  {currentUser.name}
                </span>
              </div>
              <button
                id="nav-panel-btn"
                onClick={() => handleLinkClick(currentUser.role === 'admin' ? 'admin' : 'cliente')}
                className="rounded-sm bg-white px-3 py-1 text-[10px] font-bold text-black uppercase tracking-wider hover:bg-neutral-200 transition-all cursor-pointer"
              >
                {currentUser.role === 'admin' ? 'CMS' : 'Mi Entrega'}
              </button>
              <button
                id="nav-logout-btn"
                onClick={logout}
                className="p-1.5 text-white/40 hover:text-white hover:bg-white/5 rounded-sm transition-colors cursor-pointer"
                title="Cerrar Sesión"
              >
                <LogOut size={13} />
              </button>
            </div>
          ) : (
            <button
              id="nav-login-btn"
              onClick={onOpenLogin}
              className="flex items-center gap-2 rounded-sm border border-white/20 bg-[#0A0A0A] hover:bg-white hover:text-black px-5 py-2 text-xs font-bold uppercase tracking-widest text-white transition-all cursor-pointer"
            >
              <Lock size={12} className="opacity-60" />
              Ingresar
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser && (
            <button
              id="nav-mobile-panel-indicator"
              onClick={() => handleLinkClick(currentUser.role === 'admin' ? 'admin' : 'cliente')}
              className="flex h-8 w-8 items-center justify-center rounded-sm bg-white/5 text-white/80 border border-white/10"
            >
              {currentUser.role === 'admin' ? <Shield size={14} /> : <User size={14} />}
            </button>
          )}
          <button
            id="nav-mobile-menu-trigger"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-white/10 bg-[#0A0A0A]/95 backdrop-blur-lg overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-3">
              {navLinks.map(link => (
                <button
                  id={`nav-link-mobile-${link.target}`}
                  key={link.target}
                  onClick={() => handleLinkClick(link.target)}
                  className={`block w-full text-left py-2.5 px-3 text-xs font-semibold uppercase tracking-[0.2em] rounded-sm transition-colors ${
                    activeSection === link.target
                      ? 'bg-white/10 text-white'
                      : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              ))}

              <div className="border-t border-white/10 pt-3 mt-3">
                {currentUser ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 px-3 py-1">
                      {currentUser.role === 'admin' ? (
                        <Shield size={14} className="text-white/60" />
                      ) : (
                        <User size={14} className="text-white/40" />
                      )}
                      <span className="text-sm font-medium text-white/80">
                        {currentUser.name}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        id="nav-mobile-action-btn"
                        onClick={() => handleLinkClick(currentUser.role === 'admin' ? 'admin' : 'cliente')}
                        className="w-full text-center rounded-sm bg-white py-2.5 text-xs font-bold text-black uppercase tracking-wider"
                      >
                        {currentUser.role === 'admin' ? 'Panel Admin' : 'Mi Entrega'}
                      </button>
                      <button
                        id="nav-mobile-logout-btn"
                        onClick={() => {
                          logout();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full text-center rounded-sm bg-transparent py-2.5 text-xs font-bold text-white/60 uppercase tracking-wider border border-white/10 hover:text-red-400"
                      >
                        Salir
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    id="nav-mobile-login-btn"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onOpenLogin();
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-sm bg-white text-black py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    <Lock size={12} />
                    Ingresar
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
