import { Vehicle } from "@/app/types/vehicle";

export interface ComparePair {
  slug: string;
  slugA: string;
  slugB: string;
  titleA: string;
  titleB: string;
}

export function formatVehicleName(v: Vehicle): string {
  return `${v.make} ${v.model} ${v.variant}`.trim();
}

export function buildCuratedComparePairs(
  vehicles: Vehicle[],
  maxPairs = 250
): ComparePair[] {
  const sorted = [...vehicles].sort((a, b) =>
    formatVehicleName(a).localeCompare(formatVehicleName(b))
  );

  const pairs: ComparePair[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    if (!a.price || !a.bodyType) continue;

    // Find up to 3 closest rivals in the same body type & within ±20% price
    const rivals = sorted
      .filter(
        (b) =>
          b.slug !== a.slug &&
          b.make !== a.make &&
          b.bodyType === a.bodyType &&
          b.price !== null &&
          Math.abs(b.price - a.price!) / a.price! <= 0.2
      )
      .sort(
        (x, y) =>
          Math.abs((x.price ?? 0) - a.price!) -
          Math.abs((y.price ?? 0) - a.price!)
      )
      .slice(0, 3);

    for (const b of rivals) {
      // Canonical alphabetical ordering prevents duplicate A-vs-B and B-vs-A URLs
      const [first, second] =
        a.slug.localeCompare(b.slug) < 0 ? [a, b] : [b, a];
      const pairSlug = `${first.slug}-vs-${second.slug}`;

      if (seen.has(pairSlug)) continue;
      seen.add(pairSlug);

      pairs.push({
        slug: pairSlug,
        slugA: first.slug,
        slugB: second.slug,
        titleA: formatVehicleName(first),
        titleB: formatVehicleName(second),
      });

      if (pairs.length >= maxPairs) {
        return pairs;
      }
    }
  }

  return pairs;
}
