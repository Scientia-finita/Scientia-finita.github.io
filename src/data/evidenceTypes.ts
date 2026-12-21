// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

export type Locale = 'en' | 'de';

export interface VerifiedClaim {
  readonly id: string;
  readonly numericValue: number;
  readonly en: string;
  readonly de: string;
  readonly unit: string;
  readonly sha256: string;
  readonly repoUrl: string;
  readonly artifactPath: string;
  readonly sourceField: string;
}

export const REPOS = {
  org: 'https://github.com/Scientia-finita',
  web: 'https://github.com/Scientia-finita/Scientia-finita.github.io',
  proofs: 'https://github.com/Scientia-finita/proofs',
  automata: 'https://github.com/Scientia-finita/automata',
  physics: 'https://github.com/Scientia-finita/physics',
  gate: 'https://github.com/Scientia-finita/gate',
} as const;

export const AUTHOR = {
  name: 'Zuhal Karadavut',
  personId: 'https://zuhalsicimkaradavut.com/#person',
  website: 'https://zuhalsicimkaradavut.com/',
  githubHandle: '@zuhalsicim',
  githubUrl: 'https://github.com/zuhalsicim',
  orcid: '0009-0008-0228-3282',
  orcidUrl: 'https://orcid.org/0009-0008-0228-3282',
  coauthorName: 'Yücel Numan Karadavut',
  coauthorGithubHandle: '@nubabanu',
  coauthorGithubUrl: 'https://github.com/nubabanu',
  zenodoDoi: '10.5281/zenodo.24733979',
  zenodoUrl: 'https://doi.org/10.5281/zenodo.24733979',
  organization: 'Scientia Finita',
} as const;

export const ARTIFACT_HASHES = {
  automata: '3f7ede30de685ca2dd8b79bebd0bcc566f890663e28eb1d0797618459d58b545',
  physics: 'db013991b208a7279609b5f91b8f456f04d15b6d4b3ec8288e01b7b7414942a3',
  l4Gpu: '78e94ab0f6371d623fc3db0aea61daee18050b4e290fc4f9570e39fa00e19eb7',
  t4Gpu: '8859f676b6f33cddf9d8eee4a85afa10620dfcf40f0ad60561871c166af78b2c',
  gate: 'b98704a2be5e731d698ed37a254dde8d819d4727b2d6e173a179af24a1ba61eb',
  piAst: '3fad0fd6e72ff67e9f4624febfe2c95af7640c321b0328856c64b79b55b069a4',
} as const;
