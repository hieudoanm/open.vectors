/** Base path prefix for raw asset URLs (public/ files bypass basePath). */
export const BASE =
  process.env.NODE_ENV === 'production' ? '/open.vectors' : '';

/** Public URL for a map SVG file, e.g. mapUrl('africa/middle-africa/ago.svg'). */
export const mapUrl = (file: string): string => `${BASE}/maps/${file}`;

/** Public URL for a variant SVG file, e.g. variantUrl('hexagon/europe/fra.svg'). */
export const variantUrl = (file: string): string => `${BASE}/variants/${file}`;
