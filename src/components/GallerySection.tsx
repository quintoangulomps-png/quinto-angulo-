import React, { useState, useEffect } from 'react';
import { Tag, Plus, X, ChevronRight, ChevronLeft, Image as ImageIcon, Download, ArrowLeft } from 'lucide-react';
import { useStore } from '../lib/store';
import { GalleryItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function GallerySection() {
  const { state, currentUser, trackDownload } = useStore();
  const { gallery, galleryCategories, galleryCategoryConfigs } = state;
  const [activeAlbum, setActiveAlbum] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Filter gallery items based on active album
  const filteredGallery = activeAlbum
    ? gallery.filter(item => item.category === activeAlbum)
    : gallery;

  // Add keyboard listeners for navigation and exit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) {
        if (e.key === 'Escape') {
          setLightboxIndex(null);
        } else if (e.key === 'ArrowLeft') {
          setLightboxIndex(prev => {
            if (prev === null) return null;
            return prev === 0 ? filteredGallery.length - 1 : prev - 1;
          });
        } else if (e.key === 'ArrowRight') {
          setLightboxIndex(prev => {
            if (prev === null) return null;
            return (prev + 1) % filteredGallery.length;
          });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredGallery.length]);

  // Group gallery items by category (each unique category is an album)
  const albums = Array.from(new Set(gallery.map(item => item.category))).map(categoryName => {
    const categoryItems = gallery.filter(item => item.category === categoryName);
    return {
      name: categoryName,
      count: categoryItems.length,
      coverUrl: categoryItems[0]?.url || "https://images.unsplash.com/photo-1542204172-e7052809a86e?auto=format&fit=crop&q=80&w=800"
    };
  });

  const openLightbox = (id: string) => {
    const index = filteredGallery.findIndex(item => item.id === id);
    if (index >= 0) {
      setLightboxIndex(index);
    }
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % filteredGallery.length);
    }
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex(
        lightboxIndex === 0 ? filteredGallery.length - 1 : lightboxIndex - 1
      );
    }
  };

  const downloadImage = (url: string, title: string, category?: string) => {
    try {
      const filename = `${title.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'imagen'}.jpg`;
      
      // Track user download if logged in
      if (currentUser && category) {
        trackDownload(currentUser.id, title, category);
      }

      if (url.startsWith('data:')) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        fetch(url)
          .then(response => response.blob())
          .then(blob => {
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
          })
          .catch(() => {
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          });
      }
    } catch (err) {
      console.error('Error downloading image', err);
    }
  };

  const currentLightboxItem: GalleryItem | null =
    lightboxIndex !== null ? filteredGallery[lightboxIndex] : null;

  return (
    <section
      id="galeria"
      className="relative py-24 bg-neutral-950 border-t border-neutral-900"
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
            Instantes Únicos
          </span>
          <h2 className="text-4xl sm:text-6xl font-light italic text-[#F5F5F5] tracking-tight font-serif uppercase">
            Galería <span className="not-italic font-sans font-black tracking-tighter text-white">DE ARTE</span>
          </h2>
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-white/50 font-light leading-relaxed">
            Capturas estéticas de luz, color y expresión. Cada pieza es una búsqueda por congelar la emoción humana o la composición perfecta.
          </p>
        </motion.div>

        {/* Albums Grid View / Detail View */}
        {activeAlbum === null ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {albums.map((album, index) => (
              <motion.div
                id={`album-cover-${album.name}`}
                key={album.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                onClick={() => {
                  setActiveAlbum(album.name);
                }}
                className="group relative aspect-[4/3] rounded-sm overflow-hidden border border-white/10 bg-neutral-900 cursor-pointer shadow-lg hover:border-amber-500/50 transition-all duration-300"
              >
                {/* Cover Image */}
                <img
                  src={album.coverUrl}
                  alt={album.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                
                {/* Black Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent group-hover:from-black/95 transition-all duration-300" />
                
                {/* Content Overlay */}
                <div className="absolute inset-0 flex flex-col justify-end p-6 z-10">
                  <span className="text-[9px] font-mono tracking-[0.25em] text-amber-500 uppercase font-bold mb-1">
                    Álbum / Sub-Galería
                  </span>
                  <h3 className="text-2xl font-light font-serif text-[#F5F5F5] italic tracking-tight group-hover:text-white transition-colors uppercase">
                    {album.name}
                  </h3>
                  {(() => {
                    const albumConfig = (galleryCategoryConfigs || []).find(c => c.name === album.name);
                    if (albumConfig && albumConfig.showDate && albumConfig.date) {
                      return (
                        <p className="text-[10px] font-mono text-amber-500/80 tracking-widest uppercase mt-1">
                          {albumConfig.date}
                        </p>
                      );
                    }
                    return null;
                  })()}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10 text-white/50 text-[10px] font-mono uppercase tracking-wider">
                    <span>{album.count} {album.count === 1 ? 'Fotografía' : 'Fotografías'}</span>
                    <span className="group-hover:text-amber-500 group-hover:translate-x-1 transition-all duration-300">
                      Abrir Álbum →
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}

            {albums.length === 0 && (
              <div className="col-span-full text-center py-20 border border-dashed border-neutral-900 rounded-2xl">
                <ImageIcon size={48} className="text-neutral-700 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-neutral-400">Galería vacía</h3>
                <p className="text-xs text-neutral-600 mt-1">Sube fotografías desde el panel de administración.</p>
              </div>
            )}
          </div>
        ) : (
          /* Album Detail Grid View */
          <div className="space-y-8">
            {/* Back header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div className="flex items-center gap-4">
                <button
                  id="btn-back-to-albums"
                  onClick={() => setActiveAlbum(null)}
                  className="flex items-center gap-2 px-4 py-2 rounded bg-neutral-900 border border-white/10 text-white/80 hover:text-white hover:bg-neutral-800 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
                >
                  ← Salir de la Galería / Volver
                </button>
                <div>
                  <h3 className="text-xl sm:text-2xl font-light font-serif italic text-white uppercase tracking-tight">
                    {activeAlbum}
                  </h3>
                  {(() => {
                    const activeConfig = (galleryCategoryConfigs || []).find(c => c.name === activeAlbum);
                    if (activeConfig && activeConfig.showDate && activeConfig.date) {
                      return (
                        <p className="text-[10px] font-mono text-amber-500/80 tracking-widest uppercase mt-1">
                          Fecha: {activeConfig.date}
                        </p>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
              <span className="text-xs text-white/40 font-mono tracking-widest uppercase">
                {filteredGallery.length} {filteredGallery.length === 1 ? 'IMAGEN' : 'IMÁGENES'} EN ESTE ÁLBUM
              </span>
            </div>

            {/* Grid Items */}
            <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              <AnimatePresence mode="popLayout">
                {filteredGallery.map((item, index) => (
                  <motion.div
                    id={`gallery-item-${item.id}`}
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4 }}
                    className="break-inside-avoid relative overflow-hidden rounded-sm border border-white/5 bg-white/[0.01] hover:border-white/15 hover:bg-white/[0.03] group flex flex-col cursor-pointer"
                    onClick={() => openLightbox(item.id)}
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={item.url}
                        alt={item.title}
                        className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    
                    {/* Action Card footer - Always visible for touch/mobile compliance */}
                    <div className="bg-[#121212]/95 border-t border-white/5 p-3 flex items-center justify-between gap-2 z-10">
                      <div className="truncate min-w-0">
                        <p className="text-[10px] font-semibold text-[#F5F5F5] truncate">{item.title}</p>
                        <p className="text-[8px] font-mono text-white/40 uppercase tracking-widest mt-0.5">{item.category}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadImage(item.url, item.title, item.category);
                        }}
                        className="flex items-center gap-1.5 shrink-0 rounded bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-neutral-950 font-bold px-2 py-1 text-[9px] transition-colors cursor-pointer"
                        title="Descargar Foto"
                      >
                        <Download size={10} />
                        <span>Descargar</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredGallery.length === 0 && (
              <div className="text-center py-20 border border-dashed border-neutral-900 rounded-2xl">
                <ImageIcon size={48} className="text-neutral-700 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-neutral-400">Sin imágenes</h3>
                <p className="text-xs text-neutral-600 mt-1">Este álbum aún no tiene imágenes.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox Overlay */}
      <AnimatePresence>
        {currentLightboxItem && (
          <div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md p-4"
            onClick={() => setLightboxIndex(null)}
          >
            {/* Control bar */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-neutral-400 text-xs z-20">
              <div>
                <p className="font-semibold text-white uppercase text-sm tracking-tight font-serif italic">{currentLightboxItem.title}</p>
                <p className="text-[10px] text-white/40 font-mono tracking-wider uppercase mt-0.5">{currentLightboxItem.category}</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Download Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    downloadImage(currentLightboxItem.url, currentLightboxItem.title, currentLightboxItem.category);
                  }}
                  className="flex items-center gap-1.5 rounded bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-3 py-1.5 text-xs transition-colors cursor-pointer"
                >
                  <Download size={14} />
                  <span>Descargar</span>
                </button>

                {/* Volver a la galería Button */}
                <button
                  id="btn-close-gallery-lightbox-back"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(null);
                  }}
                  className="flex items-center gap-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-white/10 px-3 py-1.5 text-white transition-colors text-xs font-semibold cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Volver a la galería</span>
                </button>

                {/* Cerrar (X) Button */}
                <button
                  id="btn-close-gallery-lightbox"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(null);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-white transition-colors cursor-pointer"
                  title="Cerrar (X)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Left Button */}
            <button
              id="btn-prev-slide"
              onClick={prevSlide}
              className="absolute left-4 md:left-8 z-10 rounded-sm bg-black/80 p-3 text-white/60 hover:text-white hover:bg-neutral-900 border border-white/10"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Image display */}
            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="relative max-w-full max-h-[75vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={currentLightboxItem.url}
                alt={currentLightboxItem.title}
                className="max-w-full max-h-[75vh] rounded-sm shadow-2xl object-contain border border-white/10"
              />
            </motion.div>

            {/* Right Button */}
            <button
              id="btn-next-slide"
              onClick={nextSlide}
              className="absolute right-4 md:right-8 z-10 rounded-sm bg-black/80 p-3 text-white/60 hover:text-white hover:bg-neutral-900 border border-white/10"
            >
              <ChevronRight size={24} />
            </button>

            {/* Bottom count */}
            <div className="absolute bottom-6 text-[10px] font-mono tracking-widest text-white/40">
              {lightboxIndex !== null ? lightboxIndex + 1 : 0} / {filteredGallery.length}
            </div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
