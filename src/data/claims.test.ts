// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { TRANSLATIONS } from '../i18n/translations';
import { ARTIFACT_HASHES, AUTHOR, EVIDENCE_REGISTRY, type Locale } from './evidence';
import { FEATURED_THEOREMS, PROOF_MODULES } from './theorems';

const here = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = resolve(here, '../..');

function collectStrings(node: unknown, pathPrefix: string = ''): { readonly path: string; readonly text: string }[] {
  if (typeof node === 'string') {
    return [{ path: pathPrefix, text: node }];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, idx) => collectStrings(item, `${pathPrefix}[${idx}]`));
  }
  if (node !== null && typeof node === 'object') {
    return Object.entries(node as Record<string, unknown>).flatMap(([k, v]) =>
      collectStrings(v, pathPrefix ? `${pathPrefix}.${k}` : k),
    );
  }
  return [];
}

/**
 * Extracts and normalizes all numeric tokens (supporting scientific notation like 1e-6,
 * English thousands/decimals like 1,016.9, and German thousands/decimals like 1.016,9)
 * so EN and DE numeric claims can be compared for exact 1-to-1 parity.
 */
function extractNormalizedNumbers(text: string, locale: Locale): number[] {
  // Strip ORCID identifier before numeric claim extraction so hyphenated ID blocks are checked separately
  const cleaned = text.replaceAll(AUTHOR.orcid, '');
  const regex = /\d+(?:[.,]\d+)*(?:e[+-]?\d+)?/gi;
  const matches = cleaned.match(regex) ?? [];

  return matches.map((raw) => {
    if (/e[+-]?\d+$/i.test(raw)) {
      return Number(raw.replace(',', '.'));
    }
    // Version strings with two dots like 4.36.0 or 1.100.1 -> keep canonical float of first two segments
    const dotCount = (raw.match(/\./g) ?? []).length;
    const commaCount = (raw.match(/,/g) ?? []).length;
    if (dotCount >= 2 && commaCount === 0) {
      const parts = raw.split('.');
      return Number(`${parts[0] ?? '0'}.${parts[1] ?? '0'}${parts[2] ?? ''}`);
    }

    if (locale === 'en') {
      return Number(raw.replaceAll(',', ''));
    }

    // German locale: if comma is present, dots are thousands separators and comma is decimal
    if (commaCount > 0) {
      return Number(raw.replaceAll('.', '').replace(',', '.'));
    }
    // If single dot is followed by exactly 3 digits (e.g. 1.034, 8.258, 10.000, 65.536, 32.768, 4.065, 3.147)
    // and not a known version/float literal like 288.0 or 13.0 or 2.0 or 6.0
    if (/^\d{1,3}\.\d{3}$/.test(raw)) {
      return Number(raw.replace('.', ''));
    }
    return Number(raw);
  });
}

// Structural UI labels (experiment indices, dimension labels, bit-depth buttons, temperature conversions)
// allowed alongside formal EVIDENCE_REGISTRY numeric values
const ALLOWED_STRUCTURAL_NUMBERS = new Set<number>([
  0, 1, 2, 3, 4, 5, 8, 10, 15, 16, 24, 30, 64, 95, 256, 754, 32768, 0.0000153, 0.00002, 0.001, 1.1, 2.0, 6.0, 1.1001,
]);

describe('Epistemic Discipline: No Number Without Proof & Bilingual Parity', () => {
  it('verifies every entry in EVIDENCE_REGISTRY has a 64-hex SHA-256 and Scientia-finita repository proof URL', () => {
    const entries = Object.values(EVIDENCE_REGISTRY);
    expect(entries.length).toBeGreaterThanOrEqual(45);
    for (const claim of entries) {
      expect(claim.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(claim.repoUrl).toMatch(/^https:\/\/github\.com\/Scientia-finita\/(proofs|automata|physics|gate)$/);
      expect(claim.en.length).toBeGreaterThan(0);
      expect(claim.de.length).toBeGreaterThan(0);
    }
  });

  it('cross-checks EVIDENCE_REGISTRY directly against raw benchmark JSON artifacts on disk', () => {
    const automataRaw = JSON.parse(
      readFileSync(resolve(projectRoot, 'public/artifacts/automata_thermodynamics.json'), 'utf8'),
    );
    const gpuRaw = JSON.parse(
      readFileSync(resolve(projectRoot, 'public/artifacts/rtx3050_gpu_profile.json'), 'utf8'),
    );
    const l4Raw = JSON.parse(
      readFileSync(resolve(projectRoot, 'public/artifacts/l4_24gb_gpu_profile.json'), 'utf8'),
    );
    const t4Raw = JSON.parse(
      readFileSync(resolve(projectRoot, 'public/artifacts/t4_16gb_gpu_profile.json'), 'utf8'),
    );
    const gateRaw = JSON.parse(
      readFileSync(resolve(projectRoot, 'public/artifacts/discovery_run.json'), 'utf8'),
    );

    expect(automataRaw.provenance.payload_sha256).toBe(ARTIFACT_HASHES.automata);
    expect(gpuRaw.provenance.payload_sha256).toBe(ARTIFACT_HASHES.physics);
    expect(l4Raw.provenance.payload_sha256).toBe(ARTIFACT_HASHES.l4Gpu);
    expect(t4Raw.provenance.payload_sha256).toBe(ARTIFACT_HASHES.t4Gpu);
    expect(gateRaw.provenance.payload_sha256).toBe(ARTIFACT_HASHES.gate);

    expect(Number(automataRaw.payload.elementary_swar_benchmark.rule30_swar_gcells_per_sec.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.rule30SwarGcells.numericValue,
    );
    expect(Number(automataRaw.payload.elementary_swar_benchmark.swar_speedup_over_scalar.toFixed(1))).toBe(
      EVIDENCE_REGISTRY.rule30SwarSpeedup.numericValue,
    );
    expect(Number(automataRaw.payload.reversible_1d_10k_roundtrip.throughput_gcells_per_sec.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.rule30rGcells.numericValue,
    );
    expect(automataRaw.payload.reversible_1d_10k_roundtrip.perturbed_1bit_reversal_hamming_divergence).toBe(
      EVIDENCE_REGISTRY.rule30rButterflyBits.numericValue,
    );
    expect(automataRaw.payload.margolus_2d_loschmidt_expansion.total_particles_conserved).toBe(
      EVIDENCE_REGISTRY.hppConservedParticles.numericValue,
    );
    expect(Number(automataRaw.payload.margolus_2d_loschmidt_expansion.pure_kernel_gsites_per_sec.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.hppGsites.numericValue,
    );
    expect(automataRaw.payload.margolus_2d_loschmidt_expansion.perturbed_1bit_vacuum_chamber_particles).toBe(
      EVIDENCE_REGISTRY.hppButterflyStranded.numericValue,
    );
    expect(automataRaw.payload.margolus_2d_loschmidt_expansion.perturbed_1bit_reversal_hamming_divergence).toBe(
      EVIDENCE_REGISTRY.hppButterflyDivergence.numericValue,
    );

    expect(gpuRaw.payload.naive_fp32_rel_error).toBe(EVIDENCE_REGISTRY.gpuNaiveRelError.numericValue);
    expect(gpuRaw.payload.shifted_fp32_rel_error).toBe(EVIDENCE_REGISTRY.gpuShiftedRelError.numericValue);
    expect(Number(gpuRaw.payload.shifted_fp32_speedup_over_fp64.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.gpuShiftedSpeedup.numericValue,
    );
    expect(Number(gpuRaw.payload.shifted_fp32_elapsed_ms.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.gpuShiftedMs.numericValue,
    );
    expect(Number(gpuRaw.payload.fp64_elapsed_ms.toFixed(2))).toBe(EVIDENCE_REGISTRY.gpuFp64Ms.numericValue);

    expect(Number(l4Raw.payload.stencil_1024.shifted_fp32_gsites_per_sec.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.l4Stencil1kGsites.numericValue,
    );
    expect(Number(l4Raw.payload.stencil_1024.shifted_fp32_speedup_over_fp64.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.l4Stencil1kSpeedup.numericValue,
    );
    expect(Number(l4Raw.payload.stencil_4096.shifted_fp32_gsites_per_sec.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.l4Stencil4kGsites.numericValue,
    );
    expect(Number(l4Raw.payload.stencil_4096.shifted_fp32_speedup_over_fp64.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.l4Stencil4kSpeedup.numericValue,
    );
    expect(Number(l4Raw.payload.implicit_cg_1024.defect_correction_speedup_over_fp64.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.l4CgSpeedup.numericValue,
    );
    expect(Number(t4Raw.payload.stencil_1024.shifted_fp32_gsites_per_sec.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.t4Stencil1kGsites.numericValue,
    );
    expect(Number(t4Raw.payload.stencil_1024.shifted_fp32_speedup_over_fp64.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.t4Stencil1kSpeedup.numericValue,
    );
    expect(Number(t4Raw.payload.implicit_cg_1024.defect_correction_speedup_over_fp64.toFixed(2))).toBe(
      EVIDENCE_REGISTRY.t4CgSpeedup.numericValue,
    );

    expect(gateRaw.payload.runtime_certified_guard.untrusted_outputs_returned).toBe(
      EVIDENCE_REGISTRY.gateUntrustedEscapes.numericValue,
    );
  });

  it('proves 100% EN/DE numeric claim parity and traces every number in EN and DE to EVIDENCE_REGISTRY', () => {
    const enLeaves = collectStrings(TRANSLATIONS.en);
    const deLeaves = collectStrings(TRANSLATIONS.de);

    expect(enLeaves.map((l) => l.path)).toEqual(deLeaves.map((l) => l.path));

    const registeredNumbers = new Set<number>(
      Object.values(EVIDENCE_REGISTRY).map((c) => c.numericValue),
    );
    // Add normalized version 4.360 for Lean 4.36.0
    registeredNumbers.add(4.36);

    for (let i = 0; i < enLeaves.length; i++) {
      const enItem = enLeaves[i]!;
      const deItem = deLeaves[i]!;
      expect(enItem.text.trim().length).toBeGreaterThan(0);
      expect(deItem.text.trim().length).toBeGreaterThan(0);

      // Skip raw SHA-256 hex digest strings
      if (/^[0-9a-f]{64}$/.test(enItem.text)) {
        expect(deItem.text).toBe(enItem.text);
        continue;
      }

      const enNums = extractNormalizedNumbers(enItem.text, 'en').sort((a, b) => a - b);
      const deNums = extractNormalizedNumbers(deItem.text, 'de').sort((a, b) => a - b);

      expect(deNums, `Numeric mismatch at translation key "${enItem.path}"`).toEqual(enNums);

      for (const n of enNums) {
        const covered =
          registeredNumbers.has(n) ||
          ALLOWED_STRUCTURAL_NUMBERS.has(n) ||
          Array.from(registeredNumbers).some((r) => Math.abs(r - n) < 1e-9);
        expect(covered, `Unregistered number ${n} found at "${enItem.path}": "${enItem.text}"`).toBe(true);
      }
    }
  });

  it('enforces zero em-dashes (U+2014) across all EN/DE copy, theorems, and companion LaTeX monograph', () => {
    const allUiStrings = [
      ...collectStrings(TRANSLATIONS.en),
      ...collectStrings(TRANSLATIONS.de),
      ...collectStrings(PROOF_MODULES),
      ...collectStrings(FEATURED_THEOREMS),
      ...collectStrings(EVIDENCE_REGISTRY),
    ];

    for (const entry of allUiStrings) {
      expect(entry.text, `Forbidden em-dash in ${entry.path}`).not.toContain('\u2014');
    }

    const totalTheorems = PROOF_MODULES.reduce((acc, m) => acc + m.theoremCount, 0);
    expect(PROOF_MODULES.length).toBe(7);
    expect(totalTheorems).toBe(55);

    const texContent = readFileSync(resolve(projectRoot, 'paper/main.tex'), 'utf8');
    expect(texContent).not.toContain('\u2014');
    expect(texContent).not.toContain('---');

    // Verify key claims appear in paper/main.tex
    const requiredTexTokens = [
      '4.36.0',
      '55',
      '182.11',
      '1,016.9x',
      '94.96',
      '15.76',
      '8,258',
      '29.94',
      '46.49',
      '3,853',
      '49',
      '3,147',
      '2.871',
      '0.0713',
      '5.742',
      '288',
      '100.0\\%',
      '1e-6',
      '1.90x',
      '149.63',
      '284.33',
      '8.33',
      '2.47x',
      '1.75',
      '2.37e-11',
      '1.76x',
      '1,034',
      '85',
      '33',
      '26.9\\%',
      '668',
      '80.0\\%',
    ];
    for (const token of requiredTexTokens) {
      expect(texContent).toContain(token);
    }
  });
});

interface JsonLdAuthor {
  readonly '@type'?: string;
  readonly '@id'?: string;
  readonly name?: string;
  readonly url?: string;
  readonly sameAs?: readonly string[];
}

interface JsonLdNode {
  readonly '@type'?: string;
  readonly author?: JsonLdAuthor;
}

interface JsonLdGraphDocument {
  readonly '@context'?: string;
  readonly '@graph'?: readonly JsonLdNode[];
}

describe('Bidirectional Entity Linking, HTML Heading Semantics, & CSP JSON-LD Hash Integrity', () => {
  const htmlPages: readonly { readonly relPath: string; readonly locale: Locale }[] = [
    { relPath: 'index.html', locale: 'en' },
    { relPath: 'de/index.html', locale: 'de' },
  ];

  for (const page of htmlPages) {
    it(`verifies title, meta author, single h1, rel="author" link, and CSP-verified JSON-LD in ${page.relPath}`, () => {
      const html = readFileSync(resolve(projectRoot, page.relPath), 'utf8');

      expect(html).not.toContain('\u2014');
      expect(html).not.toContain('\r\n');

      const expectedTitle = TRANSLATIONS[page.locale].meta.documentTitle;
      expect(expectedTitle.endsWith(' | Zuhal Karadavut')).toBe(true);
      expect(html).toContain(`<title>${expectedTitle}</title>`);
      expect(html).toContain('<meta name="author" content="Zuhal Karadavut" />');
      expect(html).toContain('<link rel="author" href="https://zuhalsicimkaradavut.com/" />');
      expect(html).toContain('<a href="https://zuhalsicimkaradavut.com/" rel="author">Zuhal Karadavut</a>');

      const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g) ?? [];
      expect(h1Matches.length).toBe(1);
      expect(h1Matches[0]).toContain(TRANSLATIONS[page.locale].hero.title);

      const cspMatch = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/);
      expect(cspMatch).not.toBeNull();
      const cspContent = cspMatch?.[1] ?? '';
      const scriptSrcDirective =
        cspContent
          .split(';')
          .map((d) => d.trim())
          .find((d) => d.startsWith('script-src ')) ?? '';
      expect(scriptSrcDirective.length).toBeGreaterThan(0);
      expect(scriptSrcDirective).not.toContain("'unsafe-inline'");

      const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      expect(ldMatches.length).toBe(1);
      const rawJsonLd = ldMatches[0]?.[1] ?? '';
      const expectedSha256Token = `'sha256-${createHash('sha256').update(rawJsonLd, 'utf8').digest('base64')}'`;
      expect(scriptSrcDirective).toContain(expectedSha256Token);

      const parsed = JSON.parse(rawJsonLd) as JsonLdGraphDocument;
      expect(parsed['@context']).toBe('https://schema.org');
      const graph = parsed['@graph'] ?? [];
      const types = graph.map((node) => node['@type']);
      expect(types).toEqual(['WebSite', 'SoftwareApplication', 'ScholarlyArticle']);

      for (const node of graph) {
        expect(node.author).toEqual({
          '@type': 'Person',
          '@id': AUTHOR.personId,
          name: AUTHOR.name,
          url: AUTHOR.website,
          sameAs: [AUTHOR.githubUrl, AUTHOR.orcidUrl],
        });
      }
    });
  }

  it('verifies ProvenanceFooter renders an explicit rel="author" link to AUTHOR.website with AUTHOR.name', () => {
    expect(AUTHOR.personId).toBe('https://zuhalsicimkaradavut.com/#person');
    expect(AUTHOR.website).toBe('https://zuhalsicimkaradavut.com/');

    const footerSrc = readFileSync(resolve(projectRoot, 'src/components/ProvenanceFooter.tsx'), 'utf8');
    expect(footerSrc).toContain('href={AUTHOR.website}');
    expect(footerSrc).toContain('rel="author"');
    expect(footerSrc).toContain('{AUTHOR.name}');
  });
});
