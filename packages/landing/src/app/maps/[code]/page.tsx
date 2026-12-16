import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { FC } from 'react';
import { getMap, MAPS } from '@vectors/maps';
import type { SvgMapVariant } from '@vectors/maps';
import { mapUrl, variantUrl } from '@/lib/paths';
import { PiArrowLeft, PiDownloadSimple } from 'react-icons/pi';

interface MapPageProps {
  params: Promise<{ code: string }>;
}

export function generateStaticParams() {
  return MAPS.map((m) => ({ code: m.code }));
}

export async function generateMetadata({
  params,
}: MapPageProps): Promise<Metadata> {
  const { code } = await params;
  const map = getMap(code);
  if (!map) return {};
  const description = `Download ${map.name} as a clean, resolution-independent SVG (${map.code}.svg).`;
  return {
    title: `${map.name} map`,
    description,
    openGraph: {
      title: `${map.name} map — Vectors`,
      description,
    },
    alternates: { canonical: `/maps/${map.code}/` },
  };
}

const VariantCard: FC<{ variant: SvgMapVariant }> = ({ variant: v }) => (
  <div className="card rounded-box border-base-300 bg-base-200 overflow-hidden border">
    <div className="flex items-center justify-between gap-2 px-4 py-2.5">
      <span className="text-sm font-semibold">{v.label}</span>
      <a
        href={variantUrl(v.file)}
        download={v.file.split('/').pop()}
        className="btn btn-ghost btn-xs gap-1">
        <PiDownloadSimple className="h-3.5 w-3.5" /> {v.file.split('/').pop()}
      </a>
    </div>
    <div className="bg-base-100 flex items-center justify-center p-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={variantUrl(v.file)}
        alt={`${v.label} variant`}
        className="max-h-[50vh] w-full object-contain"
      />
    </div>
  </div>
);

const MapPage: FC<MapPageProps> = async ({ params }) => {
  const { code } = await params;
  const map = getMap(code);
  if (!map || (!map.file && !map.variants?.length)) notFound();

  const variants = map.variants ?? [];
  const primary = map.file
    ? { url: mapUrl(map.file), name: map.file.split('/').pop()! }
    : {
        url: variantUrl(variants[0].file),
        name: variants[0].file.split('/').pop()!,
      };

  const index = MAPS.findIndex((m) => m.code === map.code);
  const prev = MAPS[(index - 1 + MAPS.length) % MAPS.length];
  const next = MAPS[(index + 1) % MAPS.length];

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-12">
      <Link
        href="/maps/"
        className="text-base-content/60 hover:text-base-content mb-6 inline-flex items-center gap-1.5 text-sm">
        <PiArrowLeft className="h-4 w-4" /> Back to the atlas
      </Link>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-base-content m-0 text-3xl font-bold tracking-tight md:text-4xl">
            {map.name}
          </h1>
          <p className="text-base-content/60 mt-2 text-sm">
            <code className="bg-base-200 rounded px-1.5 py-0.5">
              {primary.name}
            </code>{' '}
            · {map.group ? `${map.group} · ` : ''}
            {map.region}
            {map.geoViewBox && (
              <>
                {' '}
                · geoViewBox{' '}
                <code className="bg-base-200 rounded px-1.5 py-0.5">
                  {map.geoViewBox}
                </code>
              </>
            )}
          </p>
        </div>
        <a
          href={primary.url}
          download={primary.name}
          className="btn btn-primary gap-1.5">
          <PiDownloadSimple className="h-4 w-4" /> Download SVG
        </a>
      </div>

      {map.file ? (
        <div className="card rounded-box border-base-300 bg-base-200 flex items-center justify-center border p-8 md:p-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mapUrl(map.file)}
            alt={`${map.name} map`}
            className="max-h-[70vh] w-full object-contain"
          />
        </div>
      ) : (
        <div className="grid gap-6">
          {variants.map((v) => (
            <VariantCard key={v.id} variant={v} />
          ))}
        </div>
      )}

      {map.file && variants.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold tracking-tight">
            Variants{' '}
            <span className="text-base-content/50 text-sm font-normal">
              alternative renderings of this map
            </span>
          </h2>
          <div className="grid gap-6">
            {variants.map((v) => (
              <VariantCard key={v.id} variant={v} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 flex items-center justify-between">
        <Link
          href={`/maps/${prev.code}/`}
          className="text-base-content/60 hover:text-base-content text-sm">
          ← {prev.name}
        </Link>
        <Link
          href={`/maps/${next.code}/`}
          className="text-base-content/60 hover:text-base-content text-sm">
          {next.name} →
        </Link>
      </div>
    </main>
  );
};

export default MapPage;
