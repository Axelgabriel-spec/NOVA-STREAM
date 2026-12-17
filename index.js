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
const catalog = [];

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
let userPrefs = { ...DEFAULT_SETTINGS };
let currentView = 'video';
let currentFilter = 'all';
let currentModalItem = null;

// =========================================================================
// CARGA DE API DE YOUTUBE PARA VIDEO Y SIGUIENTE EPISODIO AUTOMÁTICO
// =========================================================================
let ytVideoPlayer = null;
let nextEpisodeTimer = null;

function initYouTubeVideoAPI() {
  if (window.YT && window.YT.Player) return;
  if (!document.getElementById('yt-iframe-api-script')) {
    const tag = document.createElement('script');
    tag.id = 'yt-iframe-api-script';
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }
}

function obtenerSiguienteEpisodio(itemActual) {
  if (!itemActual) return null;
  const mismaSeccion = catalog.filter(c => c.section === itemActual.section && c.youtubeId);
  if (mismaSeccion.length <= 1) return null;

  const idx = mismaSeccion.findIndex(c => Number(c.id) === Number(itemActual.id));
  if (idx !== -1 && idx + 1 < mismaSeccion.length) {
    return mismaSeccion[idx + 1];
  }
  return mismaSeccion[0];
}

function cancelarCuentaRegresivaEpisodio() {
  if (nextEpisodeTimer) {
    clearInterval(nextEpisodeTimer);
    nextEpisodeTimer = null;
  }
  const overlay = document.getElementById('nextEpisodeOverlay');
  if (overlay) overlay.remove();
}

function mostrarBotonSiguienteEpisodio() {
  if (!currentModalItem || currentModalItem.type !== 'serie') return;
  const siguiente = obtenerSiguienteEpisodio(currentModalItem);
  if (!siguiente) return;

  const mediaBox = document.getElementById('modalMediaBox');
  if (!mediaBox) return;

  cancelarCuentaRegresivaEpisodio();

  let segundos = 8;
  const overlay = document.createElement('div');
  overlay.id = 'nextEpisodeOverlay';
  overlay.className = 'absolute inset-0 z-30 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center';
  overlay.innerHTML = `
    <p class="text-xs uppercase tracking-widest text-amber-400 font-bold mb-1">Episodio finalizado</p>
    <h3 class="text-base sm:text-xl font-extrabold text-white max-w-md mb-1 line-clamp-2">Siguiente: ${siguiente.title}</h3>
    <p class="text-xs text-gray-300 mb-4">Reproduciendo automáticamente en <span id="nextEpCountdown" class="font-bold text-amber-400">${segundos}</span>s...</p>
    <div class="flex flex-wrap items-center justify-center gap-3">
      <button type="button" onclick="reproducirSiguienteEpisodioAhora(${siguiente.id})"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs sm:text-sm shadow-lg transition cursor-pointer">
        ⏭ Siguiente episodio ahora
      </button>
      <button type="button" onclick="cancelarCuentaRegresivaEpisodio()"
        class="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm transition cursor-pointer">
        Cancelar
      </button>
    </div>
  `;

  mediaBox.appendChild(overlay);

  nextEpisodeTimer = setInterval(() => {
    segundos--;
    const span = document.getElementById('nextEpCountdown');
    if (span) span.textContent = segundos;

    if (segundos <= 0) {
      reproducirSiguienteEpisodioAhora(siguiente.id);
    }
  }, 1000);
}

function reproducirSiguienteEpisodioAhora(nextId) {
  cancelarCuentaRegresivaEpisodio();
  openModal(nextId);
  reproducirDesdeModal();
}

// =========================================================================
// BLOQUEO DE SCROLL EN MÓVIL CUANDO HAY UN MODAL ABIERTO
// =========================================================================
function setBodyModalLock(isLocked) {
  document.body.style.overflow = isLocked ? 'hidden' : '';
  document.documentElement.style.overflowX = 'hidden';
}

// =========================================================================
// 1. INTEGRACIÓN YOUTUBE DATA API V3 CON CACHÉ (12H) Y RESPALDO
// =========================================================================
const CACHE_CATALOG_KEY = 'novastream_yt_catalog_cache_v1';
const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 horas en milisegundos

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

const FALLBACK_CATALOG = [
  {
    id: 901,
    youtubeId: 'M7lc1UVf-VE',
    episodeNumber: 1,
    title: 'Documental: El Futuro de la Tecnología',
    type: 'documental',
    section: 'Documentales',
    year: 2025,
    duration: 'HD Gratis',
    match: '98%',
    genre: 'Ciencia y Tecnología',
    img: 'https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg',
    iframeUrl: construirUrlEmbedYouTube('M7lc1UVf-VE'),
    plutoUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    desc: 'Contenido de respaldo disponible sin consumir cuota de API.'
  }
];

function guardarCatalogoEnCache(items) {
  try {
    localStorage.setItem(CACHE_CATALOG_KEY, JSON.stringify({
      timestamp: Date.now(),
      items
    }));
  } catch (e) {
    console.warn('No se pudo guardar caché del catálogo:', e);
  }
}

function leerCatalogoDeCache() {
  try {
    const raw = localStorage.getItem(CACHE_CATALOG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) return null;
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null; // Expiró
    return parsed.items;
  } catch (e) {
    return null;
  }
}

async function cargarSeriesYPeliculasIndividuales() {
  // Helper interno para no duplicar videos que ya estén en el catálogo
  const agregarSinDuplicados = (lista) => {
    lista.forEach(item => {
      const key = getItemUniqueKey(item);
      if (!catalog.some(c => getItemUniqueKey(c) === key)) {
        catalog.push(item);
      }
    });
  };

  // 1. Revisar si ya tenemos datos recientes en caché (0 puntos de cuota)
  const cachedItems = leerCatalogoDeCache();
  if (cachedItems) {
    agregarSinDuplicados(cachedItems);
    renderCatalog(document.getElementById('searchInput')?.value || '');
    return;
  }

  // 2. Si no hay clave válida, usar respaldo directamente
  if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'PEGA_AQUI_TU_API_KEY_DE_YOUTUBE') {
    agregarSinDuplicados(FALLBACK_CATALOG);
    renderCatalog(document.getElementById('searchInput')?.value || '');
    return;
  }

  let nextId = 500;
  const nuevosItems = [];

  for (const cat of YOUTUBE_SERIES_CATEGORIES) {
    try {
      const endpoint = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&videoSyndicated=true&videoDuration=long&maxResults=${cat.maxResults}&q=${encodeURIComponent(cat.query)}&key=${YOUTUBE_API_KEY}`;
      const response = await fetch(endpoint);
      const data = await response.json();

      // Si Google devuelve error (ej. quotaExceeded 403), detener llamadas
      if (!response.ok || data.error) {
        console.warn('YouTube API respondió con error:', data.error?.message || response.status);
        break;
      }

      if (!data.items || data.items.length === 0) continue;

      const cardsIndividuales = data.items.map((item, index) => {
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
          episodeNumber: index + 1,
          title: tituloLimpio,
          type: cat.type,
          section: cat.section,
          year: new Date(snippet.publishedAt).getFullYear(),
          duration: cat.type === 'serie' ? `Episodio ${index + 1}` : 'HD Gratis',
          match: "98%",
          genre: snippet.channelTitle,
          img: portada,
          iframeUrl: construirUrlEmbedYouTube(videoId),
          plutoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          desc: snippet.description || `Disfruta de ${tituloLimpio} disponible gratis dentro de la aplicación.`
        };
      });

      nuevosItems.push(...cardsIndividuales);
    } catch (error) {
      console.error(`Error cargando sección ${cat.section}:`, error);
    }
  }

  // 3. Si obtuvo resultados, guardarlos en caché; si falló la cuota, cargar respaldo
  if (nuevosItems.length > 0) {
    agregarSinDuplicados(nuevosItems);
    guardarCatalogoEnCache(nuevosItems);
    renderCatalog(document.getElementById('searchInput')?.value || '');
    showToast(`Se cargaron ${nuevosItems.length} series, películas y documentales`);
  } else {
    agregarSinDuplicados(FALLBACK_CATALOG);
    renderCatalog(document.getElementById('searchInput')?.value || '');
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
// 2. MENÚ VERTICAL ADAPTATIVO Y SISTEMA MULTICUENTA (INICIO AUTOMÁTICO)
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

function applySidebarColorToDOM(hex) {
  const color = hex || DEFAULT_SETTINGS.sidebarColor;
  document.documentElement.style.setProperty('--menu-bg', color);

  const sidebar = document.getElementById('verticalSidebar');
  if (sidebar) {
    sidebar.style.backgroundColor = color;
  }

  const mobileBar = document.getElementById('mobileTopBar') || document.querySelector('header.md\\:hidden');
  if (mobileBar) {
    mobileBar.style.backgroundColor = color;
  }

  const input = document.getElementById('sidebarColorInput');
  if (input && input.value.toLowerCase() !== color.toLowerCase()) {
    input.value = color;
  }

  const hexLabel = document.getElementById('sidebarColorHexLabel');
  if (hexLabel) {
    hexLabel.textContent = color.toUpperCase();
  }

  document.querySelectorAll('.sidebar-color-btn').forEach(btn => {
    const btnColor = (btn.dataset.sidebarColor || '').toLowerCase();
    const isActive = btnColor === color.toLowerCase();
    btn.classList.toggle('ring-2', isActive);
    btn.classList.toggle('ring-white', isActive);
    btn.classList.toggle('scale-110', isActive);
  });
}

function setSidebarColor(hex) {
  if (!hex) return;
  userPrefs.sidebarColor = hex;
  applySidebarColorToDOM(hex);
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
  userPrefs = { ...DEFAULT_SETTINGS, ...(account.settings || {}) };

  currentView = 'video';
  currentFilter = 'all';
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
    hydrateStateFromAccount(accountsList[0]);
    enterApp();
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
  switchMainView('video');
}

function handleLogout() {
  persistActiveAccountData();
  closeProfileModal();

  currentUser = null;
  activeAccountId = null;
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
  myList = [];
  watchedIds = [];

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
// 3. PERFIL DE USUARIO Y PERSONALIZACIÓN (INCLUYE COLOR DEL MENÚ)
// =========================================================================
function openProfileModal() {
  if (!currentUser) return;
  renderUserAvatar(document.getElementById('profileBigAvatar'), currentUser, 'text-2xl');
  document.getElementById('profileDisplayName').textContent = currentUser.name;
  document.getElementById('profileDisplayEmail').textContent = currentUser.email;
  document.getElementById('statListCount').textContent = loadPersistentMyList().length;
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

  applySidebarColorToDOM(userPrefs.sidebarColor || DEFAULT_SETTINGS.sidebarColor);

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
// 4. VISTAS PRINCIPALES
// =========================================================================
function downloadCurrentVideo() {
  if (!currentModalItem) return;
  const targetUrl = currentModalItem.plutoUrl || currentModalItem.iframeUrl || STREAM_URLS.live;
  window.open(targetUrl, '_blank', 'noopener,noreferrer');
  showToast(`Abriendo reproducción: ${currentModalItem.title}`);
}

function switchMainView(view) {
  currentView = view;
  const videoView = document.getElementById('videoSectionView');
  const heroSection = document.getElementById('heroSection');
  const searchInput = document.getElementById('searchInput');

  heroSection?.classList.remove('hidden');
  videoView?.classList.remove('hidden');
  if (searchInput) searchInput.placeholder = 'Buscar series, películas, documentales...';
  renderCatalog(searchInput?.value || '');
  updateNavbarActiveState();
}

function updateNavbarActiveState() {
  document.querySelectorAll('.nav-link').forEach(btn => {
    const navKey = btn.dataset.nav;
    const isActive = (currentView === 'video' && navKey === currentFilter);
    btn.classList.toggle('bg-accent-soft', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('font-semibold', isActive);
  });
}

// =========================================================================
// BLOQUE: MI LISTA PERSISTENTE (NO CAMBIA DE SERIE NI SE BORRA SOLA)
// =========================================================================
// Reglas de este bloque:
// 1. Cada serie/película se guarda por su objeto completo (no solo por ID numérico).
// 2. Se usa `youtubeId` como identificador único real para evitar que, cuando
//    la API de YouTube actualice el catálogo o cambie el orden, "Malcolm el de en medio"
//    sea reemplazado por otra serie distinta.
// 3. Los elementos guardados permanecen fijos en `localStorage` por cuenta de usuario
//    y SOLO se eliminan cuando el usuario presiona manualmente "Quitar de Mi Lista".

const MY_LIST_ITEMS_KEY = 'novastream_mylist_items_v2';

function getItemUniqueKey(item) {
  if (!item) return null;
  return item.youtubeId ? `yt_${item.youtubeId}` : `id_${item.id}`;
}

function getPersistentListStorageKey() {
  const accId = (currentUser && currentUser.id) ? currentUser.id : 'guest';
  return `${MY_LIST_ITEMS_KEY}_${accId}`;
}

// Leer objetos completos guardados en la lista del usuario
function loadPersistentMyList() {
  try {
    const raw = localStorage.getItem(getPersistentListStorageKey());
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

// Guardar objetos completos de forma permanente en localStorage
function savePersistentMyList(itemsArray) {
  try {
    localStorage.setItem(getPersistentListStorageKey(), JSON.stringify(itemsArray));
  } catch (e) {
    console.warn('No se pudo guardar Mi Lista persistente:', e);
  }
}

// Verificar si un elemento ya está en Mi Lista usando su llave única real
function isItemInPersistentList(item) {
  if (!item) return false;
  const key = getItemUniqueKey(item);
  const savedItems = loadPersistentMyList();
  return savedItems.some(saved => getItemUniqueKey(saved) === key);
}

// Sincronizar los elementos guardados dentro del catálogo activo para que
// al dar clic en "Mi Lista" o "Reproducir" siempre abra la serie exacta
function syncPersistentItemsIntoCatalog() {
  const savedItems = loadPersistentMyList();
  savedItems.forEach(saved => {
    const key = getItemUniqueKey(saved);
    const exists = catalog.some(c => getItemUniqueKey(c) === key);
    if (!exists) {
      catalog.push(saved);
    }
  });
}

// Agregar o quitar ÚNICAMENTE cuando el usuario lo decide
function togglePersistentMyListById(id) {
  let item = catalog.find(c => Number(c.id) === Number(id));
  if (!item) {
    const saved = loadPersistentMyList();
    item = saved.find(s => Number(s.id) === Number(id));
  }
  if (!item) return;

  const key = getItemUniqueKey(item);
  let savedItems = loadPersistentMyList();
  const idx = savedItems.findIndex(s => getItemUniqueKey(s) === key);

  if (idx === -1) {
    // Guardar copia completa e inmutable de la serie
    savedItems.push({ ...item, _savedAt: Date.now() });
    showToast(`"${item.title}" guardado en Mi Lista`);
  } else {
    // Solo se quita aquí porque el usuario lo pidió explícitamente
    savedItems.splice(idx, 1);
    showToast(`"${item.title}" eliminado de Mi Lista`);
  }

  savePersistentMyList(savedItems);
  syncListCounters();
  renderCatalog(document.getElementById('searchInput')?.value || '');
}

// =========================================================================
// 5. CARRUSELES HORIZONTALES DE PÓSTERS VERTICALES Y MODAL RESPONSIVO
// =========================================================================
function syncListCounters() {
  const savedItems = loadPersistentMyList();
  const c1 = document.getElementById('listCount');
  const c2 = document.getElementById('navListBadge');
  if (c1) c1.textContent = savedItems.length;
  if (c2) c2.textContent = savedItems.length;
  persistActiveAccountData();
}

function quickToggleList(id) {
  togglePersistentMyListById(id);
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

  // Asegurar que las series guardadas por el usuario estén siempre en el catálogo
  syncPersistentItemsIntoCatalog();

  const query = (searchQuery || document.getElementById('searchInput')?.value || '').toLowerCase().trim();

  const filtrados = catalog.filter(item => {
    const matchesSearch = !query || item.title.toLowerCase().includes(query) || (item.genre && item.genre.toLowerCase().includes(query));
    if (!matchesSearch) return false;
    if (currentFilter === 'all') return true;
    if (currentFilter === 'mi-lista' || currentFilter === 'mylist') return isItemInPersistentList(item);
    return item.type === currentFilter;
  });

  if (filtrados.length === 0) {
    container.innerHTML = `<p class="text-gray-400 text-center py-12">No se encontraron títulos para mostrar.</p>`;
    return;
  }

  const secciones = {};
  const vistos = new Set();

  filtrados.forEach(item => {
    const key = getItemUniqueKey(item);
    if (vistos.has(key)) return; // Evita cualquier tarjeta repetida
    vistos.add(key);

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
          const inList = isItemInPersistentList(item);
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
  syncPersistentItemsIntoCatalog();
  const item = catalog.find(c => Number(c.id) === Number(itemId));
  if (!item) return;

  cancelarCuentaRegresivaEpisodio();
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

  const inList = isItemInPersistentList(item);
  const siguienteEp = item.type === 'serie' ? obtenerSiguienteEpisodio(item) : null;

  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="relative w-full max-w-4xl rounded-2xl bg-[#141824] border border-white/15 text-white shadow-2xl overflow-hidden my-auto">
      <button type="button" onclick="closeModal()" aria-label="Cerrar"
        class="absolute top-3 right-3 z-40 w-9 h-9 rounded-full bg-black/75 hover:bg-rose-600 text-white font-bold flex items-center justify-center transition cursor-pointer">✕</button>

      <div id="modalMediaBox" class="relative w-full aspect-video bg-black overflow-hidden">
        <img src="${item.img}" alt="${item.title}" class="w-full h-full object-cover opacity-80" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#141824] via-transparent to-black/30"></div>
        <button type="button" onclick="reproducirDesdeModal()"
          class="absolute inset-0 m-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xl sm:text-2xl font-bold flex items-center justify-center shadow-2xl hover:scale-110 transition cursor-pointer">▶</button>
      </div>

      <div class="p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
          <span class="px-2 py-0.5 rounded bg-amber-400 text-black font-extrabold">EN LA APP</span>
          <span class="text-emerald-400 font-bold">${item.match || '98%'} de coincidencia</span>
          <span class="px-2 py-0.5 rounded bg-white/10 text-gray-200">${item.duration || 'Disponible'}</span>
        </div>

        <h2 class="text-xl sm:text-3xl font-extrabold mb-2 sm:mb-3 break-words">${item.title}</h2>
        <p class="text-xs sm:text-base text-gray-300 leading-relaxed mb-5 line-clamp-3 sm:line-clamp-none">${item.desc || ''}</p>

        <div class="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
          <button type="button" onclick="reproducirDesdeModal()"
            class="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm flex items-center gap-2 transition cursor-pointer">
            ▶ Reproducir ahora
          </button>
          ${siguienteEp ? `
            <button type="button" onclick="reproducirSiguienteEpisodioAhora(${siguienteEp.id})"
              class="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center gap-2 transition cursor-pointer">
              ⏭ Siguiente episodio
            </button>
          ` : ''}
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
  cancelarCuentaRegresivaEpisodio();
  if (ytVideoPlayer && typeof ytVideoPlayer.destroy === 'function') {
    try { ytVideoPlayer.destroy(); } catch (e) {}
    ytVideoPlayer = null;
  }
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
  cancelarCuentaRegresivaEpisodio();

  const mediaBox = document.getElementById('modalMediaBox');
  if (!mediaBox) return;

  if (!watchedIds.includes(currentModalItem.id)) {
    watchedIds.push(currentModalItem.id);
    persistActiveAccountData();
  }

  const isYouTube = currentModalItem.youtubeId || (currentModalItem.iframeUrl && currentModalItem.iframeUrl.includes('youtube'));

  if (isYouTube) {
    let videoId = currentModalItem.youtubeId;
    if (!videoId && currentModalItem.iframeUrl) {
      const m = currentModalItem.iframeUrl.match(/(?:embed\/|v=|youtu\.be\/)([^"&?\/\s]{11})/);
      if (m && m[1]) videoId = m[1];
    }

    mediaBox.innerHTML = `<div id="ytInternalVideoFrame" class="w-full h-full"></div>`;
    initYouTubeVideoAPI();

    const crearReproductorVideo = () => {
      if (ytVideoPlayer && typeof ytVideoPlayer.destroy === 'function') {
        try { ytVideoPlayer.destroy(); } catch (e) {}
      }
      ytVideoPlayer = new YT.Player('ytInternalVideoFrame', {
        width: '100%',
        height: '100%',
        videoId: videoId,
        playerVars: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1
        },
        events: {
          onReady: (e) => e.target.playVideo(),
          onStateChange: (e) => {
            if (e.data === 0 && currentModalItem && currentModalItem.type === 'serie') {
              mostrarBotonSiguienteEpisodio();
            }
          }
        }
      });
    };

    if (window.YT && window.YT.Player) {
      crearReproductorVideo();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        crearReproductorVideo();
      };
    }
  } else {
    const iframeSrc = currentModalItem.iframeUrl || currentModalItem.plutoUrl || STREAM_URLS.live;
    mediaBox.innerHTML = `
      <iframe
        class="w-full h-full border-0"
        src="${iframeSrc}"
        title="${currentModalItem.title}"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    `;
  }
}

// =========================================================================
// 6. NOTIFICACIONES, BUSCADOR Y ARRANQUE ÚNICO DE LA APP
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
    renderCatalog(query);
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

  const sidebarColorInput = document.getElementById('sidebarColorInput');
  if (sidebarColorInput) {
    sidebarColorInput.oninput = (e) => setSidebarColor(e.target.value);
    sidebarColorInput.onchange = (e) => setSidebarColor(e.target.value);
  }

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
  initYouTubeVideoAPI();
});
