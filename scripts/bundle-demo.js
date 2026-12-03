// Inline demo/css and demo/js into one self-contained HTML file for reviewers.
// Usage: node scripts/bundle-demo.js   ->  share/Astha-Demo.html
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const demo = path.join(root, 'demo');
let html = fs.readFileSync(path.join(demo, 'index.html'), 'utf8');

html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) =>
  '<style>\n' + fs.readFileSync(path.join(demo, href), 'utf8') + '</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) =>
  '<script>\n' + fs.readFileSync(path.join(demo, src), 'utf8').replace(/<\/script/gi, '<\\/script') + '</script>');

// Sample photos travel inside the file as data URIs (app.js reads window.IMG first).
const imgDir = path.join(demo, 'img');
const imgs = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter(f => /\.jpe?g$/i.test(f)) : [];
const IMG = Object.fromEntries(imgs.map(f => [f.replace(/\.jpe?g$/i, ''), 'data:image/jpeg;base64,' + fs.readFileSync(path.join(imgDir, f)).toString('base64')]));
html = html.replace('<script>', () => '<script>window.IMG = ' + JSON.stringify(IMG) + ';</script>\n<script>');

const out = path.join(root, 'share', 'Astha-Demo.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('wrote', path.relative(root, out), html.length, 'bytes');
