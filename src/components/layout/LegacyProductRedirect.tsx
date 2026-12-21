'use client';

import { useEffect } from 'react';

export function LegacyProductRedirect() {
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('producto');
    if (!slug) return;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
    window.location.replace(`${basePath}/producto/${encodeURIComponent(slug)}/`);
  }, []);

  return null;
}
