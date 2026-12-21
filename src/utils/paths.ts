// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import type { Locale } from '../data/evidence';

export function isDeSubpath(pathname: string): boolean {
  return /(?:^|\/)de(?:\/index\.html|\/)?$/i.test(pathname);
}

export function resolvePublicAsset(assetPath: string): string {
  const clean = assetPath.replace(/^\.?\//, '');
  if (typeof window === 'undefined') {
    return `./${clean}`;
  }
  const prefix = isDeSubpath(window.location.pathname) ? '../' : './';
  return `${prefix}${clean}`;
}

export function resolveLocalePath(targetLocale: Locale, currentPathname: string): string {
  const inDe = isDeSubpath(currentPathname);
  if (targetLocale === 'de') {
    if (inDe) return currentPathname;
    const base = currentPathname.replace(/\/index\.html$/i, '/');
    return base.endsWith('/') ? `${base}de/` : `${base}/de/`;
  }
  if (!inDe) return currentPathname;
  const stripped = currentPathname.replace(/\/de(?:\/index\.html|\/)?$/i, '/');
  return stripped.length > 0 ? stripped : '/';
}
