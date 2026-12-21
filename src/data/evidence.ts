// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { AUTOMATA_PROOF_CLAIMS } from './evidenceAutomata';
import { PHYSICS_GATE_CLAIMS } from './evidencePhysicsGate';
import type { Locale, VerifiedClaim } from './evidenceTypes';

export { ARTIFACT_HASHES, AUTHOR, type Locale, REPOS, type VerifiedClaim } from './evidenceTypes';

export const EVIDENCE_REGISTRY = {
  ...AUTOMATA_PROOF_CLAIMS,
  ...PHYSICS_GATE_CLAIMS,
} as const satisfies Record<string, VerifiedClaim>;

export type ClaimId = keyof typeof EVIDENCE_REGISTRY;

export function c(id: ClaimId, locale: Locale): string {
  return EVIDENCE_REGISTRY[id][locale];
}
