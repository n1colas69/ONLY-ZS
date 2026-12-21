import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('out');
const issues = [];
const files = [];
const htmlFiles = [];
let totalBytes = 0;
let largest = { path: '', bytes: 0 };

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(file);
      continue;
    }
    const bytes = fs.statSync(file).size;
    files.push(file);
    totalBytes += bytes;
    if (bytes > largest.bytes) largest = { path: file, bytes };
    if (file.endsWith('.html')) htmlFiles.push(file);
  }
}

if (!fs.existsSync(path.join(root, 'index.html'))) {
  throw new Error('No existe out/index.html; ejecutá npm run build primero.');
}
for (const routeAsset of ['_redirects', 'brand.html']) {
  if (!fs.existsSync(path.join(root, routeAsset))) issues.push(`Falta el recurso de compatibilidad ${routeAsset}`);
}
walk(root);

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('/_next/image')) issues.push(`${file}: usa /_next/image`);

  for (const tag of html.matchAll(/<(?:img|source|link|meta)\b[^>]*>/gi)) {
    for (const attribute of tag[0].matchAll(/(?:src|srcset|href|content)=["']([^"']+)["']/gi)) {
      for (const candidate of attribute[1].split(',')) {
        const found = candidate.match(/(?:https?:\/\/[^/]+)?(\/images(?:-optimized)?\/[^\s]+)/);
        if (!found) continue;
        const url = found[1].split('?')[0];
        const target = path.join(root, url.replace(/^\//, ''));
        if (url.startsWith('/images/') && url !== '/images/brand/logo.png') {
          issues.push(`${file}: referencia el original no publicado ${url}`);
        } else if (!fs.existsSync(target)) {
          issues.push(`${file}: falta el recurso ${url}`);
        }
      }
    }
  }
}

const sitemapPath = path.join(root, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  for (const match of sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)) {
    const route = decodeURIComponent(match[1] || '/');
    const target = route === '/' ? path.join(root, 'index.html') : path.join(root, route.replace(/^\//, ''), 'index.html');
    if (!fs.existsSync(target)) issues.push(`sitemap: falta ${target}`);
  }
}

if (files.length > 20_000) issues.push(`Hay ${files.length} archivos; Pages Free admite 20.000`);
if (largest.bytes > 25 * 1024 * 1024) issues.push(`El archivo mayor supera 25 MiB: ${largest.path}`);
if (issues.length) {
  console.error(issues.slice(0, 50).join('\n'));
  if (issues.length > 50) console.error(`... ${issues.length - 50} errores adicionales`);
  process.exitCode = 1;
} else {
  console.log(`Export válido: ${files.length} archivos, ${htmlFiles.length} HTML, ${(totalBytes / 1024 / 1024).toFixed(2)} MiB.`);
  console.log(`Archivo mayor: ${(largest.bytes / 1024 / 1024).toFixed(2)} MiB (${path.relative(root, largest.path)}).`);
}
