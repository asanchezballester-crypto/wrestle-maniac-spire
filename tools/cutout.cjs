// Quita el fondo blanco de una imagen generada y la guarda como PNG con transparencia.
// Uso: node tools/cutout.cjs <origen.webp|png> assets/wrestlers/<id>.png  → abre http://localhost:5182/
// El recorte se hace en el navegador (relleno desde los bordes, sin dependencias) y se guarda solo.
const http = require('http');
const fs = require('fs');
const [src, dest] = process.argv.slice(2);
const page = `<!doctype html><body style="background:#4a7">
<canvas id="c"></canvas><p id="s">trabajando…</p><script>
const img = new Image();
img.onload = async () => {
  const c = document.getElementById('c'), w = img.naturalWidth, h = img.naturalHeight;
  c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h), p = d.data;
  const white = (i) => p[i] > 215 && p[i + 1] > 215 && p[i + 2] > 215;
  const seen = new Uint8Array(w * h), stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const k = stack.pop();
    if (seen[k]) continue; seen[k] = 1;
    if (!white(k * 4)) continue;
    p[k * 4 + 3] = 0;
    const x = k % w, y = (k / w) | 0;
    if (x > 0) stack.push(k - 1); if (x < w - 1) stack.push(k + 1);
    if (y > 0) stack.push(k - w); if (y < h - 1) stack.push(k + w);
  }
  // Suaviza el borde: píxeles claros pegados al fondo quitado pasan a semitransparentes.
  for (let k = 0; k < w * h; k++) {
    if (p[k * 4 + 3] === 0) continue;
    const x = k % w, y = (k / w) | 0;
    const near = (x > 0 && p[(k - 1) * 4 + 3] === 0) || (x < w - 1 && p[(k + 1) * 4 + 3] === 0) || (y > 0 && p[(k - w) * 4 + 3] === 0) || (y < h - 1 && p[(k + w) * 4 + 3] === 0);
    if (near) { const l = (p[k * 4] + p[k * 4 + 1] + p[k * 4 + 2]) / 3; if (l > 150) p[k * 4 + 3] = Math.max(0, 255 - (l - 150) * 2.4); }
  }
  g.putImageData(d, 0, 0);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const res = await fetch('/save', { method: 'POST', body: blob });
  document.getElementById('s').textContent = 'guardado ' + w + 'x' + h + ' ' + (await res.text());
  c.style.width = '300px';
};
img.src = '/src';
</script>`;
http.createServer((req, res) => {
  if (req.url === '/src') { res.setHeader('Content-Type', src.endsWith('.png') ? 'image/png' : src.endsWith('.jpg') || src.endsWith('.jpeg') ? 'image/jpeg' : 'image/webp'); return fs.createReadStream(src).pipe(res); }
  if (req.url === '/save' && req.method === 'POST') {
    const chunks = []; req.on('data', (c) => chunks.push(c));
    return req.on('end', () => { fs.writeFileSync(dest, Buffer.concat(chunks)); res.end(String(Buffer.concat(chunks).length)); });
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(page);
}).listen(5182, '127.0.0.1', () => console.log('cutout on 5182'));
