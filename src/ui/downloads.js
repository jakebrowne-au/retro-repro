// Replaces claude.ai's downloads feature with ordinary browser downloads.
// Same interface: await downloads.save({ filename, data }) with data as a string, ArrayBuffer or Uint8Array.
// The visual tests set window.__rrCapture to collect files instead of downloading them.
export const downloads = {
  async save({ filename, data }) {
    if (typeof window.__rrCapture === 'function') return window.__rrCapture({ filename, data });
    const type = /\.png$/i.test(filename) ? 'image/png' : /\.pdf$/i.test(filename) ? 'application/pdf' : /\.json$/i.test(filename) ? 'application/json' : /\.psd$/i.test(filename) ? 'image/vnd.adobe.photoshop' : 'application/octet-stream';
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  },
};
