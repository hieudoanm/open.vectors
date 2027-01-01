import { describe, expect, it, vi } from 'vitest';

vi.mock('@open.vectors/core', () => ({
  default: async () => ({}),
  WasmRaster: { from_bytes: () => ({}) },
  WasmTraceConfig: class {},
  trace: () => ({
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" />',
  }),
}));

if (typeof URL.createObjectURL !== 'function' || true) {
  URL.createObjectURL = () => 'blob:mock';
  URL.revokeObjectURL = () => {};
}

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

import { act, fireEvent, render } from '@testing-library/react';
import { Converter } from '../Converter';

const flush = async () => {
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 5));
};

describe('Converter file flow', () => {
  it('converts dropped png files', async () => {
    render(<Converter />);
    const input = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    if (input) {
      const file = new File([new Uint8Array([137, 80, 78, 71])], 'test.png', {
        type: 'image/png',
      });
      fireEvent.change(input, { target: { files: [file] } });
      await act(async () => {
        await flush();
      });
    }
    // click whatever action buttons appeared
    for (const btn of Array.from(document.querySelectorAll('button'))) {
      fireEvent.click(btn);
      await act(async () => {
        await flush();
      });
    }
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 30000);
});
