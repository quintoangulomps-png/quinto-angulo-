import { useStore } from '../lib/store';
import { Camera, Film, Video, Layers, Sparkles, Sliders } from 'lucide-react';
import { motion } from 'motion/react';

const iconMap: Record<string, any> = {
  Camera: Camera,
  Film: Film,
  Video: Video,
  Layers: Layers,
  Sparkles: Sparkles,
  Sliders: Sliders
};

export default function AboutSection() {
  const { state } = useStore();
  const { about, portfolioBg } = state;

  return (
    <section
      id="sobre-mi"
      className="relative py-24 bg-[#0A0A0A] border-t border-white/5 overflow-hidden"
    >
      {/* Dynamic Backstage Background Photo */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <img
          src={portfolioBg || "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1600"}
          alt="Backstage Background"
          className="w-full h-full object-cover filter grayscale blur-[1px]"
        />
        {/* Soft dark vignettes to ensure pristine readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          
          {/* Column 1: Portrait */}
          <motion.div 
            className="lg:col-span-5 relative"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative aspect-[4/5] rounded-sm overflow-hidden border border-white/5 group shadow-2xl">
              <img
                src={about.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800"}
                alt={about.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {/* Subtle line overlay */}
              <div className="absolute inset-0 border border-white/10 rounded-sm m-3 pointer-events-none" />
              
              {/* Bottom tag overlay */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-sm bg-black/85 backdrop-blur-md border border-white/10 text-center">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/60 font-semibold">{about.title}</p>
                <p className="text-white font-black text-sm uppercase tracking-wider mt-0.5">{about.name}</p>
              </div>
            </div>

            {/* Cinematic camera lens background graphic */}
            <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full border border-white/5 flex items-center justify-center -z-10 animate-spin-[60s] pointer-events-none">
              <div className="h-28 w-28 rounded-full border border-dashed border-white/5" />
            </div>
          </motion.div>

          {/* Column 2: Story and History */}
          <motion.div 
            className="lg:col-span-7 space-y-8"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="space-y-4">
              <span className="text-[10px] font-semibold tracking-[0.4em] text-white/40 uppercase block font-mono">
                Detrás de Cámara
              </span>
              <h2 className="text-4xl sm:text-6xl font-light italic text-[#F5F5F5] tracking-tight font-serif uppercase leading-none">
                Nuestra <span className="not-italic font-sans font-black tracking-tighter text-white">FILOSOFÍA</span>
              </h2>
            </div>

            <div className="space-y-6 text-sm text-white/50 leading-relaxed font-light">
              {/* Bio block */}
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 font-mono mb-1.5">Acerca de Mí</h4>
                <p className="italic text-white/70 border-l border-white/20 pl-4 py-1 font-serif text-sm">
                  "{about.bio}"
                </p>
              </div>

              {/* Experience */}
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 font-mono mb-1.5">Trayectoria & Experiencia</h4>
                <p className="text-white/60 leading-relaxed font-light">{about.experience}</p>
              </div>

              {/* Studio History */}
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5F5F5]/40 font-mono mb-1.5">Origen de Quinto Ángulo</h4>
                <p className="text-white/60 leading-relaxed font-light">{about.history}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Services / Capabilities Section */}
        <div className="mt-24 pt-16 border-t border-white/5">
          <motion.div 
            className="text-center mb-16 space-y-3"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-[10px] font-semibold tracking-[0.4em] text-[#F5F5F5]/40 uppercase block font-mono">Especialidades</span>
            <h3 className="text-3xl sm:text-4xl font-light italic text-[#F5F5F5] tracking-tight font-serif uppercase">
              Servicios <span className="not-italic font-sans font-black tracking-tighter text-white">PROFESIONALES</span>
            </h3>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {about.services.map((service, index) => {
              const ServiceIcon = iconMap[service.icon] || Video;
              return (
                <motion.div
                  id={`service-card-${service.id}`}
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="rounded-sm border border-white/5 bg-white/[0.01] p-6 hover:border-white/10 hover:bg-white/[0.03] transition-all duration-300 group"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-white/5 text-white/80 border border-white/10 group-hover:bg-white group-hover:text-black transition-all duration-300 mb-5">
                    <ServiceIcon size={18} />
                  </div>
                  <h4 className="text-base font-bold text-white uppercase tracking-tight group-hover:opacity-85 transition-opacity mb-2">
                    {service.title}
                  </h4>
                  <p className="text-xs text-white/50 leading-relaxed font-light">
                    {service.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
