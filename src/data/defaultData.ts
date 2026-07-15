import { StudioState } from '../types';

export const INITIAL_STUDIO_STATE: StudioState = {
  hero: {
    title: "QUINTO ÁNGULO",
    subtitle: "ESTUDIO CREATIVO & AUDIOVISUAL",
    description: "Creamos narrativas visuales de alto impacto. Especialistas en cinematografía, comerciales, fotografía editorial y dirección creativa para marcas y proyectos independientes.",
    mediaType: 'image',
    mediaUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1600",
    primaryBtnText: "Sobre mí",
    secondaryBtnText: "Iniciar Sesión",
  },
  portfolioBg: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1600",
  projects: [
    {
      id: "proj-1",
      title: "La Luz de la Memoria",
      description: "Cortometraje documental sobre la preservación de la artesanía ancestral.",
      longDescription: "Un viaje cinematográfico íntimo que explora la vida de los últimos artesanos del norte, capturando la belleza de sus manos y el paso del tiempo en alta definición con ópticas anamórficas.",
      category: "Cinematografía",
      date: "2026-04-12",
      mainImage: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1000",
      gallery: [],
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videos: [
        { id: "v-1-1", title: "Teaser Oficial", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
        { id: "v-1-2", title: "Detrás de Cámaras", url: "https://vimeo.com/76979871" },
        { id: "v-1-3", title: "Escenas Adicionales", url: "https://vimeo.com/1084537" }
      ],
      isPrivate: false,
      files: [
        {
          id: "f-1",
          name: "Dossier_Cinematografico_Luz.pdf",
          size: "4.2 MB",
          fileUrl: "data:application/pdf;base64,JVBERi0xLjQKJ..."
        }
      ]
    },
    {
      id: "proj-2",
      title: "Neon Echoes - Campaña Urbana",
      description: "Video comercial y sesión de fotos editorial para marca de moda urbana.",
      longDescription: "Producción audiovisual de ritmo rápido inspirada en el ciberpunk y la cultura callejera. Grabado completamente de noche en el distrito financiero con luces de neón y efectos analógicos de cámara.",
      category: "Comercial",
      date: "2026-05-20",
      mainImage: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1000",
      gallery: [],
      videoUrl: "https://vimeo.com/76979871",
      videos: [
        { id: "v-2-1", title: "Corte Comercial Principal", url: "https://vimeo.com/76979871" },
        { id: "v-2-2", title: "Teaser Instagram (9:16)", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
      ],
      isPrivate: false,
      files: [
        {
          id: "f-2",
          name: "Neon_Echoes_MediaKit.zip",
          size: "18.5 MB",
          fileUrl: "data:application/zip;base64,UEsDBAoAAAAAA..."
        }
      ]
    },
    {
      id: "proj-3",
      title: "Silencio de la Cordillera",
      description: "Proyecto de fotografía de paisaje y naturaleza a gran escala.",
      longDescription: "Una colección de retratos de alta montaña que busca capturar la soledad y la inmensidad de los Andes en condiciones climáticas extremas. Realizado durante una expedición de 14 días.",
      category: "Fotografía",
      date: "2026-06-02",
      mainImage: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1000",
      gallery: [],
      videoUrl: "https://vimeo.com/76979871",
      videos: [
        { id: "v-3-1", title: "Silencio de la Altura (Drone 4K)", url: "https://vimeo.com/76979871" },
        { id: "v-3-2", title: "Expedición Documental", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
      ],
      isPrivate: false,
      files: []
    },
    {
      id: "proj-private-1",
      title: "Proyecto Premium: Entrega Final Clientes",
      description: "Video corporativo de lanzamiento y archivos de edición masterizados.",
      longDescription: "Campaña exclusiva y privada para clientes premium. Contiene cortes comerciales de 30s, 60s, y archivos originales listos para distribución en redes sociales y televisión.",
      category: "Comercial",
      date: "2026-06-25",
      mainImage: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1000",
      gallery: [],
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videos: [
        { id: "v-p-1", title: "Video Corporativo Master", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
        { id: "v-p-2", title: "Comercial de TV 30 Segundos", url: "https://vimeo.com/76979871" }
      ],
      isPrivate: true,
      files: [
        {
          id: "f-private-1",
          name: "Video_Corporativo_Final_4K.mp4",
          size: "450 MB",
          fileUrl: "data:video/mp4;base64,AAAAHGZ0eXBtcDQy..."
        },
        {
          id: "f-private-2",
          name: "Graficas_Promocionales_Editable.psd",
          size: "125 MB",
          fileUrl: "data:image/vnd.adobe.photoshop;base64,8BPS..."
        },
        {
          id: "f-private-3",
          name: "Guia_de_Estilo_y_Marca.pdf",
          size: "8.1 MB",
          fileUrl: "data:application/pdf;base64,JVBERi0xLjQKJ..."
        }
      ]
    }
  ],
  gallery: [
    {
      id: "gal-1",
      title: "Mirada Cinematográfica",
      category: "Retratos",
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800",
      createdAt: "2026-01-10"
    },
    {
      id: "gal-2",
      title: "Set en Acción",
      category: "Detrás de Cámaras",
      url: "https://images.unsplash.com/photo-1478720143022-345ec57782ee?auto=format&fit=crop&q=80&w=800",
      createdAt: "2026-02-15"
    },
    {
      id: "gal-3",
      title: "Estética Minimalista",
      category: "Conceptual",
      url: "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&q=80&w=800",
      createdAt: "2026-03-01"
    },
    {
      id: "gal-4",
      title: "Luces de Estudio",
      category: "Detrás de Cámaras",
      url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800",
      createdAt: "2026-03-20"
    },
    {
      id: "gal-5",
      title: "Contraluz",
      category: "Retratos",
      url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800",
      createdAt: "2026-04-05"
    },
    {
      id: "gal-6",
      title: "Espacio Sagrado",
      category: "Conceptual",
      url: "https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?auto=format&fit=crop&q=80&w=800",
      createdAt: "2026-05-12"
    }
  ],
  galleryCategories: ["Todos", "Retratos", "Detrás de Cámaras", "Conceptual"],
  about: {
    name: "Camilo Torrijos",
    title: "Director Audiovisual & Fotógrafo",
    profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800",
    bio: "Soy director y fotógrafo apasionado por encontrar la simetría perfecta y la luz natural en cada composición.",
    experience: "Más de 8 años capturando momentos cinematográficos y desarrollando comerciales de alto impacto para marcas líderes en Latinoamérica. Mi meta es transformar ideas complejas en narrativas visuales elegantes e inolvidables.",
    history: "Quinto Ángulo Studio nació bajo la premisa de explorar los límites tradicionales del encuadre. El 'quinto ángulo' representa esa perspectiva inusual, fuera de los estándares tradicionales, que otorga un carácter premium y original a cada producción.",
    services: [
      {
        id: "srv-1",
        title: "Cinematografía & Dirección",
        description: "Dirección completa de cortometrajes, videos musicales y documentales con enfoque artístico.",
        icon: "Film"
      },
      {
        id: "srv-2",
        title: "Comerciales & Videoclips",
        description: "Contenido publicitario de alta conversión adaptado para televisión, pantallas gigantes y redes.",
        icon: "Video"
      },
      {
        id: "srv-3",
        title: "Fotografía Editorial",
        description: "Sesiones fotográficas premium de retratos, portadas de revistas y moda con iluminación avanzada.",
        icon: "Camera"
      },
      {
        id: "srv-4",
        title: "Postproducción & Color",
        description: "Edición profesional, etalonaje cinematográfico (Color Grading) y optimización de audio envolvente.",
        icon: "Layers"
      }
    ]
  },
  contact: {
    email: "quintoangulomps@gmail.com",
    phone: "",
    address: "",
    socials: [
      { id: "soc-1", platform: "instagram", url: "https://instagram.com/quintoangulo" },
      { id: "soc-3", platform: "tiktok", url: "https://tiktok.com/@quintoangulo" },
      { id: "soc-4", platform: "facebook", url: "https://facebook.com/quintoangulo" }
    ]
  },
  users: [
    {
      id: "u-admin",
      username: "Camilo13",
      password: "Camilo@13",
      name: "Administrador Quinto Ángulo",
      role: "admin",
      isActive: true,
      assignedProjectIds: []
    },
    {
      id: "u-client1",
      username: "cliente1",
      password: "123", // easy password for testing
      name: "Santiago Moda Co.",
      role: "client",
      isActive: true,
      assignedProjectIds: ["proj-private-1", "proj-2"]
    }
  ],
  logoConfig: {
    badgeText: "5º",
    titleText: "QUINTO ÁNGULO",
    subtitleText: "STUDIO",
    logoUrl: ""
  },
  galleryCategoryConfigs: [
    { name: "Retratos", date: "Junio 2026", showDate: true },
    { name: "Detrás de Cámaras", date: "Temporada 2026", showDate: true },
    { name: "Conceptual", date: "12 de junio de 2026", showDate: true }
  ],
  enableTutorial: true,
  tutorialVersion: 1
};
