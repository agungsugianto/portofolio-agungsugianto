import { esc, asArray } from '../lib/safe.js';
import { findBrand, logoMini } from '../lib/brands.js';
import { socialButtons } from './contact.js';

const COLOR_CLASS = { blue: '', green: 'g', amber: 'a', violet: 'v' };

/** Angka berformat "6+" dihitung naik dari 0 (data-to); teks lain tampil apa adanya. */
function renderStat({ value, label }) {
  const match = /^(\d+)(\D*)$/.exec(String(value));
  const number = match ? `<b data-to="${match[1]}">0</b>${esc(match[2])}` : esc(value);
  return `<div class="stat"><strong>${number}</strong><span>${esc(label)}</span></div>`;
}

function renderAppliedAt(names, brands, ui) {
  const chips = asArray(names)
    .map(name => `<i>${logoMini(findBrand(name, brands))}${esc(name)}</i>`)
    .join('');
  return chips ? `<div class="at"><b>${esc(ui.applied_at)}</b><div class="al">${chips}</div></div>` : '';
}

function renderSpec(spec, index, brands, ui) {
  const number = String(index + 1).padStart(2, '0');
  const big = spec.big
    ? `<div class="big"><strong>${esc(spec.big)}</strong><span>${esc(spec.big_label)}</span></div>`
    : '';
  const chips = asArray(spec.chips).map(chip => `<li>${esc(chip)}</li>`).join('');
  return `
<div class="sp ${COLOR_CLASS[spec.color] || ''}">
  <span class="no">${number}</span>
  <div class="sh"><div class="si">${esc(spec.icon)}</div><h4>${esc(spec.title)}</h4></div>
  <p>${esc(spec.desc)}</p>
  ${big}
  <ul class="sl">${chips}</ul>
  ${renderAppliedAt(spec.at, brands, ui)}
</div>`;
}

export function renderAbout(about, contact, brands, ui) {
  return `
<section id="about">
  <div class="wrap">
    <h2 class="rv">${esc(about.title)}</h2>
    <p class="lead rv">${esc(about.lead)}</p>
    <div class="stats rv">${asArray(about.stats).map(renderStat).join('')}</div>

    <h3 class="k rv">${esc(about.spec_title)}</h3>
    <p class="lead lead-20 rv">${esc(about.spec_lead)}</p>
    <div class="spec rv">${asArray(about.specs).map((s, i) => renderSpec(s, i, brands, ui)).join('')}</div>

    <h3 class="k rv">${esc(about.contrib_title)}</h3>
    <p class="lead lead-24 rv">${esc(about.contrib)}</p>

    <h3 class="k k-top rv">${esc(about.connect_title)}</h3>
    <div class="soc rv">${socialButtons(contact)}</div>
  </div>
</section>`;
}
