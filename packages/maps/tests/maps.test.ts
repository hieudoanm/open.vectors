import { describe, expect, it } from 'vitest';
import { getMap, MAPS, MAP_REGIONS, mapsInRegion, searchMaps } from '../src';
import type { MapRegion } from '../src';

const FOLDER: Record<MapRegion, string> = {
  Africa: 'africa',
  Americas: 'americas',
  Asia: 'asia',
  Europe: 'europe',
  Oceania: 'oceania',
  World: 'world',
};

const slug = (s: string): string =>
  s
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

describe('map catalog contract', () => {
  it('has 226 entries with unique codes', () => {
    expect(MAPS).toHaveLength(226);
    expect(new Set(MAPS.map((m) => m.code)).size).toBe(MAPS.length);
  });

  it('file paths match <region>/<group>/<code>.svg', () => {
    for (const m of MAPS) {
      if (m.file === null) continue;
      const expected = m.group
        ? `${FOLDER[m.region]}/${slug(m.group)}/${m.code}.svg`
        : `world/${m.code}.svg`;
      expect(m.file).toBe(expected);
    }
  });

  it('entries without a standard file are variant-only', () => {
    for (const m of MAPS) {
      if (m.file === null) {
        expect(m.variants?.length).toBeGreaterThan(0);
      }
    }
  });

  it('variants live at <id>/<region>/<code>.svg', () => {
    for (const m of MAPS) {
      for (const v of m.variants ?? []) {
        expect(v.file).toBe(`${v.id}/${FOLDER[m.region]}/${m.code}.svg`);
      }
    }
  });

  it('ships 195 hexagon variants', () => {
    const hex = MAPS.flatMap((m) => m.variants ?? []).filter(
      (v) => v.id === 'hexagon'
    );
    expect(hex).toHaveLength(195);
  });

  it('every region is declared in MAP_REGIONS', () => {
    for (const m of MAPS) {
      expect(MAP_REGIONS).toContain(m.region);
    }
  });

  it('getMap resolves known codes only', () => {
    expect(getMap('can')?.name).toBe('Canada');
    expect(getMap('dza')?.name).toBe('Algeria');
    expect(getMap('usa')?.file).toBeNull();
    expect(getMap('zzz')).toBeUndefined();
  });

  it('searchMaps matches name, code and region', () => {
    expect(searchMaps('canada').map((m) => m.code)).toEqual(['can']);
    expect(searchMaps('gbr').map((m) => m.code)).toEqual(['gbr']);
    expect(searchMaps('', 'Africa').length).toBeGreaterThan(10);
    expect(searchMaps('atlantis')).toHaveLength(0);
  });

  it('mapsInRegion filters correctly', () => {
    expect(
      mapsInRegion('Oceania')
        .map((m) => m.code)
        .sort()
    ).toEqual([
      'asm',
      'aus',
      'cck',
      'fji',
      'fsm',
      'gum',
      'kir',
      'mhl',
      'mnp',
      'nru',
      'nzl',
      'plw',
      'png',
      'pyf',
      'slb',
      'ton',
      'tuv',
      'vut',
      'wsm',
    ]);
  });
});
