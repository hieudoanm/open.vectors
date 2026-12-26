import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SectionHead from '../molecules/SectionHead';
import { FilePreview } from '../FilePreview';
import { ResultView } from '../ResultView';

const noop = () => {};

describe('SectionHead', () => {
  it('renders with all props', () => {
    const { container } = render(
      <SectionHead eyebrow="e" title="t" description="d" />
    );
    expect(container.textContent).toContain('t');
  });
  it('renders minimal props', () => {
    const { container } = render(<SectionHead title="only" />);
    expect(container.textContent).toContain('only');
  });
});

describe('FilePreview', () => {
  const base = {
    name: 'img.png',
    dataUrl: 'data:image/png;base64,x',
    dims: { w: 100, h: 100 },
    size: 2048,
    onRemove: noop,
    onConvert: noop,
  };
  it('renders small byte size', () => {
    const { container } = render(
      <FilePreview
        {...base}
        size={500}
        showProgress={false}
        progress={0}
        converting={false}
        hasSvg={false}
      />
    );
    expect(container.textContent).toContain('500 B');
  });
  it('renders KB and MB sizes', () => {
    const { container, rerender } = render(
      <FilePreview
        {...base}
        size={2048}
        showProgress
        progress={50}
        converting
        hasSvg
      />
    );
    expect(container.textContent).toContain('2.0 KB');
    rerender(
      <FilePreview
        {...base}
        size={3 * 1048576}
        showProgress={false}
        progress={0}
        converting={false}
        hasSvg={false}
      />
    );
    expect(container.textContent).toContain('3.00 MB');
  });
  it('fires callbacks', () => {
    const onRemove = vi.fn();
    const onConvert = vi.fn();
    const { container } = render(
      <FilePreview
        {...base}
        onRemove={onRemove}
        onConvert={onConvert}
        showProgress={false}
        progress={0}
        converting={false}
        hasSvg={false}
      />
    );
    for (const b of Array.from(container.querySelectorAll('button')))
      fireEvent.click(b);
    expect(
      onRemove.mock.calls.length + onConvert.mock.calls.length
    ).toBeGreaterThan(0);
  });
});

describe('ResultView', () => {
  const base = {
    dataUrl: 'data:image/png;base64,x',
    blobUrl: 'blob:http://x/y',
    originalSize: 2048,
    svgSize: 512,
    svg: '<svg></svg>',
    onCopy: noop,
    onEdit: noop,
    onReset: noop,
  };
  it('renders sizes and fires callbacks', () => {
    const onCopy = vi.fn();
    const onEdit = vi.fn();
    const onReset = vi.fn();
    const { container } = render(
      <ResultView {...base} onCopy={onCopy} onEdit={onEdit} onReset={onReset} />
    );
    expect(container.textContent).toContain('2.0 KB');
    for (const b of Array.from(container.querySelectorAll('button, a')))
      fireEvent.click(b);
    expect(
      onCopy.mock.calls.length +
        onEdit.mock.calls.length +
        onReset.mock.calls.length
    ).toBeGreaterThan(0);
  });
  it('formats tiny and huge sizes', () => {
    const { container, rerender } = render(
      <ResultView {...base} originalSize={10} svgSize={10} />
    );
    expect(container.textContent).toContain('10 B');
    rerender(
      <ResultView {...base} originalSize={5 * 1048576} svgSize={1048576 * 2} />
    );
    expect(container.textContent).toContain('5.00 MB');
  });
});
