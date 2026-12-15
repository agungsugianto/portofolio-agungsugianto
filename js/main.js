/** Titik masuk halaman publik: muat isi -> bangun HTML -> aktifkan perilaku. */
import { loadContent } from './content.js';
import { renderPage } from './render/page.js';
import { STRINGS } from './lib/strings.js';
import { initTheme } from './behaviors/theme.js';
import { initScrollEffects } from './behaviors/scroll-effects.js';
import { initNetwork } from './behaviors/network.js';
import { initHeroPhotos } from './behaviors/hero-photos.js';
import { initGallery } from './behaviors/gallery.js';

const $ = selector => document.querySelector(selector);

/** Judul, deskripsi SEO, dan ikon tab dari pengaturan situs. */
function applySiteMeta(site = {}) {
  if (site.title) document.title = site.title;
  if (site.description) $('meta[name=description]').content = site.description;

  const emoji = String(site.favicon || '').trim();
  if (emoji) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${emoji}</text></svg>`;
    $('#favicon').href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
}

async function start() {
  const app = $('#app');
  try {
    const content = await loadContent();
    applySiteMeta(content.site);
    app.innerHTML = renderPage(content);

    initTheme($('#th'));
    initScrollEffects();
    initNetwork($('#net'), $('#home'));
    const photos = $('#pics');
    if (photos) initHeroPhotos(photos, $('#home'));
    initGallery(content.gallery || {}, content.ui || {});
  } catch (error) {
    console.error(error);
    app.innerHTML = `<p class="ld">${STRINGS.loadError}</p>`;
  }
}

start();
