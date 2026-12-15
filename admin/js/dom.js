/** Helper DOM kecil untuk panel admin. */

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/** Tombol yang tidak men-submit form dan tidak membuka/menutup elemen induk (mis. <summary>). */
export function button(label, onClick, className = 'sm') {
  const node = el('button', className, label);
  node.type = 'button';
  node.onclick = event => {
    event.preventDefault();
    event.stopPropagation();
    onClick();
  };
  return node;
}

export const clone = value => JSON.parse(JSON.stringify(value));

export function toast(message) {
  const node = el('div', 'toast', message);
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 2400);
}
