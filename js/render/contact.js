import { ICONS } from '../lib/icons.js';
import { esc, httpsUrl, digitsOnly } from '../lib/safe.js';
import { linksHtml } from './nav.js';

/** Tiga tombol ikon kontak (email, LinkedIn, WhatsApp). */
export function socialButtons(contact) {
  const linkedin = httpsUrl(contact.linkedin) || '#';
  const whatsapp = `https://wa.me/${digitsOnly(contact.whatsapp)}`;
  return `
<a class="sb em" href="mailto:${esc(contact.email)}" aria-label="Email" data-t="Email">${ICONS.email}</a>
<a class="sb li" href="${esc(linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn" data-t="LinkedIn">${ICONS.linkedin}</a>
<a class="sb wa" href="${esc(whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp" data-t="WhatsApp">${ICONS.whatsapp}</a>`;
}

export function renderContact(contact) {
  return `
<section id="contact">
  <div class="wrap">
    <div class="contact rv">
      <h2>${esc(contact.title)}</h2>
      <p>${esc(contact.text)}</p>
      <div class="soc">${socialButtons(contact)}</div>
    </div>
  </div>
</section>`;
}

export function renderFooter(site, contact, footer, ui, links) {
  const linkedin = httpsUrl(contact.linkedin) || '#';
  const whatsapp = `https://wa.me/${digitsOnly(contact.whatsapp)}`;
  return `
<footer>
  <div class="wrap">
    <div class="fg">
      <div class="fb1">
        <h5 class="fn"><i></i>${esc(site.name)}</h5>
        <p>${esc(footer.desc)}</p>
      </div>
      <div>
        <h5>${esc(ui.footer_links)}</h5>
        <div class="fl2">${linksHtml(links)}</div>
      </div>
      <div>
        <h5>${esc(ui.footer_contact)}</h5>
        <a class="fc" href="mailto:${esc(contact.email)}">${ICONS.email}<span>${esc(contact.email)}</span></a>
        <a class="fc" href="${esc(linkedin)}" target="_blank" rel="noopener">${ICONS.linkedin}<span>LinkedIn</span></a>
        <a class="fc" href="${esc(whatsapp)}" target="_blank" rel="noopener">${ICONS.whatsapp}<span>WhatsApp</span></a>
        <span class="fc">${ICONS.pin}<span>${esc(footer.location)}</span></span>
      </div>
    </div>
    <div class="cp">
      <span>© ${new Date().getFullYear()} ${esc(footer.owner)}. ${esc(ui.footer_rights)}</span>
      <a href="#home">${esc(ui.footer_top)}</a>
    </div>
  </div>
</footer>`;
}
