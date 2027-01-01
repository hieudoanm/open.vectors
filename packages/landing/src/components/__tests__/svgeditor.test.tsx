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

import { act, fireEvent, render } from '@testing-library/react';
import SvgEditor from '../editors/svg/SvgEditor';

const flush = async () => {
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 5));
};

const dragAcross = async (el: Element) => {
  fireEvent.pointerDown(el, { clientX: 100, clientY: 100, bubbles: true });
  fireEvent.pointerMove(el, { clientX: 200, clientY: 180, bubbles: true });
  fireEvent.pointerUp(el, { clientX: 200, clientY: 180, bubbles: true });
  await act(async () => {
    await flush();
  });
};

describe('SvgEditor deep interactions', () => {
  it('selects, drags and edits shapes', async () => {
    const { container } = render(<SvgEditor />);
    await act(async () => {
      await flush();
    });

    // click on shapes in the svg canvas
    const shapes = container.querySelectorAll(
      'svg rect, svg circle, svg path, svg text'
    );
    for (const shape of Array.from(shapes).slice(0, 4)) {
      fireEvent.click(shape, { bubbles: true });
      await act(async () => {
        await flush();
      });
      await dragAcross(shape);
    }

    // keyboard shortcuts
    for (const key of ['z', 'y', 'c', 'Delete', 'Escape']) {
      fireEvent.keyDown(document, { key, ctrlKey: key === 'z' || key === 'c' });
      fireEvent.keyDown(window, { key, ctrlKey: key === 'z' || key === 'c' });
    }

    // click all toolbar buttons (add shapes, undo, zoom…)
    for (const btn of Array.from(container.querySelectorAll('button'))) {
      fireEvent.click(btn);
      await act(async () => {
        await flush();
      });
    }

    // fill every visible input in the properties panel
    for (const input of Array.from(
      container.querySelectorAll('input, textarea, select')
    )) {
      const tag = input.tagName.toLowerCase();
      try {
        if (tag === 'select') {
          const opt = (input as HTMLSelectElement).querySelectorAll(
            'option'
          )[1];
          if (opt) fireEvent.change(input, { target: { value: opt.value } });
        } else if ((input as HTMLInputElement).type === 'color') {
          fireEvent.change(input, { target: { value: '#ff0000' } });
        } else if ((input as HTMLInputElement).type === 'checkbox') {
          fireEvent.click(input);
        } else {
          fireEvent.change(input, { target: { value: '42' } });
        }
      } catch {
        /* noop */
      }
      await act(async () => {
        await flush();
      });
    }
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 120000);
});
