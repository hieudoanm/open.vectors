'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { FC } from 'react';
import { MAP_REGIONS, MAPS, searchMaps } from '@vectors/maps';
import type { MapRegion, SvgMap } from '@vectors/maps';
import { mapUrl, variantUrl } from '@/lib/paths';

const ALL = 'All regions';

const thumbnail = (m: SvgMap): { src: string; alt: string } =>
  m.file
    ? { src: mapUrl(m.file), alt: `${m.name} map` }
    : {
        src: variantUrl(m.variants![0].file),
        alt: `${m.name} ${m.variants![0].label.toLowerCase()} map`,
      };

const MapCard: FC<{ map: SvgMap }> = ({ map: m }) => {
  const thumb = thumbnail(m);
  return (
    <Link
      href={`/maps/${m.code}/`}
      className="card rounded-box border-base-300 bg-base-200 hover:border-primary/50 group flex flex-col overflow-hidden border transition-colors">
      <div className="bg-base-100 flex aspect-[4/3] items-center justify-center p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb.src}
          alt={thumb.alt}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
        />
      </div>
      <div className="px-3 py-2.5">
        <div className="text-sm font-semibold">{m.name}</div>
        <div className="text-base-content/50 text-xs">
          {m.code}.svg
          {m.variants?.length
            ? ` · +${m.variants.length > 1 ? `${m.variants.length} variants` : m.variants[0].label.toLowerCase()}`
            : ''}{' '}
          · {m.region}
        </div>
      </div>
    </Link>
  );
};

const MapGallery: FC = () => {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<MapRegion | typeof ALL>(ALL);

  const maps = useMemo(
    () => searchMaps(query, region === ALL ? undefined : (region as MapRegion)),
    [query, region]
  );

  const groups = useMemo(() => {
    const byRegion = new Map<MapRegion, Map<string, SvgMap[]>>();
    for (const m of maps) {
      const regionMap = byRegion.get(m.region) ?? new Map<string, SvgMap[]>();
      const key = m.group ?? '';
      const list = regionMap.get(key) ?? [];
      list.push(m);
      regionMap.set(key, list);
      byRegion.set(m.region, regionMap);
    }
    return MAP_REGIONS.filter((r) => byRegion.has(r)).map((r) => ({
      region: r,
      subgroups: [...(byRegion.get(r)?.entries() ?? [])].map(
        ([group, list]) => ({ group, maps: list })
      ),
    }));
  }, [maps]);

  const total = MAPS.length;

  return (
    <div>
      <div className="mx-auto mb-8 flex max-w-3xl flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search countries…"
          aria-label="Search maps"
          className="input input-bordered w-full flex-1"
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value as MapRegion | typeof ALL)}
          aria-label="Filter by region"
          className="select select-bordered w-full sm:w-48">
          <option value={ALL}>{ALL}</option>
          {MAP_REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <p
        className="text-base-content/60 mb-6 text-center text-sm"
        aria-live="polite">
        {maps.length} of {total} {total === 1 ? 'map' : 'maps'}
      </p>

      {groups.map((g) => (
        <section key={g.region} className="mb-12 last:mb-0">
          <div className="mb-5 flex items-baseline gap-3">
            <h2 className="text-xl font-bold tracking-tight">{g.region}</h2>
            <span className="text-base-content/50 text-sm">
              {g.subgroups.reduce((n, s) => n + s.maps.length, 0)}{' '}
              {g.subgroups.reduce((n, s) => n + s.maps.length, 0) === 1
                ? 'map'
                : 'maps'}
            </span>
          </div>
          {g.subgroups.map((s) => (
            <div key={s.group || 'world'} className="mb-8 last:mb-0">
              {s.group && (
                <h3 className="text-base-content/70 mb-4 text-sm font-semibold tracking-wide uppercase">
                  {s.group}
                </h3>
              )}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {s.maps.map((m) => (
                  <MapCard key={m.code} map={m} />
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}

      {maps.length === 0 && (
        <p className="text-base-content/60 py-16 text-center">
          No maps match “{query}”.
        </p>
      )}
    </div>
  );
};

export default MapGallery;
