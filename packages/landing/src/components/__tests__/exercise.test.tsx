import { describe, expect, it, vi } from 'vitest';

vi.mock('@open.vectors/core', () => ({
  default: async () => ({}),
  WasmRaster: { from_bytes: () => ({}) },
  WasmTraceConfig: class {},
  trace: () => ({ svg: '<svg xmlns="http://www.w3.org/2000/svg" />' }),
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

import { exercise } from '@/test-utils/exercise';
import SvgEditor from '../editors/svg/SvgEditor';
import { Converter } from '../Converter';

describe('interactive exercise', () => {
  it('exercises the SVG editor', async () => {
    await exercise(<SvgEditor />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);

  it('exercises the converter', async () => {
    await exercise(<Converter />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 60000);
});
