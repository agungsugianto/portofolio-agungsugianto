/** Pratinjau layar penuh (Desktop / HP) dari draf yang BELUM disimpan. */
import { el, button } from './dom.js';
import { state } from './state.js';

function storeDraft() {
  try {
    sessionStorage.setItem('draft', JSON.stringify(state.content));
    return true;
  } catch {
    return false;
  }
}

export function openPreview(onSave) {
  if (!storeDraft()) return alert('Draf terlalu besar untuk preview');

  const overlay = el('div', 'pvo');
  const header = el('div', 'pvh');
  const body = el('div', 'pvb');
  const frame = el('iframe');
  const modes = el('div', 'seg');
  frame.src = '/?preview=1';
  frame.title = 'Pratinjau situs';

  const desktopBtn = button('🖥 Desktop', () => setMode(false), 'on');
  const phoneBtn = button('📱 HP', () => setMode(true), '');

  function setMode(phone) {
    body.className = 'pvb' + (phone ? ' phone' : '');
    desktopBtn.className = phone ? '' : 'on';
    phoneBtn.className = phone ? 'on' : '';
  }

  function close() {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  }

  const onKey = event => {
    if (event.key === 'Escape') close();
  };

  const refresh = () => {
    storeDraft();
    frame.contentWindow.location.reload();
  };

  modes.append(desktopBtn, phoneBtn);
  header.append(
    el('b', null, '👁 Pratinjau — belum disimpan'),
    modes,
    button('↻ Segarkan', refresh, 'ic'),
    button('← Kembali mengedit', close, 'ic'),
    button('💾 Simpan & terapkan', () => onSave(close), 'pri'),
  );
  body.appendChild(frame);
  overlay.append(header, body);
  document.body.appendChild(overlay);
  document.addEventListener('keydown', onKey);
}
