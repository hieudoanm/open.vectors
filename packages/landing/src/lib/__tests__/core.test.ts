import { beforeEach, describe, expect, it, vi } from 'vitest';

const traceResult = { svg: '<svg xmlns="http://www.w3.org/2000/svg" />' };
let traceThrows = false;

vi.mock('@open.vectors/core', () => ({
  default: async () => ({}),
  WasmRaster: { from_bytes: () => ({}) },
  WasmTraceConfig: class {},
  trace: () => {
    if (traceThrows) throw new Error('wasm boom');
    return traceResult;
  },
}));

if (typeof URL.createObjectURL !== 'function' || true) {
  URL.createObjectURL = () => 'blob:mock';
  URL.revokeObjectURL = () => {};
}

import { convertPngToSvgContent, downloadSvg, filterPngFiles } from '../core';

const pngFile = (name = 'x.png') =>
  new File([new Uint8Array([1, 2, 3])], name, { type: 'image/png' });

describe('core conversions', () => {
  beforeEach(() => {
    traceThrows = false;
  });

  it('filters image files by type and extension', () => {
    expect(
      filterPngFiles([pngFile(), new File([''], 'notes.txt')])
    ).toHaveLength(1);
    expect(filterPngFiles([new File([''], 'photo.JPEG')])).toHaveLength(1);
    expect(filterPngFiles([new File([''], 'photo.jpg')])).toHaveLength(1);
  });

  it('converts via wasm trace on the happy path', async () => {
    const svg = await convertPngToSvgContent(pngFile());
    expect(svg).toContain('<svg');
  });

  it('falls back to embedded image when tracing fails', async () => {
    traceThrows = true;
    // FileReader works in jsdom; Image loading must be simulated
    const originalImage = globalThis.Image;
    class FakeImage {
      width = 64;
      height = 48;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_v: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    globalThis.Image = FakeImage as never;
    const svg = await convertPngToSvgContent(pngFile('photo.png'));
    expect(svg).toContain('<image');
    expect(svg).toContain('width="64"');
    globalThis.Image = originalImage;
  });

  it('downloadSvg clicks a temporary anchor', async () => {
    const click = vi.fn();
    const original = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
      const el = original(tag);
      if (tag === 'a') el.click = click;
      return el;
    }) as never);
    await downloadSvg('<svg/>', 'x.png');
    expect(click).toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
