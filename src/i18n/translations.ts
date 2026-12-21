// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import type { Locale } from '../data/evidence';
import { DE_COPY } from './de';
import { EN_COPY } from './en';
import type { ObservatoryCopy } from './types';

export type { ObservatoryCopy } from './types';

export const TRANSLATIONS: Readonly<Record<Locale, ObservatoryCopy>> = {
  en: EN_COPY,
  de: DE_COPY,
};
