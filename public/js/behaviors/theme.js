/** Tombol ganti tema terang/gelap; pilihan diingat di localStorage. */
const KEY = 'theme';
const root = document.documentElement;

const systemPrefersDark = () => matchMedia('(prefers-color-scheme: dark)').matches;

export function initTheme(button) {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) root.dataset.theme = saved;
  } catch {
    /* penyimpanan diblokir: abaikan */
  }

  button.addEventListener('click', () => {
    const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : systemPrefersDark();
    root.dataset.theme = isDark ? 'light' : 'dark';
    try {
      localStorage.setItem(KEY, root.dataset.theme);
    } catch {
      /* abaikan */
    }
  });
}
