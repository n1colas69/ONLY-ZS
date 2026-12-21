import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const sourceRoot = path.resolve('public/images');
const outputRoot = path.resolve('public/images-optimized');
const targets = [480, 960, 1280, 1600];
const formats = /\.(jpe?g|png)$/i;

await fs.rm(outputRoot, { recursive: true, force: true });
await fs.mkdir(outputRoot, { recursive: true });

async function listImages(dir) {
  const result = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...(await listImages(file)));
    else if (formats.test(entry.name)) result.push(file);
  }
  return result;
}

const files = await listImages(sourceRoot);
let sourceBytes = 0;
let outputBytes = 0;
let generated = 0;

for (const input of files) {
  const metadata = await sharp(input).metadata();
  if (!metadata.width || !metadata.height) throw new Error(`No se pudieron leer dimensiones: ${input}`);
  const sourceStat = await fs.stat(input);
  sourceBytes += sourceStat.size;
  const relative = path.relative(sourceRoot, input).replace(/\.[^.]+$/, '');
  const outputDir = path.join(outputRoot, relative);
  await fs.mkdir(outputDir, { recursive: true });
  const widths = targets.filter((width) => width <= metadata.width);
  if (!widths.length) widths.push(metadata.width);

  for (const width of widths) {
    const output = path.join(outputDir, `${width}.webp`);
    await sharp(input)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 76, effort: 6, smartSubsample: true, alphaQuality: 90 })
      .toFile(output);
    outputBytes += (await fs.stat(output)).size;
    generated += 1;
  }
}

console.log(`Imágenes fuente: ${files.length} (${(sourceBytes / 1024 / 1024).toFixed(1)} MiB)`);
console.log(`Variantes WebP: ${generated} (${(outputBytes / 1024 / 1024).toFixed(1)} MiB)`);
