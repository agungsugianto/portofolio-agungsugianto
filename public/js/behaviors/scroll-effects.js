/** Efek saat scroll: progress bar, garis timeline, elemen muncul bertahap, dan hitung angka. */
export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const COUNT_MS = 1400;

function countUp(el) {
  const target = Number(el.dataset.to);
  if (prefersReducedMotion) {
    el.textContent = target;
    return;
  }
  const start = performance.now();
  const step = now => {
    const progress = Math.min(1, (now - start) / COUNT_MS);
    el.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initReveal() {
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('on');
        entry.target.querySelectorAll('[data-to]').forEach(countUp);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll('.rv').forEach(el => observer.observe(el));
}

function initScrollProgress() {
  const bar = document.getElementById('bar');
  const timeline = document.getElementById('tl'); // tidak ada bila section pengalaman disembunyikan

  const update = () => {
    const page = document.documentElement;
    const max = page.scrollHeight - innerHeight;
    bar.style.width = `${max > 0 ? (page.scrollTop / max) * 100 : 0}%`;

    if (timeline) {
      const box = timeline.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight * 0.6 - box.top) / box.height));
      timeline.style.setProperty('--p', `${progress * 100}%`);
    }
  };

  addEventListener('scroll', update, { passive: true });
  update();
}

export function initScrollEffects() {
  initScrollProgress();
  initReveal();
}
