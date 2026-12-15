/**
 * Formulir otomatis: setiap kunci di content.json menjadi kolom isian.
 *   boolean -> kotak centang · string -> input/textarea (+ tombol unggah untuk kolom file)
 *   array   -> daftar yang bisa ditambah/urut/hapus · object -> kelompok kolom
 */
import { el, button, clone, toast } from './dom.js';
import { uploadFile } from './api.js';
import { state, markDirty } from './state.js';
import { FIELD_LABELS, ITEM_TEMPLATES, BULK_UPLOAD_LISTS, FILE_FIELD, IMAGE_PATH, itemTitle } from './schema.js';

const labelOf = key => FIELD_LABELS[key] || key;

/* ---------- kolom tunggal ---------- */

function checkboxField(obj, key) {
  const wrap = el('div', 'f');
  const label = el('label', null, labelOf(key));
  const box = el('input');
  box.type = 'checkbox';
  box.checked = obj[key];
  box.onchange = () => {
    obj[key] = box.checked;
    markDirty();
  };
  label.insertBefore(box, label.firstChild);
  wrap.appendChild(label);
  return wrap;
}

/** Pratinjau + tombol "Unggah / ganti" untuk kolom berisi path file. */
function fileControls(obj, key, input) {
  const row = el('div', 'up');
  const preview = el('img', 'pv');
  const column = el('div');
  const label = el('label', 'upb', '📤 Unggah / ganti');
  const picker = el('input');

  const refreshPreview = () => {
    const isImage = IMAGE_PATH.test(obj[key] || '');
    preview.hidden = !isImage;
    if (isImage) preview.src = '/' + obj[key];
  };

  picker.type = 'file';
  picker.accept = 'image/*,.pdf';
  picker.hidden = true;
  picker.onchange = async () => {
    if (!picker.files[0]) return;
    try {
      const path = await uploadFile(picker.files[0]);
      obj[key] = path;
      input.value = path;
      refreshPreview();
      markDirty();
      toast('Terunggah ✔');
    } catch (error) {
      alert(error.message);
    }
  };

  label.appendChild(picker);
  column.append(input, label);
  row.append(preview, column);
  refreshPreview();
  return row;
}

function textField(obj, key) {
  const wrap = el('div', 'f');
  const value = obj[key];
  const multiline = typeof value === 'string' && (value.length > 60 || value.includes('\n'));
  const input = el(multiline ? 'textarea' : 'input');
  if (typeof value === 'number') input.type = 'number';
  input.value = value;
  input.oninput = () => {
    obj[key] = typeof value === 'number' ? Number(input.value) : input.value;
    markDirty();
  };

  wrap.appendChild(el('label', null, labelOf(key)));
  wrap.appendChild(FILE_FIELD.test(key) ? fileControls(obj, key, input) : input);
  return wrap;
}

const leaf = (obj, key) => (typeof obj[key] === 'boolean' ? checkboxField(obj, key) : textField(obj, key));

/* ---------- daftar ---------- */

function thumbnail(item) {
  for (const key of Object.keys(item)) {
    if (FILE_FIELD.test(key) && IMAGE_PATH.test(item[key] || '')) {
      const img = el('img', 'th');
      img.src = '/' + item[key];
      return img;
    }
  }
  return null;
}

/** Tombol ↑ ↓ ✕ untuk satu item. */
function itemTools(list, index) {
  const move = delta => () => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    markDirty();
    state.redraw();
  };
  const remove = () => {
    if (!confirm('Hapus item ini?')) return;
    list.splice(index, 1);
    markDirty();
    state.redraw();
  };
  const tools = el('span', 'tl');
  tools.append(button('↑', move(-1)), button('↓', move(1)), button('✕', remove, 'sm d'));
  return tools;
}

function objectItem(list, index, path, sectionKey) {
  const item = list[index];
  const details = el('details', 'it');
  const summary = el('summary');
  const thumb = thumbnail(item);
  const id = path + index;

  details.open = Boolean(state.openItems[id]);
  details.ontoggle = () => (state.openItems[id] = details.open);
  if (thumb) summary.appendChild(thumb);
  summary.append(el('span', 'tt', `${index + 1}. ${itemTitle(item)}`), itemTools(list, index));
  details.append(summary, fields(item, id, sectionKey));
  return details;
}

function textItem(list, index) {
  const row = el('div', 'row');
  const input = el('input');
  input.value = list[index];
  input.oninput = () => {
    list[index] = input.value;
    markDirty();
  };
  row.append(input, itemTools(list, index));
  return row;
}

/** "Unggah banyak file sekaligus": satu file = satu item baru. */
function bulkUpload(list, template) {
  const fileKey = Object.keys(template).find(key => FILE_FIELD.test(key));
  const picker = el('input');
  const label = el('label', 'bulk', '📤 Unggah banyak file sekaligus: ');
  picker.type = 'file';
  picker.multiple = true;
  picker.accept = 'image/*,.pdf';

  picker.onchange = async () => {
    for (const file of picker.files) {
      try {
        const item = clone(template);
        item[fileKey] = await uploadFile(file);
        item.title = file.name.replace(/\.[^.]+$/, '');
        if ('cat' in item && list.length) item.cat = list[list.length - 1].cat;
        list.push(item);
      } catch (error) {
        alert(error.message);
        break;
      }
    }
    markDirty();
    state.redraw();
    toast('Selesai ✔');
  };

  label.appendChild(picker);
  return label;
}

function listField(obj, key, path, sectionKey) {
  const list = obj[key];
  const listId = `${sectionKey}.${key}`;
  const template = ITEM_TEMPLATES[listId];
  const wrap = el('div', 'f');

  wrap.appendChild(el('label', null, `${labelOf(key)} (${list.length})`));
  list.forEach((item, index) => {
    const isObject = item && typeof item === 'object';
    wrap.appendChild(isObject ? objectItem(list, index, path, sectionKey) : textItem(list, index));
  });

  wrap.appendChild(
    button(
      '+ Tambah',
      () => {
        list.push(template ? clone(template) : '');
        markDirty();
        state.redraw();
      },
      'sm add',
    ),
  );
  if (template && BULK_UPLOAD_LISTS.has(listId)) wrap.appendChild(bulkUpload(list, template));
  return wrap;
}

/* ---------- kelompok kolom ---------- */

export function fields(obj, path, sectionKey) {
  const wrap = el('div', 'fs');
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (Array.isArray(value)) {
      wrap.appendChild(listField(obj, key, `${path}/${key}`, sectionKey));
    } else if (value && typeof value === 'object') {
      const group = el('div', 'f');
      group.append(el('label', null, labelOf(key)), fields(value, `${path}/${key}`, sectionKey));
      wrap.appendChild(group);
    } else {
      wrap.appendChild(leaf(obj, key));
    }
  }
  return wrap;
}
