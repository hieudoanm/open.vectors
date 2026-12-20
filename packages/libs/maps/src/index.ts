export type { MapRegion, SvgMap, SvgMapVariant } from './maps';
export { MAPS, MAP_REGIONS } from './maps';

import { MAPS } from './maps';
import type { MapRegion, SvgMap } from './maps';

const BY_CODE = new Map(MAPS.map((m) => [m.code, m]));

export const getMap = (code: string): SvgMap | undefined => BY_CODE.get(code);

export const mapsInRegion = (region: MapRegion): SvgMap[] =>
  MAPS.filter((m) => m.region === region);

/** Case-insensitive match on name, code, or region. */
export const searchMaps = (query: string, region?: MapRegion): SvgMap[] => {
  const q = query.trim().toLowerCase();
  return MAPS.filter(
    (m) =>
      (!region || m.region === region) &&
      (q === '' ||
        m.name.toLowerCase().includes(q) ||
        m.code.includes(q) ||
        m.region.toLowerCase().includes(q))
  );
};
