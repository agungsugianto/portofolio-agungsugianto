/** Komunikasi dengan server (/api/*). Header X-Admin wajib untuk permintaan yang mengubah data. */
const HEADERS = { 'X-Admin': '1' };

async function parse(response, fallbackMessage) {
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || fallbackMessage);
  return data;
}

export async function api(path, method = 'GET', body) {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...HEADERS },
    body: body ? JSON.stringify(body) : undefined,
  });
  return parse(response, 'Gagal');
}

/** Unggah satu file; mengembalikan path-nya (mis. "uploads/ab12.jpg"). */
export async function uploadFile(file) {
  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': file.type || 'application/octet-stream', ...HEADERS },
    body: file,
  });
  return (await parse(response, 'Gagal unggah')).path;
}

export async function fetchContent() {
  const response = await fetch('/data/content.json', { cache: 'no-store' });
  return response.json();
}
