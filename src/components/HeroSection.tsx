import { Play, ArrowRight, Video, Image as ImageIcon } from 'lucide-react';
import { useStore } from '../lib/store';
import { motion } from 'motion/react';

const getPlayableVideoUrl = (url: string) => {
  return url || '';
};

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
}

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const { state } = useStore();
  const { hero } = state;

  const parseVideoUrl = (url: string) => {
    if (!url) return null;
    
    // YouTube
    const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/)|youtu\.be\/)([^"&?\/\s]{11})/;
    const ytMatch = url.match(ytRegex);
    if (ytMatch && ytMatch[1]) {
      const videoId = ytMatch[1];
      return {
        type: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&enablejsapi=1`
      };
    }

    // Vimeo
    const vimeoRegex = /(?:vimeo\.com\/|player\.vimeo\.com\/video\/)([0-9]+)/;
    const vimeoMatch = url.match(vimeoRegex);
    if (vimeoMatch && vimeoMatch[1]) {
      const videoId = vimeoMatch[1];
      return {
        type: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${videoId}?autoplay=1&muted=1&loop=1&background=1`
      };
    }

    return {
      type: 'direct',
      embedUrl: getPlayableVideoUrl(url)
    };
  };

  const parsedVideo = parseVideoUrl(hero.mediaUrl);

  return (
    <section
      id="inicio"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0A0A0A]"
    >
      {/* Media Background */}
      <div className="absolute inset-0 z-0">
        {(hero.mediaType === 'video' || (hero.mediaUrl && (hero.mediaUrl.startsWith('data:video/') || hero.mediaUrl.includes('youtube.com') || hero.mediaUrl.includes('youtu.be') || hero.mediaUrl.includes('vimeo.com') || hero.mediaUrl.endsWith('.mp4') || hero.mediaUrl.endsWith('.webm') || hero.mediaUrl.endsWith('.mov')))) && hero.mediaUrl && parsedVideo ? (
          <div className="absolute inset-0 w-full h-full scale-105 pointer-events-none overflow-hidden">
            {parsedVideo.type === 'youtube' || parsedVideo.type === 'vimeo' ? (
              <iframe
                className="w-full h-full object-cover opacity-60"
                src={parsedVideo.embedUrl}
                allow="autoplay; encrypted-media"
                title="Hero Background Video"
              />
            ) : (
              <video
                key={hero.mediaUrl}
                src={parsedVideo.embedUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover opacity-60"
              />
            )}
          </div>
        ) : (
          <img
            src={hero.mediaUrl || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1600"}
            alt="Quinto Ángulo Hero Background"
            className="w-full h-full object-cover opacity-30"
          />
        )}
        
        {/* Editorial Grid overlay lines */}
        <div className="absolute inset-0 opacity-20 z-10 pointer-events-none">
          <div className="grid grid-cols-4 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="border-r border-white/10"></div>
            <div className="border-r border-white/10"></div>
            <div className="border-r border-white/10"></div>
            <div></div>
          </div>
        </div>

        {/* Cinematic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/80 z-10" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent to-[#0A0A0A]/90 z-10" />
      </div>

      {/* Content */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          {/* Subtitle / Category Badge */}
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.5em] mb-4 font-semibold text-white/60">
            {hero.subtitle}
          </span>

          {/* Elegant Editorial Title with serif/sans-serif pairing */}
          <h1 className="text-5xl sm:text-7xl md:text-9xl font-light italic leading-none mb-8 font-serif text-[#F5F5F5]">
            {hero.title.split(' ')[0]}
            {hero.title.split(' ')[1] && (
              <span className="block not-italic font-sans font-black tracking-tighter text-6xl sm:text-8xl md:text-9xl text-white mt-1">
                {hero.title.split(' ').slice(1).join(' ')}
              </span>
            )}
          </h1>

          {/* Description */}
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-white/50 font-light leading-relaxed mb-10">
            {hero.description}
          </p>

          {/* Call to Actions - Monochromatic Editorial Button Style */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="hero-primary-btn"
              onClick={() => onNavigate('sobre-mi')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-sm bg-white text-black font-bold text-xs uppercase tracking-[0.2em] px-8 py-4 transition-all hover:bg-neutral-200 cursor-pointer"
            >
              {hero.primaryBtnText === 'Explorar Portafolio' ? 'Sobre mí' : hero.primaryBtnText}
              <ArrowRight size={14} />
            </button>
            <button
              id="hero-secondary-btn"
              onClick={() => onNavigate('contacto')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-sm border border-white/20 text-white font-bold text-xs uppercase tracking-[0.2em] px-8 py-4 transition-all hover:bg-white/10 cursor-pointer"
            >
              Contactar
            </button>
          </div>
        </motion.div>
      </div>

      {/* Decorative side margins indicators */}
      <div className="hidden lg:flex absolute left-8 bottom-12 items-center gap-4 z-20 text-[9px] uppercase tracking-[0.2em] text-white/40 font-mono">
        <span className="text-white/60">01</span>
        <span className="h-[1px] w-12 bg-white/10" />
        <span>BOGOTÁ - COLOMBIA</span>
      </div>
      
      {/* Scroll Indicator Float */}
      <div className="hidden lg:flex absolute bottom-12 right-8 z-20 flex flex-col items-center gap-4">
        <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-white/40 to-transparent"></div>
        <span className="text-[8px] uppercase tracking-[0.3em] text-white/40 rotate-90 translate-y-4">Scroll</span>
      </div>
    </section>
  );
}
