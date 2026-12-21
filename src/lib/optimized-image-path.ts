import { getImageSize } from '@/data/image-sizes';

const WIDTHS = [480, 960, 1280, 1600] as const;
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function optimizedImagePath(src: string, requestedWidth: number): string {
  const sourcePath = src.split('?')[0] ?? src;
  const originalPath = BASE_PATH && sourcePath.startsWith(`${BASE_PATH}/`)
    ? sourcePath.slice(BASE_PATH.length)
    : sourcePath;
  const sourceWidth = getImageSize(originalPath)[0];
  const available = WIDTHS.filter((candidate) => candidate <= sourceWidth);
  const width = available.find((candidate) => candidate >= requestedWidth) ?? available.at(-1) ?? sourceWidth;
  const relative = originalPath.replace(/^\/images\//, '').replace(/\.[^.]+$/, '');
  const version = new URLSearchParams(src.split('?')[1] ?? '').get('v');
  const path = `${BASE_PATH}/images-optimized/${relative}/${width}.webp`;
  return version ? `${path}?v=${version}` : path;
}

export function getOptimizedImageUrl(src: string, requestedWidth = 1280): string {
  return optimizedImagePath(src, requestedWidth);
}
