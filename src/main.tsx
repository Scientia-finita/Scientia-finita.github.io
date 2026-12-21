// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/observatory.css';
import { resolvePublicAsset } from './utils/paths';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Missing #root mount element');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = resolvePublicAsset('sw.js');
    void navigator.serviceWorker.register(swUrl).catch(() => {
      // Service worker registration is opportunistic on restricted origins.
    });
  });
}
