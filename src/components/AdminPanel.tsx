import React, { useState, useRef } from 'react';
import { 
  Save, Plus, Trash2, Edit2, Upload, FileText, Check, ShieldAlert,
  UserPlus, ToggleLeft, ToggleRight, Link, Image as ImageIcon, Video, 
  Layers, Camera, Mail, Phone, MapPin, ExternalLink, Globe, Lock
} from 'lucide-react';
import { useStore } from '../lib/store';
import { Project, GalleryItem, AboutConfig, ContactConfig, User, Service, ProjectFile } from '../types';

const getPlayableVideoUrl = (url: string) => {
  return url || '';
};

export default function AdminPanel() {
  const { 
    state, currentUser, logout, updateHero, updatePortfolioBg, 
    saveProject, deleteProject, addGalleryItem, addGalleryItems, deleteGalleryItem, 
    addGalleryCategory, deleteGalleryCategory, updateGalleryCategoryConfig, updateTutorialSettings,
    updateAbout, updateContact, updateLogoConfig, saveUser, deleteUser, fileToBase64 
  } = useStore();

  const [activeTab, setActiveTab] = useState<'hero' | 'gallery' | 'about' | 'contact' | 'users' | 'account'>('hero');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Ref triggers for hidden file inputs
  const heroFileRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const projectFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const aboutFileRef = useRef<HTMLInputElement>(null);
  const userAvatarRef = useRef<HTMLInputElement>(null);
  const logoFileRef = useRef<HTMLInputElement>(null);

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isHeroUploading, setIsHeroUploading] = useState(false);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [isLogoUploading, setIsLogoUploading] = useState(false);

  // Show a momentary success notification
  const triggerSuccess = (msg: string) => {
    setSaveSuccessMsg(msg);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const uploadFileToServer = async (file: File): Promise<string> => {
    setUploadProgress(0);
    return new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      xhr.open('POST', `/api/upload-raw?filename=${encodeURIComponent(file.name)}`, true);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(percent);
        }
      };
      
      xhr.onload = () => {
        setUploadProgress(null);
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            if (data.url) {
              resolve(data.url);
              return;
            }
          } catch (err) {
            console.error('Failed to parse upload response', err);
          }
          reject(new Error('Invalid response from server'));
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      };
      
      xhr.onerror = () => {
        setUploadProgress(null);
        reject(new Error('Network error during upload'));
      };
      
      xhr.send(file);
    });
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 p-4">
        <div className="max-w-md w-full rounded-2xl border border-red-500/10 bg-neutral-900 p-8 text-center text-neutral-300">
          <ShieldAlert size={48} className="text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white">Acceso Restringido</h3>
          <p className="text-xs text-neutral-400 mt-2">Este panel de control es exclusivo para administradores de Quinto Ángulo.</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // TAB 6: ACCOUNT SETTINGS STATE & HANDLER
  // ==========================================
  const [accountUsername, setAccountUsername] = useState(currentUser?.username || 'admin');
  const [accountPassword, setAccountPassword] = useState(currentUser?.password || '123');
  const [accountName, setAccountName] = useState(currentUser?.name || 'Camilo Torrijos');
  const [accountEmail, setAccountEmail] = useState(currentUser?.email || 'quintoangulomps@gmail.com');

  React.useEffect(() => {
    if (currentUser) {
      setAccountUsername(currentUser.username);
      setAccountPassword(currentUser.password || '123');
      setAccountName(currentUser.name);
      setAccountEmail(currentUser.email || 'quintoangulomps@gmail.com');
    }
  }, [currentUser]);

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updatedUser: User = {
      ...currentUser,
      username: accountUsername.trim(),
      password: accountPassword.trim(),
      name: accountName.trim(),
      email: accountEmail.trim(),
    };

    saveUser(updatedUser);
    triggerSuccess('Tus credenciales de administrador se han actualizado con éxito.');
  };

  // ==========================================
  // TAB 1: HERO & BACKSTAGE BACKGROUNDS FORM
  // ==========================================
  const [heroForm, setHeroForm] = useState({ ...state.hero });
  const [pBgForm, setPBgForm] = useState(state.portfolioBg);
  const [logoForm, setLogoForm] = useState(state.logoConfig || {
    badgeText: "5º",
    titleText: "QUINTO ÁNGULO",
    subtitleText: "STUDIO",
    logoUrl: ""
  });

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateHero(heroForm);
    updatePortfolioBg(pBgForm);
    triggerSuccess('Configuración de inicio y fondos guardada correctamente.');
  };

  const handleLogoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateLogoConfig(logoForm);
    triggerSuccess('Logo y marca guardados correctamente.');
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsLogoUploading(true);
      try {
        const url = await uploadFileToServer(file);
        setLogoForm(prev => ({ ...prev, logoUrl: url }));
        triggerSuccess('Archivo de logo cargado correctamente.');
      } catch (err) {
        console.error('Error uploading logo', err);
        triggerSuccess('Error al subir el logo');
      } finally {
        setIsLogoUploading(false);
      }
    }
  };

  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'hero' | 'bg') => {
    const file = e.target.files?.[0];
    if (file) {
      setIsHeroUploading(true);
      try {
        const url = await uploadFileToServer(file);
        if (target === 'hero') {
          const isVideo = file.type.startsWith('video/');
          setHeroForm(prev => ({ 
            ...prev, 
            mediaUrl: url, 
            mediaType: isVideo ? 'video' : 'image'
          }));
        } else {
          setPBgForm(url);
        }
        triggerSuccess(`Archivo de ${target === 'hero' ? 'inicio' : 'fondo'} cargado correctamente.`);
      } catch (err) {
        console.error('Error uploading file', err);
      } finally {
        setIsHeroUploading(false);
      }
    }
  };

  // ==========================================
  // TAB 2: PROJECTS CMS FORM
  // ==========================================
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectForm, setProjectForm] = useState<Omit<Project, 'id'>>({
    title: '',
    description: '',
    longDescription: '',
    category: 'Cinematografía',
    date: new Date().toISOString().split('T')[0],
    mainImage: '',
    gallery: [],
    videoUrl: '',
    videos: [],
    isPrivate: false,
    files: []
  });

  // Files & Video Clips management
  const [newFileName, setNewFileName] = useState('');
  const [newFileSize, setNewFileSize] = useState('');
  const [newFileUrl, setNewFileUrl] = useState('');

  // Multiple videos management state
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [isVideoUploading, setIsVideoUploading] = useState(false);

  const handleAddVideoClip = () => {
    if (!newVideoTitle.trim() || !newVideoUrl.trim()) {
      triggerSuccess('Por favor ingrese título y URL/archivo para el video');
      return;
    }
    const currentVideos = projectForm.videos || [];
    const updatedVideos = [
      ...currentVideos,
      {
        id: `vid-${Date.now()}`,
        title: newVideoTitle.trim(),
        url: newVideoUrl.trim()
      }
    ];
    setProjectForm({
      ...projectForm,
      videos: updatedVideos
    });
    setNewVideoTitle('');
    setNewVideoUrl('');
  };

  const handleDeleteVideoClip = (id: string) => {
    const currentVideos = projectForm.videos || [];
    setProjectForm({
      ...projectForm,
      videos: currentVideos.filter(v => v.id !== id)
    });
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsVideoUploading(true);
      try {
        const url = await uploadFileToServer(file);
        setNewVideoUrl(url);
        if (!newVideoTitle) {
          setNewVideoTitle(file.name.substring(0, file.name.lastIndexOf('.')) || file.name);
        }
      } catch (err) {
        console.error('Error uploading video file', err);
      } finally {
        setIsVideoUploading(false);
      }
    }
  };

  const [isMainVideoUploading, setIsMainVideoUploading] = useState(false);

  const handleMainVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsMainVideoUploading(true);
      try {
        const url = await uploadFileToServer(file);
        setProjectForm(prev => ({
          ...prev,
          videoUrl: url
        }));
        triggerSuccess('Video principal cargado correctamente.');
      } catch (err) {
        console.error('Error uploading main video file', err);
      } finally {
        setIsMainVideoUploading(false);
      }
    }
  };

  const handleNewProjectClick = () => {
    setEditingProject({
      id: `proj-${Date.now()}`,
      title: 'Nuevo Proyecto',
      description: '',
      longDescription: '',
      category: 'Cinematografía',
      date: new Date().toISOString().split('T')[0],
      mainImage: '',
      gallery: [],
      videoUrl: '',
      videos: [],
      isPrivate: false,
      files: []
    });
    setProjectForm({
      title: '',
      description: '',
      longDescription: '',
      category: 'Cinematografía',
      date: new Date().toISOString().split('T')[0],
      mainImage: '',
      gallery: [],
      videoUrl: '',
      videos: [],
      isPrivate: false,
      files: []
    });
  };

  const handleEditProjectClick = (p: Project) => {
    setEditingProject(p);
    setProjectForm({
      title: p.title,
      description: p.description,
      longDescription: p.longDescription,
      category: p.category,
      date: p.date,
      mainImage: p.mainImage,
      gallery: p.gallery || [],
      videoUrl: p.videoUrl || '',
      videos: p.videos || [],
      isPrivate: p.isPrivate,
      files: p.files || []
    });
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    const saved: Project = {
      ...projectForm,
      id: editingProject.id
    };

    saveProject(saved);
    setEditingProject(null);
    triggerSuccess('Proyecto guardado en la base de datos.');
  };

  const handleProjectMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const url = await uploadFileToServer(file);
        setProjectForm(prev => ({ ...prev, mainImage: url }));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleProjectGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      try {
        const uploadPromises = Array.from(files).map(f => uploadFileToServer(f as File));
        const urls = await Promise.all(uploadPromises);
        setProjectForm(prev => ({
          ...prev,
          gallery: [...prev.gallery, ...urls]
        }));
        triggerSuccess(`${files.length} fotos añadidas a la galería interna del proyecto.`);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddProjectFile = () => {
    if (!newFileName) return;
    const newFile: ProjectFile = {
      id: `file-${Date.now()}`,
      name: newFileName,
      size: newFileSize || '1.0 MB',
      fileUrl: newFileUrl || 'data:text/plain;base64,UXVpbnRvIEFmdWxvIFBvcnRhbA=='
    };

    setProjectForm(prev => ({
      ...prev,
      files: [...prev.files, newFile]
    }));
    setNewFileName('');
    setNewFileSize('');
    setNewFileUrl('');
  };

  // ==========================================
  // TAB 3: MEDIA GALLERY CMS FORM
  // ==========================================
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: '',
    url: ''
  });
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [categoryDateInput, setCategoryDateInput] = useState('');
  const [categoryShowDateToggle, setCategoryShowDateToggle] = useState(true);

  React.useEffect(() => {
    if (galleryForm.category) {
      const config = (state.galleryCategoryConfigs || []).find(c => c.name === galleryForm.category);
      setCategoryDateInput(config?.date || '');
      setCategoryShowDateToggle(config?.showDate !== false);
    }
  }, [galleryForm.category, state.galleryCategoryConfigs]);

  React.useEffect(() => {
    if (state.galleryCategories && state.galleryCategories.length > 0) {
      if (!galleryForm.category || !state.galleryCategories.includes(galleryForm.category)) {
        setGalleryForm(prev => ({ ...prev, category: state.galleryCategories[0] }));
      }
    } else {
      setGalleryForm(prev => ({ ...prev, category: '' }));
    }
  }, [state.galleryCategories]);

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
       try {
         if (files.length === 1) {
           const url = await uploadFileToServer(files[0]);
           const defaultTitle = files[0].name.substring(0, files[0].name.lastIndexOf('.')) || files[0].name;
           setGalleryForm(prev => ({ 
             ...prev, 
             url: url,
             title: prev.title || defaultTitle
           }));
           triggerSuccess('Foto cargada. Puedes personalizar el título y guardarla.');
         } else {
           const uploadPromises = Array.from(files).map(f => uploadFileToServer(f as File));
           const urls = await Promise.all(uploadPromises);
           
           const itemsToAdd = urls.map((url, idx) => {
             const fileName = files[idx].name.substring(0, files[idx].name.lastIndexOf('.')) || files[idx].name;
             return {
               title: fileName,
               category: galleryForm.category,
               url: url
             };
           });

           addGalleryItems(itemsToAdd);
           
           triggerSuccess(`${files.length} fotos cargadas y añadidas a la galería con éxito.`);
         }
       } catch (err) {
         console.error(err);
         triggerSuccess('Error al procesar los archivos de imagen.');
       }
    }
  };

  const handleGallerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.title || !galleryForm.url || !galleryForm.category) return;

    addGalleryItem({
      title: galleryForm.title,
      category: galleryForm.category,
      url: galleryForm.url
    });

    setGalleryForm({
      title: '',
      category: galleryForm.category,
      url: ''
    });
    triggerSuccess('Imagen agregada con éxito a la galería de arte.');
  };

  // ==========================================
  // TAB 4: ABOUT ME & SERVICES CMS
  // ==========================================
  const [aboutForm, setAboutForm] = useState<AboutConfig>({ ...state.about });
  const [newService, setNewService] = useState<Omit<Service, 'id'>>({
    title: '',
    description: '',
    icon: 'Video'
  });

  const handleAboutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAbout(aboutForm);
    triggerSuccess('Información sobre mí guardada correctamente.');
  };

  const handleProfileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const url = await uploadFileToServer(file);
        setAboutForm(prev => ({ ...prev, profileImage: url }));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddService = () => {
    if (!newService.title || !newService.description) return;
    const created: Service = {
      ...newService,
      id: `srv-${Date.now()}`
    };

    const newServices = [...aboutForm.services, created];
    setAboutForm(prev => ({ ...prev, services: newServices }));
    setNewService({ title: '', description: '', icon: 'Video' });
  };

  const handleDeleteService = (id: string) => {
    const filtered = aboutForm.services.filter(s => s.id !== id);
    setAboutForm(prev => ({ ...prev, services: filtered }));
  };

  // ==========================================
  // TAB 5: CONTACT & SOCIAL CHANNELS CMS
  // ==========================================
  const [contactForm, setContactForm] = useState<ContactConfig>({ ...state.contact });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateContact(contactForm);
    triggerSuccess('Datos de contacto y redes actualizados.');
  };

  const handleSocialUrlChange = (id: string, url: string) => {
    const updatedSocials = contactForm.socials.map(soc => 
      soc.id === id ? { ...soc, url } : soc
    );
    setContactForm(prev => ({ ...prev, socials: updatedSocials }));
  };

  // Sincronizar estados de formularios con el estado global cuando se carguen los datos del servidor
  React.useEffect(() => {
    if (state) {
      if (state.hero) {
        setHeroForm(state.hero);
      }
      if (state.portfolioBg) {
        setPBgForm(state.portfolioBg);
      }
      if (state.logoConfig) {
        setLogoForm(state.logoConfig);
      }
      if (state.about) {
        setAboutForm(state.about);
      }
      if (state.contact) {
        setContactForm(state.contact);
      }
    }
  }, [state]);

  // ==========================================
  // TAB 6: CLIENT USERS MANAGEMENT & PERMISSIONS
  // ==========================================
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState<Omit<User, 'id'>>({
    username: '',
    password: '',
    name: '',
    role: 'client',
    isActive: true,
    assignedProjectIds: [],
    email: '',
    bio: '',
    profileImage: ''
  });

  const handleCreateNewUserClick = () => {
    setEditingUser({
      id: `u-${Date.now()}`,
      username: '',
      password: '123',
      name: '',
      role: 'client',
      isActive: true,
      assignedProjectIds: [],
      email: '',
      bio: '',
      profileImage: ''
    });
    setUserForm({
      username: '',
      password: '123',
      name: '',
      role: 'client',
      isActive: true,
      assignedProjectIds: [],
      email: '',
      bio: '',
      profileImage: ''
    });
  };

  const handleEditUserClick = (u: User) => {
    setEditingUser(u);
    setUserForm({
      username: u.username,
      password: u.password || '123',
      name: u.name,
      role: u.role,
      isActive: u.isActive,
      assignedProjectIds: u.assignedProjectIds || [],
      email: u.email || '',
      bio: u.bio || '',
      profileImage: u.profileImage || ''
    });
  };

  const handleUserAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsAvatarUploading(true);
      try {
        const url = await uploadFileToServer(file);
        setUserForm(prev => ({ ...prev, profileImage: url }));
        triggerSuccess('Foto de perfil cargada correctamente.');
      } catch (err) {
        console.error('Error uploading avatar', err);
      } finally {
        setIsAvatarUploading(false);
      }
    }
  };

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const saved: User = {
      ...userForm,
      id: editingUser.id
    };

    saveUser(saved);
    setEditingUser(null);
    triggerSuccess(`Usuario ${saved.name} guardado con éxito.`);
  };

  const toggleProjectAssignment = (projectId: string) => {
    const currentList = userForm.assignedProjectIds || [];
    let updated: string[];

    if (currentList.includes(projectId)) {
      updated = currentList.filter(id => id !== projectId);
    } else {
      updated = [...currentList, projectId];
    }

    setUserForm(prev => ({ ...prev, assignedProjectIds: updated }));
  };

  return (
    <section id="admin" className="min-h-screen py-24 bg-neutral-950 text-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Banner header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-neutral-900 pb-8">
          <div>
            <span className="text-[10px] font-bold tracking-[0.3em] text-amber-500 uppercase block mb-1">
              Consola del Administrador
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight">
              ESTUDIO CMS CONTROL
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Aquí puedes editar absolutamente todo el contenido público, portafolio, imágenes de fondo, crear cuentas de clientes y subir entregables.
            </p>
          </div>
          <button
            id="admin-logout-btn"
            onClick={logout}
            className="rounded-lg bg-neutral-900 border border-neutral-800 px-5 py-3 text-xs font-bold text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
          >
            Salir de Consola
          </button>
        </div>

        {/* Global Save Indicator Alert */}
        {saveSuccessMsg && (
          <div className="rounded-xl border border-green-500/10 bg-green-950/20 px-4 py-3.5 text-xs text-green-400 flex items-center gap-2">
            <Check size={16} />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Administration Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-neutral-900 pb-3 text-xs font-bold uppercase tracking-wider">
          {[
            { id: 'hero', label: 'Inicio & Fondos' },
            { id: 'gallery', label: 'Galería de Arte' },
            { id: 'about', label: 'Sobre Mí' },
            { id: 'contact', label: 'Contacto & Redes' },
            { id: 'users', label: 'Clientes & Descargas' },
            { id: 'account', label: 'Mi Cuenta' },
          ].map(tab => (
            <button
              id={`admin-tab-btn-${tab.id}`}
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setEditingProject(null);
                setEditingUser(null);
              }}
              className={`px-4 py-2.5 rounded-lg transition-all cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-amber-500 text-neutral-950 font-black shadow-md' 
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ======================================================== */}
        {/* TAB 1 CONTENT: HERO & BACKGROUNDS FORM */}
        {/* ======================================================== */}
        {activeTab === 'hero' && (
          <>
            <form id="form-hero" onSubmit={handleHeroSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-xs font-medium">
            <div className="lg:col-span-8 space-y-6 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 md:p-8">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Textos y Botones del Banner Principal</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Título Principal</label>
                    <input
                      type="text"
                      required
                      value={heroForm.title}
                      onChange={e => setHeroForm({ ...heroForm, title: e.target.value })}
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Subtítulo</label>
                    <input
                      type="text"
                      required
                      value={heroForm.subtitle}
                      onChange={e => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Descripción</label>
                  <textarea
                    required
                    rows={4}
                    value={heroForm.description}
                    onChange={e => setHeroForm({ ...heroForm, description: e.target.value })}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:border-amber-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Texto Botón Principal</label>
                    <input
                      type="text"
                      required
                      value={heroForm.primaryBtnText}
                      onChange={e => setHeroForm({ ...heroForm, primaryBtnText: e.target.value })}
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Texto Botón Secundario</label>
                    <input
                      type="text"
                      required
                      value={heroForm.secondaryBtnText}
                      onChange={e => setHeroForm({ ...heroForm, secondaryBtnText: e.target.value })}
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-900 mt-6">
                <button
                  id="btn-save-hero"
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-neutral-950 font-bold uppercase tracking-wider hover:bg-amber-400 cursor-pointer"
                >
                  <Save size={14} /> Guardar Configuración
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              {/* Media selection background */}
              <div className="bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Fondo de Portada</h3>
                
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Tipo de Contenido</label>
                    <select
                      value={heroForm.mediaType}
                      onChange={e => setHeroForm({ ...heroForm, mediaType: e.target.value as any })}
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:border-amber-500 focus:outline-none font-sans"
                    >
                      <option value="image">Fotografía (Imagen)</option>
                      <option value="video">Fondo de Video Loop</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-neutral-400 uppercase tracking-wider text-[10px]">Subir archivo de Fondo (Imagen o Video desde PC)</span>
                    <input
                      type="file"
                      ref={heroFileRef}
                      onChange={e => handleHeroFileUpload(e, 'hero')}
                      accept="image/*,video/*"
                      className="hidden"
                    />
                    <button
                      id="btn-upload-hero-image"
                      type="button"
                      onClick={() => heroFileRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-800 hover:border-amber-500 hover:bg-neutral-900/10 p-4 text-neutral-400 transition-colors cursor-pointer"
                    >
                      <Upload size={16} /> Subir desde Computador
                    </button>
                    {isHeroUploading && (
                      <div className="mt-1.5 space-y-1">
                        <span className="block text-xs text-amber-500 animate-pulse">Cargando archivo... {uploadProgress !== null ? `${uploadProgress}%` : ''}</span>
                        <div className="w-full bg-neutral-950 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-amber-500 h-1.5 rounded-full transition-all duration-150" style={{ width: `${uploadProgress || 0}%` }}></div>
                        </div>
                      </div>
                    )}
                    {heroForm.mediaUrl && !isHeroUploading && (
                      <p className="text-[9px] font-mono text-emerald-500 mt-1 truncate">
                        ✓ Archivo cargado ({heroForm.mediaUrl.startsWith('data:') ? 'Archivo local de tu PC' : 'Enlace'})
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Personal Backstage Photo background customization */}
              <div className="bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Fondo de la Sección Sobre Mí</h3>
                <p className="text-[10px] text-neutral-500 leading-relaxed mb-4">
                  Sube una foto tuya trabajando, detrás de cámara o en acción para usarla como fondo cinematográfico de la sección Sobre Mí.
                </p>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="block text-neutral-400 uppercase tracking-wider text-[10px]">Subir foto personal</span>
                    <input
                      type="file"
                      ref={bgFileRef}
                      onChange={e => handleHeroFileUpload(e, 'bg')}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      id="btn-upload-personal-bg"
                      type="button"
                      onClick={() => bgFileRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-800 hover:border-amber-500 hover:bg-neutral-900/10 p-4 text-neutral-400 transition-colors cursor-pointer"
                    >
                      <Upload size={16} /> Subir de forma directa
                    </button>
                    {isHeroUploading && (
                      <div className="mt-1.5 space-y-1">
                        <span className="block text-xs text-amber-500 animate-pulse">Cargando foto personal... {uploadProgress !== null ? `${uploadProgress}%` : ''}</span>
                        <div className="w-full bg-neutral-950 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-amber-500 h-1.5 rounded-full transition-all duration-150" style={{ width: `${uploadProgress || 0}%` }}></div>
                        </div>
                      </div>
                    )}
                    {pBgForm && !isHeroUploading && (
                      <p className="text-[9px] font-mono text-emerald-500 mt-1 truncate">
                        ✓ Foto de fondo cargada ({pBgForm.startsWith('data:') ? 'Archivo local' : 'Enlace'})
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Tutorial de Navegación Control Panel */}
              <div className="bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Camera size={16} className="text-amber-500" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Tutorial de Navegación</h3>
                </div>
                <p className="text-[10px] text-neutral-500 leading-relaxed">
                  Configura el mini tutorial cinematográfico interactivo para los nuevos visitantes.
                </p>

                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-neutral-300">Habilitar Tutorial Global</span>
                    <button
                      type="button"
                      onClick={() => {
                        updateTutorialSettings(state.enableTutorial === false ? true : false, false);
                        triggerSuccess(state.enableTutorial === false ? 'Tutorial habilitado globalmente.' : 'Tutorial deshabilitado.');
                      }}
                      className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {state.enableTutorial !== false ? (
                        <span className="text-emerald-500 font-bold uppercase text-[9px] flex items-center gap-1">✓ Activo</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase text-[9px] flex items-center gap-1">✗ Inactivo</span>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-900/40">
                    <div>
                      <p className="text-[11px] font-semibold text-neutral-300">Reiniciar para mí</p>
                      <p className="text-[9px] text-neutral-500">Ver de nuevo en este computador.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const version = state.tutorialVersion || 1;
                        localStorage.removeItem(`quinto_angulo_tutorial_v${version}`);
                        triggerSuccess('Tutorial reiniciado para ti. Vuelve a la página de inicio para verlo.');
                      }}
                      className="rounded bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1 text-[9px] font-bold text-white uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Reiniciar
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-900/40">
                    <div>
                      <p className="text-[11px] font-semibold text-neutral-300">Habilitar para todos</p>
                      <p className="text-[9px] text-neutral-500">Fuerza a todos los visitantes a verlo.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmModal({
                          isOpen: true,
                          title: '¿Forzar tutorial para todos?',
                          message: 'Esto incrementará la versión del tutorial obligando a todos los visitantes a ver de nuevo la guía en su próxima visita. ¿Continuar?',
                          onConfirm: () => {
                            updateTutorialSettings(state.enableTutorial !== false, true);
                            triggerSuccess('Tutorial forzado para todos los visitantes.');
                            setConfirmModal(null);
                          }
                        });
                      }}
                      className="rounded bg-amber-500 hover:bg-amber-400 px-2.5 py-1 text-[9px] font-extrabold text-neutral-950 uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Forzar Todos
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>

          {/* Configuration form for Logo & Branding */}
          <div className="mt-8 space-y-6 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 md:p-8">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Configuración de Logo & Marca de la Página</h3>
              <p className="text-xs text-neutral-400 mt-1">
                Puedes personalizar el texto de tu marca/estudio o cargar una imagen de logo personalizada que reemplazará el texto en el menú de navegación.
              </p>
            </div>
            
            <form id="form-logo-config" onSubmit={handleLogoSubmit} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Texto del Icono (Badge)</label>
                  <input
                    type="text"
                    value={logoForm.badgeText || ''}
                    onChange={e => setLogoForm({ ...logoForm, badgeText: e.target.value })}
                    placeholder="ej: 5º"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Título del Logo *</label>
                  <input
                    type="text"
                    required
                    value={logoForm.titleText || ''}
                    onChange={e => setLogoForm({ ...logoForm, titleText: e.target.value })}
                    placeholder="ej: QUINTO ÁNGULO"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Subtítulo del Logo</label>
                  <input
                    type="text"
                    value={logoForm.subtitleText || ''}
                    onChange={e => setLogoForm({ ...logoForm, subtitleText: e.target.value })}
                    placeholder="ej: STUDIO"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Logo de Imagen (Opcional - Reemplaza los textos)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={logoFileRef}
                    onChange={handleLogoUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoFileRef.current?.click()}
                    className="flex items-center gap-1.5 rounded border border-neutral-800 hover:border-amber-500 bg-neutral-950 px-3 py-2.5 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {isLogoUploading ? 'Subiendo...' : 'Subir Imagen'}
                  </button>
                  <input
                    type="text"
                    value={logoForm.logoUrl || ''}
                    onChange={e => setLogoForm({ ...logoForm, logoUrl: e.target.value })}
                    placeholder="O ingresa URL de tu logo..."
                    className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                  />
                </div>
                {logoForm.logoUrl && (
                  <div className="flex items-center gap-2 mt-2">
                    <img src={logoForm.logoUrl} alt="Logo Preview" className="h-8 max-w-[150px] object-contain border border-neutral-800 p-1 bg-neutral-950 rounded" />
                    <button
                      type="button"
                      onClick={() => setLogoForm({ ...logoForm, logoUrl: '' })}
                      className="text-red-400 hover:text-red-300 text-[10px] font-mono ml-2"
                    >
                      Remover y usar textos
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-6 py-2.5 text-xs font-bold text-neutral-950 uppercase tracking-wider hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  Guardar Cambios de Logo
                </button>
              </div>
            </form>
          </div>
        </>
      )}


        {/* ======================================================== */}
        {/* TAB 3 CONTENT: MEDIA GALLERY FORM */}
        {/* ======================================================== */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-xs font-medium">
            
            {/* Left: Add element (Reverted to the clean single-box design of before) */}
            <div className="lg:col-span-5 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 space-y-5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Añadir Foto a la Galería de Arte</h3>
              
              <form id="form-add-gallery-item" onSubmit={handleGallerySubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Título de la Fotografía</label>
                  <input
                    type="text"
                    required
                    value={galleryForm.title}
                    onChange={e => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    placeholder="ej: Luces de Neón"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Galería / Categoría</label>
                    <button
                      type="button"
                      onClick={() => setShowAddCategory(!showAddCategory)}
                      className="text-[10px] text-amber-500 hover:text-amber-400 font-bold uppercase flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {showAddCategory ? '✖ Cancelar' : '＋ Crear Galería'}
                    </button>
                  </div>

                  {/* Inline Create Category Form */}
                  {showAddCategory ? (
                    <div className="p-3 rounded-lg border border-neutral-800 bg-neutral-950/80 space-y-2 mt-1">
                      <span className="block text-[9px] text-neutral-400 uppercase font-bold">Nueva Galería</span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newCategoryName}
                          onChange={e => setNewCategoryName(e.target.value)}
                          placeholder="ej: Retratos Blanco y Negro"
                          className="flex-1 rounded border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-white text-[11px] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const trimmed = newCategoryName.trim();
                            if (trimmed) {
                              if (state.galleryCategories.includes(trimmed)) {
                                triggerSuccess('Esta galería ya existe.');
                                return;
                              }
                              addGalleryCategory(trimmed);
                              setGalleryForm(prev => ({ ...prev, category: trimmed }));
                              setNewCategoryName('');
                              setShowAddCategory(false);
                              triggerSuccess(`Galería "${trimmed}" creada con éxito.`);
                            }
                          }}
                          className="rounded bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-3 text-[10px] transition-colors cursor-pointer"
                        >
                          Crear
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="relative">
                      {state.galleryCategories.length === 0 ? (
                        <div className="text-amber-500 text-[10px] italic p-3 border border-dashed border-amber-500/20 bg-amber-500/5 rounded-lg">
                          No hay galerías creadas. Haz clic en "＋ Crear Galería" para empezar.
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <select
                            value={galleryForm.category}
                            onChange={e => setGalleryForm({ ...galleryForm, category: e.target.value })}
                            className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-sans"
                          >
                            {state.galleryCategories.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                          
                          {/* Trash button to delete currently selected custom gallery */}
                          {galleryForm.category && (
                            <button
                              type="button"
                              onClick={() => {
                                const catToDelete = galleryForm.category;
                                const itemCount = state.gallery.filter(item => item.category === catToDelete).length;
                                setConfirmModal({
                                  isOpen: true,
                                  title: `¿Eliminar la galería "${catToDelete}"?`,
                                  message: `Esta acción eliminará la galería de forma permanente junto con sus ${itemCount} fotos. ¿Estás seguro de que deseas continuar?`,
                                  onConfirm: () => {
                                    deleteGalleryCategory(catToDelete);
                                    triggerSuccess(`Galería "${catToDelete}" eliminada.`);
                                    setConfirmModal(null);
                                  }
                                });
                              }}
                              className="px-3 rounded-lg border border-neutral-800 bg-neutral-950 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer flex items-center justify-center"
                              title="Eliminar esta galería completa"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Gallery Category Configuration Card */}
                {galleryForm.category && (
                  <div className="p-4 rounded-xl border border-neutral-850 bg-neutral-950/45 space-y-3 mt-3">
                    <div className="flex items-center gap-1.5 text-amber-500 font-bold uppercase text-[9px] tracking-wider">
                      <Layers size={11} />
                      <span>Ajustes de la Galería: {galleryForm.category}</span>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-neutral-400 uppercase tracking-wider text-[9px]">Fecha del Álbum / Galería</label>
                      <input
                        type="text"
                        value={categoryDateInput}
                        onChange={e => setCategoryDateInput(e.target.value)}
                        placeholder="ej: 12 de junio de 2026, Junio 2026 o Temporada 2026"
                        className="w-full rounded border border-neutral-800 bg-neutral-950 p-2 text-white text-xs focus:outline-none placeholder-neutral-700"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-neutral-400 uppercase">Mostrar Fecha al Público</span>
                      <button
                        type="button"
                        onClick={() => setCategoryShowDateToggle(!categoryShowDateToggle)}
                        className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {categoryShowDateToggle ? (
                          <span className="text-emerald-500 font-bold uppercase text-[9px]">✓ Mostrar</span>
                        ) : (
                          <span className="text-neutral-500 font-bold uppercase text-[9px]">✗ Ocultar</span>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        updateGalleryCategoryConfig({
                          name: galleryForm.category,
                          date: categoryDateInput,
                          showDate: categoryShowDateToggle
                        });
                        triggerSuccess(`Configuración de fecha guardada para "${galleryForm.category}".`);
                      }}
                      className="w-full rounded bg-neutral-850 hover:bg-neutral-850 border border-neutral-700 text-white font-bold py-1.5 text-[9px] uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      Guardar Ajustes de Galería
                    </button>
                  </div>
                )}

                <div className="space-y-1.5">
                  <span className="block text-neutral-400 uppercase tracking-wider text-[10px]">Subir desde tu PC (puedes seleccionar varias)</span>
                  <input
                    type="file"
                    multiple
                    ref={galleryFileRef}
                    onChange={handleGalleryUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    id="btn-upload-gallery"
                    type="button"
                    onClick={() => galleryFileRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-800 hover:border-amber-500 hover:bg-neutral-900/10 p-3.5 text-neutral-400 transition-colors cursor-pointer"
                  >
                    <Upload size={16} /> Seleccionar de tu PC
                  </button>
                </div>

                {galleryForm.url && (
                  <div className="aspect-video w-full rounded-lg overflow-hidden border border-neutral-900">
                    <img src={galleryForm.url} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <button
                  id="btn-save-gallery"
                  type="submit"
                  disabled={!galleryForm.title || !galleryForm.url || !galleryForm.category}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-500 py-3 text-neutral-950 font-bold uppercase tracking-wider hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                >
                  <Plus size={14} /> Agregar a la Galería
                </button>
              </form>
            </div>

            {/* Right: List of elements with quick filter */}
            <div className="lg:col-span-7 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-neutral-900/60">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Imágenes Actuales ({state.gallery.length})</h3>
                
                {/* Admin Quick Gallery Filter */}
                {state.galleryCategories.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-neutral-500 uppercase">Filtrar:</span>
                    <select
                      value={galleryForm.category || state.galleryCategories[0]}
                      onChange={e => setGalleryForm(prev => ({ ...prev, category: e.target.value }))}
                      className="rounded bg-neutral-950 border border-neutral-800 text-[10px] text-neutral-300 py-1 px-2 focus:outline-none"
                    >
                      <option value="ALL">Todas las galerías</option>
                      {state.galleryCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[500px] overflow-y-auto pr-2">
                {state.gallery
                  .filter(item => {
                    const currentFilter = galleryForm.category || 'ALL';
                    return currentFilter === 'ALL' || item.category === currentFilter;
                  })
                  .map(item => (
                    <div key={item.id} className="relative aspect-square border border-neutral-900 rounded-lg overflow-hidden group">
                      <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                      <div className="absolute top-1 left-1">
                        <span className="text-[7px] font-bold uppercase tracking-wider bg-black/85 text-amber-500 px-1.5 py-0.5 rounded-full">{item.category}</span>
                      </div>
                      
                      {/* Delete overlay */}
                      <div className="absolute inset-0 bg-red-600/85 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-2 text-center">
                        <p className="text-[10px] font-bold text-white truncate max-w-full mb-1">{item.title}</p>
                        <button
                          id={`btn-del-gal-${item.id}`}
                          onClick={() => {
                            setConfirmModal({
                              isOpen: true,
                              title: '¿Eliminar de la galería?',
                              message: `¿Estás seguro de que deseas eliminar la imagen "${item.title}"? Esta acción no se puede deshacer.`,
                              onConfirm: () => {
                                deleteGalleryItem(item.id);
                                triggerSuccess('Imagen eliminada de la galería.');
                                setConfirmModal(null);
                              }
                            });
                          }}
                          className="rounded bg-white px-2 py-1 text-red-600 font-extrabold uppercase text-[8px] tracking-wider cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                {state.gallery.filter(item => {
                  const currentFilter = galleryForm.category || 'ALL';
                  return currentFilter === 'ALL' || item.category === currentFilter;
                }).length === 0 && (
                  <div className="col-span-full py-12 text-center text-neutral-500 italic">
                    No hay imágenes registradas para esta galería.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4 CONTENT: ABOUT ME & SERVICES */}
        {/* ======================================================== */}
        {activeTab === 'about' && (
          <form id="form-about" onSubmit={handleAboutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-xs font-medium">
            <div className="lg:col-span-8 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 md:p-8 space-y-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Historia y Biografía Profesional</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Nombre del Creador/Director</label>
                    <input
                      type="text"
                      required
                      value={aboutForm.name}
                      onChange={e => setAboutForm({ ...aboutForm, name: e.target.value })}
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Título Profesional</label>
                    <input
                      type="text"
                      required
                      value={aboutForm.title}
                      onChange={e => setAboutForm({ ...aboutForm, title: e.target.value })}
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Frase Biográfica Corta</label>
                  <input
                    type="text"
                    required
                    value={aboutForm.bio}
                    onChange={e => setAboutForm({ ...aboutForm, bio: e.target.value })}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Trayectoria & Experiencia Detallada</label>
                  <textarea
                    required
                    rows={4}
                    value={aboutForm.experience}
                    onChange={e => setAboutForm({ ...aboutForm, experience: e.target.value })}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Historia del Estudio (Detalle 'Sobre mí')</label>
                  <textarea
                    required
                    rows={4}
                    value={aboutForm.history}
                    onChange={e => setAboutForm({ ...aboutForm, history: e.target.value })}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Service list CMS */}
              <div className="space-y-4 pt-6 border-t border-neutral-900 mt-6">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Servicios Profesional Ofrecidos ({aboutForm.services.length})</h4>
                
                {/* Add Service form */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-neutral-950 p-4 rounded-xl border border-neutral-900 items-end">
                  <div className="space-y-1.5">
                    <label className="text-neutral-500 uppercase tracking-wider text-[9px]">Servicio</label>
                    <input
                      type="text"
                      value={newService.title}
                      onChange={e => setNewService({ ...newService, title: e.target.value })}
                      placeholder="ej: Fotografía Editorial"
                      className="w-full rounded bg-neutral-900 border border-neutral-800 p-2 text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-neutral-500 uppercase tracking-wider text-[9px]">Descripción Breve</label>
                    <input
                      type="text"
                      value={newService.description}
                      onChange={e => setNewService({ ...newService, description: e.target.value })}
                      placeholder="ej: Retratos premium de estudio..."
                      className="w-full rounded bg-neutral-900 border border-neutral-800 p-2 text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-neutral-500 uppercase tracking-wider text-[9px]">Icono Visual</label>
                    <select
                      value={newService.icon}
                      onChange={e => setNewService({ ...newService, icon: e.target.value })}
                      className="w-full rounded bg-neutral-900 border border-neutral-800 p-2 text-white font-sans"
                    >
                      <option value="Film">Cámara de Cine</option>
                      <option value="Video">Cámara de Video</option>
                      <option value="Camera">Fotografía</option>
                      <option value="Layers">Capas de Edición</option>
                      <option value="Sparkles">Dirección Creativa</option>
                      <option value="Sliders">Efectos Especiales</option>
                    </select>
                  </div>
                  <button
                    id="btn-add-service"
                    type="button"
                    onClick={handleAddService}
                    className="rounded bg-amber-500 py-2.5 text-neutral-950 font-bold uppercase text-[10px] tracking-wider hover:bg-amber-400 cursor-pointer"
                  >
                    Crear Servicio
                  </button>
                </div>

                {/* Service list cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {aboutForm.services.map(srv => (
                    <div key={srv.id} className="flex justify-between items-start bg-neutral-900/40 p-3 rounded-lg border border-neutral-900">
                      <div>
                        <span className="text-[10px] text-amber-400 font-bold uppercase block">{srv.title}</span>
                        <p className="text-[10px] text-neutral-400 mt-0.5">{srv.description}</p>
                      </div>
                      <button
                        id={`btn-del-srv-${srv.id}`}
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        className="text-red-400 hover:text-red-300 font-bold uppercase text-[9px] pl-2"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-neutral-900 flex items-center">
                <button
                  id="btn-save-about"
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-neutral-950 font-bold uppercase tracking-wider hover:bg-amber-400 cursor-pointer"
                >
                  <Save size={14} /> Guardar Biografía
                </button>
              </div>
            </div>

            {/* Profile image edit */}
            <div className="lg:col-span-4 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Foto de Perfil del Director</h3>
              <div className="aspect-[4/5] w-full rounded-lg overflow-hidden border border-neutral-900 bg-neutral-950 flex items-center justify-center">
                <img src={aboutForm.profileImage} alt="Profile Preview" className="w-full h-full object-cover" />
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">URL de Imagen de Perfil</label>
                  <input
                    type="text"
                    value={aboutForm.profileImage}
                    onChange={e => setAboutForm({ ...aboutForm, profileImage: e.target.value })}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-2 text-white focus:outline-none font-mono text-[11px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-neutral-400 uppercase tracking-wider text-[10px]">O cargar archivo local</span>
                  <input
                    type="file"
                    ref={aboutFileRef}
                    onChange={handleProfileImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    id="btn-upload-profile"
                    type="button"
                    onClick={() => aboutFileRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-800 hover:border-amber-500 hover:bg-neutral-900/10 p-3 text-neutral-400 transition-colors cursor-pointer"
                  >
                    <Upload size={14} /> Subir de forma directa
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* ======================================================== */}
        {/* TAB 5 CONTENT: CONTACT INFO & SOCIAL CMS */}
        {/* ======================================================== */}
        {activeTab === 'contact' && (
          <form id="form-contact" onSubmit={handleContactSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-xs font-medium">
            <div className="lg:col-span-7 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 md:p-8 space-y-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Datos de Comunicación de Estudio</h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Correo Profesional de Contacto</label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-900 flex items-center">
                <button
                  id="btn-save-contact"
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-neutral-950 font-bold uppercase tracking-wider hover:bg-amber-400 cursor-pointer"
                >
                  <Save size={14} /> Guardar Cambios de Contacto
                </button>
              </div>
            </div>

            {/* Social channels inputs */}
            <div className="lg:col-span-5 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Enlaces a Canales y Redes Sociales</h3>
              
              <div className="space-y-4">
                {contactForm.socials.map(social => (
                  <div key={social.id} className="space-y-1.5">
                    <label className="text-neutral-400 uppercase tracking-wider text-[10px] flex items-center gap-1">
                      <span>{social.platform} Link URL</span>
                    </label>
                    <input
                      type="text"
                      value={social.url}
                      onChange={e => handleSocialUrlChange(social.id, e.target.value)}
                      className="w-full rounded bg-neutral-950 border border-neutral-800 p-2 text-white font-mono text-[11px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </form>
        )}

        {/* ======================================================== */}
        {/* TAB 6 CONTENT: USERS MANAGEMENT & PROJECT PERMISSIONS */}
        {/* ======================================================== */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {!editingUser ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
                  <h3 className="text-sm font-bold uppercase text-white tracking-wider">Gestión de Acceso de Clientes</h3>
                  <button
                    id="btn-new-user"
                    onClick={handleCreateNewUserClick}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-neutral-950 uppercase tracking-wider hover:bg-amber-400 cursor-pointer"
                  >
                    <UserPlus size={14} /> Crear Cuenta de Cliente
                  </button>
                </div>

                {/* Users table/cards list */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {state.users.map(u => (
                    <div key={u.id} className="rounded-xl border border-neutral-900 bg-neutral-900/10 p-5 flex flex-col justify-between space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-extrabold text-sm text-white uppercase tracking-tight">{u.name}</p>
                          <p className="text-[10px] text-neutral-400 mt-0.5">Usuario: <strong className="text-white font-mono">{u.username}</strong></p>
                          <p className="text-[10px] text-neutral-400">Rol de Sistema: <span className="font-mono text-amber-500 font-bold uppercase">{u.role}</span></p>
                        </div>
                        
                        {/* Active/Inactive state */}
                        <div className="flex items-center gap-1.5 text-[9px] uppercase font-bold tracking-wider">
                          <span className={`h-1.5 w-1.5 rounded-full ${u.isActive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                          <span className={u.isActive ? 'text-green-500' : 'text-neutral-500'}>
                            {u.isActive ? 'Activo' : 'Desactivado'}
                          </span>
                        </div>
                      </div>

                      {/* Display assigned project counts with Event Dates */}
                      <div className="rounded bg-neutral-950/60 border border-neutral-900 p-3 text-[10px] space-y-1.5 leading-relaxed">
                        <span className="block text-neutral-500 uppercase tracking-wider font-bold">Proyectos / Eventos Asignados:</span>
                        {u.role === 'admin' ? (
                          <span className="block text-amber-500 italic font-medium">Control Absoluto del CMS</span>
                        ) : u.assignedProjectIds && u.assignedProjectIds.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {u.assignedProjectIds.map(projId => {
                              const proj = state.projects.find(p => p.id === projId);
                              return (
                                <span key={projId} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-[9px] text-neutral-300">
                                  <span className="font-semibold text-white">{proj ? proj.title : projId}</span>
                                  {proj?.date && (
                                    <span className="text-amber-500 font-mono text-[8px] pl-1.5 ml-1 border-l border-neutral-800">
                                      📅 {proj.date}
                                    </span>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="block text-red-400/80 italic">Ningún entregable asignado aún</span>
                        )}
                      </div>

                      {/* Display download statistics */}
                      {u.role !== 'admin' && (
                        <div className="rounded bg-neutral-950/60 border border-neutral-900 p-3 text-[10px] space-y-2 leading-relaxed">
                          <div className="flex items-center justify-between border-b border-neutral-900/60 pb-1.5">
                            <span className="block text-neutral-500 uppercase tracking-wider font-bold">Historial de Descargas:</span>
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono text-[9px] font-bold border border-amber-500/20">
                              {(u.downloads || []).length} {(u.downloads || []).length === 1 ? 'foto/archivo' : 'fotos/archivos'}
                            </span>
                          </div>

                          {(u.downloads && u.downloads.length > 0) ? (
                            <div className="space-y-2">
                              {/* Grouped by Section */}
                              <div>
                                <span className="block text-neutral-400 font-medium text-[9px] uppercase tracking-wider mb-1">Por sección / Colección:</span>
                                <div className="grid grid-cols-1 gap-1 font-mono text-[9px]">
                                  {Object.entries(
                                    (u.downloads || []).reduce((acc, dl) => {
                                      acc[dl.section] = (acc[dl.section] || 0) + 1;
                                      return acc;
                                    }, {} as Record<string, number>)
                                  ).map(([section, count]) => (
                                    <div key={section} className="flex justify-between items-center bg-neutral-900/40 px-2 py-0.5 rounded border border-neutral-900/20">
                                      <span className="text-neutral-300 truncate max-w-[70%]">{section}</span>
                                      <span className="text-amber-400 font-bold">{count} {count === 1 ? 'descarga' : 'descargas'}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Recent downloads */}
                              <div>
                                <span className="block text-neutral-400 font-medium text-[9px] uppercase tracking-wider mb-1">Últimos archivos desc.:</span>
                                <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                                  {u.downloads.slice(0, 3).map((dl) => (
                                    <div key={dl.id} className="text-[9px] text-neutral-400 flex items-center justify-between gap-2 border-b border-neutral-900/30 pb-0.5" title={dl.fileName}>
                                      <span className="truncate max-w-[60%]">• {dl.fileName}</span>
                                      <span className="text-[8px] text-neutral-500 font-mono uppercase">
                                        {new Date(dl.timestamp).toLocaleDateString()} {new Date(dl.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="block text-neutral-500 italic">No se registran descargas para esta cuenta</span>
                          )}
                        </div>
                      )}

                      {/* User Actions */}
                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-900/60">
                        <button
                          id={`btn-edit-user-${u.id}`}
                          onClick={() => handleEditUserClick(u)}
                          className="flex items-center gap-1 rounded bg-neutral-900 px-3 py-1.5 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors"
                        >
                          <Edit2 size={11} /> Editar
                        </button>
                        {u.id !== 'u-admin' && (
                          <button
                            id={`btn-del-user-${u.id}`}
                            onClick={() => {
                              setConfirmModal({
                                isOpen: true,
                                title: '¿Eliminar Cuenta de Cliente?',
                                message: `¿Estás seguro de que deseas eliminar la cuenta de cliente "${u.name}"? Esta acción no se puede deshacer.`,
                                onConfirm: () => {
                                  deleteUser(u.id);
                                  triggerSuccess('Cuenta de cliente eliminada.');
                                  setConfirmModal(null);
                                }
                              });
                            }}
                            className="flex items-center gap-1 rounded bg-neutral-900 px-3 py-1.5 border border-neutral-800 text-neutral-500 hover:text-red-400 hover:border-red-500/20 transition-colors cursor-pointer"
                          >
                            <Trash2 size={11} /> Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Edit client user detail credentials & Project permissions checklist */
              <form id="form-edit-user" onSubmit={handleUserSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-xs font-medium">
                
                {/* Credentials block */}
                <div className="lg:col-span-6 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 md:p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
                    <h3 className="text-sm font-bold uppercase text-white tracking-wider">
                      {userForm.name ? `Editar Cliente: ${userForm.name}` : 'Crear Nueva Credencial'}
                    </h3>
                    <button
                      id="btn-cancel-edit-user"
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="text-neutral-500 hover:text-white"
                    >
                      Volver a la Lista
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Nombre de Empresa / Cliente</label>
                      <input
                        type="text"
                        required
                        value={userForm.name}
                        onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                        placeholder="ej: Santiago Moda Co."
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Usuario de Ingreso (Username)</label>
                        <input
                          type="text"
                          required
                          value={userForm.username}
                          onChange={e => setUserForm({ ...userForm, username: e.target.value })}
                          placeholder="ej: cliente1"
                          className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Clave de Ingreso</label>
                        <input
                          type="text"
                          required
                          value={userForm.password}
                          onChange={e => setUserForm({ ...userForm, password: e.target.value })}
                          placeholder="ej: 123"
                          className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Rol de Sistema</label>
                        <select
                          disabled={editingUser?.id === 'u-admin'}
                          value={userForm.role}
                          onChange={e => setUserForm({ ...userForm, role: e.target.value as any })}
                          className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-sans"
                        >
                          <option value="client">Cliente Premium (client)</option>
                          <option value="user">Usuario Público (user)</option>
                          <option value="admin">Administrador (admin)</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Correo Electrónico</label>
                        <input
                          type="email"
                          value={userForm.email || ''}
                          onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                          placeholder="ej: contacto@empresa.com"
                          className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Biografía o Información Básica</label>
                      <textarea
                        value={userForm.bio || ''}
                        onChange={e => setUserForm({ ...userForm, bio: e.target.value })}
                        placeholder="ej: Empresa de desarrollo de moda urbana o descripción del usuario."
                        rows={3}
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Foto de Perfil (Opcional)</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="file"
                          ref={userAvatarRef}
                          onChange={handleUserAvatarUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => userAvatarRef.current?.click()}
                          className="flex items-center gap-1.5 rounded border border-neutral-800 hover:border-amber-500 bg-neutral-950 px-3 py-2 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
                        >
                          {isAvatarUploading ? 'Subiendo...' : 'Subir desde PC'}
                        </button>
                        <input
                          type="text"
                          value={userForm.profileImage || ''}
                          onChange={e => setUserForm({ ...userForm, profileImage: e.target.value })}
                          placeholder="URL de imagen de perfil..."
                          className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 p-2.5 text-white text-xs focus:outline-none font-mono"
                        />
                      </div>
                      {userForm.profileImage && (
                        <div className="flex items-center gap-2 mt-2">
                          <img src={userForm.profileImage} alt="Avatar Preview" className="w-8 h-8 rounded-full object-cover border border-neutral-800" />
                          <span className="text-[10px] text-emerald-500 font-mono">✓ Vista previa de foto cargada</span>
                        </div>
                      )}
                    </div>

                    {/* Active toggle */}
                    <div className="flex items-center justify-between p-3.5 bg-neutral-950 rounded-lg border border-neutral-900">
                      <div>
                        <span className="block text-white font-bold">Estado de Cuenta</span>
                        <p className="text-[10px] text-neutral-500">Permitir o bloquear temporalmente el acceso del cliente a su portal.</p>
                      </div>
                      <button
                        id="btn-toggle-active-user"
                        type="button"
                        disabled={editingUser?.id === 'u-admin'}
                        onClick={() => setUserForm({ ...userForm, isActive: !userForm.isActive })}
                        className="text-amber-500 hover:text-amber-400 transition-colors"
                      >
                        {userForm.isActive ? <ToggleRight size={32} /> : <ToggleLeft size={32} className="text-neutral-700" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-neutral-900 flex gap-3">
                    <button
                      id="btn-save-user"
                      type="submit"
                      className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-neutral-950 font-bold uppercase tracking-wider hover:bg-amber-400 cursor-pointer"
                    >
                      <Save size={14} /> Guardar Credenciales
                    </button>
                    <button
                      id="btn-cancel-edit-user-bottom"
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="rounded bg-neutral-900 border border-neutral-800 px-4 py-3 text-neutral-400 hover:text-white"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>

                {/* Project Assignment Checklist */}
                <div className="lg:col-span-6 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 md:p-8 space-y-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Asignación de Entregas y Descargas</h3>
                  <p className="text-[10px] text-neutral-500 leading-relaxed">Selecciona cuáles proyectos (sean públicos o carpetas privadas de entregas) estarán disponibles para que este cliente los descargue.</p>
                  
                  <div className="space-y-2 max-h-[350px] overflow-y-auto pr-2">
                    {state.projects.map(proj => {
                      const isChecked = (userForm.assignedProjectIds || []).includes(proj.id);
                      return (
                        <div
                          key={proj.id}
                          onClick={() => toggleProjectAssignment(proj.id)}
                          className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-amber-500/5 border-amber-500/30 text-white'
                              : 'bg-neutral-950 border-neutral-900 text-neutral-400 hover:border-neutral-800'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}} // handled by div click
                            className="h-4 w-4 accent-amber-500 shrink-0"
                          />
                          <div className="truncate">
                            <span className="block font-bold truncate">{proj.title}</span>
                            <span className="block text-[8px] text-neutral-500 uppercase tracking-wider mt-0.5">
                              {proj.category} {proj.isPrivate ? '• Privado' : '• Público'} • {proj.files.length} entregables
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </form>
            )}
          </div>
        )}

        {activeTab === 'account' && (
          <div className="max-w-2xl mx-auto bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 md:p-8 space-y-6">
            <div className="border-b border-neutral-900 pb-4">
              <h3 className="text-sm font-bold uppercase text-white tracking-wider flex items-center gap-2">
                <Lock size={16} className="text-amber-500" /> Ajustes de Mi Cuenta
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                Cambia tus credenciales de acceso seguro y datos personales de administrador de Quinto Ángulo.
              </p>
            </div>

            <form id="form-admin-account" onSubmit={handleAccountSubmit} className="space-y-6 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Usuario de Ingreso (Username)</label>
                  <input
                    type="text"
                    required
                    value={accountUsername}
                    onChange={e => setAccountUsername(e.target.value)}
                    placeholder="ej: admin"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Nueva Contraseña</label>
                  <input
                    type="text"
                    required
                    value={accountPassword}
                    onChange={e => setAccountPassword(e.target.value)}
                    placeholder="ej: tu_nueva_clave"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Nombre Completo</label>
                  <input
                    type="text"
                    required
                    value={accountName}
                    onChange={e => setAccountName(e.target.value)}
                    placeholder="ej: Camilo Torrijos"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-neutral-400 uppercase tracking-wider text-[10px]">Correo de Notificaciones</label>
                  <input
                    type="email"
                    required
                    value={accountEmail}
                    onChange={e => setAccountEmail(e.target.value)}
                    placeholder="ej: quintoangulomps@gmail.com"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-900 flex justify-end">
                <button
                  id="btn-save-admin-account"
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-neutral-950 font-bold uppercase tracking-wider hover:bg-amber-400 cursor-pointer"
                >
                  <Save size={14} /> Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        )}

      </div>

      {/* Custom Confirmation Modal to bypass Iframe confirm restrictions */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-sm overflow-hidden rounded-sm border border-white/10 bg-[#0E0E0E] p-6 text-neutral-200 shadow-2xl">
            <h3 className="text-xs font-semibold tracking-[0.1em] uppercase text-white font-mono mb-2">
              {confirmModal.title}
            </h3>
            <p className="text-[11px] text-white/50 leading-relaxed font-light mb-6">
              {confirmModal.message}
            </p>
            <div className="flex items-center justify-end gap-3 text-[10px] font-semibold uppercase tracking-[0.15em]">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2.5 rounded-sm border border-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                }}
                className="px-4 py-2.5 rounded-sm bg-red-600 text-white hover:bg-red-500 transition-colors cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
