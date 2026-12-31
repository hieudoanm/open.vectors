import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('vectors-theme');if(!t){t='vectors-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/open.vectors';
const BASE = process.env.NODE_ENV === 'production' ? '/open.vectors' : '';
const LOGO =
  process.env.NODE_ENV === 'production'
    ? '/open.vectors/logo.svg'
    : '/logo.svg';
const NAV_LINKS = [
  { label: 'Try it', href: '#try' },
  { label: 'Editor', href: '/editor/' },
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how' },
  { label: 'Install', href: '#install' },
  { label: 'Docs', href: '/docs/' },
  { label: 'Downloads', href: '/downloads/' },
];

const SITE_URL = 'https://hieudoanm.github.io/open.vectors';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Open Vectors — raster to SVG, offline',
    template: '%s — Open Vectors',
  },
  description:
    'Turn PNG and JPEG images into clean SVG paths, edit SVG locally, and rasterize SVG back to PNG at any size — entirely offline. A deterministic Rust tracer with a CLI, HTTP API, MCP server, and browser tools.',
  manifest: `${BASE}/manifest.json`,
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
    ],
  },
  keywords: [
    'raster to SVG',
    'image vectorization',
    'PNG to SVG',
    'SVG to PNG',
    'SVG editor',
    'offline image converter',
    'Rust',
    'CLI',
    'HTTP API',
    'MCP server',
  ],
  authors: [
    { name: 'hieudoan', url: 'https://github.com/hieudoanm/open.vectors' },
  ],
  category: 'software',
  openGraph: {
    title: 'Open Vectors — raster to SVG, offline',
    description:
      'A deterministic raster-to-vector tracer in Rust with a local SVG editor. Try both right here — no upload, no account.',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Open Vectors',
      url: 'https://hieudoanm.github.io/open.vectors/',
      description:
        'Turn PNG and JPEG images into clean SVG paths, edit SVG locally, and rasterize SVG back to PNG at any size — entirely offline. A deterministic Rust tracer with a CLI, HTTP API, MCP server, and browser tools.',
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Open Vectors',
      applicationCategory: 'MultimediaApplication',
      description:
        'Turn PNG and JPEG images into clean SVG paths, edit SVG locally, and rasterize SVG back to PNG at any size — entirely offline. A deterministic Rust tracer with a CLI, HTTP API, MCP server, and browser tools.',
      url: 'https://hieudoanm.github.io/open.vectors/',
      codeRepository: 'https://github.com/hieudoanm/open.vectors',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

const RootLayout: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <html
      lang="en"
      data-theme="vectors-light"
      suppressHydrationWarning
      className={`h-full scroll-smooth antialiased motion-reduce:scroll-auto ${inter.className}`}>
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <Navbar
          name="vectors"
          logoSrc={LOGO}
          links={NAV_LINKS}
          githubUrl={GITHUB}
        />
        {children}
        <Footer
          name="vectors"
          tagline="Raster to vector, offline · Rust · WebAssembly · MIT"
          githubUrl={GITHUB}
        />
        
      </body>
    </html>
  );
};

export default RootLayout;
