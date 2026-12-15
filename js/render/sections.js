/** Section berbentuk kartu: portfolio, galeri (kerangka), dokumen, dan pendidikan. */
import { esc, asArray, mediaUrl } from '../lib/safe.js';
import { STRINGS } from '../lib/strings.js';

const IMAGE_FILE = /\.(jpe?g|png|webp|gif)$/i;

/** Pembungkus section dua kolom (judul di kiri, isi di kanan). */
export function section(id, data, inner) {
  return `
<section id="${id}">
  <div class="wrap sec">
    <h2 class="rv">${esc(data.title)}</h2>
    <p class="lead rv">${esc(data.lead)}</p>
    ${inner}
  </div>
</section>`;
}

export function card(item, { reveal = false, cover = '' } = {}) {
  const tag = item.tag ? `<span class="tg">${esc(item.tag)}</span>` : '';
  return `<div class="card${reveal ? ' rv' : ''}">${cover}<span class="ic">${esc(item.icon)}</span><h4>${esc(item.title)}</h4><p>${esc(item.desc)}</p>${tag}</div>`;
}

export function renderPortfolio(portfolio) {
  const cards = asArray(portfolio.items)
    .map(item => {
      const src = mediaUrl(item.img);
      const cover = src ? `<img class="cv" src="${esc(src)}" alt="" loading="lazy">` : '';
      return card(item, { reveal: true, cover });
    })
    .join('');
  return section('portfolio', portfolio, `<div class="grid">${cards}</div>`);
}

/** Kerangka galeri; isinya diisi oleh behaviors/gallery.js. */
export function renderGalleryShell(gallery) {
  return `
<section id="galeri">
  <div class="wrap">
    <h2 class="rv">${esc(gallery.title)}</h2>
    <p class="lead rv">${esc(gallery.lead)}</p>
    <div class="fl rv" id="gf"></div>
    <div class="gal" id="gal"></div>
    <div class="pg" id="pg" hidden></div>
  </div>
</section>`;
}

export function renderLightbox() {
  return `
<div class="lb" id="lb" hidden role="dialog" aria-modal="true" aria-label="${STRINGS.lightboxAria}">
  <button class="lbx" data-a="x" aria-label="${STRINGS.closeAria}">✕</button>
  <button class="lbn p" data-a="p" aria-label="${STRINGS.prevPhotoAria}">‹</button>
  <figure><img alt=""><figcaption></figcaption></figure>
  <button class="lbn n" data-a="n" aria-label="${STRINGS.nextPhotoAria}">›</button>
</div>`;
}

export function renderDocs(docs, ui) {
  const cards = asArray(docs.items)
    .map(item => {
      const src = mediaUrl(item.file);
      if (!src) return '';
      const isImage = IMAGE_FILE.test(src);
      const preview = isImage
        ? `<img class="cv" src="${esc(src)}" alt="" loading="lazy">`
        : `<div class="pdfi">${esc(src.split('.').pop().toUpperCase())}</div>`;
      const action = isImage ? ui.doc_view_image : ui.doc_view_file;
      return `<a class="card dc rv" href="${esc(src)}" target="_blank" rel="noopener">${preview}<h4>${esc(item.title)}</h4><p>${esc(item.desc)}</p><span class="tg">${esc(action)}</span></a>`;
    })
    .join('');
  return section('dokumen', docs, `<div class="grid">${cards}</div>`);
}

export function renderEducation(education) {
  const cards = asArray(education.items).map(item => card(item)).join('');
  return section('pendidikan', education, `<div class="grid rv">${cards}</div>`);
}
