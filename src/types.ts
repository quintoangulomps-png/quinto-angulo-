export interface HeroConfig {
  title: string;
  subtitle: string;
  description: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  primaryBtnText: string;
  secondaryBtnText: string;
}

export interface ProjectVideo {
  id: string;
  title: string;
  url: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  category: string;
  date: string;
  mainImage: string;
  gallery: string[]; // kept for general asset fallback or reference
  videoUrl?: string; // Vimeo or YouTube URL
  videos?: ProjectVideo[]; // list of video clips (episodes) for direct playback
  isPrivate: boolean; // if true, only assigned clients can see
  files: ProjectFile[];
}

export interface ProjectFile {
  id: string;
  name: string;
  size: string;
  fileUrl: string; // base64 or download link
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  url: string; // base64 or link
  createdAt: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string; // icon name from Lucide
}

export interface AboutConfig {
  name: string;
  title: string;
  profileImage: string;
  bio: string;
  experience: string;
  history: string;
  services: Service[];
}

export interface SocialLink {
  id: string;
  platform: 'instagram' | 'youtube' | 'tiktok' | 'linkedin' | 'facebook' | 'vimeo' | 'twitter';
  url: string;
}

export interface ContactConfig {
  email: string;
  phone: string;
  address: string;
  socials: SocialLink[];
}

export interface User {
  id: string;
  username: string;
  password?: string; // kept for simulation
  name: string;
  role: 'admin' | 'client' | 'user';
  isActive: boolean;
  assignedProjectIds: string[]; // projects this client can view/download
  email?: string;
  bio?: string;
  profileImage?: string;
  downloads?: Array<{
    id: string;
    fileName: string;
    section: string;
    timestamp: string;
  }>;
}

export interface LogoConfig {
  badgeText: string;
  titleText: string;
  subtitleText: string;
  logoUrl?: string;
}

export interface GalleryCategoryConfig {
  name: string;
  date?: string; // e.g. "12 de junio de 2026", "Junio 2026", etc.
  showDate?: boolean;
}

export interface StudioState {
  hero: HeroConfig;
  portfolioBg: string; // personal background photo URL
  projects: Project[];
  gallery: GalleryItem[];
  galleryCategories: string[];
  galleryCategoryConfigs?: GalleryCategoryConfig[];
  about: AboutConfig;
  contact: ContactConfig;
  users: User[];
  logoConfig?: LogoConfig;
  enableTutorial?: boolean;
  tutorialVersion?: number;
}
