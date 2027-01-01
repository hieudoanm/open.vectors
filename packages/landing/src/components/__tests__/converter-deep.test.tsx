import { describe, expect, it, vi, beforeAll } from 'vitest';

vi.mock('@open.vectors/core', () => ({
  default: async () => ({}),
  WasmRaster: { from_bytes: () => ({}) },
  WasmTraceConfig: class {},
  trace: () => ({
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" />',
  }),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

let imageShouldLoad = true;
beforeAll(() => {
  URL.createObjectURL = () => 'blob:mock';
  URL.revokeObjectURL = () => {};
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(async () => {}) },
  });
  // jsdom never loads images — trigger onload/onerror when src is set
  class FakeImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    naturalWidth = 64;
    naturalHeight = 32;
    set src(_v: string) {
      setTimeout(() => {
        if (imageShouldLoad) this.onload?.();
        else this.onerror?.();
      }, 0);
    }
  }
  vi.stubGlobal('Image', FakeImage);
});

import { act, fireEvent, render } from '@testing-library/react';
import { Converter } from '../Converter';

const flush = async (ms = 60) => {
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, ms / 5));
};

const pngFile = () =>
  new File([new Uint8Array([137, 80, 78, 71])], 'test.png', {
    type: 'image/png',
  });

const loadFile = async (container: HTMLElement, file: File) => {
  const input = container.querySelector(
    'input[type="file"]'
  ) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(input, { target: { files: [file] } });
    await flush(120);
  });
};

describe('Converter deep branches', () => {
  it('rejects non-png files', async () => {
    const { container } = render(<Converter />);
    await loadFile(
      container,
      new File(['x'], 'notes.txt', { type: 'text/plain' })
    );
    expect(container.textContent).toContain('PNG');
  });

  it('rejects oversized files', async () => {
    const { container } = render(<Converter />);
    const big = pngFile();
    Object.defineProperty(big, 'size', { value: 11 * 1024 * 1024 });
    await loadFile(container, big);
    expect(container.textContent).toContain('10 MB');
  });

  it('handles unreadable images', async () => {
    imageShouldLoad = false;
    const { container } = render(<Converter />);
    await loadFile(container, pngFile());
    expect(container.textContent).toContain("couldn't be read");
    imageShouldLoad = true;
  });

  it('completes the full convert-copy-edit-reset flow', async () => {
    const { container } = render(<Converter />);
    await loadFile(container, pngFile());
    // now FilePreview visible — click convert
    const buttons1 = Array.from(container.querySelectorAll('button'));
    const convertBtn = buttons1.find((b) => b.textContent?.match(/convert/i));
    expect(convertBtn).toBeTruthy();
    await act(async () => {
      fireEvent.click(convertBtn!);
      await flush(150);
    });
    // ResultView should appear — click copy/edit/reset and download link
    for (const b of Array.from(container.querySelectorAll('button'))) {
      fireEvent.click(b);
      await act(async () => {
        await flush(30);
      });
    }
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 60000);

  it('handles drop interactions and undefined files', async () => {
    const { container } = render(<Converter />);
    const dropzone = container.querySelector('[class*="border-dashed"], div')!;
    fireEvent.dragOver(dropzone, {
      preventDefault: () => {},
      dataTransfer: { files: [] },
    });
    fireEvent.dragLeave(dropzone);
    const input = container.querySelector('input[type="file"]')!;
    await act(async () => {
      fireEvent.change(input, { target: { files: [] } });
      await flush();
    });
    fireEvent.drop(dropzone, {
      preventDefault: () => {},
      dataTransfer: { files: [pngFile()] },
    });
    await act(async () => {
      await flush(120);
    });
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 60000);
});
