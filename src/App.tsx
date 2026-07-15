import React, { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './lib/store';
import { User } from './types';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import GallerySection from './components/GallerySection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import ClientDashboard from './components/ClientDashboard';
import AdminPanel from './components/AdminPanel';
import NavigationTutorial from './components/NavigationTutorial';
import { Lock, User as UserIcon, AlertCircle, X, Shield, ExternalLink, HelpCircle, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function StudioAppContent() {
  const { currentUser, login, loginError, saveUser, state } = useStore();
  const [activeSection, setActiveSection] = useState('inicio');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  // Registration inputs
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerBio, setRegisterBio] = useState('');
  const [registerProfileImage, setRegisterProfileImage] = useState('');
  const [registerRole, setRegisterRole] = useState<'admin' | 'client' | 'user'>('client');
  const [isRegisterAvatarUploading, setIsRegisterAvatarUploading] = useState(false);
  const [registerUploadProgress, setRegisterUploadProgress] = useState<number | null>(null);

  const registerAvatarRef = React.useRef<HTMLInputElement>(null);

  // Scroll spy to update active section in navbar automatically
  useEffect(() => {
    const handleScroll = () => {
      // Don't update spy if viewing dashboard/admin pages
      if (activeSection === 'admin' || activeSection === 'cliente') return;

      const sections = ['inicio', 'galeria', 'sobre-mi', 'contacto'];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeSection]);

  const handleNavigation = (sectionId: string) => {
    setActiveSection(sectionId);
    
    // Scroll smoothly to section if it is on the main public view
    if (['inicio', 'galeria', 'sobre-mi', 'contacto'].includes(sectionId)) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      // Reset scroll position for CMS and client portals
      window.scrollTo({ top: 0 });
    }
  };

  const uploadRegisterAvatar = async (file: File): Promise<string> => {
    setRegisterUploadProgress(0);
    return new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `/api/upload-raw?filename=${encodeURIComponent(file.name)}`, true);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setRegisterUploadProgress(percent);
        }
      };
      xhr.onload = () => {
        setRegisterUploadProgress(null);
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            if (data.url) {
              resolve(data.url);
              return;
            }
          } catch (err) {
            console.error(err);
          }
          reject(new Error('Invalid response from server'));
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      };
      xhr.onerror = () => {
        setRegisterUploadProgress(null);
        reject(new Error('Network error during upload'));
      };
      xhr.send(file);
    });
  };

  const handleRegisterAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsRegisterAvatarUploading(true);
      try {
        const url = await uploadRegisterAvatar(file);
        setRegisterProfileImage(url);
      } catch (err) {
        console.error('Error uploading avatar image', err);
        setLocalError('Error al subir la imagen de perfil.');
      } finally {
        setIsRegisterAvatarUploading(false);
      }
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!usernameInput || !passwordInput) {
      setLocalError('Por favor completa todos los campos.');
      return;
    }

    const success = login(usernameInput, passwordInput);
    if (success) {
      setIsLoginOpen(false);
      setUsernameInput('');
      setPasswordInput('');
      
      // Redirect to correct dashboard
      const freshUser = JSON.parse(sessionStorage.getItem('quinto_angulo_studio_auth_v1') || '{}');
      if (freshUser.role === 'admin') {
        handleNavigation('admin');
      } else {
        handleNavigation('inicio');
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!registerName.trim() || !registerEmail.trim() || !registerUsername.trim() || !registerPassword) {
      setLocalError('Por favor completa todos los campos obligatorios.');
      return;
    }

    // Check if username already exists
    const userExists = state.users.some(u => u.username.toLowerCase() === registerUsername.trim().toLowerCase());
    if (userExists) {
      setLocalError('El nombre de usuario ya está tomado. Elige otro.');
      return;
    }

    const newUser: User = {
      id: `u-${Date.now()}`,
      username: registerUsername.trim(),
      password: registerPassword,
      name: registerName.trim(),
      role: 'client', // Force self-registration as client role
      isActive: true,
      assignedProjectIds: [],
      email: registerEmail.trim(),
      bio: registerBio.trim(),
      profileImage: registerProfileImage
    };

    saveUser(newUser);

    // Auto-login after registration passing the newly registered user list directly to avoid async state lag
    login(newUser.username, newUser.password!, [...state.users, newUser]);
    setIsLoginOpen(false);

    // Reset fields
    setRegisterName('');
    setRegisterEmail('');
    setRegisterUsername('');
    setRegisterPassword('');
    setRegisterBio('');
    setRegisterProfileImage('');
    setRegisterRole('client');
    setAuthMode('login');

    // Go to correct portal
    if (newUser.role === 'admin') {
      handleNavigation('admin');
    } else {
      handleNavigation('inicio');
    }
  };

  const triggerQuickLogin = (user: string, pass: string) => {
    setUsernameInput(user);
    setPasswordInput(pass);
    setLocalError(null);
  };

  // Mandatorio: si no hay usuario logueado, mostrar pantalla de inicio de sesión/registro elegante a pantalla completa
  if (!currentUser) {
    const logoConfig = state.logoConfig || {
      badgeText: "5º",
      titleText: "QUINTO ÁNGULO",
      subtitleText: "STUDIO",
      logoUrl: ""
    };

    return (
      <div className="relative min-h-screen bg-black font-sans text-neutral-200 antialiased selection:bg-white selection:text-black flex flex-col lg:flex-row overflow-x-hidden overflow-y-auto">
        {/* Background Visual representation */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 filter grayscale brightness-[0.25] transition-all duration-700" 
          style={{ backgroundImage: `url(${state.portfolioBg || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=2000'})` }} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-black/95 lg:bg-gradient-to-r" />

        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-amber-500/5 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-white/5 blur-[100px] pointer-events-none" />

        {/* Brand Side (Desktop Only) */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-16 z-10 h-screen border-r border-white/5 relative">
          <div className="flex items-center gap-2.5">
            {logoConfig.logoUrl ? (
              <img 
                src={logoConfig.logoUrl} 
                alt={logoConfig.titleText} 
                className="h-8 max-w-[180px] object-contain"
              />
            ) : (
              <>
                {logoConfig.badgeText && (
                  <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-black font-sans font-black text-xs uppercase">
                    {logoConfig.badgeText}
                  </div>
                )}
                <span className="text-sm font-semibold tracking-[-0.03em] text-[#F5F5F5] font-serif italic uppercase">
                  {logoConfig.titleText}
                  {logoConfig.subtitleText && (
                    <span className="font-sans font-light not-italic opacity-50 text-[10px] tracking-[0.2em] ml-1 uppercase">
                      {logoConfig.subtitleText}
                    </span>
                  )}
                </span>
              </>
            )}
          </div>

          <div className="space-y-6 max-w-lg">
            <span className="text-[10px] font-bold tracking-[0.3em] text-amber-500 uppercase block font-mono">
              Estudio Audiovisual & Creativo
            </span>
            <h1 className="text-5xl font-black text-white uppercase tracking-tight leading-none font-sans">
              El arte de contar historias visuales
            </h1>
            <p className="text-sm text-neutral-400 font-light leading-relaxed">
              Inicia sesión o crea tu cuenta de cliente para sumergirte en nuestro portafolio de entregables, cortometrajes y material masterizado exclusivo del estudio.
            </p>
          </div>

          <div className="text-[10px] text-white/30 font-mono tracking-wider uppercase flex items-center gap-4">
            <span>&copy; 2026 Quinto Ángulo</span>
            <span className="h-3 w-px bg-white/10" />
            <span>Todos los derechos reservados</span>
          </div>
        </div>

        {/* Auth Box Container */}
        <div className="w-full lg:w-1/2 min-h-screen flex items-center justify-center p-6 sm:p-12 z-10 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md bg-[#0C0C0C]/85 backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-sm shadow-2xl relative"
          >
            {/* Logo on mobile view */}
            <div className="flex lg:hidden items-center justify-center gap-2.5 mb-8">
              {logoConfig.logoUrl ? (
                <img 
                  src={logoConfig.logoUrl} 
                  alt={logoConfig.titleText} 
                  className="h-8 max-w-[150px] object-contain"
                />
              ) : (
                <>
                  <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-black font-sans font-black text-xs uppercase">
                    {logoConfig.badgeText || "5º"}
                  </div>
                  <span className="text-xs font-semibold tracking-[-0.03em] text-[#F5F5F5] font-serif italic uppercase">
                    {logoConfig.titleText || "QUINTO ÁNGULO"}
                  </span>
                </>
              )}
            </div>

            <div className="space-y-1 mb-6 text-center lg:text-left">
              <h2 className="text-lg font-bold uppercase tracking-[0.05em] text-white font-mono">
                {authMode === 'login' ? 'Acceso Privado' : 'Registro de Cliente'}
              </h2>
              <p className="text-[11px] text-white/50">
                {authMode === 'login' 
                  ? 'Ingresa tus credenciales para acceder a la plataforma' 
                  : 'Crea tu cuenta de cliente para ver el portafolio'}
              </p>
            </div>

            {/* Selector de modo */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-white/5 border border-white/10 rounded-sm mb-6 text-[10px] font-bold tracking-wider uppercase">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setLocalError(null);
                }}
                className={`py-2 rounded-sm text-center transition-all cursor-pointer ${
                  authMode === 'login' 
                    ? 'bg-white text-black font-bold' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setLocalError(null);
                }}
                className={`py-2 rounded-sm text-center transition-all cursor-pointer ${
                  authMode === 'register' 
                    ? 'bg-white text-black font-bold' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Crear Cuenta
              </button>
            </div>

            {/* Error notifications */}
            {(loginError || localError) && (
              <div className="rounded-sm border border-red-900/50 bg-red-950/40 px-3.5 py-3 text-xs text-red-300 flex items-start gap-2 mb-6">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span className="font-medium">{loginError || localError}</span>
              </div>
            )}

            {authMode === 'login' ? (
              /* LOGIN FORM */
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-semibold">
                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Nombre de Usuario</label>
                  <div className="relative flex items-center">
                    <UserIcon size={14} className="absolute left-3 text-white/30" />
                    <input
                      type="text"
                      required
                      value={usernameInput}
                      onChange={e => setUsernameInput(e.target.value)}
                      placeholder="ej: admin o cliente1"
                      className="w-full rounded-sm border border-white/10 bg-black/60 pl-10 pr-4 py-3 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Contraseña de Acceso</label>
                  <div className="relative flex items-center">
                    <Lock size={14} className="absolute left-3 text-white/30" />
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={e => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-sm border border-white/10 bg-black/60 pl-10 pr-4 py-3 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-sm bg-white py-3 text-xs font-bold text-black uppercase tracking-[0.2em] hover:bg-neutral-200 transition-colors cursor-pointer mt-6"
                >
                  <Lock size={12} />
                  Ingresar al Portal
                </button>
              </form>
            ) : (
              /* REGISTER FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs font-semibold max-h-[55vh] overflow-y-auto pr-1">
                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Nombre Completo <span className="text-amber-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={registerName}
                    onChange={e => setRegisterName(e.target.value)}
                    placeholder="ej: Carlos Mendoza"
                    className="w-full rounded-sm border border-white/10 bg-black/60 px-4 py-3 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Correo Electrónico <span className="text-amber-500">*</span></label>
                  <input
                    type="email"
                    required
                    value={registerEmail}
                    onChange={e => setRegisterEmail(e.target.value)}
                    placeholder="ej: carlos@example.com"
                    className="w-full rounded-sm border border-white/10 bg-black/60 px-4 py-3 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Nombre de Usuario <span className="text-amber-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={registerUsername}
                    onChange={e => setRegisterUsername(e.target.value)}
                    placeholder="ej: carlosm"
                    className="w-full rounded-sm border border-white/10 bg-black/60 px-4 py-3 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Contraseña de Acceso <span className="text-amber-500">*</span></label>
                  <input
                    type="password"
                    required
                    value={registerPassword}
                    onChange={e => setRegisterPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-sm border border-white/10 bg-black/60 px-4 py-3 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Breve Descripción <span className="text-white/20 font-light">(Opcional)</span></label>
                  <textarea
                    value={registerBio}
                    onChange={e => setRegisterBio(e.target.value)}
                    placeholder="Cuéntanos brevemente sobre ti o tu marca..."
                    rows={2}
                    className="w-full rounded-sm border border-white/10 bg-black/60 px-4 py-3 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Foto de Perfil <span className="text-white/20 font-light">(Opcional)</span></label>
                  <div className="flex items-center gap-3">
                    {registerProfileImage ? (
                      <img
                        src={registerProfileImage}
                        alt="Preview Avatar"
                        className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 font-bold shrink-0">
                        {registerName ? registerName.charAt(0).toUpperCase() : '?'}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => registerAvatarRef.current?.click()}
                      disabled={isRegisterAvatarUploading}
                      className="text-[10px] font-mono tracking-wider uppercase border border-white/20 px-3 py-1.5 rounded-sm hover:bg-white hover:text-black transition-all cursor-pointer"
                    >
                      {isRegisterAvatarUploading ? 'Subiendo...' : 'Subir Foto'}
                    </button>
                    <input
                      type="file"
                      ref={registerAvatarRef}
                      onChange={handleRegisterAvatarChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-sm bg-white py-3 text-xs font-bold text-black uppercase tracking-[0.2em] hover:bg-neutral-200 transition-colors cursor-pointer mt-6"
                >
                  Registrarme y Acceder
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black font-sans text-neutral-200 antialiased selection:bg-white selection:text-black">
      
      {/* Floating Header */}
      <Navbar
        onNavigate={handleNavigation}
        activeSection={activeSection}
        onOpenLogin={() => {
          setLocalError(null);
          setIsLoginOpen(true);
        }}
      />

      {/* Main Container with smooth fade effects */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {activeSection === 'admin' ? (
            <motion.div
              key="admin-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              {/* Back button above CMS */}
              <div className="bg-black pt-20 px-4 md:px-8 max-w-7xl mx-auto flex justify-start">
                <button
                  id="btn-back-to-public-from-admin"
                  onClick={() => handleNavigation('inicio')}
                  className="flex items-center gap-1.5 text-[10px] text-white font-mono uppercase tracking-[0.15em] bg-[#111111] border border-white/10 px-4 py-2.5 rounded-sm hover:bg-white hover:text-black transition-all cursor-pointer"
                >
                  ← Volver a Vista Pública
                </button>
              </div>
              <AdminPanel />
            </motion.div>
          ) : activeSection === 'cliente' ? (
            <motion.div
              key="client-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              {/* Back button above client dashboard */}
              <div className="bg-black pt-20 px-4 md:px-8 max-w-7xl mx-auto flex justify-start">
                <button
                  id="btn-back-to-public-from-client"
                  onClick={() => handleNavigation('inicio')}
                  className="flex items-center gap-1.5 text-[10px] text-white font-mono uppercase tracking-[0.15em] bg-[#111111] border border-white/10 px-4 py-2.5 rounded-sm hover:bg-white hover:text-black transition-all cursor-pointer"
                >
                  ← Volver a Vista Pública
                </button>
              </div>
              <ClientDashboard />
            </motion.div>
          ) : (
            <motion.div
              key="public-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Public Creative Portfolio Page */}
              <HeroSection onNavigate={handleNavigation} />
              <GallerySection />
              <AboutSection />
              <ContactSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Dynamic Editorial Footer */}
      <footer className="relative z-10 bg-[#070707] border-t border-white/10 py-16 text-center text-xs text-white/40 font-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4">
            <span className="block font-black text-white tracking-[0.25em] text-sm font-sans uppercase">QUINTO ÁNGULO</span>
            <span className="hidden sm:block h-4 w-px bg-white/10" />
            <span className="block text-white/50 font-mono text-[10px] tracking-[0.2em] uppercase">Estudio Audiovisual</span>
          </div>
          <p className="max-w-md mx-auto leading-relaxed text-white/30 text-xs">
            Todo el contenido, proyectos, imágenes de fondo y descargas son editables en tiempo real desde la consola de administración segura del estudio.
          </p>
          <div className="flex flex-wrap justify-center gap-6 pt-4 text-white/60 font-semibold uppercase tracking-[0.2em] text-[9px]">
            <button id="footer-nav-inicio" onClick={() => handleNavigation('inicio')} className="hover:text-white transition-colors cursor-pointer">Inicio</button>
            <button id="footer-nav-galeria" onClick={() => handleNavigation('galeria')} className="hover:text-white transition-colors cursor-pointer">Galería</button>
            <button id="footer-nav-login" onClick={() => setIsLoginOpen(true)} className="hover:text-white text-white font-bold border-b border-white/20 pb-0.5 transition-all cursor-pointer">Acceso Control</button>
          </div>
          <p className="pt-8 text-[9px] text-white/20 font-mono tracking-widest uppercase">
            &copy; 2026 Quinto Ángulo Studio. Todos los derechos reservados.
          </p>
        </div>
      </footer>



      {/* Login Portal Drawer/Modal */}
      <AnimatePresence>
        {isLoginOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md"
            onClick={() => setIsLoginOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md overflow-hidden rounded-sm border border-white/10 bg-[#0E0E0E] p-6 md:p-8 text-neutral-200 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                id="btn-close-login"
                onClick={() => setIsLoginOpen(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-white/5 border border-white/10 text-white/80">
                  <Lock size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-[0.1em] uppercase text-white font-mono">
                    Iniciar Sesión
                  </h3>
                  <p className="text-[10px] text-white/40 font-sans">
                    Acceso a CMS o entregas privadas de clientes
                  </p>
                </div>
              </div>

              {/* Error messages */}
              {(loginError || localError) && (
                <div className="rounded-sm border border-red-900/50 bg-red-950/40 px-3.5 py-3 text-xs text-red-300 flex items-start gap-2 mb-4">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{loginError || localError}</span>
                </div>
              )}

              {/* Login Form */}
              <form id="login-auth-form" onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-semibold">
                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Nombre de Usuario</label>
                  <div className="relative flex items-center">
                    <UserIcon size={14} className="absolute left-3 text-white/30" />
                    <input
                      type="text"
                      required
                      value={usernameInput}
                      onChange={e => setUsernameInput(e.target.value)}
                      placeholder="ej: admin o cliente1"
                      className="w-full rounded-sm border border-white/10 bg-black/60 pl-10 pr-4 py-3.5 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-white/40 font-mono uppercase tracking-[0.15em] text-[9px]">Contraseña de Acceso</label>
                  <div className="relative flex items-center">
                    <Lock size={14} className="absolute left-3 text-white/30" />
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={e => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-sm border border-white/10 bg-black/60 pl-10 pr-4 py-3.5 text-xs text-white placeholder-white/20 focus:border-white/30 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  id="btn-login-submit"
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-sm bg-white py-3.5 text-xs font-bold text-black uppercase tracking-[0.2em] hover:bg-neutral-200 transition-colors cursor-pointer"
                >
                  Ingresar al Portal
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <NavigationTutorial />

    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StudioAppContent />
    </StoreProvider>
  );
}
