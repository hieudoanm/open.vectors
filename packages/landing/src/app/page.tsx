import type { Metadata } from 'next';
import type { FC } from 'react';
import { PiCpu, PiPuzzlePiece } from 'react-icons/pi';

import { Converter } from '@/components/Converter';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import CTA from '@/components/molecules/CTA';
import {
  PiFileImage,
  PiGitBranch,
  PiStack,
  PiPalette,
  PiRepeat,
  PiDesktopTower,
  PiShieldCheck,
  PiBezierCurve,
  PiShapes,
} from 'react-icons/pi';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const GITHUB = 'https://github.com/hieudoanm/open.vectors';
const RELEASES = `${GITHUB}/releases`;
const RELEASE_DL = `${RELEASES}/download/latest`;
const INSTALL_SH =
  'https://raw.githubusercontent.com/hieudoanm/open.vectors/master/scripts/install.sh';

const EXTENSIONS = [
  {
    title: 'Chrome / Edge',
    body: 'MV3 extension — right-click any PNG/JPEG on a page, get an SVG download.',
    href: `${RELEASE_DL}/extension-browser-vectors-v3.zip`,
    label: 'Download .zip',
  },
  {
    title: 'Firefox',
    body: 'MV2 extension — same right-click → SVG flow for Firefox.',
    href: `${RELEASE_DL}/extension-browser-vectors-v2.xpi`,
    label: 'Download .xpi',
  },
  {
    title: 'VS Code',
    body: 'Right-click an image in the Explorer → Convert Image to SVG.',
    href: `${RELEASE_DL}/extension-vscode-vectors.vsix`,
    label: 'Download .vsix',
  },
  {
    title: 'Zed',
    body: '/vectors <image> slash command converts a worktree image to SVG.',
    href: `${RELEASE_DL}/extension-zed-vectors.tar.gz`,
    label: 'Download .tar.gz',
  },
  {
    title: 'JetBrains',
    body: 'Right-click an image in the Project view → Convert Image to SVG.',
    href: `${RELEASE_DL}/extension-jetbrains-vectors.zip`,
    label: 'Download .zip',
  },
];

const PIPELINE = [
  'raster',
  'preprocess',
  'segment',
  'contour',
  'simplify',
  'bézier',
  'vector',
  'SVG',
];

type TokKind =
  'prompt' | 'cmd' | 'flag' | 'str' | 'key' | 'url' | 'dim' | 'ok' | 'err';
interface Tok {
  t: string;
  c?: TokKind;
}

const TK: Record<TokKind, string> = {
  prompt: 'text-neutral-content/50 select-none',
  cmd: 'font-semibold text-white',
  flag: 'text-gray-300',
  str: 'text-gray-100',
  key: 'text-gray-200',
  url: 'text-gray-400',
  dim: 'text-neutral-content/50',
  ok: 'text-gray-200',
  err: 'text-red-400',
};

interface TerminalProps {
  lines: Tok[][];
}

const Terminal: FC<TerminalProps> = ({ lines }) => (
  <div className="mockup-code">
    {lines.map((line, i) => {
      const prompt = line[0]?.c === 'prompt' ? line[0].t.trim() : null;
      const tokens = prompt ? line.slice(1) : line;
      return (
        <pre key={i} {...(prompt ? { 'data-prefix': prompt } : {})}>
          <code>
            {tokens.map((tok, j) => (
              <span key={j} className={TK[tok.c ?? 'ok']}>
                {tok.t}
              </span>
            ))}
          </code>
        </pre>
      );
    })}
  </div>
);

const FEATURES: Feature[] = [
  {
    title: 'Palette & binary modes',
    body: 'Median-cut colour quantization (default 8 colours) or a single luminance threshold for black-and-white output.',
    icon: PiPalette,
  },
  {
    title: 'Real holes, not hacks',
    body: '8-connected segmentation walks each region’s boundary and emits outer contours plus holes with fill-rule="evenodd".',
    icon: PiGitBranch,
  },
  {
    title: 'Bézier-fitted curves',
    body: 'Douglas–Peucker simplification followed by least-squares curve fitting — editable paths, not a bitmap in a trench coat.',
    icon: PiBezierCurve,
  },
  {
    title: 'Deterministic output',
    body: 'No RNG, no hash-order dependence. Identical input produces byte-identical SVG, so baselines and diffs stay meaningful.',
    icon: PiRepeat,
  },
  {
    title: 'Browser SVG editor',
    body: 'Open traced output in the local editor: drag shapes, reorder layers, tune geometry and paint, edit the markup, and export clean SVG.',
    icon: PiShapes,
  },
  {
    title: 'CLI, API, MCP & library',
    body: 'One pipeline, many surfaces: vectors trace, vectors serve, vectors mcp serve, or the Rust crate compiled to WebAssembly.',
    icon: PiDesktopTower,
  },
  {
    title: 'SVG → PNG too',
    body: 'The inverse direction renders SVG back to a sized PNG — exact grid or proportional — with resvg behind the raster feature.',
    icon: PiFileImage,
  },
  {
    title: 'Measured, not vibes',
    body: 'An optional eval harness rasterizes the emitted SVG and scores MAE, PSNR, SSIM and edge agreement against committed baselines.',
    icon: PiStack,
  },
  {
    title: 'Offline & private',
    body: 'A static binary with no network calls. The web converter runs the same tracer in your browser — files never leave the machine.',
    icon: PiShieldCheck,
  },
];

const Home: FC = () => (
  <>
    <main id="top">
      {/* hero */}
      <Hero
        title="Raster in, vectors out. Offline, deterministic, one binary."
        description="vectors is a classical raster-to-vector tracer written in Rust: it quantizes an image into a palette, segments pixels into regions, walks their boundaries, fits Bézier curves, and emits clean SVG — then goes the other way and rasterizes SVG back to a sized PNG. No models, no uploads, no surprises."
        primary={{ label: 'Try the converter', href: '#try' }}
        secondary={{ label: 'Source on GitHub', href: GITHUB, external: true }}
        stats={[
          { value: '1', label: 'pipeline' },
          { value: '0', label: 'network calls' },
          { value: 'byte', label: '-identical output' },
        ]}>
        <Terminal
          lines={[
            [
              { t: '$ ', c: 'prompt' },
              { t: 'vectors', c: 'cmd' },
              { t: ' logo.png logo.svg', c: 'dim' },
            ],
            [{ t: 'wrote logo.svg — 12 paths, 8 colours', c: 'dim' }],
            [
              { t: '$ ', c: 'prompt' },
              { t: 'vectors', c: 'cmd' },
              { t: ' logo.svg icon.png', c: 'dim' },
              { t: ' --width', c: 'flag' },
              { t: ' 512', c: 'str' },
            ],
            [{ t: 'wrote icon.png — 512×512', c: 'dim' }],
            [
              { t: '$ ', c: 'prompt' },
              { t: 'vectors', c: 'cmd' },
              { t: ' serve', c: 'dim' },
            ],
            [
              { t: 'listening on ', c: 'dim' },
              { t: 'http://localhost:8080', c: 'url' },
            ],
            [
              { t: '$ ', c: 'prompt' },
              { t: 'curl', c: 'cmd' },
              { t: ' -X ', c: 'flag' },
              { t: 'POST', c: 'flag' },
              { t: ' localhost:8080/vectors ', c: 'url' },
              { t: '\\', c: 'dim' },
            ],
            [
              { t: '    -F ', c: 'flag' },
              { t: '"file=@logo.png"', c: 'str' },
            ],
            [{ t: '{"svg": "<svg …>"}', c: 'dim' }],
          ]}
        />
      </Hero>

      {/* try it */}
      <section id="try" className="bg-base-200 py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-base-content text-3xl font-bold tracking-tight">
              Try it right here.
            </h2>
            <p className="text-base-content/70 mt-3 text-lg">
              The same Rust tracer, compiled to WebAssembly and running entirely
              in your browser. Drop a PNG, get editable SVG paths back, and open
              the result in the local SVG editor.
            </p>
          </div>
          <Converter />
          <p className="text-base-content/50 mt-6 text-center text-xs">
            The conversion runs entirely in your browser; no files are uploaded.
          </p>
        </div>
      </section>

      {/* features */}
      <Features
        title="A real tracer, not a wrapper."
        description="Every stage — quantize, segment, contour, simplify, fit — is implemented in Rust and shared by the CLI, the server, the MCP tools and this page."
        features={FEATURES}
      />

      {/* how it works */}
      <section id="how" className="bg-base-200 py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-base-content text-3xl font-bold tracking-tight">
              One linear pipeline.
            </h2>
            <p className="text-base-content/70 mt-3 text-lg">
              Each stage consumes the previous stage&apos;s type and knows
              nothing about how the next one renders. Deterministic by
              construction — no RNG, no hash-order dependence.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PIPELINE.map((stage, i) => (
              <span key={stage} className="flex items-center gap-2">
                <code
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                    stage === 'SVG'
                      ? 'bg-primary text-primary-content'
                      : 'border-base-300 text-base-content/80 border bg-white'
                  }`}>
                  {stage}
                </code>
                {i < PIPELINE.length - 1 && (
                  <span className="text-slate-300" aria-hidden>
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2">
            <div className="border-base-300 rounded-2xl border bg-white p-6">
              <div className="bg-primary/10 text-primary mb-3 flex h-11 w-11 items-center justify-center rounded-lg">
                <PiPuzzlePiece className="h-6 w-6" />
              </div>
              <h3 className="text-base-content mb-2 text-lg font-semibold">
                Debug artefacts
              </h3>
              <p className="text-base-content/70 text-sm">
                <code>--debug-dir</code> writes the quantized image, region map,
                fitted curves and intermediate SVG so you can see exactly which
                stage went wrong.
              </p>
            </div>
            <div className="border-base-300 rounded-2xl border bg-white p-6">
              <div className="bg-primary/10 text-primary mb-3 flex h-11 w-11 items-center justify-center rounded-lg">
                <PiCpu className="h-6 w-6" />
              </div>
              <h3 className="text-base-content mb-2 text-lg font-semibold">
                Measured accuracy
              </h3>
              <p className="text-base-content/70 text-sm">
                The optional eval harness rasterizes the emitted SVG and scores
                it against the source — MAE, PSNR, SSIM, edge agreement — so
                quality claims are numbers, not vibes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* install */}
      <section id="install" className="py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-base-content text-3xl font-bold tracking-tight">
              Up and running in under a minute.
            </h2>
            <p className="text-base-content/70 mt-3 text-lg">
              Prebuilt binaries on the{' '}
              <a
                href={RELEASES}
                target="_blank"
                rel="noreferrer"
                className="text-primary">
                releases page
              </a>
              , or build from source with Cargo.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Terminal
              lines={[
                [
                  { t: '$ ', c: 'prompt' },
                  { t: 'curl', c: 'cmd' },
                  { t: ' -fsSL ', c: 'flag' },
                  {
                    t: INSTALL_SH,
                    c: 'url',
                  },
                  { t: ' | bash', c: 'dim' },
                ],
                [
                  { t: 'installed vectors to ', c: 'dim' },
                  { t: '~/.local/bin/vectors', c: 'url' },
                ],
                [
                  { t: '$ ', c: 'prompt' },
                  { t: 'vectors', c: 'cmd' },
                  { t: ' logo.png logo.svg', c: 'dim' },
                ],
                [{ t: 'wrote logo.svg', c: 'dim' }],
              ]}
            />
            <Terminal
              lines={[
                [
                  { t: '$ ', c: 'prompt' },
                  { t: 'git', c: 'cmd' },
                  {
                    t: ' clone https://github.com/hieudoanm/open.vectors',
                    c: 'url',
                  },
                ],
                [
                  { t: '$ ', c: 'prompt' },
                  { t: 'cd', c: 'cmd' },
                  { t: ' vectors/crates', c: 'dim' },
                ],
                [
                  { t: '$ ', c: 'prompt' },
                  { t: 'cargo', c: 'cmd' },
                  { t: ' build ', c: 'dim' },
                  { t: '--release', c: 'flag' },
                  { t: ' -p ', c: 'dim' },
                  { t: 'vectors-cli', c: 'flag' },
                ],
                [
                  { t: '$ ', c: 'prompt' },
                  { t: './target/release/vectors', c: 'cmd' },
                  { t: ' --help', c: 'flag' },
                ],
                [
                  {
                    t: 'Convert raster images (PNG, JPG) into SVG vector paths',
                    c: 'dim',
                  },
                ],
              ]}
            />
          </div>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {EXTENSIONS.map((ext) => (
              <div
                key={ext.title}
                className="border-base-300 flex flex-col rounded-2xl border bg-white p-5">
                <h3 className="text-base-content text-base font-semibold">
                  {ext.title}
                </h3>
                <p className="text-base-content/70 mt-1 flex-1 text-sm">
                  {ext.body}
                </p>
                <a
                  href={ext.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary mt-3 text-sm font-medium">
                  {ext.label} →
                </a>
              </div>
            ))}
          </div>
          <p className="text-base-content/70 mt-8 text-center text-sm">
            The install script also takes <code>--firefox</code>,{' '}
            <code>--chrome</code>, <code>--vscode</code>, <code>--zed</code> and{' '}
            <code>--jetbrains</code> to fetch the extensions above. The CLI is
            also available as an HTTP API (<code>vectors serve</code>
            ), an MCP server (<code>vectors mcp serve</code>), and a Rust
            library —{' '}
            <a
              href={`${GITHUB}#cli`}
              target="_blank"
              rel="noreferrer"
              className="text-primary">
              full CLI reference in the README
            </a>
            .
          </p>
        </div>
      </section>

      <CTA
        title="Your next logo deserves real paths."
        description="Trace it in the browser above, or take the binary for your pipeline."
        primary={{ label: 'Download', href: '/downloads/' }}
        secondary={{ label: 'View Docs', href: '/docs/' }}
      />
    </main>
  </>
);

export default Home;
