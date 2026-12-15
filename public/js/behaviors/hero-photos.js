/** Kolase foto di hero: miring 3D mengikuti kursor; klik/ketuk foto untuk membawanya ke depan. */
import { prefersReducedMotion } from './scroll-effects.js';

const SMOOTHING = 0.09;
const clamp = value => Math.max(-1, Math.min(1, value));

export function initHeroPhotos(box, hero) {
  const frames = [...box.querySelectorAll('.fr')];
  const order = frames.map((_, i) => i); // order[0] = foto paling depan

  const applySlots = () => frames.forEach((frame, i) => (frame.className = `fr s${order.indexOf(i)}`));
  const bringToFront = i => {
    const position = order.indexOf(i);
    if (position < 1) return;
    order.splice(position, 1);
    order.unshift(i);
    applySlots();
  };

  frames.forEach((frame, i) => {
    frame.addEventListener('click', () => bringToFront(i));
    frame.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      bringToFront(i);
    });
  });

  if (prefersReducedMotion) return;

  let targetX = 0, targetY = 0, x = 0, y = 0, running = false;

  function tick() {
    x += (targetX - x) * SMOOTHING;
    y += (targetY - y) * SMOOTHING;
    box.style.setProperty('--mx', x.toFixed(3));
    box.style.setProperty('--my', y.toFixed(3));
    box.style.transform = `perspective(1100px) rotateY(${(x * 9).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;

    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002) requestAnimationFrame(tick);
    else running = false;
  }

  const start = () => {
    if (running) return;
    running = true;
    requestAnimationFrame(tick);
  };

  hero.addEventListener('pointermove', e => {
    const box = hero.getBoundingClientRect();
    targetX = clamp(((e.clientX - box.left) / box.width) * 2 - 1);
    targetY = clamp(((e.clientY - box.top) / box.height) * 2 - 1);
    start();
  });

  for (const type of ['pointerleave', 'pointercancel', 'pointerup']) {
    hero.addEventListener(type, e => {
      if (type === 'pointerup' && e.pointerType === 'mouse') return;
      targetX = targetY = 0;
      start();
    });
  }
}
