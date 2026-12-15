import { esc } from '../lib/safe.js';
import { STRINGS } from '../lib/strings.js';

/** Daftar menu; section yang disembunyikan/kosong tidak muncul. `visible` berasal dari page.js. */
export function menuLinks(ui, visible) {
  return [
    ['#home', ui.nav_home, true],
    ['#about', ui.nav_about, true],
    ['#portfolio', ui.nav_portfolio, visible.portfolio],
    ['#galeri', ui.nav_gallery, visible.gallery],
    ['#dokumen', ui.nav_docs, visible.docs],
    ['#pendidikan', ui.nav_education, visible.education],
    ['#pengalaman', ui.nav_experience, visible.experience],
    ['#contact', ui.nav_contact, true],
  ]
    .filter(([, , show]) => show)
    .map(([href, label]) => ({ href, label }));
}

export const linksHtml = links => links.map(l => `<a href="${l.href}">${esc(l.label)}</a>`).join('');

export function renderNav(site, ui, links) {
  return `
<nav>
  <div class="wrap">
    <b>${esc(site.name)}</b>
    <div class="links">${linksHtml(links)}</div>
    <button class="t" id="th" aria-label="${STRINGS.themeAria}">${esc(ui.theme_button)}</button>
  </div>
</nav>`;
}
