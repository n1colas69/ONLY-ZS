import fs from 'node:fs/promises';
import path from 'node:path';

const outputRoot = path.resolve('out/images');
const preservedOriginals = new Set(['brand/logo.png']);

async function prune(dir, relative = '') {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }

  for (const entry of entries) {
    const childRelative = path.posix.join(relative, entry.name);
    const child = path.join(dir, entry.name);
    if (entry.isDirectory()) await prune(child, childRelative);
    else if (!preservedOriginals.has(childRelative)) await fs.rm(child);
  }

  if (relative && (await fs.readdir(dir)).length === 0) await fs.rmdir(dir);
}

await prune(outputRoot);
console.log('Los originales permanecen en public/images; el export contiene sus variantes WebP y el logo original.');
