// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

/**
 * Exact Rational (Q) Arithmetic and Gauss-Jordan RREF Nullspace Basis.
 * Derives dimensionless Buckingham Pi groups (Fourier, Biot, Theta) with 0 floating-point rounding error.
 */

export interface BigRat {
  readonly num: bigint;
  readonly den: bigint; // strictly positive, gcd(|num|, den) === 1n
}

function absBig(x: bigint): bigint {
  return x < 0n ? -x : x;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function rat(num: bigint | number, den: bigint | number = 1n): BigRat {
  if (typeof num === 'number' && !Number.isSafeInteger(num)) {
    throw new Error('Numerator must be a safe integer or bigint in exact rational arithmetic');
  }
  if (typeof den === 'number' && !Number.isSafeInteger(den)) {
    throw new Error('Denominator must be a safe integer or bigint in exact rational arithmetic');
  }
  const n = typeof num === 'number' ? BigInt(num) : num;
  const d = typeof den === 'number' ? BigInt(den) : den;
  if (d === 0n) {
    throw new Error('Zero denominator in rational arithmetic');
  }
  if (n === 0n) {
    return { num: 0n, den: 1n };
  }
  const sign = d < 0n ? -1n : 1n;
  const nn = n * sign;
  const dd = d * sign;
  const g = gcdBig(nn, dd);
  return { num: nn / g, den: dd / g };
}

export function ratAdd(a: BigRat, b: BigRat): BigRat {
  return rat(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function ratSub(a: BigRat, b: BigRat): BigRat {
  return rat(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function ratMul(a: BigRat, b: BigRat): BigRat {
  return rat(a.num * b.num, a.den * b.den);
}

export function ratDiv(a: BigRat, b: BigRat): BigRat {
  return rat(a.num * b.den, a.den * b.num);
}

export function ratNeg(a: BigRat): BigRat {
  return { num: -a.num, den: a.den };
}

export function ratFormat(a: BigRat): string {
  return a.den === 1n ? `${a.num.toString()}` : `${a.num.toString()}/${a.den.toString()}`;
}

export interface RationalRrefResult {
  readonly rank: number;
  readonly rref: readonly (readonly BigRat[])[];
  readonly pivotCols: readonly number[];
  readonly freeCols: readonly number[];
  readonly nullspaceBasis: readonly (readonly BigRat[])[];
}

export function exactRationalNullspace(intMatrix: readonly (readonly number[])[]): RationalRrefResult {
  const rows = intMatrix.length;
  const cols = intMatrix[0]?.length ?? 0;
  for (const row of intMatrix) {
    if (row.length !== cols) {
      throw new Error('Inconsistent row length in rational dimensional matrix');
    }
  }

  const mat: BigRat[][] = intMatrix.map((row) => row.map((v) => rat(v, 1)));
  const pivotCols: number[] = [];
  let pivotRow = 0;

  for (let col = 0; col < cols && pivotRow < rows; col++) {
    let sel = -1;
    for (let r = pivotRow; r < rows; r++) {
      const cell = mat[r]?.[col];
      if (cell && cell.num !== 0n) {
        sel = r;
        break;
      }
    }
    if (sel === -1) continue;

    if (sel !== pivotRow) {
      const tmp = mat[pivotRow];
      const chosen = mat[sel];
      if (tmp && chosen) {
        mat[pivotRow] = chosen;
        mat[sel] = tmp;
      }
    }

    const pivRowArr = mat[pivotRow];
    const pivVal = pivRowArr?.[col] ?? rat(1);
    if (pivRowArr) {
      for (let c = 0; c < cols; c++) {
        pivRowArr[c] = ratDiv(pivRowArr[c] ?? rat(0), pivVal);
      }
    }

    for (let r = 0; r < rows; r++) {
      if (r === pivotRow) continue;
      const rowArr = mat[r];
      const factor = rowArr?.[col] ?? rat(0);
      if (rowArr && pivRowArr && factor.num !== 0n) {
        for (let c = 0; c < cols; c++) {
          rowArr[c] = ratSub(rowArr[c] ?? rat(0), ratMul(factor, pivRowArr[c] ?? rat(0)));
        }
      }
    }

    pivotCols.push(col);
    pivotRow++;
  }

  const pivotSet = new Set(pivotCols);
  const freeCols: number[] = [];
  for (let c = 0; c < cols; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  const nullspaceBasis: BigRat[][] = freeCols.map((freeCol) => {
    const vec: BigRat[] = Array.from({ length: cols }, () => rat(0));
    vec[freeCol] = rat(1);
    for (let i = 0; i < pivotCols.length; i++) {
      const pCol = pivotCols[i];
      const entry = mat[i]?.[freeCol] ?? rat(0);
      if (pCol !== undefined) {
        vec[pCol] = ratNeg(entry);
      }
    }
    return vec;
  });

  return {
    rank: pivotCols.length,
    rref: mat,
    pivotCols,
    freeCols,
    nullspaceBasis,
  };
}

export interface ThermalPiAudit {
  readonly variableNames: readonly string[];
  readonly dimensionNames: readonly string[];
  readonly rrefStrings: readonly (readonly string[])[];
  readonly basisMonomials: readonly {
    readonly symbol: string;
    readonly formula: string;
    readonly exponents: readonly string[];
    readonly residualMaxAbs: bigint;
  }[];
}

/**
 * Computes the exact rational dimensional analysis for transient Robin-Fourier wall cooling.
 * Columns ordered so pivot columns are [s, alpha, k, dT_0] and free columns are [t_cool, h, dT_eject]:
 *   0: s        [L^1]
 *   1: alpha    [L^2 T^-1]
 *   2: k        [M^1 L^1 T^-3 Theta^-1]
 *   3: dT_0     [Theta^1]
 *   4: t_cool   [T^1]         -> yields Fo = alpha * t_cool / s^2
 *   5: h        [M^1 T^-3 Theta^-1] -> yields Bi = h * s / k
 *   6: dT_eject [Theta^1]     -> yields Theta = dT_eject / dT_0
 */
export function computeThermalPiAudit(): ThermalPiAudit {
  const variableNames = ['s', 'alpha', 'k', 'dT_0', 't_cool', 'h', 'dT_eject'] as const;
  const dimensionNames = ['L', 'T', 'M', 'Theta'] as const;
  const dimMatrix: readonly (readonly number[])[] = [
    // s, alpha,  k, dT0, t_cool,  h, dT_ej
    [1, 2, 1, 0, 0, 0, 0], // L
    [0, -1, -3, 0, 1, -3, 0], // T
    [0, 0, 1, 0, 0, 1, 0], // M
    [0, 0, -1, 1, 0, -1, 1], // Theta
  ];

  const res = exactRationalNullspace(dimMatrix);
  const meta = [
    { symbol: 'Fo', formula: '(alpha * t_cool) / s^2' },
    { symbol: 'Bi', formula: '(h * s) / k' },
    { symbol: 'Theta', formula: 'dT_eject / dT_0' },
  ] as const;

  const basisMonomials = res.nullspaceBasis.map((vec, idx) => {
    let maxAbs = 0n;
    for (const row of dimMatrix) {
      let acc = rat(0);
      for (let c = 0; c < row.length; c++) {
        acc = ratAdd(acc, ratMul(rat(row[c] ?? 0), vec[c] ?? rat(0)));
      }
      const absN = absBig(acc.num);
      if (absN > maxAbs) maxAbs = absN;
    }
    const info = meta[idx] ?? { symbol: `Pi_${idx + 1}`, formula: '' };
    return {
      symbol: info.symbol,
      formula: info.formula,
      exponents: vec.map(ratFormat),
      residualMaxAbs: maxAbs,
    };
  });

  return {
    variableNames,
    dimensionNames,
    rrefStrings: res.rref.map((row) => row.map(ratFormat)),
    basisMonomials,
  };
}
