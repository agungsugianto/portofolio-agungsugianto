/** Layar buat-password (pertama kali) dan masuk. */
import { el, button } from './dom.js';
import { api } from './api.js';

export function showGate(root, { setup }, onSuccess) {
  root.innerHTML = '';
  const box = el('div', 'gate');
  const input = el('input');
  const error = el('p', 'err');

  box.appendChild(el('h1', null, setup ? 'Buat password admin' : '🔐 Masuk admin'));
  if (setup) {
    box.appendChild(el('p', 'hint', 'Pertama kali: buat password (minimal 10 karakter). Halaman ini hanya bisa dibuka dari laptop ini.'));
  }

  input.type = 'password';
  input.placeholder = 'Password';
  input.autocomplete = setup ? 'new-password' : 'current-password';

  const submit = () =>
    api(setup ? 'setup' : 'login', 'POST', { password: input.value })
      .then(onSuccess)
      .catch(e => (error.textContent = e.message));

  input.onkeydown = e => {
    if (e.key === 'Enter') submit();
  };
  box.append(input, button(setup ? 'Buat & masuk' : 'Masuk', submit, 'pri'), error);
  root.appendChild(box);
  input.focus();
}
