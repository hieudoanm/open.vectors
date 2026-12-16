import type { Metadata, NextPage } from 'next';
import { MAPS } from '@vectors/maps';

import SectionHead from '@/components/molecules/SectionHead';
import MapGallery from '@/components/routes/maps/MapGallery';

const DESCRIPTION =
  'Browse, search, preview, and download country and world maps as clean SVG files.';

export const metadata: Metadata = {
  title: 'Maps',
  description: DESCRIPTION,
  openGraph: {
    title: 'SVG map atlas — Vectors',
    description: DESCRIPTION,
  },
  alternates: { canonical: '/maps/' },
};

const MapsPage: NextPage = () => (
  <main id="atlas" className="mx-auto w-full max-w-7xl scroll-mt-20 px-5 py-12">
    <SectionHead
      title="The SVG map atlas"
      description={`Search ${MAPS.length} country, territory, region, and world maps by name or filter them by region. Every card links to a full-size preview and a direct SVG download.`}
    />
    <MapGallery />
    <p className="text-base-content/50 mt-6 text-center text-xs">
      Original MapSVG outlines plus maps from{' '}
      <a
        href="https://www.amcharts.com/svg-maps/"
        target="_blank"
        rel="noreferrer"
        className="link">
        amCharts
      </a>{' '}
      (CC BY 4.0).
    </p>
  </main>
);

export default MapsPage;
