import React, { useState } from 'react';
import { Calendar, Tag, FileText, Download, LogOut, CheckCircle, Clock, Image as ImageIcon, Lock, ShieldAlert, X, Eye } from 'lucide-react';
import { useStore } from '../lib/store';
import { Project, ProjectFile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function ClientDashboard() {
  const { state, currentUser, logout, trackDownload } = useStore();
  const { projects } = state;
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  const [downloadLogs, setDownloadLogs] = useState<Array<{ id: string; fileName: string; time: string }>>([]);

  if (!currentUser || (currentUser.role !== 'client' && currentUser.role !== 'user' && currentUser.role !== 'admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 p-4">
        <div className="max-w-md w-full rounded-2xl border border-red-500/10 bg-neutral-900 p-8 text-center text-neutral-300">
          <ShieldAlert size={48} className="text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white">Acceso Denegado</h3>
          <p className="text-xs text-neutral-400 mt-2">Por favor inicia sesión con una cuenta de cliente válida.</p>
        </div>
      </div>
    );
  }

  // Find projects assigned to this client
  const clientProjects = projects.filter(
    p => currentUser.assignedProjectIds.includes(p.id)
  );

  // Extract all files from assigned projects
  const clientFiles = clientProjects.flatMap(p => 
    p.files.map(f => ({ ...f, projectTitle: p.title }))
  );

  const startSimulatedDownload = (file: ProjectFile & { projectTitle: string }) => {
    if (downloadProgress[file.id] !== undefined) return;

    // Start progress loop
    setDownloadProgress(prev => ({ ...prev, [file.id]: 0 }));
    
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        const current = prev[file.id] || 0;
        if (current >= 100) {
          clearInterval(interval);
          
          // Complete and trigger file save
          setTimeout(() => {
            // Log download
            setDownloadLogs(logs => [
              {
                id: `log-${Date.now()}`,
                fileName: file.name,
                time: new Date().toLocaleTimeString()
              },
              ...logs
            ]);

            // Track user download in the store for Admin Panel
            if (currentUser) {
              trackDownload(currentUser.id, file.name, file.projectTitle);
            }

            // Save actual file
            const link = document.createElement('a');
            link.href = file.fileUrl || 'data:text/plain;base64,UXVpbnRvIEFmdWxvIFByZW1pdW0=';
            link.download = file.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Clean up progress after delay
            setTimeout(() => {
              setDownloadProgress(p => {
                const copy = { ...p };
                delete copy[file.id];
                return copy;
              });
            }, 2000);
          }, 500);

          return 100;
        }
        return current + Math.floor(Math.random() * 15) + 5;
      });
    }, 200);
  };

  return (
    <section id="cliente" className="min-h-screen py-24 bg-neutral-950 text-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-neutral-900 pb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {currentUser.profileImage ? (
              <img
                src={currentUser.profileImage}
                alt={currentUser.name}
                className="w-16 h-16 rounded-full object-cover border border-amber-500/30 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-500 font-bold text-xl shrink-0 uppercase">
                {currentUser.name.charAt(0)}
              </div>
            )}
            <div>
              <span className="text-[10px] font-bold tracking-[0.3em] text-amber-500 uppercase block mb-1">
                Portal de Entrega Digital / Mi Cuenta ({currentUser.role === 'admin' ? 'Administrador' : currentUser.role === 'client' ? 'Cliente Premium' : 'Usuario'})
              </span>
              <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight">
                {currentUser.name}
              </h1>
              {currentUser.email && (
                <p className="text-xs text-amber-500/80 font-mono mt-0.5">{currentUser.email}</p>
              )}
              {currentUser.bio && (
                <p className="text-xs text-neutral-400 mt-1 max-w-xl font-light">{currentUser.bio}</p>
              )}
              {!currentUser.bio && (
                <p className="text-xs text-neutral-400 mt-1">
                  Bienvenido a tu panel de descargas seguro. Revisa tus entregables masterizados, fotografías oficiales y aprueba tus materiales.
                </p>
              )}
            </div>
          </div>
          <button
            id="client-logout-btn"
            onClick={logout}
            className="flex items-center justify-center gap-2 rounded-lg bg-neutral-900 border border-neutral-800 px-5 py-3 text-xs font-bold text-neutral-400 hover:text-red-400 hover:border-red-500/30 transition-all cursor-pointer"
          >
            <LogOut size={14} />
            Cerrar Sesión
          </button>
        </div>

        {/* Deliverables Overview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main: Assigned Projects (2/3 Column) */}
          <div className="lg:col-span-8 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">Tus Proyectos</h3>

            {clientProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {clientProjects.map(project => (
                  <div
                    id={`client-project-${project.id}`}
                    key={project.id}
                    className="group rounded-xl border border-neutral-900 bg-neutral-900/10 hover:border-amber-500/20 hover:bg-neutral-900/30 transition-all overflow-hidden cursor-pointer"
                    onClick={() => setActiveProject(project)}
                  >
                    <div className="relative aspect-video overflow-hidden bg-neutral-900">
                      {project.mainImage ? (
                        <img src={project.mainImage} alt={project.title} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-neutral-600">
                          <ImageIcon size={32} />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/80 text-[8px] font-bold tracking-wider text-amber-400 uppercase border border-neutral-800">
                          {project.category}
                        </span>
                        {project.isPrivate && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-950/80 text-[8px] font-bold tracking-wider text-red-400 uppercase border border-red-900/50">
                            <Lock size={8} /> Privado
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-[10px] text-neutral-500 font-mono">{project.date}</p>
                      <h4 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors">{project.title}</h4>
                      <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">{project.description}</p>
                      <div className="pt-2 text-xs text-amber-500 font-bold flex items-center justify-between uppercase tracking-wider">
                        <span>Ver Entregables e Imágenes ({project.files.length} archivos)</span>
                        <span>→</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 border border-dashed border-neutral-900 rounded-2xl bg-neutral-900/5">
                <ShieldAlert size={40} className="text-neutral-700 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-neutral-400">No hay proyectos asignados</h4>
                <p className="text-xs text-neutral-600 mt-1">Contacta al administrador para que asigne tus piezas finales.</p>
              </div>
            )}
          </div>

          {/* Sidebar: All Downloads & Logs (1/3 Column) */}
          <div className="lg:col-span-4 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">Descarga Directa de Archivos</h3>

            {clientFiles.length > 0 ? (
              <div className="space-y-4">
                {clientFiles.map(file => {
                  const progress = downloadProgress[file.id];
                  const isDone = progress === 100;
                  const isDownloading = progress !== undefined && progress < 100;

                  return (
                    <div
                      key={file.id}
                      className="rounded-xl border border-neutral-900 bg-neutral-900/20 p-4 space-y-3 hover:border-neutral-800 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-950 text-amber-500 border border-neutral-900">
                            <FileText size={16} />
                          </div>
                          <div>
                            <p className="font-semibold text-white text-xs truncate max-w-[150px] sm:max-w-[180px]" title={file.name}>
                              {file.name}
                            </p>
                            <p className="text-[9px] text-neutral-500 mt-0.5">{file.projectTitle}</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-500 font-bold shrink-0">{file.size}</span>
                      </div>

                      {/* Download action & progress */}
                      {progress !== undefined ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="flex items-center gap-1 font-semibold text-amber-400">
                              {isDone ? (
                                <>
                                  <CheckCircle size={10} className="text-green-500" /> ¡Listo! Guardando...
                                </>
                              ) : (
                                <>
                                  <Clock size={10} className="animate-spin" /> Descargando de forma segura
                                </>
                              )}
                            </span>
                            <span className="font-mono font-bold text-neutral-400">{progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-neutral-950 rounded-full overflow-hidden border border-neutral-900">
                            <motion.div
                              className="h-full bg-amber-500"
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ ease: 'linear' }}
                            />
                          </div>
                        </div>
                      ) : (
                        <button
                          id={`client-btn-dl-${file.id}`}
                          onClick={() => startSimulatedDownload(file)}
                          className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-[10px] font-bold text-neutral-950 uppercase tracking-wider hover:bg-amber-400 transition-colors cursor-pointer"
                        >
                          <Download size={12} /> Descargar Archivo
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-neutral-900 rounded-xl bg-neutral-900/5">
                <FileText size={32} className="text-neutral-800 mx-auto mb-2" />
                <p className="text-xs text-neutral-500">Ningún archivo descargable disponible aún.</p>
              </div>
            )}

            {/* History Logs */}
            {downloadLogs.length > 0 && (
              <div className="rounded-xl border border-neutral-900 bg-neutral-950 p-4 space-y-3">
                <h4 className="text-[10px] font-bold tracking-widest text-neutral-500 uppercase">Registro de Descargas</h4>
                <div className="space-y-2 max-h-36 overflow-y-auto text-[10px] font-mono">
                  {downloadLogs.map(log => (
                    <div key={log.id} className="flex justify-between text-neutral-400 border-b border-neutral-900/40 pb-1.5">
                      <span className="truncate max-w-[160px] text-neutral-300">{log.fileName}</span>
                      <span className="text-neutral-500">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Embedded Project view details */}
      <AnimatePresence>
        {activeProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl rounded-2xl border border-neutral-800 bg-neutral-950 overflow-hidden my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                id="btn-close-client-project"
                onClick={() => setActiveProject(null)}
                className="absolute top-4 right-4 z-20 rounded-full bg-black/60 p-2 text-neutral-400 hover:text-white transition-colors border border-neutral-850"
              >
                <X size={18} />
              </button>

              {/* Cover Frame */}
              <div className="aspect-video w-full bg-neutral-900 relative">
                {activeProject.mainImage ? (
                  <img src={activeProject.mainImage} alt={activeProject.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-neutral-600">
                    <ImageIcon size={48} className="mb-2" />
                    <p className="text-sm">No hay portada cargada</p>
                  </div>
                )}
              </div>

              {/* Info Body */}
              <div className="p-6 md:p-8 space-y-6 max-h-[45vh] overflow-y-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-900 pb-5">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-[8px] font-bold text-amber-400 uppercase tracking-wider">{activeProject.category}</span>
                    <h3 className="text-xl font-bold text-white uppercase mt-1">{activeProject.title}</h3>
                  </div>
                  <p className="text-xs font-mono text-neutral-500 mt-1 sm:mt-0">{activeProject.date}</p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Sinopsis del proyecto</h4>
                  <p className="text-xs text-neutral-300 leading-relaxed font-normal whitespace-pre-line">{activeProject.longDescription || activeProject.description}</p>
                </div>

                {/* Sub Gallery */}
                {activeProject.gallery && activeProject.gallery.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Imágenes Relacionadas</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {activeProject.gallery.map((img, i) => (
                        <div key={i} className="aspect-video rounded-lg overflow-hidden border border-neutral-900 bg-neutral-900">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Files */}
                {activeProject.files && activeProject.files.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-neutral-900">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Descargar Entregables de este Proyecto</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeProject.files.map(file => (
                        <div key={file.id} className="flex items-center justify-between border border-neutral-900 bg-neutral-900/20 rounded-lg p-2.5 text-xs">
                          <span className="font-semibold text-white truncate max-w-[160px]">{file.name}</span>
                          <button
                            id={`client-proj-dl-${file.id}`}
                            onClick={() => startSimulatedDownload({ ...file, projectTitle: activeProject.title })}
                            className="text-amber-400 hover:text-amber-300 font-bold uppercase text-[9px] tracking-wider shrink-0 pl-2 cursor-pointer"
                          >
                            Descargar
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
