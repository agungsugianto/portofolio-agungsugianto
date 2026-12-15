/** Latar jaringan titik di hero: titik bergerak pelan, terhubung ke kursor. */
import { prefersReducedMotion } from './scroll-effects.js';

const LINK_DISTANCE = 130;
const CURSOR_DISTANCE = 180;
const MAX_NODES = 90;
const HUB_EVERY = 11;

export function initNetwork(canvas, hero) {
  const ctx = canvas.getContext('2d');
  const root = document.documentElement;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let nodes = [];
  let width = 0;
  let height = 0;
  let cursorX = -999;
  let cursorY = -999;

  const cssVar = name => getComputedStyle(root).getPropertyValue(name);
  const nodeColor = alpha => `rgba(${cssVar('--node')},${alpha})`;
  const line = (a, bx, by, alpha, lineWidth) => {
    ctx.strokeStyle = nodeColor(alpha);
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(bx, by);
    ctx.stroke();
  };

  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.round(Math.min(MAX_NODES, (width * height) / 14000));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      hub: i % HUB_EVERY === 0,
    }));
  }

  function move(node) {
    node.x += node.vx;
    node.y += node.vy;
    if (node.x < 0 || node.x > width) node.vx *= -1;
    if (node.y < 0 || node.y > height) node.vy *= -1;
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);

    nodes.forEach((a, i) => {
      if (!prefersReducedMotion) move(a);
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK_DISTANCE) line(a, b.x, b.y, (1 - d / LINK_DISTANCE) * 0.35, 1);
      }
      const dc = Math.hypot(a.x - cursorX, a.y - cursorY);
      if (dc < CURSOR_DISTANCE) line(a, cursorX, cursorY, (1 - dc / CURSOR_DISTANCE) * 0.7, 1.4);
    });

    const amber = cssVar('--amber');
    for (const node of nodes) {
      ctx.fillStyle = node.hub ? amber : nodeColor(0.8);
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.hub ? 4 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!prefersReducedMotion) requestAnimationFrame(frame);
  }

  hero.addEventListener('pointermove', e => {
    const box = canvas.getBoundingClientRect();
    cursorX = e.clientX - box.left;
    cursorY = e.clientY - box.top;
  });
  hero.addEventListener('pointerleave', () => {
    cursorX = cursorY = -999;
  });

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (prefersReducedMotion) frame();
    }, 150);
  });

  resize();
  frame();
}
