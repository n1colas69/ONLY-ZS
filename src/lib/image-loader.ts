'use client';

import { getImageSize } from '@/data/image-sizes';
import { optimizedImagePath } from '@/lib/optimized-image-path';

const WIDTHS = [480, 960, 1280, 1600] as const;
function originalPath(src: string): string {
  const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  const path = src.split('?')[0] ?? src;
  return BASE_PATH && path.startsWith(`${BASE_PATH}/`) ? path.slice(BASE_PATH.length) : path;
}

export default function imageLoader({ src, width }: { src: string; width: number }): string {
  const original = originalPath(src);
  const sourceWidth = getImageSize(original)[0];
  const available = WIDTHS.filter((candidate) => candidate <= sourceWidth);
  const chosen = available.find((candidate) => candidate >= width) ?? available.at(-1) ?? sourceWidth;
  const version = new URLSearchParams(src.split('?')[1] ?? '').get('v');
  const path = optimizedImagePath(original, chosen);
  return version ? `${path}?v=${version}` : path;
}
