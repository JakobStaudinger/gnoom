export function median(values) {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Median absolute deviation, a robust measure of noise */
export function mad(values) {
  const m = median(values);
  return median(values.map((v) => Math.abs(v - m)));
}

export function geometricMean(values) {
  const positive = values.filter((v) => v > 0 && Number.isFinite(v));
  if (!positive.length) return NaN;
  return Math.exp(
    positive.reduce((sum, v) => sum + Math.log(v), 0) / positive.length
  );
}

/**
 * Estimates the growth exponent k of cost(n) ~ a + b * n^k from a series of
 * (size, cost) points, independent of the constant offset a.
 *
 * It looks at the marginal cost per unit of size between consecutive points:
 * for linear growth the marginal cost is constant (k = 1), for quadratic growth
 * it grows linearly with n (k = 2), and so on.
 */
export function growthExponent(points) {
  const sorted = [...points].sort((a, b) => a.size - b.size);
  if (sorted.length < 3) return null;

  const marginal = [];
  for (let i = 1; i < sorted.length; i++) {
    const dn = sorted[i].size - sorted[i - 1].size;
    const dc = sorted[i].cost - sorted[i - 1].cost;
    marginal.push({
      at: (sorted[i].size + sorted[i - 1].size) / 2,
      perUnit: dc / dn
    });
  }

  // The first step often includes one-time setup cost (e.g. the first facet or
  // accumulator of its kind), so ignore it when there are enough points.
  const first = marginal.length >= 4 ? marginal[1] : marginal[0];
  const last = marginal[marginal.length - 1];
  const totalGrowth = sorted[sorted.length - 1].cost - sorted[0].cost;

  // Cost (almost) does not depend on the size at all
  if (totalGrowth <= Math.max(1e-9, Math.abs(sorted[0].cost) * 0.05)) return 0;
  if (first.perUnit <= 0 || last.perUnit <= 0) {
    // Non-monotonic / noisy series: fall back to a plain log-log slope
    const a = sorted[0];
    const b = sorted[sorted.length - 1];
    if (a.cost <= 0 || b.cost <= 0) return null;
    return Math.log(b.cost / a.cost) / Math.log(b.size / a.size);
  }

  return (
    1 + Math.log(last.perUnit / first.perUnit) / Math.log(last.at / first.at)
  );
}

export function describeExponent(k) {
  if (k === null || !Number.isFinite(k)) return 'n/a';
  if (k === 0) return 'constant';
  if (k < 0.7) return 'sub-linear';
  if (k < 1.3) return 'linear';
  if (k < 1.7) return 'super-linear';
  if (k < 2.5) return 'quadratic';
  return 'worse than quadratic';
}
