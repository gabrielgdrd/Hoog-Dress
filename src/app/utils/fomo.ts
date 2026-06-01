/** Deterministic pseudo-random FOMO data derived from product ID.
 *  Same product ID always returns the same numbers — no DB needed.
 */
export function getFomoData(productId: string) {
  const n = productId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return {
    watching: 4 + (n % 29),
    soldToday: 2 + (n % 48),
    minutesAgo: 1 + (n % 58),
    stockLeft: 1 + (n % 8),
  };
}
