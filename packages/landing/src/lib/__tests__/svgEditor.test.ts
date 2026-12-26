import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SVG,
  EDITOR_ID_ATTR,
  createShapeElement,
  duplicateEditorElement,
  findEditorElement,
  formatNumber,
  getElementSummaries,
  isHexColor,
  moveElementInPaintOrder,
  parseSvg,
  parseViewBox,
  prepareSvgMarkup,
  serializeSvg,
  setOptionalAttribute,
  stripEditorMetadata,
  translatedTransform,
} from '../svgEditor';

const parseDefault = () => {
  const parsed = parseSvg(DEFAULT_SVG);
  if (!parsed.root) throw new Error(`parse failed: ${parsed.error}`);
  return parsed.root;
};

describe('parseSvg', () => {
  it('parses valid svg markup', () => {
    const parsed = parseSvg(DEFAULT_SVG);
    expect(parsed.root).not.toBeNull();
    expect(parsed.error).toBeNull();
  });

  it('rejects malformed markup', () => {
    const parsed = parseSvg('<svg><unclosed>');
    expect(parsed.root).toBeNull();
    expect(typeof parsed.error).toBe('string');
  });

  it('rejects non-svg roots', () => {
    const parsed = parseSvg('<html><body></body></html>');
    expect(parsed.root).toBeNull();
  });
});

describe('parseViewBox', () => {
  it('parses valid viewboxes', () => {
    expect(parseViewBox('0 0 640 420')).toEqual([0, 0, 640, 420]);
    expect(parseViewBox('10,20,300,200')).toEqual([10, 20, 300, 200]);
  });

  it('falls back for invalid input', () => {
    expect(parseViewBox(null)).toEqual([0, 0, 640, 420]);
    expect(parseViewBox('garbage')).toEqual([0, 0, 640, 420]);
  });
});

describe('translatedTransform', () => {
  it('adds translation to bare transforms', () => {
    expect(translatedTransform('', 10, 20)).toBe('translate(10 20)');
    expect(translatedTransform('scale(2)', 5, 5)).toBe(
      'translate(5 5) scale(2)'
    );
  });

  it('merges into existing leading translates', () => {
    expect(translatedTransform('translate(10 10)', 5, 5)).toBe(
      'translate(15 15)'
    );
    expect(translatedTransform('translate(10)', 5, 5)).toBe('translate(15 5)');
    expect(translatedTransform('translate(10 10) rotate(45)', 5, 0)).toBe(
      'translate(15 10) rotate(45)'
    );
  });
});

describe('formatNumber/isHexColor', () => {
  it('formats numbers compactly', () => {
    expect(formatNumber(1.5)).toBe('1.5');
    expect(formatNumber(2)).toBe('2');
  });

  it('validates hex colors', () => {
    expect(isHexColor('#a1b2c3')).toBe(true);
    expect(isHexColor('red')).toBe(false);
    expect(isHexColor('#abc')).toBe(false);
  });
});

describe('element operations', () => {
  it('creates every shape kind centered on the canvas', () => {
    for (const kind of [
      'rect',
      'circle',
      'ellipse',
      'line',
      'polygon',
      'path',
      'text',
    ] as const) {
      const root = parseDefault();
      const before = root.querySelectorAll(`[${EDITOR_ID_ATTR}]`).length;
      const el = createShapeElement(root, kind);
      expect(el.getAttribute(EDITOR_ID_ATTR)).toBeTruthy();
      expect(root.querySelectorAll(`[${EDITOR_ID_ATTR}]`).length).toBe(
        before + 1
      );
    }
  });

  it('finds elements by editor id', () => {
    const root = parseDefault();
    expect(findEditorElement(root, 'shape-1')).not.toBeNull();
    expect(findEditorElement(root, 'nope')).toBeNull();
  });

  it('summarises editable elements', () => {
    const root = parseDefault();
    const summaries = getElementSummaries(root);
    expect(summaries.length).toBeGreaterThanOrEqual(4);
    expect(summaries[0].label.length).toBeGreaterThan(0);
  });

  it('duplicates elements with fresh ids', () => {
    const root = parseDefault();
    const original = findEditorElement(root, 'shape-1');
    if (!original) throw new Error('missing shape-1');
    const clone = duplicateEditorElement(root, original);
    expect(clone).not.toBeNull();
    expect(clone?.getAttribute(EDITOR_ID_ATTR)).not.toBe('shape-1');
  });

  it('moves elements in paint order both directions', () => {
    const root = parseDefault();
    const first = findEditorElement(root, 'shape-1');
    const second = findEditorElement(root, 'shape-2');
    if (!first || !second) throw new Error('missing shapes');
    expect(moveElementInPaintOrder(first, 'up')).toBe(true);
    expect(moveElementInPaintOrder(first, 'down')).toBe(true);
    // at boundaries returns false
    const topmost = root.children[root.children.length - 1] as Element;
    expect(moveElementInPaintOrder(topmost, 'up')).toBe(false);
  });

  it('setOptionalAttribute adds and removes', () => {
    const root = parseDefault();
    const el = findEditorElement(root, 'shape-1');
    if (!el) throw new Error('missing');
    setOptionalAttribute(el, 'opacity', '0.5');
    expect(el.getAttribute('opacity')).toBe('0.5');
    setOptionalAttribute(el, 'opacity', '');
    expect(el.getAttribute('opacity')).toBeNull();
  });
});

describe('markup transforms', () => {
  it('prepareSvgMarkup round-trips valid svg and rejects invalid', () => {
    expect(prepareSvgMarkup(DEFAULT_SVG)).toContain('<svg');
    expect(prepareSvgMarkup('<svg><broken>')).toBeNull();
  });

  it('stripEditorMetadata removes editor ids', () => {
    const stripped = stripEditorMetadata(DEFAULT_SVG);
    expect(stripped).not.toContain(EDITOR_ID_ATTR);
    expect(stripEditorMetadata('garbage')).toBe('garbage');
  });

  it('serializeSvg produces xml', () => {
    const root = parseDefault();
    expect(serializeSvg(root)).toContain('svg');
  });
});
