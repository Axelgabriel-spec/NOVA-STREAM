const TMDB_API_KEY = 'e330b13225335610f90c4e3b7a317cf2';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w780';

// =========================================================================
// 1. CARGA DE ESTRENOS ACTUALES Y TENDENCIAS DESDE TMDB
// =========================================================================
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
      const mediaPath = type === 'pelicula' ? 'movie' : 'tv';

      (data.results || []).forEach(item => {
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
          videoUrl: `https://www.themoviedb.org/${mediaPath}/${item.id}`,
          downloadUrl: `https://www.themoviedb.org/${mediaPath}/${item.id}`
        };

        if (!primerEstrenoHero && type === 'pelicula' && item.overview) {
          primerEstrenoHero = tituloFormateado;
        }

        catalog.push(tituloFormateado);
      });
    });

    if (primerEstrenoHero) {
      actualizarHeroConEstreno(primerEstrenoHero);
    }

    renderCatalog(document.getElementById('searchInput')?.value || '');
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
  if (heroPlayBtn) {
    heroPlayBtn.onclick = () => openModal(item.id);
  }
}

// =========================================================================
// 2. MODAL DE DETALLE Y REPRODUCTOR RÁPIDO (SIN ROMPER EL DOM)
// =========================================================================
function openModal(itemId) {
  const item = catalog.find(c => Number(c.id) === Number(itemId));
  if (!item) return;

  currentModalItem = item;
  let modal = document.getElementById('dynamicDetailModal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'dynamicDetailModal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.body.appendChild(modal);
  }

  // Oculta el modal estático antiguo si estaba abierto
  const legacyModal = document.getElementById('detailModal');
  if (legacyModal) legacyModal.classList.add('hidden');

  const inList = Array.isArray(myList) && myList.includes(item.id);

  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="relative w-full max-w-3xl rounded-2xl bg-[#141824] border border-white/15 text-white shadow-2xl overflow-hidden my-auto">
      <button type="button" onclick="closeModal()" aria-label="Cerrar"
        class="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-rose-600 text-white font-bold flex items-center justify-center transition cursor-pointer">
        ✕
      </button>

      <div id="modalMediaBox" class="relative w-full aspect-video bg-black overflow-hidden">
        <img src="${item.img}" alt="${item.title}" class="w-full h-full object-cover opacity-85" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#141824] via-transparent to-black/30"></div>
        <button type="button" onclick="reproducirDesdeModal()"
          class="absolute inset-0 m-auto w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-2xl flex items-center justify-center shadow-2xl hover:scale-110 transition cursor-pointer">
          ▶
        </button>
      </div>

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
            class="px-4 py-2.5 rounded-xl ${inList ? 'bg-emerald-600/85 hover:bg-emerald-600' : 'bg-white/10 hover:bg-white/20'} text-white font-semibold text-sm transition cursor-pointer">
            ${inList ? '✓ En Mi Lista' : '+ Mi Lista'}
          </button>
          <button type="button" onclick="downloadCurrentVideo()"
            class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition cursor-pointer">
            ⬇ Descargar / Ficha
          </button>
        </div>
      </div>
    </div>
  `;

  if (userPrefs && userPrefs.autoplay) {
    reproducirDesdeModal();
  }
}

// Conecta también cualquier clic que aún llame a openModalById
function openModalById(id, forcePlay = false) {
  openModal(id);
  if (forcePlay) reproducirDesdeModal();
}

function closeModal() {
  const modal = document.getElementById('dynamicDetailModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.innerHTML = '';
  }
  const legacyModal = document.getElementById('detailModal');
  if (legacyModal) legacyModal.classList.add('hidden');
  currentModalItem = null;
}

function toggleMyListFromModal(id) {
  quickToggleList(id);
  openModal(id);
}

async function reproducirDesdeModal() {
  if (!currentModalItem) return;
  if (typeof isAudioPlaying !== 'undefined' && isAudioPlaying) {
    pauseAudioPlayback();
  }

  const mediaBox = document.getElementById('modalMediaBox');
  if (!mediaBox) return;

  if (!watchedIds.includes(currentModalItem.id)) {
    watchedIds.push(currentModalItem.id);
    persistActiveAccountData();
  }

  const fileUrl = currentModalItem.videoUrl || '';

  // 1. Si es archivo de video directo (.mp4, .webm, .m3u8)
  if (fileUrl && /\.(mp4|webm|ogg|m3u8)(\?.*)?$/i.test(fileUrl)) {
    mediaBox.innerHTML = `<video src="${fileUrl}" controls autoplay playsinline class="w-full h-full bg-black"></video>`;
    return;
  }

  // 2. Busca el tráiler oficial en TMDB y lo reproduce en el reproductor embebido
  const matchId = fileUrl.match(/\/(movie|tv)\/(\d+)/);
  const mediaType = matchId ? matchId[1] : (currentModalItem.type === 'serie' ? 'tv' : 'movie');
  const tmdbId = matchId ? matchId[2] : (currentModalItem.tmdbId || (currentModalItem.id > 100000 ? currentModalItem.id - 100000 : currentModalItem.id));

  mediaBox.innerHTML = `<div class="w-full h-full flex items-center justify-center text-sm text-gray-300 animate-pulse">Cargando transmisión rápida...</div>`;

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
          src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0&modestbranding=1"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>`;
    } else {
      mediaBox.innerHTML = `
        <div class="w-full h-full flex flex-col items-center justify-center gap-3 p-4 text-center">
          <p class="text-sm text-gray-300">No hay video directo disponible para este título.</p>
          ${fileUrl ? `<a href="${fileUrl}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-bold">Abrir ficha en TMDB</a>` : ''}
        </div>`;
    }
  } catch (err) {
    mediaBox.innerHTML = `<div class="w-full h-full flex items-center justify-center text-sm text-rose-400">Error de conexión al cargar el video.</div>`;
  }
}

// =========================================================================
// 3. BUSCADOR EN VIVO (LOCAL + API DE TMDB)
// =========================================================================
let searchDebounceTimer = null;

function inicializarBuscador() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();

    if (currentView === 'music') {
      renderMusicSection(query);
      return;
    }

    renderCatalog(query);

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

        if (huboNuevos) {
          renderCatalog(query);
        }
      } catch (err) {
        console.error('Error buscando en TMDB:', err);
      }
    }, 350);
  });
}

// =========================================================================
// 4. EVENTOS GLOBALES Y ARRANQUE ÚNICO DE LA APLICACIÓN
// =========================================================================
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  inicializarBuscador();
  cargarCatalogoDesdeTMDB();
});
