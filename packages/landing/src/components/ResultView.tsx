import Image from 'next/image';
import type { FC } from 'react';

export interface ResultViewProps {
  dataUrl: string;
  blobUrl: string;
  originalSize: number;
  svgSize: number;
  svg: string;
  onCopy: () => void;
  onEdit: () => void;
  onReset: () => void;
}

const fmt = (b: number) =>
  b < 1024
    ? `${b} B`
    : b < 1048576
      ? `${(b / 1024).toFixed(1)} KB`
      : `${(b / 1048576).toFixed(2)} MB`;

export const ResultView: FC<ResultViewProps> = ({
  dataUrl,
  blobUrl,
  originalSize,
  svgSize,
  svg,
  onCopy,
  onEdit,
  onReset,
}) => (
  <section className="mt-6 space-y-5">
    <div className="grid gap-4 sm:grid-cols-2">
      <figure className="border-base-300 rounded-2xl border bg-white p-4">
        <figcaption className="mb-2 flex items-center justify-between text-sm font-medium">
          Original PNG
          <span className="text-base-content/60 text-xs font-normal">
            {fmt(originalSize)}
          </span>
        </figcaption>
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-[repeating-conic-gradient(#e5e7eb_0%_25%,transparent_0%_50%)] [background-size:16px_16px]">
          <Image
            src={dataUrl}
            alt="Original PNG"
            fill
            unoptimized
            sizes="(min-width: 640px) 50vw, 100vw"
            className="object-contain"
          />
        </div>
      </figure>
      <figure className="border-base-300 rounded-2xl border bg-white p-4">
        <figcaption className="mb-2 flex items-center justify-between text-sm font-medium">
          Result SVG
          <span className="text-base-content/60 text-xs font-normal">
            {fmt(svgSize)}
          </span>
        </figcaption>
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-[repeating-conic-gradient(#e5e7eb_0%_25%,transparent_0%_50%)] [background-size:16px_16px]">
          <Image
            src={blobUrl}
            alt="Converted SVG"
            fill
            unoptimized
            sizes="(min-width: 640px) 50vw, 100vw"
            className="object-contain"
          />
        </div>
      </figure>
    </div>
    <div className="border-base-300 rounded-2xl border bg-white p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">SVG code</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onCopy}
            className="bg-base-200 hover:bg-base-300 rounded-lg px-3 py-1.5 text-sm font-medium">
            Copy
          </button>
          <button
            onClick={onEdit}
            className="bg-primary text-primary-content hover:bg-primary/90 rounded-lg px-3 py-1.5 text-sm font-medium">
            Open in editor
          </button>
        </div>
      </div>
      <textarea
        readOnly
        rows={6}
        value={svg}
        className="border-base-300 bg-base-200 text-base-content/80 w-full resize-y rounded-lg border p-3 font-mono text-xs"
      />
    </div>
    <button
      onClick={onReset}
      className="border-base-300 hover:bg-base-200 w-full rounded-xl border px-5 py-3 font-semibold">
      Convert another file
    </button>
  </section>
);
