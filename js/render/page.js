/** Menyusun seluruh halaman dari isi situs (data/content.json). */
import { asArray } from '../lib/safe.js';
import { menuLinks, renderNav } from './nav.js';
import { renderHero } from './hero.js';
import { renderAbout } from './about.js';
import { renderPortfolio, renderGalleryShell, renderLightbox, renderDocs, renderEducation } from './sections.js';
import { renderExperience } from './experience.js';
import { renderContact, renderFooter } from './contact.js';

const hasItems = list => asArray(list).length > 0;

/** Section tampil bila tidak dimatikan di admin (`visible: false`) dan, untuk galeri/dokumen, ada isinya. */
export function sectionVisibility(c) {
  const on = section => section?.visible !== false;
  return {
    portfolio: on(c.portfolio),
    gallery: on(c.gallery) && hasItems(c.gallery?.items),
    docs: on(c.docs) && hasItems(c.docs?.items),
    education: on(c.education),
    experience: on(c.experience),
  };
}

export function renderPage(c) {
  const site = c.site || {};
  const ui = c.ui || {};
  const brands = c.brands || {};
  const contact = c.contact || {};
  const visible = sectionVisibility(c);
  const links = menuLinks(ui, visible);

  return [
    renderNav(site, ui, links),
    renderHero(site, c.hero || {}, ui, visible),
    '<main>',
    renderAbout(c.about || {}, contact, brands, ui),
    visible.portfolio ? renderPortfolio(c.portfolio || {}) : '',
    visible.gallery ? renderGalleryShell(c.gallery) : '',
    visible.docs ? renderDocs(c.docs, ui) : '',
    visible.education ? renderEducation(c.education || {}) : '',
    visible.experience ? renderExperience(c.experience || {}, brands, ui) : '',
    renderContact(contact),
    '</main>',
    renderFooter(site, contact, c.footer || {}, ui, links),
    visible.gallery ? renderLightbox() : '',
  ].join('\n');
}
