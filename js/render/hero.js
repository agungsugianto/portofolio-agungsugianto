import { esc, mediaUrl } from '../lib/safe.js';
import { STRINGS } from '../lib/strings.js';

/** Foto kolase hero: foto 1 (profil) membawa dua badge, foto lain membawa label. */
function photoFrame(site, index, src, label) {
  const isMain = index === 0;
  const overlay = isMain
    ? `<span class="pbadge b">${esc(site.badge1)}</span><span class="pbadge a">${esc(site.badge2)}</span>`
    : label
      ? `<span class="cap">${esc(label)}</span>`
      : '';
  const alt = isMain ? `${STRINGS.photoAlt} ${site.name}` : label || STRINGS.photoAlt;
  const loading = isMain ? 'fetchpriority="high"' : 'loading="lazy"';

  return `
<div class="fr s${index}" style="--n:${index}" tabindex="0" role="button" aria-label="${STRINGS.showPhotoAria(index + 1)}">
  <div class="fp"><div class="fi">${overlay}
    <div class="ring"><img class="ph" src="${esc(src)}" width="400" height="500" alt="${esc(alt)}" ${loading}></div>
  </div></div>
</div>`;
}

function renderPhotos(site, ui) {
  const photos = [
    [site.photo, ''],
    [site.photo2, site.photo2_label],
    [site.photo3, site.photo3_label],
  ]
    .map(([path, label]) => [mediaUrl(path), label])
    .filter(([src]) => src);

  if (!photos.length) return '';
  const hint = photos.length > 1 ? `<span class="phint">${esc(ui.photos_hint)}</span>` : '';
  return `<div class="pics" id="pics">${photos.map(([src, label], i) => photoFrame(site, i, src, label)).join('')}${hint}</div>`;
}

export function renderHero(site, hero, ui, visible) {
  const portfolioButton = visible.portfolio && hero.cta2 ? `<a class="btn" href="#portfolio">${esc(hero.cta2)}</a>` : '';
  return `
<header id="home">
  <canvas id="net" aria-hidden="true"></canvas>
  <div class="wrap">
    <div class="hname">
      <div class="live"><i></i>${esc(hero.status)}</div>
      <p class="hi">${esc(hero.hi)}</p>
      <h1><span>${esc(hero.first)}</span><span>${esc(hero.last)}</span></h1>
    </div>
    <div class="hinfo">
      <p class="role">${esc(hero.role)} <b>${esc(hero.company)}</b></p>
      <p class="sub">${esc(hero.sub)}</p>
      <div class="cta"><a class="btn p" href="#contact">${esc(hero.cta1)}</a>${portfolioButton}</div>
    </div>
    ${renderPhotos(site, ui)}
  </div>
</header>`;
}
