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

const out = path.join(root, 'share', 'Astha-Demo.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('wrote', path.relative(root, out), html.length, 'bytes');
