import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ChevronRight, ChevronLeft, Sparkles, Navigation, 
  FolderGit2, Image as ImageIcon, Video, Lock, HelpCircle, 
  CheckCircle2, Mail, Compass
} from 'lucide-react';
import { useStore } from '../lib/store';

export default function NavigationTutorial() {
  const { state } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const tutorialVersion = state.tutorialVersion || 1;
  const storageKey = `quinto_angulo_tutorial_v${tutorialVersion}`;

  useEffect(() => {
    // Only show if tutorial is enabled globally and not completed by the user yet
    if (state.enableTutorial !== false) {
      const isCompleted = localStorage.getItem(storageKey);
      if (!isCompleted) {
        setIsOpen(true);
      }
    }
  }, [state.enableTutorial, tutorialVersion]);

  // If tutorial is explicitly closed or skipped
  const handleClose = (dontShowAgain = false) => {
    setIsOpen(false);
    if (dontShowAgain) {
      localStorage.setItem(storageKey, 'completed');
    }
  };

  const steps = [
    {
      title: "BIENVENIDO A QUINTO ÁNGULO",
      subtitle: "Perspectiva Cinematográfica Singular",
      icon: <Sparkles className="text-amber-500 w-8 h-8" />,
      content: (
        <p className="text-sm text-neutral-300 leading-relaxed font-light">
          Estás ingresando a <strong className="text-white">Quinto Ángulo</strong>, un estudio creativo & audiovisual de vanguardia. Diseñamos este espacio interactivo para que puedas sumergirte en nuestras narrativas visuales de alta gama. Tómate un minuto para conocer cómo sacarle el máximo provecho.
        </p>
      )
    },
    {
      title: "EXPLORA EL PORTAFOLIO",
      subtitle: "Proyectos y Casos de Estudio Reales",
      icon: <FolderGit2 className="text-amber-500 w-8 h-8" />,
      content: (
        <div className="space-y-3 text-sm text-neutral-300 leading-relaxed font-light">
          <p>
            Nuestros proyectos principales están organizados en una grilla interactiva. Al hacer clic sobre cualquier proyecto podrás:
          </p>
          <ul className="space-y-2 pl-4 list-disc text-xs text-neutral-400">
            <li>Leer el concepto creativo y detalles técnicos.</li>
            <li>Acceder a <strong className="text-white">múltiples clips o episodios de video</strong> directamente jugables desde nuestro reproductor integrado.</li>
            <li>Descargar recursos y dossieres de marca autorizados para su descarga.</li>
          </ul>
        </div>
      )
    },
    {
      title: "GALERÍAS DE ARTE INTERACTIVAS",
      subtitle: "Luz, Retratos y Fotografía de Autor",
      icon: <ImageIcon className="text-amber-500 w-8 h-8" />,
      content: (
        <div className="space-y-3 text-sm text-neutral-300 leading-relaxed font-light">
          <p>
            En la sección de <strong className="text-white">Galería de Arte</strong> encontrarás nuestros álbumes fotográficos temáticos (Retratos, Detrás de Cámaras, Conceptual, etc.).
          </p>
          <ul className="space-y-2 pl-4 list-disc text-xs text-neutral-400">
            <li>Haz clic en cualquier portada de álbum para abrir la sub-galería de fotos.</li>
            <li>Haz clic en cualquier imagen para abrir el <strong className="text-amber-500">visor cinematográfico mejorado</strong>, donde podrás navegar libremente usando las flechas de tu teclado o botones táctiles.</li>
            <li>Descarga copias digitales originales en alta fidelidad.</li>
          </ul>
        </div>
      )
    },
    {
      title: "ÁREA DE CLIENTES Y CONTROL DE ENTREGAS",
      subtitle: "Compartir y Descargar Archivos Privados",
      icon: <Lock className="text-amber-500 w-8 h-8" />,
      content: (
        <div className="space-y-3 text-sm text-neutral-300 leading-relaxed font-light">
          <p>
            ¿Eres un cliente activo de nuestro estudio? 
          </p>
          <ul className="space-y-2 pl-4 list-disc text-xs text-neutral-400">
            <li>Haz clic en <strong className="text-white">Acceso Clientes</strong> o <strong className="text-white">Iniciar Sesión</strong> en el menú.</li>
            <li>Si no tienes una cuenta, regístrate inmediatamente desde el portal para que un administrador te asigne tus proyectos.</li>
            <li>Una vez adentro, dispondrás de un panel personalizado donde podrás ver tus videos exclusivos en alta definición, descargar archivos pesados comprimidos o PSDs editables, y monitorizar tus descargas.</li>
          </ul>
        </div>
      )
    },
    {
      title: "DIRECCIÓN DE CONTACTO",
      subtitle: "Conectemos y Hagamos Realidad tu Proyecto",
      icon: <Mail className="text-amber-500 w-8 h-8" />,
      content: (
        <p className="text-sm text-neutral-300 leading-relaxed font-light">
          Al final de la página encontrarás todos los canales de comunicación de Camilo Torrijos. Puedes enviar un correo directo, marcar telefónicamente o unirte a nuestras redes sociales activas (Instagram, TikTok) para ver avances diarios sobre rodajes y sesiones fotográficas en vivo.
        </p>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose(true);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
        {/* Cinematic Tutorial Card */}
        <motion.div
          id="navigation-tutorial-modal"
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="relative w-full max-w-xl overflow-hidden rounded-sm border border-neutral-800 bg-[#0A0A0A] p-6 md:p-8 text-neutral-200 shadow-[0_0_50px_rgba(245,158,11,0.07)]"
        >
          {/* Header X Close */}
          <button
            id="btn-close-tutorial-top"
            onClick={() => handleClose(false)}
            className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors cursor-pointer"
            title="Cerrar tutorial temporalmente"
          >
            <X size={18} />
          </button>

          {/* Stepper progress indicator */}
          <div className="flex gap-1.5 mb-8">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  idx === currentStep ? 'bg-amber-500' : idx < currentStep ? 'bg-amber-500/30' : 'bg-neutral-800'
                }`}
              />
            ))}
          </div>

          {/* Main content body with step animations */}
          <div className="min-h-[220px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {/* Icon & Category label */}
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-sm bg-neutral-900 border border-neutral-800">
                    {steps[currentStep].icon}
                  </div>
                  <div>
                    <span className="text-[9px] font-mono tracking-[0.3em] text-amber-500 font-bold uppercase block">
                      Guía del Usuario ({currentStep + 1} de {steps.length})
                    </span>
                    <h4 className="text-base md:text-lg font-bold text-white tracking-tight uppercase font-serif italic mt-0.5">
                      {steps[currentStep].title}
                    </h4>
                  </div>
                </div>

                <div className="border-t border-neutral-900/60 pt-3">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-neutral-500 mb-2">
                    {steps[currentStep].subtitle}
                  </p>
                  {steps[currentStep].content}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Actions Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-4 border-t border-neutral-900">
              <button
                id="btn-skip-tutorial"
                onClick={() => handleClose(true)}
                className="text-[10px] uppercase tracking-widest text-neutral-500 hover:text-white transition-colors cursor-pointer font-bold order-3 sm:order-1"
              >
                No volver a mostrar
              </button>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end order-1 sm:order-2">
                {currentStep > 0 && (
                  <button
                    id="btn-tutorial-prev"
                    onClick={handlePrev}
                    className="flex items-center gap-1 px-3 py-2 rounded-sm border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 text-xs font-semibold uppercase tracking-wider text-neutral-300 transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={14} /> Atrás
                  </button>
                )}

                <button
                  id="btn-tutorial-next"
                  onClick={handleNext}
                  className="flex items-center gap-1 px-4 py-2 rounded-sm bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {currentStep === steps.length - 1 ? (
                    <>Comenzar <CheckCircle2 size={14} className="ml-1" /></>
                  ) : (
                    <>Siguiente <ChevronRight size={14} /></>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
