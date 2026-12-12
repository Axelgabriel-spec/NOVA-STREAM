const STREAM_URLS = {
  home: 'https://pluto.tv/latam/home/',
  live: 'https://pluto.tv/latam/watch/live-tv/',
  search: 'https://pluto.tv/latam/search'
};

// =========================================================================
// CONFIGURACIÓN DE YOUTUBE DATA API V3
// =========================================================================
const YOUTUBE_API_KEY = 'AIzaSyDpdrIeUXhyFR0SoEEpVeCo6A5OmdeHny4';

const YOUTUBE_SERIES_CATEGORIES = [
  { query: "serie completa capitulos en español latino", section: "Series Destacadas", type: "serie", maxResults: 10 },
  { query: "anime capitulos completos español latino oficial", section: "Anime y Animación", type: "serie", maxResults: 10 },
  { query: "pelicula completa en español latino hd oficial", section: "Películas Completas", type: "pelicula", maxResults: 10 },
  { query: "caricaturas retro capitulos completos español latino", section: "Animación Retro", type: "serie", maxResults: 8 },
  { query: "documental completo español dw", section: "Documentales", type: "documental", maxResults: 8 }
];

// =========================================================================
// CATÁLOGO BASE DE SERIES, PELÍCULAS Y DOCUMENTALES
// =========================================================================
const catalog = [
  // --- CATEGORÍA: NICKELODEON TEEN ---
  {
    id: 1,
    title: "Victorious",
    type: "serie",
    section: "Nickelodeon Teen",
    year: 2026,
    duration: "4 Temp.",
    match: "99%",
    genre: "Comedia • Música",
    img: "https://image.tmdb.org/t/p/w500/8f0l6w9p8x5y0z7k3m2n4b1v6c8.jpg", // Póster o usa el de abajo
    img: "https://m.media-amazon.com/images/M/MV5BMTY3MzI0MjI0Nl5BMl5BanBnXkFtZTcwMzI3NzM3Mw@@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://pluto.tv/latam/on-demand/series/victorious-latam",
    plutoUrl: "https://pluto.tv/latam/on-demand/series/victorious-latam",
    desc: "Tori Vega entra inesperadamente a Hollywood Arts, una prestigiosa escuela secundaria de artes escénicas llena de estudiantes excéntricos y talentosos."
  },
  {
    id: 2,
    title: "Sam & Cat",
    type: "serie",
    section: "Nickelodeon Teen",
    year: 2026,
    duration: "1 Temp.",
    match: "98%",
    genre: "Comedia • Juvenil",
    img: "https://m.media-amazon.com/images/M/MV5BMTc2NDM1NTE0Ml5BMl5BanBnXkFtZTgwOTMyMjE3MDE@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://pluto.tv/latam/on-demand/series/sam-and-cat-latam",
    plutoUrl: "https://pluto.tv/latam/on-demand/series/sam-and-cat-latam",
    desc: "Sam Puckett y Cat Valentine se convierten en mejores amigas, compañeras de cuarto y socias de un divertido negocio de niñeras en Los Ángeles."
  },
  {
    id: 3,
    title: "Big Time Rush",
    type: "serie",
    section: "Nickelodeon Teen",
    year: 2026,
    duration: "4 Temp.",
    match: "97%",
    genre: "Comedia • Música",
    img: "https://m.media-amazon.com/images/M/MV5BMTQ3OTY2MzA4NV5BMl5BanBnXkFtZTcwNjQ0MzM3Mw@@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://pluto.tv/latam/on-demand/series/big-time-rush-latam",
    plutoUrl: "https://pluto.tv/latam/on-demand/series/big-time-rush-latam",
    desc: "Cuatro jugadores de hockey de Minnesota ven cambiar sus vidas de la noche a la mañana cuando son elegidos para formar una banda pop en Hollywood."
  },
  {
    id: 4,
    title: "The Thundermans",
    type: "serie",
    section: "Nickelodeon Teen",
    year: 2026,
    duration: "4 Temp.",
    match: "98%",
    genre: "Superhéroes • Comedia",
    img: "https://m.media-amazon.com/images/M/MV5BMTg4MjA2NTQ1NF5BMl5BanBnXkFtZTgwMDE5Njk0MDE@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://pluto.tv/latam/on-demand/series/the-thundermans-latam",
    plutoUrl: "https://pluto.tv/latam/on-demand/series/the-thundermans-latam",
    desc: "Una familia suburbana con superpoderes intenta llevar una vida normal mientras los mellizos Phoebe y Max compiten por sus habilidades."
  },
  {
    id: 5,
    title: "Game Shakers",
    type: "serie",
    section: "Nickelodeon Teen",
    year: 2026,
    duration: "3 Temp.",
    match: "96%",
    genre: "Comedia • Videojuegos",
    img: "https://m.media-amazon.com/images/M/MV5BNjM3MzYxMzYtZGRlNC00OTY2LWIyODAtZmM3YzM2ZThjZDRlXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://pluto.tv/latam/on-demand/series/game-shakers-latam",
    plutoUrl: "https://pluto.tv/latam/on-demand/series/game-shakers-latam",
    desc: "Dos chicas de séptimo grado crean un videojuego viral para un proyecto escolar y fundan una exitosa empresa en Brooklyn."
  },
  {
    id: 6,
    title: "iCarly",
    type: "serie",
    section: "Nickelodeon Teen",
    year: 2026,
    duration: "6 Temp.",
    match: "99%",
    genre: "Comedia • Juvenil",
    img: "https://m.media-amazon.com/images/M/MV5BMjE0NjI4NTc2MF5BMl5BanBnXkFtZTcwMzI3NzM3Mw@@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://pluto.tv/latam/live-tv/icarly",
    plutoUrl: "https://pluto.tv/latam/live-tv/icarly",
    desc: "Carly Shay y sus mejores amigos Sam y Freddie producen su propio programa web desde casa y se convierten en fenómenos de internet."
  },

  // --- CATEGORÍA: CINE Y CLÁSICOS EN YOUTUBE ---
  {
    id: 7,
    youtubeId: "H91BxkiuIAE",
    title: "La Noche de los Muertos Vivientes",
    type: "pelicula",
    section: "Cine y Clásicos en YouTube",
    year: 1968,
    duration: "1h 36m • HD",
    match: "98%",
    genre: "Terror • Culto",
    img: "https://m.media-amazon.com/images/M/MV5BMzRmN2E1ZDUtZDc2ZC00ZmI3LTkwOTctNzE2ZDIzMGJiMTYzXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://www.youtube-nocookie.com/embed/H91BxkiuIAE?autoplay=1",
    plutoUrl: "https://www.youtube.com/watch?v=H91BxkiuIAE",
    desc: "Un grupo de desconocidos se refugia en una granja aislada de Pensilvania mientras los muertos cobran vida y atacan a los vivos."
  },
  {
    id: 8,
    youtubeId: "FC6jFoYm3xs",
    title: "Nosferatu: Una Sinfonía del Horror",
    type: "pelicula",
    section: "Cine y Clásicos en YouTube",
    year: 1922,
    duration: "1h 34m • Clásico",
    match: "97%",
    genre: "Terror • Expresionismo",
    img: "https://m.media-amazon.com/images/M/MV5BMTAxYjEyMTctZTg3Ni00MGZmLWIxMmMtOGM2NTFiY2U3MmExXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://www.youtube-nocookie.com/embed/FC6jFoYm3xs?autoplay=1",
    plutoUrl: "https://www.youtube.com/watch?v=FC6jFoYm3xs",
    desc: "El misterioso Conde Orlok convoca a un agente inmobiliario a su castillo en los Cárpatos antes de desatar una plaga en la ciudad."
  },
  {
    id: 9,
    youtubeId: "xFrGuyw1V8s",
    title: "Viaje a la Luna (Georges Méliès)",
    type: "pelicula",
    section: "Cine y Clásicos en YouTube",
    year: 1902,
    duration: "14m • Restaurada",
    match: "99%",
    genre: "Ciencia Ficción • Aventura",
    img: "https://m.media-amazon.com/images/M/MV5BMzllM2U3M2YtOTcxMi00NzU3LWE1YzItOTk0MDUwMWU0ZjUzXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://www.youtube-nocookie.com/embed/xFrGuyw1V8s?autoplay=1",
    plutoUrl: "https://www.youtube.com/watch?v=xFrGuyw1V8s",
    desc: "La obra maestra pionera de la ciencia ficción donde un grupo de astrónomos viaja a la Luna dentro de una cápsula disparada por un cañón gigante."
  },
  {
    id: 10,
    youtubeId: "844k70B84kY",
    title: "Charada (Audrey Hepburn & Cary Grant)",
    type: "pelicula",
    section: "Cine y Clásicos en YouTube",
    year: 1963,
    duration: "1h 53m • HD",
    match: "98%",
    genre: "Suspenso • Romance",
    img: "https://m.media-amazon.com/images/M/MV5BMTA0Y2Y5Y2ItYmM1ZS00NTRmLTk0MTUtNjY5NzM2YzY2YzY2XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://www.youtube-nocookie.com/embed/844k70B84kY?autoplay=1",
    plutoUrl: "https://www.youtube.com/watch?v=844k70B84kY",
    desc: "Tras regresar a París y descubrir que su esposo ha sido asesinado, una mujer es perseguida por tres hombres que buscan una fortuna desaparecida."
  },
  {
    id: 11,
    youtubeId: "o2hA_7o2W2g",
    title: "El Fantasma de la Ópera",
    type: "pelicula",
    section: "Cine y Clásicos en YouTube",
    year: 1925,
    duration: "1h 46m • Clásico",
    match: "96%",
    genre: "Misterio • Drama",
    img: "https://m.media-amazon.com/images/M/MV5BMTg3NzM0OTQ0Nl5BMl5BanBnXkFtZTgwMzI3NzM3Mw@@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://www.youtube-nocookie.com/embed/o2hA_7o2W2g?autoplay=1",
    plutoUrl: "https://www.youtube.com/watch?v=o2hA_7o2W2g",
    desc: "Un compositor desfigurado que habita en las catacumbas de la Ópera de París se obsesiona con impulsar la carrera de una joven soprano."
  },
  {
    id: 12,
    youtubeId: "S3P5E65G_nA",
    title: "Planeta Tierra: Maravillas Naturales 4K",
    type: "documental",
    section: "Cine y Clásicos en YouTube",
    year: 2025,
    duration: "52m • 4K UHD",
    match: "99%",
    genre: "Naturaleza • Documental",
    img: "https://m.media-amazon.com/images/M/MV5BNmZlYzIzMTItY2EzYS00YTEyLTg0ZjEtMDMzZjM3ODdhN2UzXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    iframeUrl: "https://www.youtube-nocookie.com/embed/S3P5E65G_nA?autoplay=1",
    plutoUrl: "https://www.youtube.com/watch?v=S3P5E65G_nA",
    desc: "Un recorrido visual en ultra alta definición por los paisajes más impresionantes, selvas tropicales y arrecifes del mundo."
  }
];

const soundtrackAlbums = [
  { id: "alb-horizonte", mediaTitle: "Horizonte Silencioso", title: "Horizonte Silencioso (Original Series Soundtrack)", artist: "Kaelen Vance", year: 2026, cover: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80" },
  { id: "alb-neon", mediaTitle: "Neón en Tokio", title: "Neón en Tokio (Synthwave Motion Picture Score)", artist: "AKIRA-9 & Sora", year: 2025, cover: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&w=600&q=80" },
  { id: "alb-oceanos", mediaTitle: "Planeta Salvaje: Océanos", title: "Planeta Salvaje: Océanos (Symphonic Suite)", artist: "Orquesta Filarmónica Nórdica", year: 2026, cover: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=600&q=80" },
  { id: "alb-orbita", mediaTitle: "La Última Órbita", title: "La Última Órbita (Original Score)", artist: "Elena Rostova", year: 2024, cover: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80" },
  { id: "alb-valen", mediaTitle: "Crónicas de Valen", title: "Crónicas de Valen: Temporada 1-3 OST", artist: "Bramwell & Choir", year: 2025, cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80" },
  { id: "alb-codigo", mediaTitle: "Código Cero", title: "Código Cero (Electronic Thriller OST)", artist: "NullPointer", year: 2026, cover: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80" }
];

const soundtrackTracks = [
  { id: 101, albumId: "alb-horizonte", mediaTitle: "Horizonte Silencioso", title: "Señal en el Abismo (Tema Principal)", artist: "Kaelen Vance", durationSec: 194, tempo: 72, scale: [146.83, 174.61, 220.00, 261.63, 293.66], wave: "sine", audioUrl: "", downloadUrl: "" },
  { id: 102, albumId: "alb-horizonte", mediaTitle: "Horizonte Silencioso", title: "Bajo el Hielo Ártico", artist: "Kaelen Vance", durationSec: 168, tempo: 66, scale: [130.81, 155.56, 196.00, 233.08, 261.63], wave: "triangle", audioUrl: "", downloadUrl: "" },
  { id: 103, albumId: "alb-neon", mediaTitle: "Neón en Tokio", title: "Lluvia de Neón 2099", artist: "AKIRA-9 & Sora", durationSec: 212, tempo: 118, scale: [110.00, 130.81, 164.81, 196.00, 220.00], wave: "sawtooth", audioUrl: "", downloadUrl: "" },
  { id: 104, albumId: "alb-neon", mediaTitle: "Neón en Tokio", title: "Persecución en Shibuya", artist: "AKIRA-9", durationSec: 185, tempo: 128, scale: [146.83, 164.81, 174.61, 220.00, 246.94], wave: "sawtooth", audioUrl: "", downloadUrl: "" },
  { id: 105, albumId: "alb-oceanos", mediaTitle: "Planeta Salvaje: Océanos", title: "Bioluminiscencia", artist: "Orquesta Filarmónica Nórdica", durationSec: 230, tempo: 68, scale: [174.61, 220.00, 261.63, 329.63, 349.23], wave: "sine", audioUrl: "", downloadUrl: "" },
  { id: 106, albumId: "alb-orbita", mediaTitle: "La Última Órbita", title: "Gravedad Cero", artist: "Elena Rostova", durationSec: 205, tempo: 62, scale: [164.81, 196.00, 246.94, 293.66, 329.63], wave: "sine", audioUrl: "", downloadUrl: "" },
  { id: 107, albumId: "alb-orbita", mediaTitle: "La Última Órbita", title: "Reentrada Atmosférica", artist: "Elena Rostova", durationSec: 176, tempo: 96, scale: [146.83, 174.61, 220.00, 246.94, 293.66], wave: "triangle", audioUrl: "", downloadUrl: "" },
  { id: 108, albumId: "alb-valen", mediaTitle: "Crónicas de Valen", title: "El Juramento del Norte", artist: "Bramwell & Choir", durationSec: 242, tempo: 84, scale: [130.81, 146.83, 196.00, 220.00, 261.63], wave: "triangle", audioUrl: "", downloadUrl: "" },
  { id: 109, albumId: "alb-codigo", mediaTitle: "Código Cero", title: "Algoritmo Fantasma", artist: "NullPointer", durationSec: 162, tempo: 122, scale: [110.00, 146.83, 164.81, 220.00, 261.63], wave: "sawtooth", audioUrl: "", downloadUrl: "" },
  { id: 110, albumId: "alb-codigo", mediaTitle: "Código Cero", title: "Cortafuegos Roto", artist: "NullPointer", durationSec: 190, tempo: 132, scale: [123.47, 146.83, 185.00, 220.00, 246.94], wave: "square", audioUrl: "", downloadUrl: "" }
];

const STORAGE_KEYS = {
  ACCOUNTS: 'novastream_accounts',
  ACTIVE_ID: 'novastream_active_account_id'
};

const ACCENT_PALETTES = {
  rose:    { main: '#e11d48', hover: '#be123c', soft: 'rgba(225, 29, 72, 0.2)' },
  blue:    { main: '#2563eb', hover: '#1d4ed8', soft: 'rgba(37, 99, 235, 0.2)' },
  purple:  { main: '#9333ea', hover: '#7e22ce', soft: 'rgba(147, 51, 234, 0.2)' },
  emerald: { main: '#059669', hover: '#047857', soft: 'rgba(5, 150, 105, 0.2)' },
  amber:   { main: '#d97706', hover: '#b45309', soft: 'rgba(217, 119, 6, 0.2)' }
};

const BG_THEMES = {
  deep:     { bg: '#0b0d13', card: '#141824', text: '#f3f4f6', border: 'rgba(255,255,255,0.1)', isLight: false },
  oled:     { bg: '#000000', card: '#0d0d10', text: '#ffffff', border: 'rgba(255,255,255,0.12)', isLight: false },
  midnight: { bg: '#090d16', card: '#11192b', text: '#f1f5f9', border: 'rgba(148,163,184,0.16)', isLight: false },
  light:    { bg: '#f3f4f6', card: '#ffffff', text: '#111827', border: 'rgba(17,24,39,0.12)', isLight: true }
};

const DEFAULT_SETTINGS = {
  accent: 'rose',
  theme: 'deep',
  density: 'standard',
  autoplay: false,
  showMatch: true,
  quality: '4K HDR',
  screenMode: 'desktop',
  sidebarColor: '#0d1018'
};

let accountsList = [];
let activeAccountId = null;
let currentUser = null;
let isManageAccountsMode = false;
let pendingDeleteAccountId = null;
let tempRegPhotoData = null;

let myList = [];
let watchedIds = [];
let likedTrackIds = [];
let userPrefs = { ...DEFAULT_SETTINGS };
let currentView = 'video';
let currentFilter = 'all';
let currentMusicFilter = 'all';
let currentModalItem = null;

let audioCtx = null;
let audioStepTimer = null;
let audioProgressTimer = null;
let currentTrackIndex = -1;
let isAudioPlaying = false;
let isShuffleEnabled = false;
let isRepeatEnabled = false;
let isAudioMuted = false;
let audioVolume = 0.7;
let trackElapsedSec = 0;

// =========================================================================
// BLOQUEO DE SCROLL EN MÓVIL CUANDO HAY UN MODAL ABIERTO
// =========================================================================
function setBodyModalLock(isLocked) {
  document.body.style.overflow = isLocked ? 'hidden' : '';
  document.documentElement.style.overflowX = 'hidden';
}

// =========================================================================
// 1. INTEGRACIÓN YOUTUBE DATA API V3 (SERIES Y PELÍCULAS INDIVIDUALES)
// =========================================================================
function limpiarTituloSerie(rawTitle) {
  const txt = document.createElement('textarea');
  txt.innerHTML = rawTitle;
  return txt.value
    .replace(/\|.*$/g, '')
    .replace(/\(.*?(completa|español|latino|hd|full|oficial).*?\)/gi, '')
    .replace(/\[.*?(completa|español|latino|hd|full|oficial).*?\]/gi, '')
    .trim();
}

function construirUrlEmbedYouTube(videoIdOrUrl) {
  let videoId = videoIdOrUrl;
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = String(videoIdOrUrl).match(regExp);
  if (match && match[1]) videoId = match[1];

  const originParam = (window.location.origin && window.location.origin.startsWith('http'))
    ? `&origin=${encodeURIComponent(window.location.origin)}`
    : '';

  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1${originParam}`;
}

async function cargarSeriesYPeliculasIndividuales() {
  if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'PEGA_AQUI_TU_API_KEY_DE_YOUTUBE') {
    return;
  }

  let nextId = 500;
  let totalAgregados = 0;

  for (const cat of YOUTUBE_SERIES_CATEGORIES) {
    try {
      const endpoint = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&videoSyndicated=true&videoDuration=long&maxResults=${cat.maxResults}&q=${encodeURIComponent(cat.query)}&key=${YOUTUBE_API_KEY}`;
      const response = await fetch(endpoint);
      const data = await response.json();

      if (!data.items || data.items.length === 0) continue;

      const cardsIndividuales = data.items.map(item => {
        const videoId = item.id.videoId;
        const snippet = item.snippet;
        const tituloLimpio = limpiarTituloSerie(snippet.title);
        const portada = snippet.thumbnails?.maxres?.url
          || snippet.thumbnails?.standard?.url
          || snippet.thumbnails?.high?.url
          || snippet.thumbnails?.medium?.url;

        return {
          id: nextId++,
          youtubeId: videoId,
          title: tituloLimpio,
          type: cat.type,
          section: cat.section,
          year: new Date(snippet.publishedAt).getFullYear(),
          duration: cat.type === 'serie' ? 'Episodio / Temp.' : 'HD Gratis',
          match: "98%",
          genre: snippet.channelTitle,
          img: portada,
          iframeUrl: construirUrlEmbedYouTube(videoId),
          plutoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          desc: snippet.description || `Disfruta de ${tituloLimpio} disponible gratis en streaming.`
        };
      });

      catalog.push(...cardsIndividuales);
      totalAgregados += cardsIndividuales.length;
    } catch (error) {
      console.error(`Error cargando sección ${cat.section}:`, error);
    }
  }

  if (totalAgregados > 0) {
    renderCatalog(document.getElementById('searchInput')?.value || '');
    showToast(`Se cargaron ${totalAgregados} series y películas`);
  }
}

function abrirEnPlutoTV(titulo = '', seccion = 'search', urlDirecta = '') {
  if (urlDirecta) {
    window.open(urlDirecta, '_blank', 'noopener,noreferrer');
    return;
  }
  if (seccion === 'live') {
    window.open(STREAM_URLS.live, '_blank', 'noopener,noreferrer');
    return;
  }
  if (titulo) {
    if (navigator.clipboard) navigator.clipboard.writeText(titulo).catch(() => {});
    showToast(`Título "${titulo}" copiado para buscar`);
    window.open(STREAM_URLS.search, '_blank', 'noopener,noreferrer');
  } else {
    window.open(STREAM_URLS.home, '_blank', 'noopener,noreferrer');
  }
}

// =========================================================================
// 2. MENÚ VERTICAL ADAPTATIVO Y SISTEMA MULTICUENTA
// =========================================================================
function toggleMobileDrawer() {
  const sidebar = document.getElementById('verticalSidebar');
  const backdrop = document.getElementById('mobileDrawerBackdrop');
  if (!sidebar || !backdrop) return;
  const isClosed = sidebar.classList.contains('-translate-x-full');
  if (isClosed) {
    sidebar.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
  } else {
    closeMobileDrawer();
  }
}

function closeMobileDrawer() {
  const sidebar = document.getElementById('verticalSidebar');
  const backdrop = document.getElementById('mobileDrawerBackdrop');
  if (sidebar) sidebar.classList.add('-translate-x-full');
  if (backdrop) backdrop.classList.add('hidden');
}

function setScreenMode(mode) {
  userPrefs.screenMode = mode;
  applyScreenMode();
  savePreferences();
  showToast(mode === 'tv' ? 'Modo Smart TV activado' : 'Modo Computadora / Laptop activado');
}

function applyScreenMode() {
  const isTV = userPrefs.screenMode === 'tv';
  document.body.classList.toggle('smart-tv-active', isTV);

  const btnDesktop = document.getElementById('btnModeDesktop');
  const btnTV = document.getElementById('btnModeTV');
  if (btnDesktop && btnTV) {
    btnDesktop.className = isTV
      ? 'flex-1 py-1.5 px-2 rounded-lg font-semibold text-gray-300 hover:text-white transition cursor-pointer'
      : 'flex-1 py-1.5 px-2 rounded-lg font-semibold bg-accent text-white transition cursor-pointer';
    btnTV.className = isTV
      ? 'flex-1 py-1.5 px-2 rounded-lg font-semibold bg-accent text-white transition cursor-pointer'
      : 'flex-1 py-1.5 px-2 rounded-lg font-semibold text-gray-300 hover:text-white transition cursor-pointer';
  }
}

function setSidebarColor(hex) {
  userPrefs.sidebarColor = hex;
  document.documentElement.style.setProperty('--menu-bg', hex);
  const input = document.getElementById('sidebarColorInput');
  if (input) input.value = hex;
  savePreferences();
}

window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) closeMobileDrawer();
});

function getInitials(name) {
  if (!name) return 'US';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderUserAvatar(container, userObj, textSizeClass = 'text-xs') {
  if (!container) return;
  if (userObj && userObj.photo) {
    container.innerHTML = `<img src="${userObj.photo}" alt="${userObj.name}" class="w-full h-full object-cover" />`;
  } else {
    container.innerHTML = `<span class="${textSizeClass} font-extrabold">${getInitials(userObj ? userObj.name : 'US')}</span>`;
  }
}

function loadAccountsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    accountsList = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(accountsList)) accountsList = [];
  } catch (e) {
    accountsList = [];
  }
}

function saveAccountsToStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accountsList));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage:', e);
  }
}

function persistActiveAccountData() {
  if (!currentUser) return;
  const idx = accountsList.findIndex(acc => acc.id === currentUser.id);
  if (idx === -1) return;

  accountsList[idx] = {
    ...accountsList[idx],
    name: currentUser.name,
    email: currentUser.email,
    photo: currentUser.photo || null,
    myList: [...myList],
    watched: [...watchedIds],
    likedTracks: [...likedTrackIds],
    settings: { ...userPrefs }
  };
  currentUser = accountsList[idx];
  saveAccountsToStorage();
}

function hydrateStateFromAccount(account) {
  currentUser = account;
  activeAccountId = account.id;
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, account.id);
  } catch (e) {}

  myList = Array.isArray(account.myList) ? [...account.myList] : [];
  watchedIds = Array.isArray(account.watched) ? [...account.watched] : [];
  likedTrackIds = Array.isArray(account.likedTracks) ? [...account.likedTracks] : [];
  userPrefs = { ...DEFAULT_SETTINGS, ...(account.settings || {}) };

  currentView = 'video';
  currentFilter = 'all';
  currentMusicFilter = 'all';
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
}

function initAuth() {
  loadAccountsFromStorage();
  const savedActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);

  if (savedActiveId && accountsList.length > 0) {
    const activeAccount = accountsList.find(acc => acc.id === savedActiveId);
    if (activeAccount) {
      hydrateStateFromAccount(activeAccount);
      enterApp();
      return;
    }
  }

  if (accountsList.length > 0) {
    document.getElementById('appShell')?.classList.add('hidden');
    document.getElementById('authScreen')?.classList.remove('hidden');
    showAccountSelectorView(false);
    return;
  }

  document.getElementById('appShell')?.classList.add('hidden');
  document.getElementById('authScreen')?.classList.remove('hidden');
  showRegisterView(false);
}

function showAccountSelectorView(allowCancel = false) {
  isManageAccountsMode = false;
  document.getElementById('authError')?.classList.add('hidden');
  document.getElementById('registerAccountView')?.classList.add('hidden');
  document.getElementById('accountSelectorView')?.classList.remove('hidden');

  const cancelBtn = document.getElementById('cancelSwitchAccountBtn');
  if (cancelBtn) cancelBtn.classList.toggle('hidden', !(allowCancel && currentUser));

  const manageBtn = document.getElementById('toggleManageAccountsBtn');
  if (manageBtn) manageBtn.textContent = 'Administrar cuentas';
  renderNetflixProfilesGrid();
}

function showRegisterView(canGoBack = true) {
  clearRegPhoto();
  document.getElementById('registerForm')?.reset();
  const prev = document.getElementById('regInitialsPreview');
  if (prev) prev.textContent = 'US';
  document.getElementById('authError')?.classList.add('hidden');

  document.getElementById('accountSelectorView')?.classList.add('hidden');
  document.getElementById('registerAccountView')?.classList.remove('hidden');

  const backBtn = document.getElementById('backToSelectorBtn');
  if (backBtn) backBtn.classList.toggle('hidden', !(canGoBack && accountsList.length > 0));
}

function renderNetflixProfilesGrid() {
  const grids = [
    document.getElementById('netflixProfilesGrid'),
    document.getElementById('modalProfilesGrid')
  ].filter(Boolean);
  if (grids.length === 0) return;

  const cardsHtml = accountsList.map(acc => {
    const isCurrent = currentUser && currentUser.id === acc.id;
    const avatarContent = acc.photo
      ? `<img src="${acc.photo}" alt="${acc.name}" class="w-full h-full object-cover" />`
      : `<span class="text-xl sm:text-2xl font-extrabold text-white">${getInitials(acc.name)}</span>`;

    const manageOverlay = isManageAccountsMode
      ? `<button type="button" onclick="event.stopPropagation(); requestDeleteAccount('${acc.id}')" title="Eliminar cuenta"
           class="absolute -top-2 -right-2 z-20 w-7 h-7 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg flex items-center justify-center cursor-pointer">
           ✕
         </button>`
      : '';

    const activeBadge = isCurrent
      ? `<span class="mt-1 px-2 py-0.5 rounded-full bg-accent-soft text-accent text-[10px] font-bold">Activa</span>`
      : `<span class="mt-1 text-[11px] text-gray-400 truncate max-w-full">${acc.myList ? acc.myList.length : 0} en lista</span>`;

    return `
      <div onclick="selectAccountProfile('${acc.id}')" class="group relative flex flex-col items-center w-24 sm:w-32 cursor-pointer select-none">
        ${manageOverlay}
        <div class="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-rose-600 via-slate-800 to-indigo-900 flex items-center justify-center overflow-hidden ring-2 ${isCurrent ? 'ring-accent' : 'ring-white/15'} group-hover:ring-4 group-hover:ring-accent group-hover:scale-105 transition-all duration-200 shadow-xl">
          ${avatarContent}
        </div>
        <span class="mt-2.5 text-xs sm:text-sm font-bold group-hover:text-accent truncate max-w-full transition">${acc.name}</span>
        ${activeBadge}
      </div>
    `;
  }).join('');

  const addCardHtml = `
    <div onclick="startAddNewAccountFromModal()" class="group flex flex-col items-center w-24 sm:w-32 cursor-pointer select-none">
      <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/5 group-hover:bg-white/15 border-2 border-dashed border-white/25 group-hover:border-accent flex items-center justify-center transition-all duration-200 group-hover:scale-105">
        <span class="text-3xl sm:text-4xl font-light text-gray-400 group-hover:text-accent">+</span>
      </div>
      <span class="mt-2.5 text-xs sm:text-sm font-semibold text-gray-400 group-hover:text-accent transition">Agregar</span>
      <span class="mt-1 text-[11px] text-gray-500">Nueva cuenta</span>
    </div>
  `;

  grids.forEach(grid => { grid.innerHTML = cardsHtml + addCardHtml; });
}

function toggleManageAccountsMode() {
  isManageAccountsMode = !isManageAccountsMode;
  const label = isManageAccountsMode ? 'Listo' : 'Administrar cuentas';
  const btn1 = document.getElementById('toggleManageAccountsBtn');
  const btn2 = document.getElementById('modalManageAccountsBtn');
  if (btn1) btn1.textContent = label;
  if (btn2) btn2.textContent = label;
  renderNetflixProfilesGrid();
}

function selectAccountProfile(accountId) {
  if (isManageAccountsMode) return;
  const selected = accountsList.find(acc => acc.id === accountId);
  if (!selected) return;

  closeAccountSwitcherModal();
  if (isAudioPlaying) pauseAudioPlayback();
  hydrateStateFromAccount(selected);
  enterApp();
  showToast(`Sesión iniciada como ${selected.name}`);
}

function openAccountSwitcher() {
  persistActiveAccountData();
  isManageAccountsMode = false;
  const btn2 = document.getElementById('modalManageAccountsBtn');
  if (btn2) btn2.textContent = 'Administrar cuentas';
  renderNetflixProfilesGrid();
  setBodyModalLock(true);
  document.getElementById('accountSwitcherModal')?.classList.remove('hidden');
}

function closeAccountSwitcherModal() {
  isManageAccountsMode = false;
  document.getElementById('accountSwitcherModal')?.classList.add('hidden');
  setBodyModalLock(false);
}

function startAddNewAccountFromModal() {
  closeAccountSwitcherModal();
  document.getElementById('authScreen')?.classList.remove('hidden');
  showRegisterView(true);
}

function cancelAccountSwitch() {
  if (!currentUser) return;
  document.getElementById('authScreen')?.classList.add('hidden');
}

function requestDeleteAccount(accountId) {
  const target = accountsList.find(acc => acc.id === accountId);
  if (!target) return;
  pendingDeleteAccountId = accountId;
  const txt = document.getElementById('confirmDeleteAccountText');
  if (txt) txt.textContent = `Se eliminará permanentemente la cuenta "${target.name}" junto con su Mi Lista, historial y configuración.`;
  document.getElementById('confirmDeleteAccountModal')?.classList.remove('hidden');
}

function closeDeleteAccountConfirm() {
  pendingDeleteAccountId = null;
  document.getElementById('confirmDeleteAccountModal')?.classList.add('hidden');
}

function confirmDeleteAccount() {
  if (!pendingDeleteAccountId) return;
  const deletedWasActive = currentUser && currentUser.id === pendingDeleteAccountId;
  accountsList = accountsList.filter(acc => acc.id !== pendingDeleteAccountId);
  saveAccountsToStorage();
  closeDeleteAccountConfirm();

  if (deletedWasActive) {
    currentUser = null;
    activeAccountId = null;
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
  }

  if (accountsList.length === 0) {
    closeAccountSwitcherModal();
    document.getElementById('appShell')?.classList.add('hidden');
    document.getElementById('authScreen')?.classList.remove('hidden');
    showRegisterView(false);
  } else if (deletedWasActive) {
    closeAccountSwitcherModal();
    document.getElementById('appShell')?.classList.add('hidden');
    document.getElementById('authScreen')?.classList.remove('hidden');
    showAccountSelectorView(false);
  } else {
    renderNetflixProfilesGrid();
  }
  showToast('Cuenta eliminada correctamente');
}

function updateRegInitialsPreview() {
  const nameVal = document.getElementById('regName')?.value || '';
  const el = document.getElementById('regInitialsPreview');
  if (el) el.textContent = getInitials(nameVal);
}

function compressImageFile(file, callback) {
  const reader = new FileReader();
  reader.onerror = () => callback(null);
  reader.onload = function(e) {
    const rawDataUrl = e.target.result;
    const img = new Image();
    img.onerror = () => callback(rawDataUrl);
    img.onload = function() {
      try {
        const canvas = document.createElement('canvas');
        const maxSize = 200;
        let width = img.width || maxSize;
        let height = img.height || maxSize;
        if (width > height) {
          if (width > maxSize) { height = Math.round(height * (maxSize / width)); width = maxSize; }
        } else {
          if (height > maxSize) { width = Math.round(width * (maxSize / height)); height = maxSize; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', 0.75));
      } catch (err) {
        callback(rawDataUrl);
      }
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

function handleRegPhotoChange(event) {
  const input = event.target || document.getElementById('regPhotoInput');
  const file = input && input.files ? input.files[0] : null;
  if (!file) return;

  compressImageFile(file, (dataUrl) => {
    if (!dataUrl) {
      showToast('No se pudo leer esa imagen, prueba con otra');
      return;
    }
    tempRegPhotoData = dataUrl;
    const imgEl = document.getElementById('regPhotoPreview');
    const initEl = document.getElementById('regInitialsPreview');
    const remBtn = document.getElementById('regRemovePhotoBtn');

    if (imgEl) { imgEl.src = dataUrl; imgEl.classList.remove('hidden'); }
    if (initEl) initEl.classList.add('hidden');
    if (remBtn) remBtn.classList.remove('hidden');
  });
}

function clearRegPhoto() {
  tempRegPhotoData = null;
  const input = document.getElementById('regPhotoInput');
  if (input) input.value = '';
  const imgEl = document.getElementById('regPhotoPreview');
  if (imgEl) { imgEl.src = ''; imgEl.classList.add('hidden'); }
  document.getElementById('regInitialsPreview')?.classList.remove('hidden');
  document.getElementById('regRemovePhotoBtn')?.classList.add('hidden');
}

function showAuthError(msg) {
  const box = document.getElementById('authError');
  const txt = document.getElementById('authErrorText');
  if (txt) txt.textContent = msg;
  if (box) box.classList.remove('hidden');
}

function handleRegister(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  document.getElementById('authError')?.classList.add('hidden');

  const name = (document.getElementById('regName')?.value || '').trim();
  const email = (document.getElementById('regEmail')?.value || '').trim().toLowerCase();
  const password = document.getElementById('regPassword')?.value || '';

  if (!name || !email || password.length < 4) {
    showAuthError('Completa todos los campos (contraseña mínimo 4 caracteres).');
    return false;
  }

  const existingAccount = accountsList.find(acc => acc.email === email);
  if (existingAccount) {
    hydrateStateFromAccount(existingAccount);
    enterApp();
    showToast(`Bienvenido de nuevo, ${existingAccount.name}`);
    return false;
  }

  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const now = new Date();

  const newAccount = {
    id: 'acc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name,
    email,
    password,
    photo: tempRegPhotoData || null,
    memberSince: `${months[now.getMonth()]} ${now.getFullYear()}`,
    myList: [],
    watched: [],
    likedTracks: [],
    settings: { ...DEFAULT_SETTINGS }
  };

  accountsList.push(newAccount);
  saveAccountsToStorage();

  hydrateStateFromAccount(newAccount);
  enterApp();
  showToast(`¡Cuenta creada! Bienvenido, ${newAccount.name}`);
  return false;
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (input) input.type = input.type === 'password' ? 'text' : 'password';
}

function enterApp() {
  document.getElementById('authScreen')?.classList.add('hidden');
  document.getElementById('appShell')?.classList.remove('hidden');
  syncUserUI();
  applyPreferences();
  syncListCounters();
  syncLikedMusicCounter();
  switchMainView('video');
}

function handleLogout() {
  persistActiveAccountData();
  if (isAudioPlaying) pauseAudioPlayback();
  document.getElementById('audioPlayerBar')?.classList.add('hidden');
  closeProfileModal();

  currentUser = null;
  activeAccountId = null;
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
  myList = [];
  watchedIds = [];
  likedTrackIds = [];

  document.getElementById('appShell')?.classList.add('hidden');
  document.getElementById('authScreen')?.classList.remove('hidden');
  showAccountSelectorView(false);
}

function syncUserUI() {
  if (!currentUser) return;
  renderUserAvatar(document.getElementById('navUserAvatar'), currentUser, 'text-xs');
  renderUserAvatar(document.getElementById('sidebarUserAvatar'), currentUser, 'text-xs');
  const navName = document.getElementById('navUserName');
  const sideName = document.getElementById('sidebarUserName');
  if (navName) navName.textContent = currentUser.name.split(' ')[0];
  if (sideName) sideName.textContent = currentUser.name;
}

// =========================================================================
// 3. PERFIL DE USUARIO Y PERSONALIZACIÓN
// =========================================================================
function openProfileModal() {
  if (!currentUser) return;
  renderUserAvatar(document.getElementById('profileBigAvatar'), currentUser, 'text-2xl');
  document.getElementById('profileDisplayName').textContent = currentUser.name;
  document.getElementById('profileDisplayEmail').textContent = currentUser.email;
  document.getElementById('statListCount').textContent = myList.length;
  document.getElementById('statWatchedCount').textContent = watchedIds.length;
  document.getElementById('statMemberSince').textContent = currentUser.memberSince || '2026';

  const removeBtn = document.getElementById('profileRemovePhotoBtn');
  if (removeBtn) removeBtn.classList.toggle('hidden', !currentUser.photo);

  document.getElementById('editProfileName').value = currentUser.name;
  document.getElementById('editProfileEmail').value = currentUser.email;
  setBodyModalLock(true);
  document.getElementById('profileModal')?.classList.remove('hidden');
}

function closeProfileModal() {
  document.getElementById('profileModal')?.classList.add('hidden');
  setBodyModalLock(false);
}

function handleProfilePhotoUpdate(event) {
  const file = event.target.files[0];
  if (!file || !currentUser) return;
  compressImageFile(file, (dataUrl) => {
    if (!dataUrl) return;
    currentUser.photo = dataUrl;
    persistActiveAccountData();
    syncUserUI();
    openProfileModal();
    showToast('Foto de perfil actualizada');
  });
}

function removeProfilePhoto() {
  if (!currentUser) return;
  currentUser.photo = null;
  const input = document.getElementById('profilePhotoInput');
  if (input) input.value = '';
  persistActiveAccountData();
  syncUserUI();
  openProfileModal();
  showToast('Foto eliminada, mostrando iniciales');
}

function saveProfileChanges(e) {
  e.preventDefault();
  if (!currentUser) return;
  const newName = document.getElementById('editProfileName').value.trim();
  const newEmail = document.getElementById('editProfileEmail').value.trim().toLowerCase();
  if (!newName || !newEmail) return;

  if (accountsList.some(acc => acc.id !== currentUser.id && acc.email === newEmail)) {
    showToast('Ese correo ya pertenece a otra cuenta');
    return;
  }

  currentUser.name = newName;
  currentUser.email = newEmail;
  persistActiveAccountData();
  syncUserUI();
  openProfileModal();
  showToast('Perfil actualizado correctamente');
}

function applyPreferences() {
  const root = document.documentElement;
  const palette = ACCENT_PALETTES[userPrefs.accent] || ACCENT_PALETTES.rose;
  const theme = BG_THEMES[userPrefs.theme] || BG_THEMES.deep;

  root.style.setProperty('--accent', palette.main);
  root.style.setProperty('--accent-hover', palette.hover);
  root.style.setProperty('--accent-soft', palette.soft);
  root.style.setProperty('--bg-main', theme.bg);
  root.style.setProperty('--bg-card', theme.card);
  root.style.setProperty('--text-main', theme.text);
  root.style.setProperty('--border-subtle', theme.border);

  if (userPrefs.sidebarColor) {
    root.style.setProperty('--menu-bg', userPrefs.sidebarColor);
    const sideInput = document.getElementById('sidebarColorInput');
    if (sideInput) sideInput.value = userPrefs.sidebarColor;
  }

  const logoSecond = document.getElementById('logoTextSecond');
  if (logoSecond) logoSecond.className = theme.isLight ? 'text-gray-900' : 'text-white';

  const heroBadge = document.getElementById('heroQualityBadge');
  if (heroBadge) heroBadge.textContent = userPrefs.quality;

  document.querySelectorAll('.accent-btn').forEach(btn => {
    const active = btn.dataset.accentOpt === userPrefs.accent;
    btn.classList.toggle('border-accent', active);
    btn.classList.toggle('bg-accent-soft', active);
  });

  document.querySelectorAll('.theme-btn').forEach(btn => {
    const active = btn.dataset.themeOpt === userPrefs.theme;
    btn.classList.toggle('ring-2', active);
    btn.classList.toggle('ring-offset-2', active);
  });

  document.querySelectorAll('.density-btn').forEach(btn => {
    const active = btn.dataset.densityOpt === userPrefs.density;
    btn.classList.toggle('border-accent', active);
    btn.classList.toggle('bg-accent-soft', active);
  });

  const autoplayEl = document.getElementById('prefAutoplay');
  const showMatchEl = document.getElementById('prefShowMatch');
  const qualityEl = document.getElementById('prefQuality');
  if (autoplayEl) autoplayEl.checked = !!userPrefs.autoplay;
  if (showMatchEl) showMatchEl.checked = userPrefs.showMatch !== false;
  if (qualityEl) qualityEl.value = userPrefs.quality;

  applyScreenMode();
}

function openCustomizeModal() {
  applyPreferences();
  setBodyModalLock(true);
  document.getElementById('customizeModal')?.classList.remove('hidden');
}

function closeCustomizeModal() {
  document.getElementById('customizeModal')?.classList.add('hidden');
  setBodyModalLock(false);
}

function setAccentColor(colorKey) { userPrefs.accent = colorKey; applyPreferences(); savePreferences(); }
function setBackgroundTheme(themeKey) { userPrefs.theme = themeKey; applyPreferences(); savePreferences(); }
function setCardDensity(densityKey) {
  userPrefs.density = densityKey;
  applyPreferences();
  savePreferences();
  renderCatalog(document.getElementById('searchInput')?.value || '');
}
function togglePrefSetting(key, val) {
  userPrefs[key] = val;
  applyPreferences();
  savePreferences();
  if (key === 'showMatch') renderCatalog(document.getElementById('searchInput')?.value || '');
}
function savePreferences() { persistActiveAccountData(); }
function resetCustomization() {
  userPrefs = { ...DEFAULT_SETTINGS };
  applyPreferences();
  savePreferences();
  renderCatalog(document.getElementById('searchInput')?.value || '');
  showToast('Apariencia restaurada para esta cuenta');
}

// =========================================================================
// 4. DESCARGAS DE AUDIO (.WAV / .MP3)
// =========================================================================
function downloadCurrentVideo() {
  if (!currentModalItem) return;
  const targetUrl = currentModalItem.plutoUrl || currentModalItem.iframeUrl || STREAM_URLS.live;
  window.open(targetUrl, '_blank', 'noopener,noreferrer');
  showToast(`Abriendo reproducción: ${currentModalItem.title}`);
}

function downloadCurrentTrack() {
  if (currentTrackIndex < 0 || !soundtrackTracks[currentTrackIndex]) {
    showToast('Selecciona o reproduce una canción primero');
    return;
  }
  downloadTrackById(soundtrackTracks[currentTrackIndex].id);
}

async function downloadTrackById(trackId) {
  const track = soundtrackTracks.find(t => t.id === trackId);
  if (!track) return;

  const slug = track.title
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const externalUrl = track.downloadUrl || track.audioUrl;
  if (externalUrl) {
    const link = document.createElement('a');
    link.href = externalUrl;
    link.download = `${slug}.mp3`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Descargando: ${track.title}`);
    return;
  }

  showToast(`Preparando audio: ${track.title}...`);
  try {
    const wavBlob = await renderSynthTrackToWav(track, 20);
    const blobUrl = URL.createObjectURL(wavBlob);

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `${slug}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    showToast(`Descargado: ${track.title}.wav`);
  } catch (err) {
    showToast('No se pudo generar el archivo de descarga');
  }
}

async function renderSynthTrackToWav(track, renderDurationSec = 20) {
  const sampleRate = 44100;
  const totalFrames = sampleRate * renderDurationSec;
  const offlineCtx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, totalFrames, sampleRate);

  const stepSec = 60 / (track.tempo || 90);
  const scale = track.scale || [220, 261.63, 329.63, 392];
  let step = 0;

  for (let t = 0; t < renderDurationSec; t += stepSec) {
    const freq = scale[step % scale.length];
    const osc = offlineCtx.createOscillator();
    const gain = offlineCtx.createGain();

    osc.type = track.wave || 'sine';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, Math.min(t + stepSec * 0.95, renderDurationSec));

    osc.connect(gain);
    gain.connect(offlineCtx.destination);

    osc.start(t);
    osc.stop(Math.min(t + stepSec, renderDurationSec));
    step++;
  }

  const audioBuffer = await offlineCtx.startRendering();
  return audioBufferToWavBlob(audioBuffer);
}

function audioBufferToWavBlob(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const dataLength = samples.length * 2;
  const arrayBuffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(arrayBuffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

// =========================================================================
// 5. SECCIÓN DE MÚSICA (OST) Y SINTETIZADOR WEB AUDIO API
// =========================================================================
function switchMainView(view) {
  currentView = view;
  const videoView = document.getElementById('videoSectionView');
  const musicView = document.getElementById('musicSectionView');
  const heroSection = document.getElementById('heroSection');
  const searchInput = document.getElementById('searchInput');

  if (view === 'music') {
    videoView?.classList.add('hidden');
    heroSection?.classList.add('hidden');
    musicView?.classList.remove('hidden');
    if (searchInput) searchInput.placeholder = 'Buscar canciones, OST...';
    renderMusicSection(searchInput?.value || '');
  } else {
    musicView?.classList.add('hidden');
    heroSection?.classList.remove('hidden');
    videoView?.classList.remove('hidden');
    if (searchInput) searchInput.placeholder = 'Buscar series, películas, documentales...';
    renderCatalog(searchInput?.value || '');
  }
  updateNavbarActiveState();
}

function updateNavbarActiveState() {
  document.querySelectorAll('.nav-link').forEach(btn => {
    const navKey = btn.dataset.nav;
    const isActive = (currentView === 'music' && navKey === 'music') ||
                     (currentView === 'video' && navKey === currentFilter);
    btn.classList.toggle('bg-accent-soft', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('font-semibold', isActive);
  });
}

function openSoundtrackForMedia(mediaTitle) {
  const album = soundtrackAlbums.find(a => a.mediaTitle.toLowerCase() === mediaTitle.toLowerCase());
  switchMainView('music');
  if (album) {
    setMusicFilter(album.id);
    const firstTrackIdx = soundtrackTracks.findIndex(t => t.albumId === album.id);
    if (firstTrackIdx !== -1) playTrackByIndex(firstTrackIdx);
  } else {
    setMusicFilter('all');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

function syncLikedMusicCounter() {
  const el = document.getElementById('likedMusicCount');
  if (el) el.textContent = likedTrackIds.length;
  persistActiveAccountData();
}

function setMusicFilter(filterVal) {
  currentMusicFilter = filterVal;
  document.querySelectorAll('.music-filter-btn').forEach(btn => {
    const isActive = btn.dataset.mfilter === filterVal;
    btn.className = isActive
      ? 'music-filter-btn px-4 py-2 rounded-full text-xs font-semibold bg-emerald-500 text-black whitespace-nowrap transition cursor-pointer'
      : 'music-filter-btn px-4 py-2 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-gray-200 whitespace-nowrap transition cursor-pointer';
  });

  const album = soundtrackAlbums.find(a => a.id === filterVal);
  const chip = document.getElementById('activeAlbumChip');
  if (album) {
    document.getElementById('musicBannerCover').src = album.cover;
    document.getElementById('musicBannerTitle').textContent = album.title;
    document.getElementById('musicBannerDesc').textContent = `Banda sonora oficial de "${album.mediaTitle}" • Compuesta por ${album.artist} (${album.year}).`;
    document.getElementById('activeAlbumChipText').textContent = album.mediaTitle;
    chip?.classList.remove('hidden');
  } else {
    const coverEl = document.getElementById('musicBannerCover');
    if (coverEl) coverEl.src = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80";
    const titleEl = document.getElementById('musicBannerTitle');
    if (titleEl) titleEl.textContent = filterVal === 'liked' ? 'Tus Canciones Favoritas' : 'NovaStream Soundtracks';
    chip?.classList.add('hidden');
  }
  renderMusicSection(document.getElementById('searchInput')?.value || '');
}

function getFilteredMusicTracks(searchQuery = '') {
  return soundtrackTracks.filter(track => {
    const album = soundtrackAlbums.find(a => a.id === track.albumId);
    const q = searchQuery.toLowerCase();
    const matchesQuery = !q ||
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q) ||
      track.mediaTitle.toLowerCase().includes(q) ||
      (album && album.title.toLowerCase().includes(q));
    if (!matchesQuery) return false;
    if (currentMusicFilter === 'all') return true;
    if (currentMusicFilter === 'liked') return likedTrackIds.includes(track.id);
    return track.albumId === currentMusicFilter;
  });
}

function renderMusicSection(searchQuery = '') {
  const albumsGrid = document.getElementById('albumsGrid');
  if (albumsGrid) {
    albumsGrid.innerHTML = soundtrackAlbums.map(alb => {
      const isSelected = currentMusicFilter === alb.id;
      return `
        <div onclick="setMusicFilter('${alb.id}')" class="group flex-none w-36 sm:w-44 p-3 rounded-2xl bg-surface border ${isSelected ? 'border-emerald-400 bg-emerald-500/10' : 'border-subtle'} hover:bg-white/10 transition cursor-pointer shadow-md">
          <div class="relative aspect-square rounded-xl overflow-hidden mb-2.5">
            <img src="${alb.cover}" alt="${alb.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" loading="lazy" />
            <div class="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-emerald-500 text-black flex items-center justify-center font-bold text-xs shadow-lg opacity-90 group-hover:scale-110 transition">▶</div>
          </div>
          <h3 class="text-xs sm:text-sm font-bold truncate">${alb.mediaTitle}</h3>
          <p class="text-[11px] text-gray-400 truncate mt-0.5">${alb.artist}</p>
        </div>
      `;
    }).join('');
  }

  const filtered = getFilteredMusicTracks(searchQuery);
  const labelEl = document.getElementById('musicTotalTracksLabel');
  if (labelEl) labelEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'canción' : 'canciones'}`;

  const listContainer = document.getElementById('tracksListContainer');
  if (!listContainer) return;

  if (filtered.length === 0) {
    listContainer.innerHTML = `<div class="p-10 text-center text-xs sm:text-sm text-gray-400">No hay canciones en esta selección.</div>`;
    return;
  }

  listContainer.innerHTML = filtered.map((track, idx) => {
    const globalIdx = soundtrackTracks.findIndex(t => t.id === track.id);
    const album = soundtrackAlbums.find(a => a.id === track.albumId);
    const isCurrent = globalIdx === currentTrackIndex;
    const isLiked = likedTrackIds.includes(track.id);

    const numOrEq = (isCurrent && isAudioPlaying)
      ? `<div class="inline-flex items-end justify-center gap-0.5 h-3.5 w-4">
           <span class="w-1 bg-emerald-400 rounded-full eq-bar-1"></span>
           <span class="w-1 bg-emerald-400 rounded-full eq-bar-2"></span>
           <span class="w-1 bg-emerald-400 rounded-full eq-bar-3"></span>
         </div>`
      : `<span class="${isCurrent ? 'text-emerald-400 font-bold' : 'text-gray-400'}">${idx + 1}</span>`;

    return `
      <div onclick="playTrackByIndex(${globalIdx})" class="grid grid-cols-12 gap-3 sm:gap-4 items-center px-3.5 sm:px-5 py-3 hover:bg-white/10 transition cursor-pointer ${isCurrent ? 'bg-emerald-500/10' : ''}">
        <div class="col-span-1 text-center text-xs">${numOrEq}</div>
        <div class="col-span-8 sm:col-span-5 flex items-center gap-3 min-w-0">
          <img src="${album ? album.cover : ''}" alt="${track.title}" class="w-10 h-10 rounded-lg object-cover shrink-0" />
          <div class="min-w-0">
            <p class="text-xs sm:text-sm font-bold truncate ${isCurrent ? 'text-emerald-400' : ''}">${track.title}</p>
            <p class="text-[11px] text-gray-400 truncate">${track.artist}</p>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-4 text-xs text-gray-400 truncate">${album ? album.mediaTitle : track.mediaTitle}</div>
        <div class="col-span-3 sm:col-span-2 flex items-center justify-end gap-3 text-xs text-gray-400">
          <button type="button" onclick="event.stopPropagation(); toggleTrackLikeById(${track.id})" class="text-sm hover:scale-110 transition cursor-pointer ${isLiked ? 'text-emerald-400' : 'text-gray-500 hover:text-white'}">♥</button>
          <span class="tabular-nums">${formatSeconds(track.durationSec)}</span>
        </div>
      </div>
    `;
  }).join('');
}

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function triggerSynthNote(track, stepIdx) {
  if (!audioCtx || isAudioMuted || !isAudioPlaying) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    const freq = track.scale[stepIdx % track.scale.length] * (stepIdx % 4 === 0 ? 0.5 : 1);
    osc.type = track.wave || 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);

    const peakGain = Math.max(0.001, audioVolume * 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.7);
  } catch (e) {}
}

function stopSynthTimers() {
  if (audioStepTimer) { clearInterval(audioStepTimer); audioStepTimer = null; }
  if (audioProgressTimer) { clearInterval(audioProgressTimer); audioProgressTimer = null; }
}

function playTrackByIndex(idx) {
  if (idx < 0 || idx >= soundtrackTracks.length) return;
  ensureAudioContext();
  stopSynthTimers();

  currentTrackIndex = idx;
  trackElapsedSec = 0;
  isAudioPlaying = true;

  const track = soundtrackTracks[currentTrackIndex];
  const album = soundtrackAlbums.find(a => a.id === track.albumId);

  document.getElementById('audioPlayerBar')?.classList.remove('hidden');
  document.getElementById('playerTrackCover').src = album ? album.cover : '';
  document.getElementById('playerTrackTitle').textContent = track.title;
  document.getElementById('playerTrackSubtitle').textContent = `${track.artist} • ${track.mediaTitle}`;
  document.getElementById('audioTotalTime').textContent = formatSeconds(track.durationSec);
  document.getElementById('audioCurrentTime').textContent = '0:00';
  document.getElementById('audioProgressFill').style.width = '0%';
  updatePlayerPlayButtons();
  updatePlayerLikeButton();

  let step = 0;
  const stepMs = Math.max(260, Math.round((60 / (track.tempo || 90)) * 1000));
  triggerSynthNote(track, step++);
  audioStepTimer = setInterval(() => {
    if (isAudioPlaying) triggerSynthNote(track, step++);
  }, stepMs);

  audioProgressTimer = setInterval(() => {
    if (!isAudioPlaying) return;
    trackElapsedSec += 1;
    if (trackElapsedSec >= track.durationSec) {
      if (isRepeatEnabled) trackElapsedSec = 0;
      else { playNextTrack(); return; }
    }
    document.getElementById('audioCurrentTime').textContent = formatSeconds(trackElapsedSec);
    document.getElementById('audioProgressFill').style.width = `${Math.min(100, (trackElapsedSec / track.durationSec) * 100)}%`;
  }, 1000);

  if (currentView === 'music') renderMusicSection(document.getElementById('searchInput')?.value || '');
}

function pauseAudioPlayback() {
  isAudioPlaying = false;
  updatePlayerPlayButtons();
  if (currentView === 'music') renderMusicSection(document.getElementById('searchInput')?.value || '');
}

function resumeAudioPlayback() {
  if (currentTrackIndex === -1) { playTrackByIndex(0); return; }
  ensureAudioContext();
  isAudioPlaying = true;
  updatePlayerPlayButtons();
  if (currentView === 'music') renderMusicSection(document.getElementById('searchInput')?.value || '');
}

function toggleAudioPlayPause() { isAudioPlaying ? pauseAudioPlayback() : resumeAudioPlayback(); }
function updatePlayerPlayButtons() {
  const desktopIcon = document.getElementById('desktopPlayIcon');
  if (desktopIcon) desktopIcon.textContent = isAudioPlaying ? '⏸' : '▶';
}
function playNextTrack() {
  if (soundtrackTracks.length === 0) return;
  let nextIdx = isShuffleEnabled ? Math.floor(Math.random() * soundtrackTracks.length) : currentTrackIndex + 1;
  if (nextIdx >= soundtrackTracks.length) nextIdx = 0;
  playTrackByIndex(nextIdx);
}
function playPrevTrack() {
  if (soundtrackTracks.length === 0) return;
  if (trackElapsedSec > 4) {
    trackElapsedSec = 0;
    document.getElementById('audioCurrentTime').textContent = '0:00';
    document.getElementById('audioProgressFill').style.width = '0%';
    return;
  }
  const prevIdx = currentTrackIndex <= 0 ? soundtrackTracks.length - 1 : currentTrackIndex - 1;
  playTrackByIndex(prevIdx);
}
function playAllMusicFiltered() {
  const filtered = getFilteredMusicTracks(document.getElementById('searchInput')?.value || '');
  if (filtered.length === 0) return;
  const idx = soundtrackTracks.findIndex(t => t.id === filtered[0].id);
  if (idx !== -1) playTrackByIndex(idx);
}
function playShuffleMusic() {
  isShuffleEnabled = true;
  document.getElementById('btnShuffle')?.classList.add('text-emerald-400');
  playTrackByIndex(Math.floor(Math.random() * soundtrackTracks.length));
  showToast('Reproducción aleatoria activada');
}
function toggleShuffle() {
  isShuffleEnabled = !isShuffleEnabled;
  document.getElementById('btnShuffle')?.classList.toggle('text-emerald-400', isShuffleEnabled);
  showToast(isShuffleEnabled ? 'Aleatorio activado' : 'Aleatorio desactivado');
}
function toggleRepeat() {
  isRepeatEnabled = !isRepeatEnabled;
  document.getElementById('btnRepeat')?.classList.toggle('text-emerald-400', isRepeatEnabled);
  showToast(isRepeatEnabled ? 'Repetir pista activado' : 'Repetir pista desactivado');
}
function seekAudio(event) {
  if (currentTrackIndex === -1) return;
  const bar = document.getElementById('audioProgressContainer');
  const rect = bar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const track = soundtrackTracks[currentTrackIndex];
  trackElapsedSec = Math.floor(ratio * track.durationSec);
  document.getElementById('audioCurrentTime').textContent = formatSeconds(trackElapsedSec);
  document.getElementById('audioProgressFill').style.width = `${ratio * 100}%`;
}
function setAudioVolume(val) {
  audioVolume = parseFloat(val);
  isAudioMuted = audioVolume === 0;
  const btn = document.getElementById('btnMute');
  if (btn) btn.textContent = isAudioMuted ? '🔇' : '🔊';
}
function toggleMuteAudio() {
  isAudioMuted = !isAudioMuted;
  const btn = document.getElementById('btnMute');
  if (btn) btn.textContent = isAudioMuted ? '🔇' : '🔊';
}
function toggleTrackLikeById(trackId) {
  const idx = likedTrackIds.indexOf(trackId);
  if (idx === -1) { likedTrackIds.push(trackId); showToast('Añadida a Tus Me Gusta'); }
  else { likedTrackIds.splice(idx, 1); showToast('Eliminada de Tus Me Gusta'); }
  syncLikedMusicCounter();
  updatePlayerLikeButton();
  if (currentView === 'music') renderMusicSection(document.getElementById('searchInput')?.value || '');
}
function toggleCurrentTrackLike() { if (currentTrackIndex !== -1) toggleTrackLikeById(soundtrackTracks[currentTrackIndex].id); }
function updatePlayerLikeButton() {
  const btn = document.getElementById('playerLikeBtn');
  if (!btn || currentTrackIndex === -1) return;
  const isLiked = likedTrackIds.includes(soundtrackTracks[currentTrackIndex].id);
  btn.classList.toggle('text-emerald-400', isLiked);
  btn.classList.toggle('text-gray-400', !isLiked);
}

// =========================================================================
// 6. CARRUSELES HORIZONTALES DE PÓSTERS VERTICALES Y MODAL RESPONSIVO
// =========================================================================
function syncListCounters() {
  const c1 = document.getElementById('listCount');
  const c2 = document.getElementById('navListBadge');
  if (c1) c1.textContent = myList.length;
  if (c2) c2.textContent = myList.length;
  persistActiveAccountData();
}

function quickToggleList(id) {
  const idx = myList.indexOf(id);
  if (idx === -1) { myList.push(id); showToast('Añadido a Mi Lista'); }
  else { myList.splice(idx, 1); showToast('Eliminado de Mi Lista'); }
  syncListCounters();
  renderCatalog(document.getElementById('searchInput')?.value || '');
}

function filterByCategory(cat) {
  currentFilter = cat;
  document.querySelectorAll('.filter-pill').forEach(pill => {
    const active = pill.dataset.cat === cat;
    pill.className = active
      ? 'filter-pill px-4 py-2 rounded-full text-xs font-semibold bg-accent text-white whitespace-nowrap transition cursor-pointer'
      : 'filter-pill px-4 py-2 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-gray-200 whitespace-nowrap transition cursor-pointer';
  });
  updateNavbarActiveState();
  renderCatalog(document.getElementById('searchInput')?.value || '');
}

function renderCatalog(searchQuery = '') {
  const container = document.getElementById('catalogContainer') || document.getElementById('moviesGrid') || document.querySelector('main');
  if (!container) return;

  const query = (searchQuery || document.getElementById('searchInput')?.value || '').toLowerCase().trim();

  const filtrados = catalog.filter(item => {
    const matchesSearch = !query || item.title.toLowerCase().includes(query) || (item.genre && item.genre.toLowerCase().includes(query));
    if (!matchesSearch) return false;
    if (currentFilter === 'all') return true;
    if (currentFilter === 'mi-lista' || currentFilter === 'mylist') return myList.includes(item.id);
    return item.type === currentFilter;
  });

  if (filtrados.length === 0) {
    container.innerHTML = `<p class="text-gray-400 text-center py-12">No se encontraron títulos para mostrar.</p>`;
    return;
  }

  const secciones = {};
  filtrados.forEach(item => {
    const sec = item.section || 'Destacados';
    if (!secciones[sec]) secciones[sec] = [];
    secciones[sec].push(item);
  });

  const cardWidthClass = userPrefs.density === 'compact'
    ? 'w-32 sm:w-40 md:w-44'
    : 'w-36 sm:w-44 md:w-52';

  container.innerHTML = Object.entries(secciones).map(([nombreSeccion, items]) => `
    <section class="mb-9">
      <div class="flex items-center gap-1.5 mb-3.5 px-1">
        <h2 class="text-lg sm:text-xl font-extrabold tracking-tight">${nombreSeccion}</h2>
        <span class="text-lg sm:text-xl font-bold text-gray-400">&gt;</span>
      </div>
      <div class="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 scroll-smooth" style="scrollbar-width: none;">
        ${items.map(item => {
          const inList = myList.includes(item.id);
          return `
            <div onclick="openModal(${item.id})" class="group flex-none ${cardWidthClass} cursor-pointer select-none">
              <div class="relative aspect-[2/3] w-full rounded-xl overflow-hidden bg-slate-900 shadow-lg ring-1 ring-white/10 group-hover:ring-2 group-hover:ring-white/60 transition-all duration-200">
                <img src="${item.img}" alt="${item.title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center">
                  <div class="w-11 h-11 rounded-full bg-white/95 text-black flex items-center justify-center font-bold text-base shadow-xl">▶</div>
                </div>
                <button type="button" onclick="event.stopPropagation(); quickToggleList(${item.id})" title="${inList ? 'Quitar de Mi Lista' : 'Añadir a Mi Lista'}"
                  class="absolute top-2 right-2 w-7 h-7 rounded-full ${inList ? 'bg-emerald-500 text-black' : 'bg-black/65 text-white hover:bg-white hover:text-black'} font-bold text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer">
                  ${inList ? '✓' : '+'}
                </button>
              </div>
              <div class="mt-2 px-0.5">
                <h3 class="font-bold text-xs sm:text-sm truncate group-hover:text-white transition">${item.title}</h3>
                ${userPrefs.showMatch !== false ? `
                  <p class="text-[11px] text-gray-400 truncate mt-0.5">${item.duration} • ${item.genre}</p>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `).join('');
}

function openModal(itemId) {
  const item = catalog.find(c => Number(c.id) === Number(itemId));
  if (!item) return;

  currentModalItem = item;
  let modal = document.getElementById('dynamicDetailModal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'dynamicDetailModal';
    modal.className = 'fixed inset-0 z-50 w-screen h-dvh flex items-start sm:items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto overflow-x-hidden';
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.body.appendChild(modal);
  }

  document.getElementById('detailModal')?.classList.add('hidden');
  setBodyModalLock(true);

  const inList = Array.isArray(myList) && myList.includes(item.id);
  const directLink = item.plutoUrl || item.iframeUrl || STREAM_URLS.live;

  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="relative w-full max-w-4xl rounded-2xl bg-[#141824] border border-white/15 text-white shadow-2xl overflow-hidden my-auto">
      <button type="button" onclick="closeModal()" aria-label="Cerrar"
        class="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/75 hover:bg-rose-600 text-white font-bold flex items-center justify-center transition cursor-pointer">✕</button>

      <div id="modalMediaBox" class="relative w-full aspect-video bg-black overflow-hidden">
        <img src="${item.img}" alt="${item.title}" class="w-full h-full object-cover opacity-80" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#141824] via-transparent to-black/30"></div>
        <button type="button" onclick="reproducirDesdeModal()"
          class="absolute inset-0 m-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xl sm:text-2xl font-bold flex items-center justify-center shadow-2xl hover:scale-110 transition cursor-pointer">▶</button>
      </div>

      <div class="p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
          <span class="px-2 py-0.5 rounded bg-amber-400 text-black font-extrabold">GRATIS</span>
          <span class="text-emerald-400 font-bold">${item.match || '98%'} de coincidencia</span>
          <span class="px-2 py-0.5 rounded bg-white/10 text-gray-200">${item.duration || 'Disponible'}</span>
        </div>

        <h2 class="text-xl sm:text-3xl font-extrabold mb-2 sm:mb-3 break-words">${item.title}</h2>
        <p class="text-xs sm:text-base text-gray-300 leading-relaxed mb-5 line-clamp-4 sm:line-clamp-none">${item.desc || ''}</p>

        <div class="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
          <button type="button" onclick="reproducirDesdeModal()"
            class="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm flex items-center gap-2 transition cursor-pointer">
            ▶ Reproducir ahora
          </button>
          <button type="button" onclick="abrirEnPlutoTV('', 'direct', '${directLink}')"
            class="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center gap-2 transition cursor-pointer">
            📺 Abrir señal directa
          </button>
          <button type="button" onclick="toggleMyListFromModal(${item.id})"
            class="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl ${inList ? 'bg-emerald-600/85 hover:bg-emerald-600' : 'bg-white/10 hover:bg-white/20'} text-white font-semibold text-sm transition cursor-pointer">
            ${inList ? '✓ En Mi Lista' : '+ Mi Lista'}
          </button>
        </div>
      </div>
    </div>
  `;

  if (userPrefs && userPrefs.autoplay) reproducirDesdeModal();
}

function openModalById(id, forcePlay = false) {
  openModal(id);
  if (forcePlay) reproducirDesdeModal();
}

function closeModal() {
  const modal = document.getElementById('dynamicDetailModal');
  if (modal) { modal.classList.add('hidden'); modal.innerHTML = ''; }
  document.getElementById('detailModal')?.classList.add('hidden');
  setBodyModalLock(false);
  currentModalItem = null;
}

function toggleMyListFromModal(id) {
  quickToggleList(id);
  openModal(id);
}

function reproducirDesdeModal() {
  if (!currentModalItem) return;
  if (isAudioPlaying) pauseAudioPlayback();

  const mediaBox = document.getElementById('modalMediaBox');
  if (!mediaBox) return;

  if (!watchedIds.includes(currentModalItem.id)) {
    watchedIds.push(currentModalItem.id);
    persistActiveAccountData();
  }

  const isYouTube = currentModalItem.youtubeId || (currentModalItem.iframeUrl && currentModalItem.iframeUrl.includes('youtube'));
  const iframeSrc = isYouTube
    ? construirUrlEmbedYouTube(currentModalItem.youtubeId || currentModalItem.iframeUrl)
    : (currentModalItem.iframeUrl || currentModalItem.plutoUrl || STREAM_URLS.live);

  const externalUrl = currentModalItem.youtubeId
    ? `https://www.youtube.com/watch?v=${currentModalItem.youtubeId}`
    : (currentModalItem.plutoUrl || iframeSrc);

  mediaBox.innerHTML = `
    <div class="relative w-full h-full bg-black">
      <iframe
        class="w-full h-full border-0"
        src="${iframeSrc}"
        title="${currentModalItem.title}"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
      <div class="absolute bottom-2 right-2 z-10">
        <a href="${externalUrl}" target="_blank" rel="noopener noreferrer"
          class="px-3 py-1.5 rounded-lg bg-black/80 hover:bg-amber-400 hover:text-black text-white text-xs font-bold border border-white/20 transition">
          Abrir en ventana completa ↗
        </a>
      </div>
    </div>
  `;
}

// =========================================================================
// 7. NOTIFICACIONES, BUSCADOR Y ARRANQUE ÚNICO DE LA APP
// =========================================================================
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const txt = document.getElementById('toastText');
  if (txt) txt.textContent = message;
  if (toast) {
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }
}

function inicializarBuscador() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    if (currentView === 'music') {
      renderMusicSection(query);
    } else {
      renderCatalog(query);
    }
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

document.addEventListener('DOMContentLoaded', () => {
  const regForm = document.getElementById('registerForm');
  if (regForm) regForm.onsubmit = handleRegister;

  const regPhotoInput = document.getElementById('regPhotoInput');
  if (regPhotoInput) regPhotoInput.onchange = handleRegPhotoChange;

  ['profileModal', 'customizeModal', 'accountSwitcherModal'].forEach(modalId => {
    const el = document.getElementById(modalId);
    if (el) {
      el.addEventListener('click', (e) => {
        if (e.target.id === modalId) {
          if (modalId === 'profileModal') closeProfileModal();
          if (modalId === 'customizeModal') closeCustomizeModal();
          if (modalId === 'accountSwitcherModal') closeAccountSwitcherModal();
        }
      });
    }
  });

  const heroPlayBtn = document.getElementById('heroPlayBtn');
  if (heroPlayBtn && catalog.length > 0) {
    heroPlayBtn.onclick = () => openModal(catalog[0].id);
  }

  initAuth();
  inicializarBuscador();
  renderCatalog();
  cargarSeriesYPeliculasIndividuales();
});
