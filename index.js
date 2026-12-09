const TMDB_API_KEY = 'e330b13225335610f90c4e3b7a317cf2';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w780';

async function cargarCatalogoDesdeTMDB() {
  if (!TMDB_API_KEY || TMDB_API_KEY === 'TU_API_KEY_AQUI') {
    console.warn('TMDB_API_KEY no configurada. Se mostrará solo el catálogo local.');
    return;
  }

  try {
    const [resPeliculas, resSeries] = await Promise.all([
      fetch(`https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_API_KEY}&language=es-MX`),
      fetch(`https://api.themoviedb.org/3/trending/tv/week?api_key=${TMDB_API_KEY}&language=es-MX`)
    ]);

    const dataPeliculas = await resPeliculas.json();
    const dataSeries = await resSeries.json();

    const peliculasFormateadas = (dataPeliculas.results || []).map(item => ({
      id: item.id,
      title: item.title,
      type: 'pelicula',
      section: 'Tendencias ahora',
      year: (item.release_date || '2026').slice(0, 4),
      match: `${Math.round((item.vote_average || 8) * 10)}%`,
      duration: '2h 10m',
      genre: 'Cine • Tendencia',
      img: item.backdrop_path
        ? `${TMDB_IMG_BASE}${item.backdrop_path}`
        : 'https://placehold.co/800x450/141824/e11d48?text=NovaStream',
      desc: item.overview || 'Sin descripción disponible.',
      videoUrl: '',
      downloadUrl: ''
    }));

    const seriesFormateadas = (dataSeries.results || []).map(item => ({
      id: item.id + 100000, // Evita colisión de IDs con películas
      title: item.name,
      type: 'serie',
      section: 'Series Aclamadas',
      year: (item.first_air_date || '2026').slice(0, 4),
      match: `${Math.round((item.vote_average || 8) * 10)}%`,
      duration: '1 Temp.',
      genre: 'Serie • Tendencia',
      img: item.backdrop_path
        ? `${TMDB_IMG_BASE}${item.backdrop_path}`
        : 'https://placehold.co/800x450/141824/e11d48?text=NovaStream',
      desc: item.overview || 'Sin descripción disponible.',
      videoUrl: '',
      downloadUrl: ''
    }));

    // Evita duplicados si la función se llama más de una vez
    const idsExistentes = new Set(catalog.map(c => c.id));
    const nuevosTitulos = [...peliculasFormateadas, ...seriesFormateadas].filter(
      item => !idsExistentes.has(item.id)
    );

    catalog.push(...nuevosTitulos);
    if (typeof renderCatalog === 'function') {
      renderCatalog();
    }
  } catch (error) {
    console.error('Error al cargar el catálogo desde TMDB:', error);
  }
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

      // 1. Si la pista tiene un archivo .mp3/.ogg configurado, lo descarga directo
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

      // 2. Si no hay archivo externo, renderiza y descarga la pista en formato .WAV
      showToast(`Preparando audio: ${track.title}...`);
      try {
        const wavBlob = await renderSynthTrackToWav(track, 20); // Genera 20s de audio Hi-Fi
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

function downloadCurrentVideo() {
  if (!currentModalItem) return;
  const fileUrl = currentModalItem.downloadUrl || currentModalItem.videoUrl;

  if (!fileUrl) {
    showToast('Este título no tiene un archivo de descarga disponible');
    return;
  }

  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = `${currentModalItem.title.toLowerCase().replace(/\s+/g, '-')}.mp4`;
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast(`Descargando: ${currentModalItem.title}`);
}

const catalog = [
  { id: 1, title: "Proyecto Hail Mary", type: "pelicula", section: "Tendencias ahora", year: 2026, duration: "2h 20m", match: "98%", genre: "Ciencia Ficción • Drama", img: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/687163", downloadUrl: "https://www.themoviedb.org/movie/687163", desc: "Un astronauta despierta en una nave espacial sin recordar quién es ni cómo llegó allí, mientras intenta salvar el sol de la Tierra de una extinción inminente." },
  { id: 2, title: "La Odisea", type: "pelicula", section: "Tendencias ahora", year: 2026, duration: "2h 45m", match: "97%", genre: "Acción • Aventura", img: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/137113", downloadUrl: "https://www.themoviedb.org/movie/137113", desc: "Tras la caída de Troya, Odiseo emprende un peligroso viaje de regreso a Ítaca enfrentando criaturas míticas y la ira de los dioses." },
  { id: 3, title: "Spider-Man: Brand New Day", type: "pelicula", section: "Tendencias ahora", year: 2026, duration: "2h 18m", match: "96%", genre: "Acción • Fantasía", img: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/969681", downloadUrl: "https://www.themoviedb.org/movie/969681", desc: "Con el mundo habiendo olvidado su identidad, Peter Parker enfrenta una nueva amenaza capaz de cambiar de cuerpo mientras intenta reconstruir su vida." },
  { id: 4, title: "Los Juegos del Hambre: Amanecer en la Cosecha", type: "pelicula", section: "Tendencias ahora", year: 2026, duration: "2h 25m", match: "95%", genre: "Acción • Aventura", img: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/1290821", downloadUrl: "https://www.themoviedb.org/movie/1290821", desc: "Veinticuatro años antes de Katniss Everdeen, el joven Haymitch Abernathy es elegido para competir en el quincuagésimo Vasallaje de los Veinticinco." },
  { id: 5, title: "El Caballero de los Siete Reinos", type: "serie", section: "Series Aclamadas", year: 2026, duration: "1 Temp.", match: "97%", genre: "Fantasía • Aventura", img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/224372", downloadUrl: "https://www.themoviedb.org/tv/224372", desc: "Un siglo antes de los eventos de Juego de Tronos, el caballero errante Ser Duncan el Alto y su joven escudero Egg recorren Poniente." },
  { id: 6, title: "The Pitt", type: "serie", section: "Series Aclamadas", year: 2026, duration: "2 Temp.", match: "96%", genre: "Drama • Medicina", img: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/250307", downloadUrl: "https://www.themoviedb.org/tv/250307", desc: "El día a día en tiempo real del personal médico de un hospital de urgencias en Pittsburgh bajo extrema presión." },
  { id: 7, title: "The Last of Us", type: "serie", section: "Series Aclamadas", year: 2025, duration: "2 Temp.", match: "98%", genre: "Drama • Postapocalíptico", img: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/100088", downloadUrl: "https://www.themoviedb.org/tv/100088", desc: "Cinco años después de su peligroso viaje por Estados Unidos, Joel y Ellie enfrentan las consecuencias de sus decisiones en un mundo devastado." },
  { id: 8, title: "El Eternauta", type: "serie", section: "Series Aclamadas", year: 2025, duration: "1 Temp.", match: "95%", genre: "Ciencia Ficción • Suspenso", img: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/224141", downloadUrl: "https://www.themoviedb.org/tv/224141", desc: "Tras una nevada mortal que acaba con millones de personas en Buenos Aires, Juan Salvo y un grupo de sobrevivientes luchan contra una amenaza invisible." },
  { id: 9, title: "Tron: Ares", type: "pelicula", section: "Tendencias ahora", year: 2025, duration: "2h 05m", match: "92%", genre: "Ciencia Ficción • Acción", img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/533533", downloadUrl: "https://www.themoviedb.org/movie/533533", desc: "Un programa altamente sofisticado llamado Ares es enviado desde el mundo digital al mundo real en una peligrosa misión." },
  { id: 10, title: "Predator: Badlands", type: "pelicula", section: "Películas Destacadas", year: 2025, duration: "1h 58m", match: "93%", genre: "Ciencia Ficción • Terror", img: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/1242898", downloadUrl: "https://www.themoviedb.org/movie/1242898", desc: "En un planeta remoto del futuro, un joven Depredador marginado de su clan encuentra un aliado inesperado en su cacería más difícil." },
  { id: 11, title: "Mortal Kombat II", type: "pelicula", section: "Películas Destacadas", year: 2025, duration: "2h 02m", match: "91%", genre: "Acción • Fantasía", img: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/931349", downloadUrl: "https://www.themoviedb.org/movie/931349", desc: "Los campeones de la Tierra se unen a Johnny Cage para enfrentar al emperador Shao Kahn en el torneo definitivo por la supervivencia." },
  { id: 12, title: "Resident Evil", type: "pelicula", section: "Películas Destacadas", year: 2026, duration: "2h 00m", match: "90%", genre: "Terror • Suspenso", img: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/movie/1218925", downloadUrl: "https://www.themoviedb.org/movie/1218925", desc: "Un nuevo brote viral desata el caos mientras un grupo de sobrevivientes intenta escapar de una instalación subterránea infestada." },
  { id: 13, title: "Severance", type: "serie", section: "Series Aclamadas", year: 2025, duration: "2 Temp.", match: "99%", genre: "Ciencia Ficción • Misterio", img: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/95396", downloadUrl: "https://www.themoviedb.org/tv/95396", desc: "Mark lidera un equipo de empleados cuyos recuerdos laborales y personales han sido separados quirúrgicamente." },
  { id: 14, title: "Andor", type: "serie", section: "Series Aclamadas", year: 2025, duration: "2 Temp.", match: "97%", genre: "Ciencia Ficción • Acción", img: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/83867", downloadUrl: "https://www.themoviedb.org/tv/83867", desc: "El camino de Cassian Andor desde un ladrón cínico hasta convertirse en una pieza clave de la Alianza Rebelde contra el Imperio." },
  { id: 15, title: "Nuestro Planeta", type: "documental", section: "Tendencias ahora", year: 2025, duration: "2 Temp.", match: "99%", genre: "Naturaleza • Documental", img: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/83880", downloadUrl: "https://www.themoviedb.org/tv/83880", desc: "Explora la belleza natural de la Tierra y cómo el cambio climático impacta a todas las criaturas vivientes en cada continente." },
  { id: 16, title: "La Tierra de Noche", type: "documental", section: "Series Aclamadas", year: 2025, duration: "1 Temp.", match: "95%", genre: "Naturaleza • Ciencia", img: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=800&q=80", videoUrl: "https://www.themoviedb.org/tv/97400", downloadUrl: "https://www.themoviedb.org/tv/97400", desc: "Gracias a tecnología de visión nocturna de última generación, observa la vida oculta de los animales cuando cae la oscuridad." }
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
      ACTIVE_ID: 'novastream_active_account_id',
      LEGACY_USER: 'novastream_user',
      LEGACY_LIST: 'novastream_mylist',
      LEGACY_WATCHED: 'novastream_watched',
      LEGACY_PREFS: 'novastream_prefs'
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
    let progressInterval = null;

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
    // MENÚ VERTICAL ADAPTATIVO (COMPUTADORAS, MÓVILES HAMBURGUESA Y SMART TV)
    // =========================================================================
    function toggleMobileDrawer() {
      const sidebar = document.getElementById('verticalSidebar');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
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
      if (window.innerWidth >= 768) {
        closeMobileDrawer();
      }
    });

    // =========================================================================
    // SISTEMA MULTICUENTA ESTILO NETFLIX + AISLAMIENTO TOTAL DE DATOS
    // =========================================================================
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
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accountsList));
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
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, account.id);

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

      if (savedActiveId) {
        const activeAccount = accountsList.find(acc => acc.id === savedActiveId);
        if (activeAccount) {
          hydrateStateFromAccount(activeAccount);
          enterApp();
          return;
        }
      }

      if (accountsList.length > 0) {
        showAccountSelectorView(false);
      } else {
        showRegisterView(false);
      }
    }

    function showAccountSelectorView(allowCancel = false) {
      isManageAccountsMode = false;
      document.getElementById('authError').classList.add('hidden');
      document.getElementById('registerAccountView').classList.add('hidden');
      document.getElementById('accountSelectorView').classList.remove('hidden');

      const cancelBtn = document.getElementById('cancelSwitchAccountBtn');
      if (allowCancel && currentUser) {
        cancelBtn.classList.remove('hidden');
      } else {
        cancelBtn.classList.add('hidden');
      }

      const manageBtn = document.getElementById('toggleManageAccountsBtn');
      manageBtn.textContent = 'Administrar cuentas';
      renderNetflixProfilesGrid();
    }

    function showRegisterView(canGoBack = true) {
      clearRegPhoto();
      document.getElementById('registerForm').reset();
      document.getElementById('regInitialsPreview').textContent = 'US';
      document.getElementById('authError').classList.add('hidden');

      document.getElementById('accountSelectorView').classList.add('hidden');
      document.getElementById('registerAccountView').classList.remove('hidden');

      const backBtn = document.getElementById('backToSelectorBtn');
      if (canGoBack && accountsList.length > 0) {
        backBtn.classList.remove('hidden');
      } else {
        backBtn.classList.add('hidden');
      }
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
            <span class="mt-2.5 text-xs sm:text-sm font-bold group-hover:text-accent truncate max-w-full transition">
              ${acc.name}
            </span>
            ${activeBadge}
          </div>
        `;
      }).join('');

      const addCardHtml = `
        <div onclick="startAddNewAccountFromModal()" class="group flex flex-col items-center w-24 sm:w-32 cursor-pointer select-none">
          <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/5 group-hover:bg-white/15 border-2 border-dashed border-white/25 group-hover:border-accent flex items-center justify-center transition-all duration-200 group-hover:scale-105">
            <span class="text-3xl sm:text-4xl font-light text-gray-400 group-hover:text-accent">+</span>
          </div>
          <span class="mt-2.5 text-xs sm:text-sm font-semibold text-gray-400 group-hover:text-accent transition">
            Agregar
          </span>
          <span class="mt-1 text-[11px] text-gray-500">Nueva cuenta</span>
        </div>
      `;

      grids.forEach(grid => {
        grid.innerHTML = cardsHtml + addCardHtml;
      });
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
      document.getElementById('accountSwitcherModal').classList.remove('hidden');
    }

    function closeAccountSwitcherModal() {
      isManageAccountsMode = false;
      document.getElementById('accountSwitcherModal').classList.add('hidden');
    }

    function startAddNewAccountFromModal() {
      closeAccountSwitcherModal();
      document.getElementById('authScreen').classList.remove('hidden');
      showRegisterView(true);
    }

    function cancelAccountSwitch() {
      if (!currentUser) return;
      document.getElementById('authScreen').classList.add('hidden');
    }

    function requestDeleteAccount(accountId) {
      const target = accountsList.find(acc => acc.id === accountId);
      if (!target) return;
      pendingDeleteAccountId = accountId;
      document.getElementById('confirmDeleteAccountText').textContent =
        `Se eliminará permanentemente la cuenta "${target.name}" junto con su Mi Lista, historial y configuración.`;
      document.getElementById('confirmDeleteAccountModal').classList.remove('hidden');
    }

    function closeDeleteAccountConfirm() {
      pendingDeleteAccountId = null;
      document.getElementById('confirmDeleteAccountModal').classList.add('hidden');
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
        document.getElementById('appShell').classList.add('hidden');
        document.getElementById('authScreen').classList.remove('hidden');
        showRegisterView(false);
      } else if (deletedWasActive) {
        closeAccountSwitcherModal();
        document.getElementById('appShell').classList.add('hidden');
        document.getElementById('authScreen').classList.remove('hidden');
        showAccountSelectorView(false);
      } else {
        renderNetflixProfilesGrid();
      }
      showToast('Cuenta eliminada correctamente');
    }

    function updateRegInitialsPreview() {
      const nameVal = document.getElementById('regName').value;
      document.getElementById('regInitialsPreview').textContent = getInitials(nameVal);
    }

    function compressImageFile(file, callback) {
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          const maxSize = 240;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxSize) { height *= maxSize / width; width = maxSize; }
          } else {
            if (height > maxSize) { width *= maxSize / height; height = maxSize; }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          callback(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    function handleRegPhotoChange(event) {
      const file = event.target.files[0];
      if (!file) return;
      compressImageFile(file, (dataUrl) => {
        tempRegPhotoData = dataUrl;
        const imgEl = document.getElementById('regPhotoPreview');
        imgEl.src = dataUrl;
        imgEl.classList.remove('hidden');
        document.getElementById('regInitialsPreview').classList.add('hidden');
        document.getElementById('regRemovePhotoBtn').classList.remove('hidden');
      });
    }

    function clearRegPhoto() {
      tempRegPhotoData = null;
      const input = document.getElementById('regPhotoInput');
      if (input) input.value = '';
      const imgEl = document.getElementById('regPhotoPreview');
      if (imgEl) { imgEl.src = ''; imgEl.classList.add('hidden'); }
      const initEl = document.getElementById('regInitialsPreview');
      if (initEl) initEl.classList.remove('hidden');
      const remBtn = document.getElementById('regRemovePhotoBtn');
      if (remBtn) remBtn.classList.add('hidden');
    }

    function showAuthError(msg) {
      const box = document.getElementById('authError');
      document.getElementById('authErrorText').textContent = msg;
      box.classList.remove('hidden');
    }

    function handleRegister(e) {
      e.preventDefault();
      document.getElementById('authError').classList.add('hidden');

      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim().toLowerCase();
      const password = document.getElementById('regPassword').value;

      if (!name || !email || password.length < 4) {
        showAuthError('Completa todos los campos (contraseña mínimo 4 caracteres).');
        return;
      }

      if (accountsList.some(acc => acc.email === email)) {
        showAuthError('Este correo ya está registrado en otra cuenta.');
        return;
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
    }

    function togglePasswordVisibility(inputId) {
      const input = document.getElementById(inputId);
      input.type = input.type === 'password' ? 'text' : 'password';
    }

    function enterApp() {
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('appShell').classList.remove('hidden');
      syncUserUI();
      applyPreferences();
      syncListCounters();
      syncLikedMusicCounter();
      switchMainView('video');
    }

    function handleLogout() {
      persistActiveAccountData();
      if (isAudioPlaying) pauseAudioPlayback();
      document.getElementById('audioPlayerBar').classList.add('hidden');
      closeProfileModal();

      currentUser = null;
      activeAccountId = null;
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);

      myList = [];
      watchedIds = [];
      likedTrackIds = [];

      document.getElementById('appShell').classList.add('hidden');
      document.getElementById('authScreen').classList.remove('hidden');
      showAccountSelectorView(false);
    }

    function syncUserUI() {
      if (!currentUser) return;
      renderUserAvatar(document.getElementById('navUserAvatar'), currentUser, 'text-xs');
      renderUserAvatar(document.getElementById('sidebarUserAvatar'), currentUser, 'text-xs');
      document.getElementById('navUserName').textContent = currentUser.name.split(' ')[0];
      document.getElementById('sidebarUserName').textContent = currentUser.name;
    }

    // =========================================================================
    // MODAL DE PERFIL DE USUARIO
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
      if (currentUser.photo) removeBtn.classList.remove('hidden');
      else removeBtn.classList.add('hidden');

      document.getElementById('editProfileName').value = currentUser.name;
      document.getElementById('editProfileEmail').value = currentUser.email;

      document.getElementById('profileModal').classList.remove('hidden');
    }

    function closeProfileModal() {
      document.getElementById('profileModal').classList.add('hidden');
    }

    function handleProfilePhotoUpdate(event) {
      const file = event.target.files[0];
      if (!file || !currentUser) return;
      compressImageFile(file, (dataUrl) => {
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

    // =========================================================================
    // MODAL DE PERSONALIZACIÓN
    // =========================================================================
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
      if (logoSecond) {
        logoSecond.className = theme.isLight ? 'text-gray-900' : 'text-white';
      }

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
      document.getElementById('customizeModal').classList.remove('hidden');
    }

    function closeCustomizeModal() {
      document.getElementById('customizeModal').classList.add('hidden');
    }

    function setAccentColor(colorKey) {
      userPrefs.accent = colorKey;
      applyPreferences();
      savePreferences();
    }

    function setBackgroundTheme(themeKey) {
      userPrefs.theme = themeKey;
      applyPreferences();
      savePreferences();
    }

    function setCardDensity(densityKey) {
      userPrefs.density = densityKey;
      applyPreferences();
      savePreferences();
      renderCatalog(document.getElementById('searchInput').value);
    }

    function togglePrefSetting(key, val) {
      userPrefs[key] = val;
      applyPreferences();
      savePreferences();
      if (key === 'showMatch') {
        renderCatalog(document.getElementById('searchInput').value);
      }
    }

    function savePreferences() {
      persistActiveAccountData();
    }

    function resetCustomization() {
      userPrefs = { ...DEFAULT_SETTINGS };
      applyPreferences();
      savePreferences();
      renderCatalog(document.getElementById('searchInput').value);
      showToast('Apariencia restaurada para esta cuenta');
    }

    // =========================================================================
    // NAVEGACIÓN ENTRE VISTAS (VIDEO Y MÚSICA / OST)
    // =========================================================================
    function switchMainView(view) {
      currentView = view;
      const videoView = document.getElementById('videoSectionView');
      const musicView = document.getElementById('musicSectionView');
      const heroSection = document.getElementById('heroSection');
      const searchInput = document.getElementById('searchInput');

      if (view === 'music') {
        videoView.classList.add('hidden');
        if (heroSection) heroSection.classList.add('hidden');
        musicView.classList.remove('hidden');
        searchInput.placeholder = 'Buscar canciones, OST...';
        renderMusicSection(searchInput.value);
      } else {
        musicView.classList.add('hidden');
        if (heroSection) heroSection.classList.remove('hidden');
        videoView.classList.remove('hidden');
        searchInput.placeholder = 'Buscar títulos, géneros...';
        renderCatalog(searchInput.value);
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

    function openSoundtrackFromModal() {
      if (!currentModalItem) return;
      const title = currentModalItem.title;
      closeModal();
      openSoundtrackForMedia(title);
    }

    // =========================================================================
    // SECCIÓN DE MÚSICA ESTILO SPOTIFY + MOTOR DE AUDIO WEB AUDIO API
    // =========================================================================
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
        chip.classList.remove('hidden');
      } else {
        document.getElementById('musicBannerCover').src = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80";
        document.getElementById('musicBannerTitle').textContent = filterVal === 'liked' ? 'Tus Canciones Favoritas' : 'NovaStream Soundtracks';
        document.getElementById('musicBannerDesc').textContent = 'Bandas sonoras originales, temas principales y composiciones atmosféricas de tus series, películas y documentales favoritos.';
        chip.classList.add('hidden');
      }

      renderMusicSection(document.getElementById('searchInput').value);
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
                <div class="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-emerald-500 text-black flex items-center justify-center font-bold text-xs shadow-lg opacity-90 group-hover:scale-110 transition">
                  ▶
                </div>
              </div>
              <h3 class="text-xs sm:text-sm font-bold truncate">${alb.mediaTitle}</h3>
              <p class="text-[11px] text-gray-400 truncate mt-0.5">${alb.artist}</p>
            </div>
          `;
        }).join('');
      }

      const filtered = getFilteredMusicTracks(searchQuery);
      document.getElementById('musicTotalTracksLabel').textContent = `${filtered.length} ${filtered.length === 1 ? 'canción' : 'canciones'}`;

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
            <div class="hidden sm:block sm:col-span-4 text-xs text-gray-400 truncate">
              ${album ? album.mediaTitle : track.mediaTitle}
            </div>
            <div class="col-span-3 sm:col-span-2 flex items-center justify-end gap-3 text-xs text-gray-400">
              <button type="button" onclick="event.stopPropagation(); toggleTrackLikeById(${track.id})" title="Me gusta" class="text-sm hover:scale-110 transition cursor-pointer ${isLiked ? 'text-emerald-400' : 'text-gray-500 hover:text-white'}">
                ♥
              </button>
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
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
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

      document.getElementById('audioPlayerBar').classList.remove('hidden');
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
          if (isRepeatEnabled) {
            trackElapsedSec = 0;
          } else {
            playNextTrack();
            return;
          }
        }
        document.getElementById('audioCurrentTime').textContent = formatSeconds(trackElapsedSec);
        const pct = Math.min(100, (trackElapsedSec / track.durationSec) * 100);
        document.getElementById('audioProgressFill').style.width = `${pct}%`;
      }, 1000);

      if (currentView === 'music') {
        renderMusicSection(document.getElementById('searchInput').value);
      }
    }

    function pauseAudioPlayback() {
      isAudioPlaying = false;
      updatePlayerPlayButtons();
      if (currentView === 'music') renderMusicSection(document.getElementById('searchInput').value);
    }

    function resumeAudioPlayback() {
      if (currentTrackIndex === -1) {
        playTrackByIndex(0);
        return;
      }
      ensureAudioContext();
      isAudioPlaying = true;
      updatePlayerPlayButtons();
      if (currentView === 'music') renderMusicSection(document.getElementById('searchInput').value);
    }

    function toggleAudioPlayPause() {
      if (isAudioPlaying) pauseAudioPlayback();
      else resumeAudioPlayback();
    }

    function updatePlayerPlayButtons() {
      const icon = isAudioPlaying ? '⏸' : '▶';
      const desktopIcon = document.getElementById('desktopPlayIcon');
      if (desktopIcon) desktopIcon.textContent = icon;
    }

    function playNextTrack() {
      if (soundtrackTracks.length === 0) return;
      let nextIdx = currentTrackIndex + 1;
      if (isShuffleEnabled) {
        nextIdx = Math.floor(Math.random() * soundtrackTracks.length);
      } else if (nextIdx >= soundtrackTracks.length) {
        nextIdx = 0;
      }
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
      const filtered = getFilteredMusicTracks(document.getElementById('searchInput').value);
      if (filtered.length === 0) return;
      const idx = soundtrackTracks.findIndex(t => t.id === filtered[0].id);
      if (idx !== -1) playTrackByIndex(idx);
    }

    function playShuffleMusic() {
      isShuffleEnabled = true;
      document.getElementById('btnShuffle').classList.add('text-emerald-400');
      const randomIdx = Math.floor(Math.random() * soundtrackTracks.length);
      playTrackByIndex(randomIdx);
      showToast('Reproducción aleatoria activada');
    }

    function toggleShuffle() {
      isShuffleEnabled = !isShuffleEnabled;
      document.getElementById('btnShuffle').classList.toggle('text-emerald-400', isShuffleEnabled);
      showToast(isShuffleEnabled ? 'Aleatorio activado' : 'Aleatorio desactivado');
    }

    function toggleRepeat() {
      isRepeatEnabled = !isRepeatEnabled;
      document.getElementById('btnRepeat').classList.toggle('text-emerald-400', isRepeatEnabled);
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
      document.getElementById('btnMute').textContent = isAudioMuted ? '🔇' : '🔊';
    }

    function toggleMuteAudio() {
      isAudioMuted = !isAudioMuted;
      document.getElementById('btnMute').textContent = isAudioMuted ? '🔇' : '🔊';
    }

    function toggleTrackLikeById(trackId) {
      const idx = likedTrackIds.indexOf(trackId);
      if (idx === -1) {
        likedTrackIds.push(trackId);
        showToast('Añadida a Tus Me Gusta');
      } else {
        likedTrackIds.splice(idx, 1);
        showToast('Eliminada de Tus Me Gusta');
      }
      syncLikedMusicCounter();
      updatePlayerLikeButton();
      if (currentView === 'music') renderMusicSection(document.getElementById('searchInput').value);
    }

    function toggleCurrentTrackLike() {
      if (currentTrackIndex === -1) return;
      toggleTrackLikeById(soundtrackTracks[currentTrackIndex].id);
    }

    function updatePlayerLikeButton() {
      const btn = document.getElementById('playerLikeBtn');
      if (!btn || currentTrackIndex === -1) return;
      const track = soundtrackTracks[currentTrackIndex];
      const isLiked = likedTrackIds.includes(track.id);
      btn.classList.toggle('text-emerald-400', isLiked);
      btn.classList.toggle('text-gray-400', !isLiked);
    }

    // =========================================================================
    // CATÁLOGO, BÚSQUEDA Y REPRODUCCIÓN DE VIDEO
    // =========================================================================
    window.addEventListener('scroll', () => {
      const nav = document.getElementById('navbar');
      if (!nav) return;
      if (window.scrollY > 40) {
        nav.classList.add('bg-[#0b0d13]/95', 'backdrop-blur-md', 'shadow-lg');
      } else {
        nav.classList.remove('bg-[#0b0d13]/95', 'backdrop-blur-md', 'shadow-lg');
      }
    });

    function getCardWidthClass() {
      if (userPrefs.density === 'compact') return 'w-36 sm:w-44';
      if (userPrefs.density === 'large') return 'w-52 sm:w-64';
      return 'w-40 sm:w-52';
    }

    function createCard(item) {
      const inList = myList.includes(item.id);
      const widthClass = getCardWidthClass();
      const matchHtml = userPrefs.showMatch !== false
        ? `<span class="text-emerald-400 font-semibold">${item.match}</span>`
        : `<span>${item.year}</span>`;

      return `
        <article onclick="openModalById(${item.id}, false)" class="group relative flex-none ${widthClass} rounded-2xl overflow-hidden bg-surface border border-subtle cursor-pointer transition-transform duration-300 hover:scale-[1.03] hover:z-20 shadow-lg">
          <div class="aspect-[2/3] w-full overflow-hidden">
            <img src="${item.img}"
                 onerror="this.src='https://placehold.co/400x600/141824/f3f4f6?text=${encodeURIComponent(item.title)}'"
                 alt="${item.title}" class="w-full h-full object-cover group-hover:opacity-85 transition" loading="lazy" />
          </div>
          <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent flex flex-col justify-end p-3 sm:p-3.5">
            <span class="text-[10px] uppercase tracking-wider font-bold text-accent">${item.type}</span>
            <h3 class="font-bold text-xs sm:text-sm text-white leading-snug line-clamp-1 mt-0.5">${item.title}</h3>
            <div class="flex items-center justify-between text-[11px] text-gray-300 mt-1.5">
              ${matchHtml}
              <span>${item.duration}</span>
              <button type="button" onclick="event.stopPropagation(); quickToggleList(${item.id})" title="${inList ? 'Quitar de Mi Lista' : 'Añadir a Mi Lista'}"
                class="px-2 py-0.5 rounded-md font-semibold transition ${inList ? 'bg-accent text-white' : 'bg-white/15 hover:bg-white/30 text-white'}">
                ${inList ? '✓' : '+'}
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function renderCatalog(searchQuery = '') {
      const container = document.getElementById('catalogContainer');
      if (!container) return;
      container.innerHTML = '';

      const filtered = catalog.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              item.genre.toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchesSearch) return false;
        if (currentFilter === 'all') return true;
        if (currentFilter === 'mi-lista') return myList.includes(item.id);
        return item.type === currentFilter;
      });

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="text-center py-14 px-4 bg-surface border border-subtle rounded-2xl">
            <p class="text-sm sm:text-base font-semibold">No se encontraron títulos para esta selección.</p>
            <p class="text-xs text-gray-400 mt-1">Prueba cambiando el filtro o limpiando la búsqueda.</p>
          </div>`;
        return;
      }

      if (searchQuery || currentFilter !== 'all') {
        const sectionTitle = currentFilter === 'mi-lista' ? `Mi Lista (${filtered.length})` : `Resultados (${filtered.length})`;
        container.innerHTML = `
          <section>
            <h2 class="text-lg sm:text-xl font-bold mb-4">${sectionTitle}</h2>
            <div class="flex flex-wrap gap-3.5 sm:gap-4">
              ${filtered.map(createCard).join('')}
            </div>
          </section>
        `;
        return;
      }

      const sections = [...new Set(filtered.map(i => i.section))];
      sections.forEach(sec => {
        const items = filtered.filter(i => i.section === sec);
        container.innerHTML += `
          <section>
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base sm:text-xl font-bold tracking-tight">${sec}</h2>
              <span class="text-[11px] text-gray-400">Desliza →</span>
            </div>
            <div class="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar pb-3">
              ${items.map(createCard).join('')}
            </div>
          </section>
        `;
      });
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
      renderCatalog(document.getElementById('searchInput').value);
    }

    document.getElementById('searchInput').addEventListener('input', (e) => {
      if (currentView === 'music') {
        renderMusicSection(e.target.value);
      } else {
        renderCatalog(e.target.value);
      }
    });

    function syncListCounters() {
      document.getElementById('listCount').textContent = myList.length;
      document.getElementById('navListBadge').textContent = myList.length;
      persistActiveAccountData();
    }

    function quickToggleList(id) {
      const idx = myList.indexOf(id);
      if (idx === -1) {
        myList.push(id);
        showToast('Añadido a Mi Lista');
      } else {
        myList.splice(idx, 1);
        showToast('Eliminado de Mi Lista');
      }
      syncListCounters();
      renderCatalog(document.getElementById('searchInput').value);
    }

    function openModalById(id, forcePlay = false) {
      const item = catalog.find(i => i.id === id);
      if (!item) return;
      currentModalItem = item;
      stopVideo();

      document.getElementById('modalImg').src = item.img;
      document.getElementById('modalBadge').textContent = item.type;
      document.getElementById('modalTitle').textContent = item.title;
      document.getElementById('modalMatch').textContent = `${item.match} Coincidencia`;
      document.getElementById('modalYear').textContent = item.year;
      document.getElementById('modalDuration').textContent = item.duration;
      document.getElementById('modalGenre').textContent = item.genre;
      document.getElementById('modalDesc').textContent = item.desc;

      updateModalListBtn();
      document.getElementById('detailModal').classList.remove('hidden');

      if (forcePlay || userPrefs.autoplay) {
        playVideo();
      }
    }

    function closeModal() {
      stopVideo();
      document.getElementById('detailModal').classList.add('hidden');
    }

    function playVideo() {
      if (!currentModalItem) return;
      if (isAudioPlaying) pauseAudioPlayback();

      document.getElementById('playingText').textContent = `Reproduciendo: ${currentModalItem.title}`;
      document.getElementById('playingQualityText').textContent = `Calidad ${userPrefs.quality} • Audio Envolvente`;
      document.getElementById('playerOverlay').classList.remove('hidden');

      if (!watchedIds.includes(currentModalItem.id)) {
        watchedIds.push(currentModalItem.id);
        persistActiveAccountData();
      }

      let pct = 15;
      const bar = document.getElementById('videoProgressBar');
      bar.style.width = pct + '%';
      clearInterval(progressInterval);
      progressInterval = setInterval(() => {
        pct = pct >= 95 ? 20 : pct + 8;
        bar.style.width = pct + '%';
      }, 900);
    }

    function stopVideo() {
      clearInterval(progressInterval);
      document.getElementById('playerOverlay').classList.add('hidden');
    }

    function toggleCurrentInList() {
      if (!currentModalItem) return;
      quickToggleList(currentModalItem.id);
      updateModalListBtn();
    }

    function updateModalListBtn() {
      const btn = document.getElementById('modalListBtn');
      const inList = myList.includes(currentModalItem.id);
      btn.textContent = inList ? '✓ En Mi Lista' : '+ Mi Lista';
      btn.className = inList
        ? 'bg-emerald-600/85 hover:bg-emerald-600 text-white font-semibold px-4 py-2 rounded-xl text-xs sm:text-sm transition cursor-pointer'
        : 'bg-white/15 hover:bg-white/25 text-white font-semibold px-4 py-2 rounded-xl text-xs sm:text-sm transition cursor-pointer';
    }

    let toastTimer = null;
    function showToast(message) {
      const toast = document.getElementById('toastNotification');
      document.getElementById('toastText').textContent = message;
      toast.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.add('hidden');
      }, 2600);
    }

    ['detailModal', 'profileModal', 'customizeModal', 'accountSwitcherModal'].forEach(modalId => {
      document.getElementById(modalId).addEventListener('click', (e) => {
        if (e.target.id === modalId) {
          if (modalId === 'detailModal') closeModal();
          if (modalId === 'profileModal') closeProfileModal();
          if (modalId === 'customizeModal') closeCustomizeModal();
          if (modalId === 'accountSwitcherModal') closeAccountSwitcherModal();
        }
      });
    });

async function cargarCatalogoDesdeTMDB() {
  if (!TMDB_API_KEY || TMDB_API_KEY === 'TU_API_KEY_AQUI') return;

  const endpoints = [
    { url: `https://api.themoviedb.org/3/movie/now_playing?api_key=${TMDB_API_KEY}&language=es-MX&page=1`, type: 'pelicula', section: 'Estrenos en Cartelera' },
    { url: `https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_API_KEY}&language=es-MX`, type: 'pelicula', section: 'Tendencias ahora' },
    { url: `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=es-MX&page=1`, type: 'pelicula', section: 'Películas Populares' },
    { url: `https://api.themoviedb.org/3/tv/on_the_air?api_key=${TMDB_API_KEY}&language=es-MX&page=1`, type: 'serie', section: 'Series en Emisión Actual' },
    { url: `https://api.themoviedb.org/3/trending/tv/week?api_key=${TMDB_API_KEY}&language=es-MX`, type: 'serie', section: 'Series Aclamadas' },
    { url: `https://api.themoviedb.org/3/tv/top_rated?api_key=${TMDB_API_KEY}&language=es-MX&page=1`, type: 'serie', section: 'Lo Mejor Valorado' }
  ];

  try {
    const respuestas = await Promise.all(endpoints.map(ep => fetch(ep.url).then(r => r.json())));
    const idsExistentes = new Set(catalog.map(c => c.id));
    let primerEstrenoHero = null;

    respuestas.forEach((data, idx) => {
      const { type, section } = endpoints[idx];

      (data.results || []).forEach(item => {
        // Evita IDs repetidos entre películas y series
        const uniqueId = type === 'serie' ? item.id + 100000 : item.id;
        if (idsExistentes.has(uniqueId) || !item.backdrop_path) return;

        idsExistentes.add(uniqueId);

        const tituloFormateado = {
          id: uniqueId,
          tmdbId: item.id,
          title: type === 'pelicula' ? item.title : item.name,
          type,
          section,
          year: ((type === 'pelicula' ? item.release_date : item.first_air_date) || '2026').slice(0, 4),
          match: `${Math.round((item.vote_average || 8) * 10)}%`,
          duration: type === 'pelicula' ? '2h 10m' : '1 Temp.',
          genre: type === 'pelicula' ? 'Cine • Actual' : 'Serie • Actual',
          img: `${TMDB_IMG_BASE}${item.backdrop_path}`,
          desc: item.overview || 'Sin descripción disponible.',
          videoUrl: '',
          downloadUrl: ''
        };

        if (!primerEstrenoHero && type === 'pelicula' && item.overview) {
          primerEstrenoHero = tituloFormateado;
        }

        catalog.push(tituloFormateado);
      });
    });

    // Actualiza la portada gigante (Hero) del inicio con el estreno actual #1
    if (primerEstrenoHero) {
      actualizarHeroConEstreno(primerEstrenoHero);
    }

    if (typeof renderCatalog === 'function') {
      renderCatalog();
    }
  } catch (error) {
    console.error('Error al cargar estrenos actuales de TMDB:', error);
  }
}

function actualizarHeroConEstreno(item) {
  const heroBg = document.getElementById('heroBg');
  const heroTitle = document.getElementById('heroTitle');
  const heroDesc = document.getElementById('heroDesc');
  const heroPlayBtn = document.getElementById('heroPlayBtn');

  if (heroBg) heroBg.style.backgroundImage = `url('${item.img}')`;
  if (heroTitle) heroTitle.textContent = item.title;
  if (heroDesc) heroDesc.textContent = item.desc;
  if (heroPlayBtn && typeof openModal === 'function') {
    heroPlayBtn.onclick = () => openModal(item.id);
  }
}

function renderCatalog() {
  const container = document.getElementById('catalogContainer') || document.getElementById('moviesGrid') || document.querySelector('main');
  if (!container) {
    console.error('No se encontró el contenedor del catálogo en el HTML.');
    return;
  }

  // Filtra según el botón activo ('all', 'pelicula', 'serie', 'documental', 'mylist') y el buscador
  const searchInput = document.getElementById('searchInput');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

  const filtrados = catalog.filter(item => {
    const matchesSearch = !query || item.title.toLowerCase().includes(query) || (item.genre && item.genre.toLowerCase().includes(query));
    if (!matchesSearch) return false;
    if (currentFilter === 'all') return true;
    if (currentFilter === 'mylist') return myList.includes(item.id);
    return item.type === currentFilter;
  });

  if (filtrados.length === 0) {
    container.innerHTML = `<p class="text-gray-400 text-center py-12">No se encontraron títulos para mostrar.</p>`;
    return;
  }

  // Agrupa automáticamente por sección ("Tendencias ahora", "Series Aclamadas", "Películas Destacadas", etc.)
  const secciones = {};
  filtrados.forEach(item => {
    const sec = item.section || 'Catálogo';
    if (!secciones[sec]) secciones[sec] = [];
    secciones[sec].push(item);
  });

  // Dibuja todas las secciones y sus tarjetas en el HTML
  container.innerHTML = Object.entries(secciones).map(([nombreSeccion, items]) => `
    <section class="mb-10">
      <h2 class="text-xl sm:text-2xl font-bold mb-4 px-1">${nombreSeccion}</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
        ${items.map(item => `
          <div onclick="openModal(${item.id})" class="group relative rounded-xl overflow-hidden bg-[#141824] border border-white/10 cursor-pointer hover:scale-[1.03] hover:border-rose-500/60 transition-all duration-200 shadow-lg">
            <div class="aspect-video w-full overflow-hidden bg-slate-900">
              <img src="${item.img}" alt="${item.title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            </div>
            <div class="p-3">
              <div class="flex items-center justify-between text-xs text-emerald-400 font-bold mb-1">
                <span>${item.match || '95%'} para ti</span>
                <span class="text-gray-400">${item.year || '2026'}</span>
              </div>
              <h3 class="font-bold text-sm sm:text-base truncate">${item.title}</h3>
              <p class="text-xs text-gray-400 truncate mt-0.5">${item.genre || ''}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `).join('');
}

// =========================================================================
// REPRODUCCIÓN RÁPIDA DE VIDEO Y TRÁILERS OFICIALES DESDE TMDB
// =========================================================================
async function reproducirTituloRapido(item) {
  const videoEl = document.getElementById('modalVideoPlayer') || document.querySelector('#playerModal video');
  const iframeContainer = document.getElementById('modalTrailerContainer');
  const fileUrl = item.videoUrl || '';

  // 1. Si es un archivo de video directo (.mp4, .webm, .m3u8)
  if (fileUrl && /\.(mp4|webm|ogg|m3u8)(\?.*)?$/i.test(fileUrl)) {
    if (iframeContainer) iframeContainer.classList.add('hidden');
    if (videoEl) {
      videoEl.classList.remove('hidden');
      videoEl.preload = 'auto';
      videoEl.src = fileUrl;
      videoEl.load();
      videoEl.play().catch(() => {
        showToast('Toca el botón de reproducir en el video');
      });
    }
    return;
  }

  // 2. Si apunta a TMDB o no tiene .mp4, extrae el ID y carga el tráiler rápido
  const matchId = fileUrl.match(/\/(movie|tv)\/(\d+)/);
  const mediaType = matchId ? matchId[1] : (item.type === 'serie' ? 'tv' : 'movie');
  const tmdbId = matchId ? matchId[2] : (item.tmdbId || (item.id > 100000 ? item.id - 100000 : item.id));

  showToast('Cargando transmisión rápida...');

  try {
    // Busca primero en español (es-MX) y si no hay, en inglés (en-US)
    let res = await fetch(`https://api.themoviedb.org/3/${mediaType}/${tmdbId}/videos?api_key=${TMDB_API_KEY}&language=es-MX`);
    let data = await res.json();

    if (!data.results || data.results.length === 0) {
      res = await fetch(`https://api.themoviedb.org/3/${mediaType}/${tmdbId}/videos?api_key=${TMDB_API_KEY}&language=en-US`);
      data = await res.json();
    }

    const trailer = (data.results || []).find(v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')) || (data.results || [])[0];

    if (trailer && trailer.key) {
      if (videoEl) {
        videoEl.pause();
        videoEl.classList.add('hidden');
      }

      // Crea o reutiliza el contenedor del reproductor rápido
      let playerBox = iframeContainer;
      if (!playerBox && videoEl && videoEl.parentElement) {
        playerBox = document.createElement('div');
        playerBox.id = 'modalTrailerContainer';
        playerBox.className = 'w-full aspect-video rounded-xl overflow-hidden bg-black';
        videoEl.parentElement.insertBefore(playerBox, videoEl);
      }

      if (playerBox) {
        playerBox.classList.remove('hidden');
        playerBox.innerHTML = `
          <iframe
            class="w-full h-full border-0"
            src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0&modestbranding=1"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
          </iframe>`;
      }
    } else {
      showToast('Tráiler no disponible; abriendo ficha en TMDB...');
      if (fileUrl) window.open(fileUrl, '_blank');
    }
  } catch (err) {
    console.error('Error al cargar video:', err);
    showToast('Error de conexión al cargar el video');
  }
}

// =========================================================================
// BUSCADOR INSTANTÁNEO EN TIEMPO REAL (CATÁLOGO LOCAL + API TMDB)
// =========================================================================
let searchDebounceTimer = null;

function inicializarBuscador() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();

    // 1. Filtra inmediatamente lo que ya está cargado en pantalla
    if (typeof renderCatalog === 'function') {
      renderCatalog();
    }

    // 2. Si el usuario escribe 3 o más letras, busca también en toda la base de TMDB
    clearTimeout(searchDebounceTimer);
    if (query.length < 3 || !TMDB_API_KEY || TMDB_API_KEY === 'TU_API_KEY_AQUI') return;

    searchDebounceTimer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/search/multi?api_key=${TMDB_API_KEY}&language=es-MX&query=${encodeURIComponent(query)}`
        );
        const data = await res.json();
        const idsExistentes = new Set(catalog.map(c => c.id));
        let huboNuevos = false;

        (data.results || []).forEach(item => {
          if (item.media_type !== 'movie' && item.media_type !== 'tv') return;
          const isSerie = item.media_type === 'tv';
          const uniqueId = isSerie ? item.id + 100000 : item.id;

          if (idsExistentes.has(uniqueId) || !item.backdrop_path) return;
          idsExistentes.add(uniqueId);
          huboNuevos = true;

          catalog.push({
            id: uniqueId,
            tmdbId: item.id,
            title: isSerie ? item.name : item.title,
            type: isSerie ? 'serie' : 'pelicula',
            section: 'Resultados de Búsqueda',
            year: ((isSerie ? item.first_air_date : item.release_date) || '2026').slice(0, 4),
            match: `${Math.round((item.vote_average || 8) * 10)}%`,
            duration: isSerie ? '1 Temp.' : '2h 05m',
            genre: isSerie ? 'Serie • Búsqueda' : 'Película • Búsqueda',
            img: `${TMDB_IMG_BASE}${item.backdrop_path}`,
            desc: item.overview || 'Sin descripción disponible.',
            videoUrl: `https://www.themoviedb.org/${item.media_type}/${item.id}`,
            downloadUrl: `https://www.themoviedb.org/${item.media_type}/${item.id}`
          });
        });

        if (huboNuevos && typeof renderCatalog === 'function') {
          renderCatalog();
        }
      } catch (err) {
        console.error('Error buscando en TMDB:', err);
      }
    }, 350);
  });
}

// Activa el buscador al cargar la página
document.addEventListener('DOMContentLoaded', inicializarBuscador);

// =========================================================================
// APERTURA DE MODAL AL DAR CLIC EN CUALQUIER PELÍCULA O SERIE
// =========================================================================
function openModal(itemId) {
  const item = catalog.find(c => Number(c.id) === Number(itemId));
  if (!item) {
    console.warn('No se encontró el título con ID:', itemId);
    return;
  }

  currentModalItem = item;

  // 1. Busca tu modal existente en el HTML o crea uno dinámico si no existe
  let modal = document.getElementById('detailModal') || document.getElementById('movieModal') || document.getElementById('playerModal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'detailModal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto';
    document.body.appendChild(modal);
  }

  // 2. Renderiza el contenido completo del título seleccionado con botones funcionales
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="relative w-full max-w-3xl rounded-2xl bg-[#141824] border border-white/15 text-white shadow-2xl overflow-hidden my-auto">
      <button type="button" onclick="closeModal()" aria-label="Cerrar"
        class="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-rose-600 text-white font-bold flex items-center justify-center transition cursor-pointer">
        ✕
      </button>

      <!-- Zona de portada / reproductor -->
      <div id="modalMediaBox" class="relative w-full aspect-video bg-black overflow-hidden">
        <img src="${item.img}" alt="${item.title}" class="w-full h-full object-cover opacity-85" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#141824] via-transparent to-black/30"></div>
        <button type="button" onclick="reproducirDesdeModal()"
          class="absolute inset-0 m-auto w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-2xl flex items-center justify-center shadow-2xl hover:scale-110 transition cursor-pointer">
          ▶
        </button>
      </div>

      <!-- Detalles y controles -->
      <div class="p-5 sm:p-6">
        <div class="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
          <span class="text-emerald-400 font-bold">${item.match || '95%'} de coincidencia</span>
          <span class="px-2 py-0.5 rounded bg-white/10 text-gray-200">${item.year || '2026'}</span>
          <span class="px-2 py-0.5 rounded bg-white/10 text-gray-200">${item.duration || 'HD'}</span>
          <span class="text-gray-400">${item.genre || ''}</span>
        </div>

        <h2 class="text-2xl sm:text-3xl font-extrabold mb-3">${item.title}</h2>
        <p class="text-sm sm:text-base text-gray-300 leading-relaxed mb-6">${item.desc || 'Sin descripción disponible.'}</p>

        <div class="flex flex-wrap gap-3">
          <button type="button" onclick="reproducirDesdeModal()"
            class="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center gap-2 transition cursor-pointer">
            ▶ Ver ahora
          </button>
          <button type="button" onclick="toggleMyListFromModal(${item.id})"
            class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition cursor-pointer">
            ${typeof myList !== 'undefined' && myList.includes(item.id) ? '✓ En Mi Lista' : '+ Mi Lista'}
          </button>
          <button type="button" onclick="downloadCurrentVideo()"
            class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition cursor-pointer">
            ⬇ Descargar / Ficha
          </button>
        </div>
      </div>
    </div>
  `;
}

function closeModal() {
  const modal = document.getElementById('detailModal') || document.getElementById('movieModal') || document.getElementById('playerModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.innerHTML = ''; // Detiene el audio/video al cerrar
  }
  currentModalItem = null;
}

function toggleMyListFromModal(id) {
  if (!Array.isArray(myList)) myList = [];
  const idx = myList.indexOf(id);
  if (idx === -1) {
    myList.push(id);
    if (typeof showToast === 'function') showToast('Agregado a Mi Lista');
  } else {
    myList.splice(idx, 1);
    if (typeof showToast === 'function') showToast('Eliminado de Mi Lista');
  }
  if (typeof persistActiveAccountData === 'function') persistActiveAccountData();
  if (typeof renderCatalog === 'function') renderCatalog();
  openModal(id); // Refresca el estado del botón
}

async function reproducirDesdeModal() {
  if (!currentModalItem) return;
  const mediaBox = document.getElementById('modalMediaBox');
  if (!mediaBox) return;

  const fileUrl = currentModalItem.videoUrl || '';

  // 1. Si es un video .mp4 directo
  if (fileUrl && /\.(mp4|webm|ogg|m3u8)(\?.*)?$/i.test(fileUrl)) {
    mediaBox.innerHTML = `
      <video src="${fileUrl}" controls autoplay playsinline class="w-full h-full bg-black"></video>
    `;
    return;
  }

  // 2. Si viene de TMDB, busca y reproduce su tráiler oficial de YouTube dentro del mismo recuadro
  const matchId = fileUrl.match(/\/(movie|tv)\/(\d+)/);
  const mediaType = matchId ? matchId[1] : (currentModalItem.type === 'serie' ? 'tv' : 'movie');
  const tmdbId = matchId ? matchId[2] : (currentModalItem.tmdbId || (currentModalItem.id > 100000 ? currentModalItem.id - 100000 : currentModalItem.id));

  mediaBox.innerHTML = `<div class="w-full h-full flex items-center justify-center text-sm text-gray-300">Cargando video...</div>`;

  try {
    let res = await fetch(`https://api.themoviedb.org/3/${mediaType}/${tmdbId}/videos?api_key=${TMDB_API_KEY}&language=es-MX`);
    let data = await res.json();

    if (!data.results || data.results.length === 0) {
      res = await fetch(`https://api.themoviedb.org/3/${mediaType}/${tmdbId}/videos?api_key=${TMDB_API_KEY}&language=en-US`);
      data = await res.json();
    }

    const trailer = (data.results || []).find(v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')) || (data.results || [])[0];

    if (trailer && trailer.key) {
      mediaBox.innerHTML = `
        <iframe class="w-full h-full border-0"
          src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>
      `;
    } else {
      mediaBox.innerHTML = `
        <div class="w-full h-full flex flex-col items-center justify-center gap-3 p-4 text-center">
          <p class="text-sm text-gray-300">No hay video directo disponible para este título.</p>
          ${fileUrl ? `<a href="${fileUrl}" target="_blank" class="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-bold">Abrir en TMDB</a>` : ''}
        </div>
      `;
    }
  } catch (err) {
    mediaBox.innerHTML = `<div class="w-full h-full flex items-center justify-center text-sm text-rose-400">Error al cargar el reproductor.</div>`;
  }
}

// Al iniciar la app o entrar con una cuenta:
initAuth();
cargarCatalogoDesdeTMDB();
cargarCatalogoDesdeTMDB();

