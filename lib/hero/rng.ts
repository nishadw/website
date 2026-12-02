// Seeded generators for the home-page fields, so the server renders the same
// SVG on every request.
export function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function gauss(r: () => number) {
  let u = 0
  while (!u) u = r()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())
}

/* A random curve that repeats exactly every `period` units of x, built as a
 * sum of Fourier modes with Gaussian coefficients. The mode amplitudes set the
 * character: 1/k is Brownian-like, 1/sqrt(θ² + k²) is Ornstein–Uhlenbeck-like
 * (flat at low frequency, so it wanders less). Periodicity is what lets a
 * field scroll forever without a seam. */
export function periodicCurve(
  r: () => number,
  period: number,
  amp: (k: number) => number,
  modes = 140
): (x: number) => number {
  const a = Array.from({ length: modes }, (_, i) => amp(i + 1) * gauss(r))
  const b = Array.from({ length: modes }, (_, i) => amp(i + 1) * gauss(r))
  return (x) => {
    let y = 0
    const w = (2 * Math.PI * x) / period
    for (let k = 1; k <= modes; k++) y += a[k - 1] * Math.cos(k * w) + b[k - 1] * Math.sin(k * w)
    return y
  }
}
