// Sound files: either beside the page, or (single-file build) packed into the page itself as base64 text.
export async function file(path) {
  const el = document.getElementById('f:' + path);
  if (el) { const s = atob(el.textContent.trim()), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  const r = await fetch(path); if (!r.ok) throw new Error(path); return r.arrayBuffer();
}
export const json = async path => JSON.parse(new TextDecoder().decode(await file(path)));
