import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { StudioState, Project, GalleryItem, AboutConfig, ContactConfig, User, HeroConfig, LogoConfig } from '../types';
import { INITIAL_STUDIO_STATE } from '../data/defaultData';

const STORAGE_KEY = 'quinto_angulo_studio_state_v1';
const AUTH_KEY = 'quinto_angulo_studio_auth_v1';

interface StoreContextType {
  state: StudioState;
  currentUser: User | null;
  loginError: string | null;
  isLoading: boolean;
  
  // Auth actions
  login: (username: string, password: string, customUserList?: User[]) => boolean;
  logout: () => void;
  
  // Content management actions
  updateHero: (hero: HeroConfig) => void;
  updatePortfolioBg: (url: string) => void;
  
  // Project actions
  saveProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  
  // Gallery actions
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'createdAt'>) => void;
  addGalleryItems: (items: Omit<GalleryItem, 'id' | 'createdAt'>[]) => void;
  deleteGalleryItem: (id: string) => void;
  addGalleryCategory: (category: string) => void;
  deleteGalleryCategory: (category: string) => void;
  updateGalleryCategoryConfig: (config: { name: string; date?: string; showDate?: boolean }) => void;
  updateTutorialSettings: (enable: boolean, resetForEveryone?: boolean) => void;
  
  // About actions
  updateAbout: (about: AboutConfig) => void;
  
  // Contact actions
  updateContact: (contact: ContactConfig) => void;
  
  // Logo actions
  updateLogoConfig: (logoConfig: LogoConfig) => void;
  
  // User actions
  saveUser: (user: User) => void;
  deleteUser: (id: string) => void;
  trackDownload: (userId: string, fileName: string, section: string) => void;
  
  // Helper base64 converter
  fileToBase64: (file: File) => Promise<string>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudioState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : INITIAL_STUDIO_STATE;
    } catch {
      return INITIAL_STUDIO_STATE;
    }
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize store and auth from backend (with localStorage fallback)
  useEffect(() => {
    async function loadData() {
      let activeState = state;
      try {
        const response = await fetch(`/api/state?_t=${Date.now()}`, { cache: 'no-store' });
        if (response.ok) {
          const serverState = await response.json();
          setState(serverState);
          activeState = serverState;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(serverState));
        } else {
          throw new Error('Failed to load state from server');
        }
      } catch (e) {
        console.warn('Failed to load database from server, falling back to localStorage:', e);
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
          try {
            activeState = JSON.parse(storedData);
            setState(activeState);
          } catch (err) {
            activeState = INITIAL_STUDIO_STATE;
            setState(activeState);
          }
        } else {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STUDIO_STATE));
          setState(INITIAL_STUDIO_STATE);
        }
      } finally {
        setIsLoading(false);
      }

      try {
        const storedAuth = sessionStorage.getItem(AUTH_KEY);
        if (storedAuth) {
          const parsedAuth = JSON.parse(storedAuth);
          // Sync with the latest user object in the activeState to avoid stale sessions
          const freshUser = activeState.users.find(u => u.id === parsedAuth.id);
          if (freshUser) {
            setCurrentUser(freshUser);
            sessionStorage.setItem(AUTH_KEY, JSON.stringify(freshUser));
          } else {
            setCurrentUser(parsedAuth);
          }
        }
      } catch (authError) {
        console.error('Failed to load auth from sessionStorage:', authError);
      }
    }

    loadData();
  }, []);

  // Sync state to localStorage and server whenever it changes
  useEffect(() => {
    if (isLoading) return; // Wait until initial data has loaded from server

    const syncState = async () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      try {
        await fetch('/api/state', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(state),
        });
      } catch (e) {
        console.error('Failed to sync state to server:', e);
      }
    };

    const timer = setTimeout(() => {
      syncState();
    }, 400); // 400ms debounce to batch quick successive edits

    return () => clearTimeout(timer);
  }, [state, isLoading]);

  // Auth functions
  const login = (username: string, password: string, customUserList?: User[]): boolean => {
    setLoginError(null);
    const usersSource = customUserList || state.users;
    const user = usersSource.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (user) {
      if (!user.isActive) {
        setLoginError('Esta cuenta está desactivada por el administrador.');
        return false;
      }
      setCurrentUser(user);
      sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
      return true;
    } else {
      setLoginError('Usuario o contraseña incorrectos.');
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(AUTH_KEY);
  };

  // Update Hero
  const updateHero = (hero: HeroConfig) => {
    setState(prev => ({ ...prev, hero }));
  };

  // Update Portfolio Background Image
  const updatePortfolioBg = (url: string) => {
    setState(prev => ({ ...prev, portfolioBg: url }));
  };

  // Add or Edit Project
  const saveProject = (project: Project) => {
    setState(prev => {
      const projectIndex = prev.projects.findIndex(p => p.id === project.id);
      let newProjects = [...prev.projects];

      if (projectIndex >= 0) {
        newProjects[projectIndex] = project;
      } else {
        newProjects.push(project);
      }
      return { ...prev, projects: newProjects };
    });
  };

  // Delete Project
  const deleteProject = (id: string) => {
    setState(prev => {
      const newProjects = prev.projects.filter(p => p.id !== id);
      return { ...prev, projects: newProjects };
    });
  };

  // Add Gallery Item
  const addGalleryItem = (item: Omit<GalleryItem, 'id' | 'createdAt'>) => {
    const newItem: GalleryItem = {
      ...item,
      id: `gal-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setState(prev => {
      const newGallery = [newItem, ...prev.gallery];
      const categoriesSet = new Set(prev.galleryCategories);
      categoriesSet.add(item.category);
      return {
        ...prev,
        gallery: newGallery,
        galleryCategories: Array.from(categoriesSet)
      };
    });
  };

  // Add Multiple Gallery Items
  const addGalleryItems = (items: Omit<GalleryItem, 'id' | 'createdAt'>[]) => {
    const newItems: GalleryItem[] = items.map((item, idx) => ({
      ...item,
      id: `gal-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString().split('T')[0]
    }));

    setState(prev => {
      const newGallery = [...newItems, ...prev.gallery];
      const categoriesSet = new Set(prev.galleryCategories);
      items.forEach(item => categoriesSet.add(item.category));
      return {
        ...prev,
        gallery: newGallery,
        galleryCategories: Array.from(categoriesSet)
      };
    });
  };

  // Delete Gallery Item
  const deleteGalleryItem = (id: string) => {
    setState(prev => {
      const newGallery = prev.gallery.filter(item => item.id !== id);
      return { ...prev, gallery: newGallery };
    });
  };

  // Add Gallery Category
  const addGalleryCategory = (category: string) => {
    const trimmed = category.trim();
    if (trimmed) {
      setState(prev => {
        if (prev.galleryCategories.includes(trimmed)) return prev;
        return {
          ...prev,
          galleryCategories: [...prev.galleryCategories, trimmed]
        };
      });
    }
  };

  // Delete Gallery Category (and its elements)
  const deleteGalleryCategory = (category: string) => {
    setState(prev => {
      const newCategories = prev.galleryCategories.filter(c => c !== category);
      const newGallery = prev.gallery.filter(item => item.category !== category);
      const newCategoryConfigs = (prev.galleryCategoryConfigs || []).filter(c => c.name !== category);
      return {
        ...prev,
        galleryCategories: newCategories,
        gallery: newGallery,
        galleryCategoryConfigs: newCategoryConfigs
      };
    });
  };

  // Update Gallery Category Config
  const updateGalleryCategoryConfig = (config: { name: string; date?: string; showDate?: boolean }) => {
    setState(prev => {
      const currentConfigs = prev.galleryCategoryConfigs || [];
      const index = currentConfigs.findIndex(c => c.name === config.name);
      let newConfigs = [...currentConfigs];
      if (index >= 0) {
        newConfigs[index] = { ...newConfigs[index], ...config };
      } else {
        newConfigs.push({ name: config.name, date: config.date, showDate: config.showDate ?? true });
      }
      return {
        ...prev,
        galleryCategoryConfigs: newConfigs
      };
    });
  };

  // Update Tutorial Settings
  const updateTutorialSettings = (enable: boolean, resetForEveryone?: boolean) => {
    setState(prev => {
      const nextVersion = resetForEveryone ? (prev.tutorialVersion || 1) + 1 : (prev.tutorialVersion || 1);
      return {
        ...prev,
        enableTutorial: enable,
        tutorialVersion: nextVersion
      };
    });
  };

  // Update About info
  const updateAbout = (about: AboutConfig) => {
    setState(prev => ({ ...prev, about }));
  };

  // Update Contact info
  const updateContact = (contact: ContactConfig) => {
    setState(prev => ({ ...prev, contact }));
  };

  // Update Logo Config
  const updateLogoConfig = (logoConfig: LogoConfig) => {
    setState(prev => ({ ...prev, logoConfig }));
  };

  // Save/Create/Update User
  const saveUser = (user: User) => {
    setState(prev => {
      const userIndex = prev.users.findIndex(u => u.id === user.id);
      let newUsers = [...prev.users];

      if (userIndex >= 0) {
        newUsers[userIndex] = user;
      } else {
        newUsers.push(user);
      }
      return { ...prev, users: newUsers };
    });

    // If updating current user, refresh current state
    if (currentUser && currentUser.id === user.id) {
      setCurrentUser(user);
      sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
    }
  };

  // Delete User
  const deleteUser = (id: string) => {
    // Prevent deleting the main admin to avoid lockouts
    if (id === 'u-admin') return;

    setState(prev => {
      const newUsers = prev.users.filter(u => u.id !== id);
      return { ...prev, users: newUsers };
    });
  };

  // Track Download
  const trackDownload = (userId: string, fileName: string, section: string) => {
    setState(prev => {
      const userIndex = prev.users.findIndex(u => u.id === userId);
      if (userIndex >= 0) {
        const user = prev.users[userIndex];
        const downloads = user.downloads || [];
        const newDownload = {
          id: `dl-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          fileName,
          section,
          timestamp: new Date().toISOString()
        };
        const updatedUser = {
          ...user,
          downloads: [newDownload, ...downloads]
        };
        const newUsers = [...prev.users];
        newUsers[userIndex] = updatedUser;

        // If updating current user, refresh current state inside block
        setTimeout(() => {
          if (currentUser && currentUser.id === userId) {
            setCurrentUser(updatedUser);
            sessionStorage.setItem(AUTH_KEY, JSON.stringify(updatedUser));
          }
        }, 0);

        return { ...prev, users: newUsers };
      }
      return prev;
    });
  };
  // Helper file converter
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        currentUser,
        loginError,
        isLoading,
        login,
        logout,
        updateHero,
        updatePortfolioBg,
        saveProject,
        deleteProject,
        addGalleryItem,
        addGalleryItems,
        deleteGalleryItem,
        addGalleryCategory,
        deleteGalleryCategory,
        updateGalleryCategoryConfig,
        updateTutorialSettings,
        updateAbout,
        updateContact,
        updateLogoConfig,
        saveUser,
        deleteUser,
        trackDownload,
        fileToBase64,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
