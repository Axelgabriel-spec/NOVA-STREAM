// =========================================================================
// CONFIGURACIÓN DE YOUTUBE DATA API V3 (Pega aquí tu clave gratuita)
// =========================================================================
const YOUTUBE_API_KEY = 'AIzaSyDpdrIeUXhyFR0SoEEpVeCo6A5OmdeHny4';

// Búsquedas individuales por categoría (generan cards individuales para cada serie/película)
const YOUTUBE_SERIES_CATEGORIES = [
  { query: "serie completa capitulos en español latino", section: "Series Destacadas", type: "serie", maxResults: 8 },
  { query: "anime capitulos completos español latino oficial", section: "Anime y Animación", type: "serie", maxResults: 8 },
  { query: "pelicula completa en español latino hd oficial", section: "Películas Completas", type: "pelicula", maxResults: 8 },
  { query: "documental completo español dw", section: "Documentales", type: "documental", maxResults: 6 }
];

// =========================================================================
// 1. CARGAR CARDS INDIVIDUALES DE SERIES Y PELÍCULAS DESDE YOUTUBE
// =========================================================================
async function cargarSeriesYPeliculasIndividuales() {
  if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'PEGA_AQUI_TU_API_KEY_DE_YOUTUBE') {
    console.warn('Configura tu YOUTUBE_API_KEY para cargar las series individuales.');
    return;
  }

  let nextId = 500;
  let totalAgregados = 0;

  for (const cat of YOUTUBE_SERIES_CATEGORIES) {
    try {
      // videoEmbeddable=true y videoSyndicated=true evitan que YouTube bloquee el iframe
      const endpoint = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&videoSyndicated=true&videoDuration=long&maxResults=${cat.maxResults}&q=${encodeURIComponent(cat.query)}&key=${YOUTUBE_API_KEY}`;

      const response = await fetch(endpoint);
      const data = await response.json();

      if (!data.items || data.items.length === 0) continue;

      const cardsIndividuales = data.items.map(item => {
        const videoId = item.id.videoId;
        const snippet = item.snippet;

        // Limpia caracteres HTML y textos largos innecesarios del título de la serie
        const tituloLimpio = limpiarTituloSerie(snippet.title);
        const portada = snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url;

        return {
          id: nextId++,
          youtubeId: videoId,
          title: tituloLimpio,
          type: cat.type,
          section: cat.section, // Ej: "Series Destacadas", "Anime y Animación"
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

      // Agrega cada serie/película como card individual al catálogo principal
      catalog.push(...cardsIndividuales);
      totalAgregados += cardsIndividuales.length;
    } catch (error) {
      console.error(`Error cargando sección ${cat.section}:`, error);
    }
  }

  if (totalAgregados > 0) {
    renderCatalog();
    showToast(`Se cargaron ${totalAgregados} series y películas individuales`);
  }
}

// =========================================================================
// 2. LIMPIADOR DE TÍTULOS PARA QUE LAS CARDS SE VEAN ESTÉTICAS
// =========================================================================
function limpiarTituloSerie(rawTitle) {
  const txt = document.createElement('textarea');
  txt.innerHTML = rawTitle;
  return txt.value
    .replace(/\|.*$/g, '') // Quita texto extra después de "|"
    .replace(/\(.*?(completa|español|latino|hd|full|oficial).*?\)/gi, '') // Quita etiquetas entre paréntesis
    .replace(/\[.*?(completa|español|latino|hd|full|oficial).*?\]/gi, '') // Quita etiquetas entre corchetes
    .trim();
}

// =========================================================================
// 3. CONSTRUCTOR DE IFRAME ANTI-BLOQUEO PARA YOUTUBE
// =========================================================================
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
