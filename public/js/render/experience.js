import { esc, asArray, httpsUrl } from '../lib/safe.js';
import { findBrand, logoBadge } from '../lib/brands.js';
import { section, card } from './sections.js';

const hostOf = url => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

function renderJob(job, brands, ui) {
  const brand = findBrand(job.company, brands);
  const url = httpsUrl(job.url) || httpsUrl(brand?.url);
  const host = url ? hostOf(url) : '';
  const company = url
    ? `<a href="${esc(url)}" target="_blank" rel="noopener" title="${esc(host)}">${esc(job.company)} <span aria-hidden="true">↗</span></a>`
    : esc(job.company);

  const [lead, ...rest] = asArray(job.points);
  const leadHtml = lead ? `<p class="ls">${esc(lead)}</p>` : '';
  const restHtml = rest.length ? `<ul>${rest.map(point => `<li>${esc(point)}</li>`).join('')}</ul>` : '';
  const badge = job.current ? `<span class="nw">${esc(ui.badge_current)}</span>` : '';

  return `
<article class="job${job.current ? ' cur' : ''} rv">
  <header class="jh">
    ${logoBadge(job.company, brand, job.logo)}
    <div class="jt">
      <h4>${esc(job.title)}</h4>
      <p class="co"><b>${company}</b>${host ? `<small>${esc(host)}</small>` : ''}</p>
    </div>
    <div class="jm">${badge}<span class="pd2">${esc(job.period)}</span></div>
  </header>
  ${leadHtml}${restHtml}
</article>`;
}

export function renderExperience(experience, brands, ui) {
  const jobs = asArray(experience.jobs).map(job => renderJob(job, brands, ui)).join('');
  const extra = experience.extra_title
    ? card({ icon: experience.extra_icon, title: experience.extra_title, desc: experience.extra_text }, { reveal: true })
    : '';
  return section('pengalaman', experience, `<div class="tl" id="tl">${jobs}</div>${extra}`);
}
