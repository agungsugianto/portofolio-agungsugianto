/** Titik masuk admin: cek status login -> tampilkan layar masuk atau formulir. */
import { api, fetchContent } from './api.js';
import { state } from './state.js';
import { showGate } from './gate.js';
import { draw, save } from './app.js';

const root = document.getElementById('root');

async function start() {
  state.content = await fetchContent();
  draw();
}

addEventListener('beforeunload', event => {
  if (!state.dirty) return;
  event.preventDefault();
  event.returnValue = '';
});

addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 's' && state.content) {
    event.preventDefault();
    save();
  }
});

api('me')
  .then(me => (me.auth ? start() : showGate(root, me, start)))
  .catch(() => {
    root.textContent = 'Admin tidak tersedia dari perangkat ini. Buka dari laptop yang menjalankan server.';
  });
