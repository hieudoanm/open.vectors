import type { MetadataRoute } from 'next';
import { getDocPages } from '@/lib/docs';
import { MAPS } from '@vectors/maps';

export const dynamic = 'force-static';

const SITE_URL = 'https://hieudoanm.github.io/open.vectors/';

const sitemap = (): MetadataRoute.Sitemap => {
  const docs = getDocPages().map((p) => ({
    url: p.slug ? `${SITE_URL}docs/${p.slug}/` : `${SITE_URL}docs/`,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));
  return [
    { url: `${SITE_URL}`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}editor/`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}docs/`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}maps/`, changeFrequency: 'weekly', priority: 0.8 },
    ...MAPS.map((m) => ({
      url: `${SITE_URL}maps/${m.code}/`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...docs.filter((d) => d.url !== `${SITE_URL}docs/`),
  ];
};

export default sitemap;
