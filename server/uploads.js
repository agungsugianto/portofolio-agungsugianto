'use strict';
/**
 * Unggahan: tipe file dicek dari isinya (bukan dari nama), metadata pribadi dibersihkan
 * (lokasi GPS, nama kamera, dll.), lalu disimpan dengan nama acak di storage/uploads/.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { DIRS } = require('./config');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Tentukan jenis file dari byte awalnya. Mengembalikan null bila tidak didukung. */
function detectKind(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 8).equals(PNG_SIGNATURE)) return 'png';
  const head = buf.subarray(0, 4).toString('latin1');
  if (head === 'GIF8') return 'gif';
  if (head === '%PDF') return 'pdf';
  if (head === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}

/* ---------- JPEG: buang EXIF/XMP/komentar, pertahankan orientasi ---------- */

const EXIF_HEADER = Buffer.from('Exif\0\0', 'latin1');

/** Baca nilai orientasi (1-8) dari segmen APP1 Exif; null bila tidak ada. */
function readOrientation(payload) {
  if (!payload.subarray(0, 6).equals(EXIF_HEADER) || payload.length < 20) return null;
  const tiff = payload.subarray(6);
  const little = tiff.toString('latin1', 0, 2) === 'II';
  const u16 = o => (little ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
  const u32 = o => (little ? tiff.readUInt32LE(o) : tiff.readUInt32BE(o));
  try {
    const ifd = u32(4);
    const count = u16(ifd);
    for (let i = 0; i < count; i++) {
      const entry = ifd + 2 + i * 12;
      if (u16(entry) === 0x0112) return u16(entry + 8);
    }
  } catch {
    /* Exif rusak: abaikan */
  }
  return null;
}

/** Segmen APP1 minimal yang hanya berisi orientasi, supaya foto HP tidak berputar saat tampil. */
function orientationSegment(value) {
  const tiff = Buffer.alloc(8 + 2 + 12 + 4);
  tiff.write('MM', 0, 'latin1');
  tiff.writeUInt16BE(0x002a, 2);
  tiff.writeUInt32BE(8, 4);
  tiff.writeUInt16BE(1, 8); // jumlah entri
  tiff.writeUInt16BE(0x0112, 10); // tag Orientation
  tiff.writeUInt16BE(3, 12); // tipe SHORT
  tiff.writeUInt32BE(1, 14); // jumlah nilai
  tiff.writeUInt16BE(value, 18);
  const payload = Buffer.concat([EXIF_HEADER, tiff]);
  const header = Buffer.from([0xff, 0xe1, 0, 0]);
  header.writeUInt16BE(payload.length + 2, 2);
  return Buffer.concat([header, payload]);
}

function cleanJpeg(buf) {
  const out = [buf.subarray(0, 2)];
  let orientation = null;
  let orientationAt = -1;
  let pos = 2;
  while (pos + 4 <= buf.length && buf[pos] === 0xff) {
    const marker = buf[pos + 1];
    if (marker === 0xff) { pos += 1; continue; } // byte pengisi
    if (marker === 0xda || marker === 0xd9) break; // awal data gambar
    const end = pos + 2 + buf.readUInt16BE(pos + 2);
    if (end > buf.length) return buf; // struktur tidak wajar: biarkan apa adanya
    const segment = buf.subarray(pos, end);
    if (marker === 0xe1 || marker === 0xed || marker === 0xfe) {
      // APP1 (Exif/XMP), APP13 (Photoshop/IPTC), komentar: dibuang
      if (marker === 0xe1 && orientation === null) {
        orientation = readOrientation(segment.subarray(4));
        orientationAt = out.length;
      }
    } else out.push(segment);
    pos = end;
  }
  out.push(buf.subarray(pos));
  if (orientation && orientation > 1 && orientation <= 8) out.splice(orientationAt, 0, orientationSegment(orientation));
  return Buffer.concat(out);
}

/* ---------- PNG: buang chunk teks/Exif/waktu ---------- */

const PNG_DROP = new Set(['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME']);

function cleanPng(buf) {
  const out = [buf.subarray(0, 8)];
  let pos = 8;
  while (pos + 12 <= buf.length) {
    const length = buf.readUInt32BE(pos);
    const end = pos + 12 + length;
    if (end > buf.length) return buf;
    if (!PNG_DROP.has(buf.toString('latin1', pos + 4, pos + 8))) out.push(buf.subarray(pos, end));
    pos = end;
  }
  return Buffer.concat(out);
}

function sanitize(buf, kind) {
  if (kind === 'jpg') return cleanJpeg(buf);
  if (kind === 'png') return cleanPng(buf);
  return buf;
}

/** Simpan unggahan; mengembalikan path relatif (mis. `uploads/ab12.jpg`) atau null bila format tidak didukung. */
function saveUpload(buf) {
  const kind = detectKind(buf);
  if (!kind) return null;
  const name = `${crypto.randomBytes(8).toString('hex')}.${kind}`;
  fs.writeFileSync(path.join(DIRS.uploads, name), sanitize(buf, kind));
  return `uploads/${name}`;
}

module.exports = { saveUpload, detectKind, sanitize };
