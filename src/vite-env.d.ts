// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

/// <reference types="vite/client" />

declare module '*.wgsl?raw' {
  const shaderCode: string;
  export default shaderCode;
}
