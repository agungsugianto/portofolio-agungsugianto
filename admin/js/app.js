/** Kerangka panel admin: bilah atas, menu samping, dan formulir bagian yang dipilih. */
import { el, button, toast } from './dom.js';
import { api } from './api.js';
import { state, refreshStatus } from './state.js';
import { SECTIONS } from './schema.js';
import { fields } from './form.js';
import { openPreview } from './preview.js';

const root = document.getElementById('root');

export function save(done) {
  return api('content', 'PUT', state.content)
    .then(() => {
      state.dirty = false;
      refreshStatus();
      toast('Tersimpan ✔ Situs sudah diperbarui');
      if (done) done();
    })
    .catch(error => alert(error.message));
}

function changePassword() {
  const old = prompt('Password lama:');
  const next = old && prompt('Password baru (min. 10 karakter):');
  if (!next) return;
  api('password', 'POST', { old, pw: next })
    .then(() => {
      alert('Password diganti. Silakan masuk lagi.');
      location.reload();
    })
    .catch(error => alert(error.message));
}

function topBar() {
  const bar = el('header', 'top');
  const brand = el('div', 'brand');
  const status = el('small', 'st');
  const actions = el('div', 'acts');
  const siteLink = el('a', 'lnk', 'Lihat situs ↗');
  status.id = 'st';
  siteLink.href = '/';
  siteLink.target = '_blank';

  brand.append(el('span', 'logo', '🧩'), el('b', null, 'Admin Portofolio'), status);
  actions.append(
    button('👁 Preview', () => openPreview(save), 'pv2'),
    button('💾 Simpan', () => save(), 'pri'),
    siteLink,
    button('🔑', changePassword, 'ic'),
    button('Keluar', () => api('logout', 'POST').then(() => location.reload()), 'ic'),
  );
  bar.append(brand, actions);
  return bar;
}

/** Menu mengikuti urutan SECTIONS; kunci tak dikenal di content.json tetap muncul di akhir. */
function sectionList() {
  const known = SECTIONS.filter(([key]) => key in state.content);
  const knownKeys = new Set(known.map(([key]) => key));
  const extra = Object.keys(state.content)
    .filter(key => !knownKeys.has(key))
    .map(key => [key, '•', key, '']);
  return [...known, ...extra];
}

export function draw() {
  const scrollY = window.scrollY;
  const sections = sectionList();
  const [activeKey, icon, title, description] = sections.find(([key]) => key === state.section) || sections[0];

  const side = el('nav', 'side');
  for (const [key, sectionIcon, sectionTitle] of sections) {
    const go = () => {
      state.section = key;
      draw();
      scrollTo(0, 0);
    };
    side.appendChild(button(`${sectionIcon} ${sectionTitle}`, go, 'nv' + (key === activeKey ? ' on' : '')));
  }

  const heading = el('div', 'mh');
  heading.append(el('h2', null, `${icon} ${title}`), el('p', null, description));
  const card = el('div', 'card');
  card.appendChild(fields(state.content[activeKey], activeKey, activeKey));
  const main = el('main', 'main');
  main.append(heading, card);

  const body = el('div', 'body');
  body.append(side, main);

  root.innerHTML = '';
  root.append(topBar(), body);
  refreshStatus();
  scrollTo(0, scrollY);
}

state.redraw = draw;
