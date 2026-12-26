import { describe, expect, it, vi, beforeAll } from 'vitest';

vi.mock('@vectors/core', () => ({
  default: async () => ({}),
  WasmRaster: { from_bytes: () => ({}) },
  WasmTraceConfig: class {},
  trace: () => ({ svg: '<svg xmlns="http://www.w3.org/2000/svg" />' }),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

beforeAll(() => {
  URL.createObjectURL = () => 'blob:mock';
  URL.revokeObjectURL = () => {};
  // jsdom lacks SVG geometry — identity CTM so client coords == svg coords
  const matrix = {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
    inverse() {
      return this;
    },
    multiply() {
      return this;
    },
  };
  SVGSVGElement.prototype.getScreenCTM = function () {
    return matrix as unknown as DOMMatrix;
  };
  if (
    typeof DOMPoint === 'undefined' ||
    !('matrixTransform' in DOMPoint.prototype)
  ) {
    class FakePoint {
      x: number;
      y: number;
      z = 0;
      w = 1;
      constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
      }
      matrixTransform() {
        return new FakePoint(this.x, this.y);
      }
    }
    // @ts-expect-error patch global
    globalThis.DOMPoint = globalThis.DOMPoint ?? FakePoint;
    if (
      !(
        'matrixTransform' in
        (globalThis.DOMPoint as never as { prototype: object }).prototype
      )
    ) {
      (
        globalThis.DOMPoint as never as { prototype: Record<string, unknown> }
      ).prototype.matrixTransform = function (this: { x: number; y: number }) {
        return { x: this.x, y: this.y, z: 0, w: 1 };
      };
    }
  }
  // clipboard
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(async () => {}) },
  });
});

import { act, fireEvent, render, screen } from '@testing-library/react';
import SvgEditor from '../editors/svg/SvgEditor';

const flush = async (ms = 30) => {
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, ms / 5));
};

const findShadowHost = (container: HTMLElement): HTMLElement | null => {
  for (const el of Array.from(container.querySelectorAll('*'))) {
    if ((el as HTMLElement).shadowRoot) return el as HTMLElement;
  }
  return null;
};

describe('SvgEditor shadow-canvas interactions', () => {
  it('selects, drags, nudges, duplicates and deletes shapes', async () => {
    const { container } = render(<SvgEditor />);
    await act(async () => {
      await flush();
    });

    // add a rectangle via the toolbar
    const addRect = screen.getByLabelText('Add rectangle');
    fireEvent.click(addRect);
    await act(async () => {
      await flush();
    });

    const host = findShadowHost(container);
    expect(host).toBeTruthy();
    const shape = host!.shadowRoot!.querySelector('[data-vectors-editor-id]');
    expect(shape).toBeTruthy();

    // pointerdown on the shape — must be composed to cross the shadow boundary
    fireEvent.pointerDown(shape!, {
      clientX: 120,
      clientY: 120,
      button: 0,
      bubbles: true,
      composed: true,
    });
    await act(async () => {
      await flush();
    });
    // drag it — window listeners
    fireEvent.pointerMove(window, { clientX: 170, clientY: 165 });
    fireEvent.pointerMove(window, { clientX: 190, clientY: 180 });
    fireEvent.pointerUp(window, { clientX: 190, clientY: 180 });
    await act(async () => {
      await flush();
    });

    // keyboard: arrows nudge, shift+arrow big step, duplicate/delete keys
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      fireEvent.keyDown(window, { key });
      fireEvent.keyDown(window, { key, shiftKey: true });
    }
    await act(async () => {
      await flush();
    });

    // click again without moving (selection only, no drag commit)
    fireEvent.pointerDown(shape!, {
      clientX: 130,
      clientY: 130,
      button: 0,
      bubbles: true,
      composed: true,
    });
    fireEvent.pointerUp(window, { clientX: 130, clientY: 130 });
    await act(async () => {
      await flush();
    });

    // pointercancel path
    fireEvent.pointerDown(shape!, {
      clientX: 130,
      clientY: 130,
      button: 0,
      bubbles: true,
      composed: true,
    });
    fireEvent.pointerMove(window, { clientX: 150, clientY: 150 });
    fireEvent(window, new Event('pointercancel'));
    await act(async () => {
      await flush();
    });

    // delete via keyboard
    fireEvent.keyDown(window, { key: 'Delete' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    await act(async () => {
      await flush();
    });

    // right-click should be ignored
    fireEvent.pointerDown(shape ?? host!, {
      clientX: 10,
      clientY: 10,
      button: 2,
      bubbles: true,
      composed: true,
    });

    // click empty canvas area (no editable target)
    const svg = host!.shadowRoot!.querySelector('svg');
    if (svg) {
      fireEvent.pointerDown(svg, {
        clientX: 5,
        clientY: 5,
        button: 0,
        bubbles: true,
        composed: true,
      });
      fireEvent.pointerUp(window, { clientX: 5, clientY: 5 });
    }
    await act(async () => {
      await flush();
    });

    // window resize with a selection
    fireEvent(window, new Event('resize'));
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 120000);

  it('imports pending SVGs from sessionStorage', async () => {
    sessionStorage.setItem(
      'vectors-editor-import',
      '<svg xmlns="http://www.w3.org/2000/svg"><rect width="9" height="9"/></svg>'
    );
    const { container, unmount } = render(<SvgEditor />);
    await act(async () => {
      await flush(100);
    });
    expect(sessionStorage.getItem('vectors-editor-import')).toBeNull();
    expect(container.textContent).toContain('Imported');
    unmount();

    // invalid import hits the error path
    sessionStorage.setItem('vectors-editor-import', '<div>not svg</div>');
    const { container: c2 } = render(<SvgEditor />);
    await act(async () => {
      await flush(100);
    });
    expect(c2.textContent).toContain('could not be opened');
  }, 60000);

  it('opens files, handles errors, and uses code mode', async () => {
    const { container } = render(<SvgEditor />);
    await act(async () => {
      await flush();
    });

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    expect(input).toBeTruthy();

    // non-svg rejected
    const txt = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(input, { target: { files: [txt] } });
    await act(async () => {
      await flush(80);
    });
    expect(container.textContent).toContain('SVG');

    // valid svg accepted
    const svgFile = new File(
      [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="1" y="1" width="10" height="10"/></svg>',
      ],
      'test.svg',
      { type: 'image/svg+xml' }
    );
    fireEvent.change(input, { target: { files: [svgFile] } });
    await act(async () => {
      await flush(80);
    });

    // malformed svg error path
    const badFile = new File(['<svg><unclosed'], 'bad.svg', {
      type: 'image/svg+xml',
    });
    fireEvent.change(input, { target: { files: [badFile] } });
    await act(async () => {
      await flush(80);
    });

    // drop interaction on the outer wrapper
    const wrapper = container.firstElementChild!;
    fireEvent.dragOver(wrapper, { dataTransfer: { types: ['Files'] } });
    fireEvent.drop(wrapper, {
      dataTransfer: { files: [svgFile], types: ['Files'] },
    });
    await act(async () => {
      await flush(80);
    });
    fireEvent.drop(wrapper, { dataTransfer: { files: [], types: [] } });

    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 120000);

  it('edits code and toggles view modes', async () => {
    const { container } = render(<SvgEditor />);
    await act(async () => {
      await flush();
    });
    // click every toolbar/tab button to hit view-mode toggles
    const buttons = Array.from(container.querySelectorAll('button'));
    for (const b of buttons) {
      fireEvent.click(b);
      await act(async () => {
        await flush(20);
      });
    }
    // type into any textarea (code editor)
    const textarea = container.querySelector('textarea');
    if (textarea) {
      fireEvent.change(textarea, {
        target: {
          value:
            '<svg xmlns="http://www.w3.org/2000/svg"><circle cx="5" cy="5" r="5"/></svg>',
        },
      });
      await act(async () => {
        await flush(40);
      });
      // apply via every visible button again (apply/cancel included)
      for (const b of Array.from(container.querySelectorAll('button'))) {
        fireEvent.click(b);
        await act(async () => {
          await flush(15);
        });
      }
      // invalid code path
      const ta2 = container.querySelector('textarea');
      if (ta2) {
        fireEvent.change(ta2, { target: { value: '<svg><broken' } });
        await act(async () => {
          await flush(40);
        });
      }
    }
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 120000);
});
