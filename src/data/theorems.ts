// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { REPOS } from './evidence';

export type ProofModuleId =
  | 'Causality'
  | 'Conservation'
  | 'Landauer'
  | 'Scaling'
  | 'Precision'
  | 'Operators'
  | 'Epistemology';

export interface ProofModuleSummary {
  readonly id: ProofModuleId;
  readonly theoremCount: number;
  readonly titleEn: string;
  readonly titleDe: string;
  readonly summaryEn: string;
  readonly summaryDe: string;
}

export interface TheoremEntry {
  readonly id: string;
  readonly module: ProofModuleId;
  readonly leanName: string;
  readonly signature: string;
  readonly titleEn: string;
  readonly titleDe: string;
  readonly explanationEn: string;
  readonly explanationDe: string;
  readonly experimentLink: string;
  readonly repoUrl: string;
}

export const PROOF_MODULES: readonly ProofModuleSummary[] = [
  {
    id: 'Causality',
    theoremCount: 8,
    titleEn: 'Causality & Finite Light Cones',
    titleDe: 'Kausalität & endliche Lichtkegel',
    summaryEn: 'Radius-1 local rules cannot transmit a signal faster than one lattice cell per clock tick.',
    summaryDe: 'Lokale Regeln mit Radius 1 können kein Signal schneller als eine Gitterzelle pro Zeitschritt übertragen.',
  },
  {
    id: 'Conservation',
    theoremCount: 9,
    titleEn: 'Bijectivity & Particle Conservation',
    titleDe: 'Bijektivität & Teilchenerhaltung',
    summaryEn: 'Second-order Fredkin-Margolus updates and 2x2 HPP block collisions form exact involutions that preserve particle count.',
    summaryDe: 'Zweitstufige Fredkin-Margolus-Schritte und 2x2-HPP-Blockstöße bilden exakte Involutionen mit strenger Teilchenerhaltung.',
  },
  {
    id: 'Landauer',
    theoremCount: 8,
    titleEn: 'Information Erasure & Heat',
    titleDe: 'Informationslöschung & Wärme',
    summaryEn: 'Every bijective finite-state transition erases zero Shannon bits and incurs zero compulsory Landauer heat.',
    summaryDe: 'Jeder bijektive Übergang auf endlichem Zustandsraum löscht null Shannon-Bits und erzeugt null erzwungene Landauer-Wärme.',
  },
  {
    id: 'Scaling',
    theoremCount: 8,
    titleEn: 'Rational Dimensional Nullspaces',
    titleDe: 'Rationale Dimensions-Nullräume',
    summaryEn: 'Exact Gauss-Jordan elimination over Q produces unit-free Pi-monomials invariant under arbitrary positive rescalings.',
    summaryDe: 'Exakte Gauß-Jordan-Elimination über Q liefert einheitenfreie Pi-Monome, invariant unter jeder positiven Umskalierung.',
  },
  {
    id: 'Precision',
    theoremCount: 8,
    titleEn: 'Floating-Point Stagnation & Shifting',
    titleDe: 'Gleitkomma-Stagnation & Verschiebung',
    summaryEn: 'Perturbations smaller than half an ulp collapse identically to zero under round-to-nearest unless shifted to the origin.',
    summaryDe: 'Störungen unterhalb eines halben ulp fallen bei Rundung exakt auf null zurück, sofern sie nicht in den Ursprung verschoben werden.',
  },
  {
    id: 'Operators',
    theoremCount: 7,
    titleEn: 'Discrete Stencils & Unitary Masks',
    titleDe: 'Diskrete Operatoren & unitäre Masken',
    summaryEn: 'Discrete Laplacian flux telescoping conserve total thermal energy, and quantized phase masks bound focal speckle leakage.',
    summaryDe: 'Diskrete Laplace-Flüsse erhalten durch Teleskopsummen die Gesamtenergie, und quantisierte Phasenmasken begrenzen Streulicht.',
  },
  {
    id: 'Epistemology',
    theoremCount: 7,
    titleEn: 'Certified Fallbacks & Finite Evidence',
    titleDe: 'Zertifizierte Rückfallebenen & endliche Evidenz',
    summaryEn: 'A surrogate wrapped in a decidable domain and invariant guard returns zero uncertified predictions on every input.',
    summaryDe: 'Ein Surrogat hinter entscheidbarer Gebiets- und Invariantenprüfung liefert für jede Eingabe null unzertifizierte Ausgaben.',
  },
] as const;

export const FEATURED_THEOREMS: readonly TheoremEntry[] = [
  {
    id: 'light-cone',
    module: 'Causality',
    leanName: 'Finitum.Causality.elementary_light_cone_bound',
    signature: `theorem elementary_light_cone_bound
  (rule : Fin 256) (u v : Int -> Bool) (x0 : Int) (t : Nat)
  (h_agree : forall x, Int.natAbs (x - x0) <= t -> u x = v x) :
  evolve rule t u x0 = evolve rule t v x0`,
    titleEn: 'Strict Discrete Speed of Light',
    titleDe: 'Strenge diskrete Lichtgeschwindigkeit',
    explanationEn:
      'If two initial worlds agree inside a window of radius t around position x0, their states at x0 after t steps must still match bit for bit. Nothing outside that cone can arrive in time to change x0.',
    explanationDe:
      'Stimmen zwei Anfangswelten in einem Fenster vom Radius t um den Ort x0 überein, so ist ihr Zustand bei x0 nach t Schritten noch immer Bit für Bit identisch. Kein Signal außerhalb dieses Kegels kommt rechtzeitig an.',
    experimentLink: '#exp-perfume',
    repoUrl: REPOS.proofs,
  },
  {
    id: 'margolus-involution',
    module: 'Conservation',
    leanName: 'Finitum.Conservation.hpp_block_involution_conserves_mass',
    signature: `theorem hpp_block_involution_conserves_mass
  (b : Block2x2) :
  hppStep (hppStep b) = b /\\ popcount (hppStep b) = popcount b`,
    titleEn: 'Exact Reversibility & Particle Count of HPP Collisions',
    titleDe: 'Exakte Umkehrbarkeit & Teilchenzahl bei HPP-Stößen',
    explanationEn:
      'Applying the 2x2 Margolus gas rule twice returns every block to its exact starting bits, and every collision preserves the number of particles inside the block without using floating-point numbers.',
    explanationDe:
      'Zweimaliges Anwenden der 2x2-Margolus-Gasregel führt jeden Block exakt in seinen Ausgangszustand zurück, und jeder Stoß erhält die Teilchenzahl im Block ganz ohne Gleitkommazahlen.',
    experimentLink: '#exp-perfume',
    repoUrl: REPOS.proofs,
  },
  {
    id: 'second-order-bijective',
    module: 'Conservation',
    leanName: 'Finitum.Conservation.second_order_step_bijective',
    signature: `theorem second_order_step_bijective
  {State : Type} [AddCommGroup State] (f : State -> State) :
  Function.Bijective (fun p : State x State => (p.2, f p.2 - p.1))`,
    titleEn: 'Any Local Rule Becomes Reversible in Second Order',
    titleDe: 'Jede lokale Regel wird in zweiter Ordnung umkehrbar',
    explanationEn:
      'Even a chaotic rule like Rule 30 becomes strictly invertible when paired with one step of memory via XOR subtraction, enabling 10,000 chaotic steps out and back with 0 bit errors.',
    explanationDe:
      'Selbst eine chaotische Regel wie Regel 30 wird streng umkehrbar, sobald ein Schritt Gedächtnis per XOR mitgeführt wird. Das erlaubt 10.000 Schritte vor und zurück mit 0 Bitfehlern.',
    experimentLink: '#exp-perfume',
    repoUrl: REPOS.proofs,
  },
  {
    id: 'landauer-zero',
    module: 'Landauer',
    leanName: 'Finitum.Landauer.bijective_zero_landauer_erasure',
    signature: `theorem bijective_zero_landauer_erasure
  {S : Type} [Fintype S] [DecidableEq S] (step : S -> S)
  (h_bij : Function.Bijective step) :
  imageCard step = Fintype.card S /\\ collisions step = 0`,
    titleEn: 'Zero Bit Erasure Implies Zero Mandatory Heat',
    titleDe: 'Null Bitlöschung bedeutet null erzwungene Abwärme',
    explanationEn:
      'Heat is required by physics only when distinct past states merge into the same present state. A one-to-one rule merges zero states, so its compulsory Landauer erasure is identically zero.',
    explanationDe:
      'Physikalisch zwingende Abwärme entsteht erst, wenn verschiedene Vergangenheiten in denselben Zustand münden. Eine umkehrbare Regel verschmilzt null Zustände und löscht daher null Bits.',
    experimentLink: '#exp-perfume',
    repoUrl: REPOS.proofs,
  },
  {
    id: 'stagnation-deadzone',
    module: 'Precision',
    leanName: 'Finitum.Precision.roundStep_stagnation_deadzone',
    signature: `theorem roundStep_stagnation_deadzone
  (T0 delta ulp : Rat) (h_pos : 0 < ulp)
  (h_sub : |delta| < ulp / 2) :
  roundToGrid ulp T0 (T0 + delta) = T0`,
    titleEn: 'The Half-ULP Rounding Dead-Zone',
    titleDe: 'Die Totzone unterhalb eines halben ULP',
    explanationEn:
      'Whenever a physical change delta is smaller than half the grid spacing around an ambient value T0, rounding snaps T0 + delta right back to T0. Shifting to u = T - T0 removes the large baseline.',
    explanationDe:
      'Ist eine physikalische Änderung delta kleiner als der halbe Gitterabstand um den Grundwert T0, rundet T0 + delta exakt auf T0 zurück. Die Verschiebung u = T - T0 beseitigt diesen Sockel.',
    experimentLink: '#exp-whisper',
    repoUrl: REPOS.proofs,
  },
  {
    id: 'pi-dimensionless',
    module: 'Scaling',
    leanName: 'Finitum.Scaling.pi_basis_dimensionless',
    signature: `theorem pi_basis_dimensionless
  {d n : Nat} (D : Matrix (Fin d) (Fin n) Rat) (v : Fin n -> Rat)
  (h_null : D.mulVec v = 0) :
  forall (scale : Fin d -> PosRat), unitWeight D scale v = 1`,
    titleEn: 'Exact Rational Buckingham Pi Invariance',
    titleDe: 'Exakte rationale Buckingham-Pi-Invarianz',
    explanationEn:
      'Any vector v in the rational nullspace of the unit-exponent matrix D forms a dimensionless group whose value stays unchanged whether an engineer measures length in metres, millimetres, or inches.',
    explanationDe:
      'Jeder Vektor v im rationalen Nullraum der Einheitenmatrix D bildet eine dimensionslose Kennzahl, deren Wert gleich bleibt, ob man Längen in Metern, Millimetern oder Zoll misst.',
    experimentLink: '#exp-scaling',
    repoUrl: REPOS.proofs,
  },
  {
    id: 'flux-conservation',
    module: 'Operators',
    leanName: 'Finitum.Operators.discrete_divergence_zero_sum',
    signature: `theorem discrete_divergence_zero_sum
  (n : Nat) (flux : Fin n -> Rat) :
  Finset.univ.sum (fun i => flux (cycSucc i) - flux i) = 0`,
    titleEn: 'Discrete Flux Telescoping & Phase Quantization Bounds',
    titleDe: 'Diskrete Flusserhaltung & Phasenquantisierungsschranken',
    explanationEn:
      'Conservative finite-volume fluxes cancel pairwise across periodic boundaries so total discrete heat cannot drift, and B-bit phase quantization bounds RMS wavefront error by pi / (sqrt 3 * 2^B).',
    explanationDe:
      'Konservative Flüsse heben sich über periodische Zellgrenzen paarweise auf, sodass keine künstliche Energie entsteht, und B-Bit-Phasenstufen begrenzen den Wellenfrontfehler strikt.',
    experimentLink: '#exp-coronagraph',
    repoUrl: REPOS.proofs,
  },
  {
    id: 'certified-guard',
    module: 'Epistemology',
    leanName: 'Finitum.Epistemology.certified_fallback_zero_untrusted',
    signature: `theorem certified_fallback_zero_untrusted
  {X Y : Type} (inBox : X -> Bool) (valid : X -> Y -> Bool)
  (surrogate exactSolver : X -> Y)
  (h_exact : forall x, valid x (exactSolver x) = true) (x : X) :
  valid x (certifiedPredict inBox valid surrogate exactSolver x) = true`,
    titleEn: 'Zero Untrusted Surrogate Escapes',
    titleDe: 'Null ungesicherte Surrogat-Ausbrüche',
    explanationEn:
      'If a fast model is gated by a decidable domain box and physical invariant check, falling back to the exact solver whenever either check fails guarantees valid physics on every single input.',
    explanationDe:
      'Wird ein schnelles Modell durch eine entscheidbare Gebiets- und Physikprüfung abgesichert und greift außerhalb sofort der exakte Löser, erfüllt jede einzelne Ausgabe garantiert die Physik.',
    experimentLink: '#exp-scaling',
    repoUrl: REPOS.proofs,
  },
] as const;
