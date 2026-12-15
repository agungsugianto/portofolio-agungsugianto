/** Galeri foto: filter kategori, halaman (10 foto/halaman), dan lightbox dengan panah/geser. */
import { esc, asArray, mediaUrl, fillTemplate } from '../lib/safe.js';
import { STRINGS } from '../lib/strings.js';

const PER_PAGE = 10;
const SWIPE_PX = 50;
const ALL = 'all';

const pad = n => String(n).padStart(2, '0');

/** Ubah data admin menjadi daftar foto valid + hitungan per kategori. */
function collectPhotos(items) {
  const photos = [];
  const counts = new Map();
  for (const item of asArray(items)) {
    const src = mediaUrl(item.src);
    if (!src) continue;
    const category = String(item.cat || STRINGS.galleryFallbackCategory);
    const n = (counts.get(category) || 0) + 1;
    counts.set(category, n);
    photos.push({ category, src, alt: item.title || STRINGS.galleryFallbackAlt(category, n) });
  }
  return { photos, counts };
}

export function initGallery(gallery, ui) {
  const grid = document.getElementById('gal');
  const filters = document.getElementById('gf');
  const pager = document.getElementById('pg');
  const lightbox = document.getElementById('lb');
  if (!grid) return;

  const lightboxImg = lightbox.querySelector('img');
  const lightboxCaption = lightbox.querySelector('figcaption');
  const { photos, counts } = collectPhotos(gallery.items);

  let category = ALL;
  let page = 0;
  let current = 0;
  let visible = photos;

  /* ---------- filter ---------- */

  const filterButton = (key, label, count) =>
    `<button class="fb${key === category ? ' on' : ''}" data-f="${esc(key)}">${esc(label)} <em>${count}</em></button>`;

  filters.innerHTML = [filterButton(ALL, ui.gallery_all, photos.length)]
    .concat([...counts].map(([name, count]) => filterButton(name, name, count)))
    .join('');

  /* ---------- grid & halaman ---------- */

  function renderPager(pages, from, to) {
    pager.hidden = pages < 2;
    if (pages < 2) return;
    const numbers = Array.from(
      { length: pages },
      (_, i) => `<button class="pd${i === page ? ' on' : ''}" data-p="${i}" aria-label="${STRINGS.pageAria(i + 1)}">${i + 1}</button>`,
    ).join('');
    const info = fillTemplate(ui.gallery_showing, { from: from + 1, to, total: visible.length });
    pager.innerHTML = `
      <button class="pb" data-p="prev"${page === 0 ? ' disabled' : ''}>${esc(ui.gallery_prev)}</button>
      <div class="pn">${numbers}</div>
      <button class="pb" data-p="next"${page === pages - 1 ? ' disabled' : ''}>${esc(ui.gallery_next)}</button>
      <p class="pi">${esc(info)}</p>`;
  }

  function render() {
    visible = photos.filter(photo => category === ALL || photo.category === category);
    const pages = Math.ceil(visible.length / PER_PAGE);
    const from = page * PER_PAGE;
    const to = Math.min(from + PER_PAGE, visible.length);

    grid.innerHTML = visible
      .slice(from, to)
      .map(
        (photo, i) => `
<button class="gi" style="--n:${i}" data-i="${from + i}" aria-label="${esc(STRINGS.openPhotoAria(photo.alt))}">
  <img src="${esc(photo.src)}" alt="${esc(photo.alt)}" loading="lazy" decoding="async">
  <b>${pad(from + i + 1)}</b><span>${esc(photo.category)}</span>
</button>`,
      )
      .join('');
    renderPager(pages, from, to);
  }

  filters.addEventListener('click', e => {
    const button = e.target.closest('.fb');
    if (!button) return;
    category = button.dataset.f;
    page = 0;
    filters.querySelectorAll('.fb').forEach(b => b.classList.toggle('on', b === button));
    render();
  });

  pager.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    const target = button.dataset.p;
    page = target === 'prev' ? page - 1 : target === 'next' ? page + 1 : Number(target);
    render();
    filters.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- lightbox ---------- */

  function show(index) {
    current = (index + visible.length) % visible.length;
    const photo = visible[current];
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;
    lightboxCaption.textContent = `${photo.alt} · ${current + 1} / ${visible.length}`;
  }

  function open(index) {
    show(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lbx').focus();
  }

  function close() {
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    document.body.style.overflow = '';
    const pageOfCurrent = Math.floor(current / PER_PAGE);
    if (pageOfCurrent !== page) {
      page = pageOfCurrent;
      render();
    }
  }

  grid.addEventListener('click', e => {
    const button = e.target.closest('.gi');
    if (button) open(Number(button.dataset.i));
  });

  lightbox.addEventListener('click', e => {
    const action = e.target.dataset.a;
    if (action === 'x' || e.target === lightbox) close();
    else if (action === 'p') show(current - 1);
    else if (action === 'n') show(current + 1);
  });

  addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => (touchStartX = e.touches[0].clientX), { passive: true });
  lightbox.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > SWIPE_PX) show(current + (delta < 0 ? 1 : -1));
  });

  render();
}
