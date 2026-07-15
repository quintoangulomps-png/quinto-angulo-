import React, { useState } from 'react';
import { Mail, Instagram, Youtube, Linkedin, Facebook, Copy, Check, ExternalLink } from 'lucide-react';
import { useStore } from '../lib/store';
import { motion } from 'motion/react';

const socialIcons: Record<string, any> = {
  instagram: Instagram,
  youtube: Youtube,
  linkedin: Linkedin,
  facebook: Facebook,
  tiktok: ({ className, size }: { className?: string; size?: number }) => (
    <span className={`${className} font-bold`} style={{ fontSize: size ? size * 0.75 : 12 }}>
      🎵
    </span>
  ),
  vimeo: ({ className, size }: { className?: string; size?: number }) => (
    <span className={`${className} font-black tracking-tighter`} style={{ fontSize: size ? size * 0.85 : 12 }}>
      V
    </span>
  ),
  twitter: ({ className, size }: { className?: string; size?: number }) => (
    <span className={`${className} font-black`} style={{ fontSize: size ? size * 0.85 : 12 }}>
      𝕏
    </span>
  )
};

export default function ContactSection() {
  const { state } = useStore();
  const { contact } = state;
  const [copiedEmail, setCopiedEmail] = useState(false);

  const emailToUse = (contact.email && contact.email.trim() !== '') ? contact.email : 'quintoangulomps@gmail.com';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <section
      id="contacto"
      className="relative py-24 bg-[#0A0A0A] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div 
          className="text-center space-y-3 mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-[10px] font-semibold tracking-[0.4em] text-white/40 uppercase block font-mono">
            Hagamos Sinergia
          </span>
          <h2 className="text-4xl sm:text-6xl font-light italic text-[#F5F5F5] tracking-tight font-serif uppercase">
            Contáctanos
          </h2>
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-white/50 font-light leading-relaxed">
            ¿Tienes una idea, un guión o una marca que necesita elevar su propuesta visual? Conversemos para crear algo extraordinario.
          </p>
        </motion.div>

        {/* Info & Action Buttons Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          
          {/* Column 1: Info & Socials */}
          <motion.div 
            className="lg:col-span-5 flex flex-col justify-between space-y-8"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="space-y-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F5F5] font-mono mb-6">
                Información de Contacto
              </h3>
              
              <div className="space-y-4">
                {/* Email Display Card */}
                <div className="flex items-start gap-4 p-4 rounded-sm border border-white/10 bg-white/[0.01]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-white/5 text-white/80 border border-white/10">
                    <Mail size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] font-mono text-white/40 uppercase tracking-[0.1em] mb-0.5">
                      Correo de Contacto
                    </span>
                    <span className="text-sm font-semibold text-white break-all select-all block">
                      {emailToUse}
                    </span>
                  </div>
                </div>

                {/* Location / Note */}
                <div className="text-xs text-white/40 font-light leading-relaxed p-4 border border-white/5 rounded-sm bg-black/20">
                  <span className="block font-mono text-[9px] uppercase tracking-[0.1em] text-amber-400 mb-1">
                    Atención Directa
                  </span>
                  Hola, soy <strong className="text-white font-medium">Camilo Torrijos</strong>. Recibo y respondo cada mensaje de manera personal para asegurar una propuesta de producción a la altura de tu visión.
                </div>
              </div>
            </div>

            {/* Social Grid */}
            <div className="pt-6 border-t border-white/5">
              <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 font-mono mb-4">
                Redes Sociales
              </h4>
              <div className="flex flex-wrap gap-2">
                {contact.socials.map(social => {
                  const Icon = socialIcons[social.platform] || Instagram;
                  return (
                    <a
                      id={`social-link-${social.platform}`}
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/10 bg-white/5 text-white/60 hover:text-black hover:bg-white transition-all cursor-pointer"
                      title={social.platform}
                    >
                      <Icon size={15} />
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Column 2: Minimal Mailto Action Card */}
          <motion.div 
            className="lg:col-span-7 bg-white/[0.01] border border-white/5 p-6 md:p-8 rounded-sm flex flex-col justify-between relative overflow-hidden"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.01] rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
            
            <div className="space-y-6 relative z-10">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F5F5] font-mono">
                Redactar Mensaje
              </h3>
              
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed">
                  Para tu comodidad y seguridad, te invitamos a escribirnos de forma libre. No utilizamos plantillas de texto preestablecidas ni formularios rígidos: cuéntanos exactamente lo que tienes en mente directamente en tu aplicación de correo.
                </p>
                <p className="text-xs text-white/45 font-light leading-relaxed">
                  Al hacer clic en el botón de abajo, se abrirá tu gestor de correo predeterminado (como Gmail, Outlook o Mail en tu dispositivo) listo para escribir tu mensaje.
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-8 border-t border-white/5 relative z-10 mt-8">
              {/* Primary Mailto Action Button */}
              <a
                id="btn-mailto-direct"
                href={`mailto:${emailToUse}?subject=Contacto%20Quinto%20%C3%81ngulo`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-3 rounded-sm bg-white text-black px-6 py-4 text-xs font-black uppercase tracking-[0.2em] hover:bg-neutral-200 transition-colors cursor-pointer text-center"
              >
                <Mail size={14} /> Redactar Correo Manualmente
              </a>

              {/* Quick Copy to Clipboard Alternative */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3.5 bg-black/40 border border-white/10 rounded-sm gap-3">
                <div className="min-w-0">
                  <span className="block text-[8px] font-mono text-white/40 uppercase tracking-[0.1em] mb-0.5">
                    ¿Prefieres usar correo web como Gmail o Outlook?
                  </span>
                  <span className="text-xs font-mono font-bold text-white select-all break-all block">
                    {emailToUse}
                  </span>
                </div>
                
                <button
                  type="button"
                  onClick={() => copyToClipboard(emailToUse)}
                  className="shrink-0 flex items-center justify-center gap-1.5 rounded-sm border border-white/10 hover:border-white/20 hover:bg-white/5 text-amber-400 hover:text-amber-300 px-4 py-2 font-mono uppercase tracking-wider text-[10px] cursor-pointer transition-all"
                >
                  {copiedEmail ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {copiedEmail ? '¡Copiado!' : 'Copiar Dirección'}
                </button>
              </div>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
