import { describe, expect, it } from 'vitest';
import {
  EDITOR_ID_ATTR,
  createShapeElement,
  duplicateEditorElement,
  formatNumber,
  getElementSummaries,
  moveElementInPaintOrder,
  parseSvg,
  parseViewBox,
  prepareSvgMarkup,
  serializeSvg,
  setOptionalAttribute,
  stripEditorMetadata,
  translatedTransform,
} from '../svgEditor';

const parse = (markup: string) => {
  const r = parseSvg(markup);
  if (!r.root) throw new Error('parse failed');
  return r.root;
};

describe('formatNumber', () => {
  it('handles non-finite and tiny values', () => {
    expect(formatNumber(Number.NaN)).toBe('0');
    expect(formatNumber(Infinity)).toBe('0');
    expect(formatNumber(0.00000001)).toBe('0');
    expect(formatNumber(-0.00000001)).toBe('0');
    expect(formatNumber(1.5)).toBe('1.5');
  });
});

describe('parseViewBox', () => {
  it('parses valid values and falls back on invalid ones', () => {
    expect(parseViewBox('0 0 100 200')).toEqual([0, 0, 100, 200]);
    expect(parseViewBox('1,2,3,4')).toEqual([1, 2, 3, 4]);
    expect(parseViewBox(null)).toEqual([0, 0, 640, 420]);
    expect(parseViewBox('bad')).toEqual([0, 0, 640, 420]);
    expect(parseViewBox('1 2 3')).toEqual([0, 0, 640, 420]);
    expect(parseViewBox('1 2 x 4')).toEqual([0, 0, 640, 420]);
  });
});

describe('translatedTransform', () => {
  it('composes with existing translate', () => {
    expect(translatedTransform('translate(10 20)', 5, 5)).toBe(
      'translate(15 25)'
    );
    expect(translatedTransform('translate(10,20) scale(2)', 1, 1)).toBe(
      'translate(11 21) scale(2)'
    );
    expect(translatedTransform('translate(5)', 1, 2)).toBe('translate(6 2)');
  });
  it('prepends when no leading translate', () => {
    expect(translatedTransform('', 3, 4)).toBe('translate(3 4)');
    expect(translatedTransform('rotate(45)', 1, 0)).toBe(
      'translate(1 0) rotate(45)'
    );
    expect(translatedTransform('translate(abc)', 1, 1)).toContain(
      'translate(1 1)'
    );
  });
});

describe('sanitization via prepareSvgMarkup', () => {
  it('removes blocked tags and dangerous attributes', () => {
    const dirty = `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect x="1" onclick="evil()" width="2" height="2"/><a href="javascript:evil()"><circle cx="1" cy="1" r="1"/></a><foreignObject><div>x</div></foreignObject><text style="fill:expression(x)">t</text></svg>`;
    const clean = prepareSvgMarkup(dirty);
    expect(clean).toBeTruthy();
    expect(clean).not.toContain('script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('foreignObject');
    expect(clean).not.toContain('expression');
  });

  it('keeps safe data-image urls', () => {
    const ok = `<svg xmlns="http://www.w3.org/2000/svg"><image href="data:image/png;base64,xx"/></svg>`;
    const clean = prepareSvgMarkup(ok);
    expect(clean).toContain('data:image/png');
  });

  it('returns null for non-svg markup', () => {
    expect(prepareSvgMarkup('<div>not svg</div>')).toBeNull();
    expect(prepareSvgMarkup('plain text')).toBeNull();
  });

  it('strips vbscript and non-image data urls', () => {
    const dirty = `<svg xmlns="http://www.w3.org/2000/svg"><a href="vbscript:x"><rect width="1" height="1"/></a><image href="data:text/html;base64,x"/></svg>`;
    const clean = prepareSvgMarkup(dirty)!;
    expect(clean).not.toContain('vbscript');
    expect(clean).not.toContain('data:text/html');
  });
});

describe('createShapeElement for all kinds', () => {
  it('creates every shape kind', () => {
    const root = parse(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"></svg>'
    );
    const kinds = [
      'rect',
      'circle',
      'ellipse',
      'line',
      'path',
      'polygon',
      'text',
    ] as const;
    for (const kind of kinds) {
      const before = root.querySelectorAll(`[${EDITOR_ID_ATTR}]`).length;
      createShapeElement(root, kind as never);
      expect(root.querySelectorAll(`[${EDITOR_ID_ATTR}]`).length).toBe(
        before + 1
      );
    }
    // second rect gets incremented id
    const again = createShapeElement(root, 'rect' as never);
    expect(again.getAttribute(EDITOR_ID_ATTR)).toBe('rect-2');
  });

  it('uses width/height fallback when no viewBox', () => {
    const root = parse(
      '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50"></svg>'
    );
    createShapeElement(root, 'rect' as never);
    expect(root.innerHTML).toContain('rect');
    const root2 = parse('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    createShapeElement(root2, 'circle' as never);
    expect(root2.innerHTML).toContain('circle');
  });
});

describe('duplicateEditorElement and paint order', () => {
  it('duplicates and reorders elements', () => {
    const root = parse('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const rect = createShapeElement(root, 'rect' as never);
    const clone = duplicateEditorElement(root, rect);
    expect(clone).toBeTruthy();
    expect(clone!.getAttribute(EDITOR_ID_ATTR)).not.toBe(
      rect.getAttribute(EDITOR_ID_ATTR)
    );

    const id = rect.getAttribute(EDITOR_ID_ATTR)!;
    for (const dir of ['up', 'down', 'top', 'bottom'] as const) {
      moveElementInPaintOrder(root, id, dir);
    }
    expect(serializeSvg(root)).toContain('rect');
  });

  it('handles missing elements gracefully', () => {
    const root = parse('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const orphan = root.ownerDocument.createElement('rect');
    expect(duplicateEditorElement(root, orphan as never)).toBeNull();
    expect(moveElementInPaintOrder(root, 'missing', 'up')).toBe(false);
  });
});

describe('setOptionalAttribute and stripEditorMetadata', () => {
  it('sets and removes attributes', () => {
    const root = parse('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    setOptionalAttribute(root, 'width', '100');
    expect(root.getAttribute('width')).toBe('100');
    setOptionalAttribute(root, 'width', '');
    expect(root.getAttribute('width')).toBeNull();
  });

  it('strips editor ids from markup', () => {
    const root = parse('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    createShapeElement(root, 'rect' as never);
    const stripped = stripEditorMetadata(serializeSvg(root));
    expect(stripped).not.toContain(EDITOR_ID_ATTR);
  });
});

describe('getElementSummaries labels', () => {
  it('labels by id, text content or fallback and detects hidden', () => {
    const root = parse(
      `<svg xmlns="http://www.w3.org/2000/svg"><rect ${EDITOR_ID_ATTR}="shape-1" id="named" width="1" height="1"/><text ${EDITOR_ID_ATTR}="shape-2">Hello</text><circle ${EDITOR_ID_ATTR}="shape-3" display="none" cx="1" cy="1" r="1"/><ellipse ${EDITOR_ID_ATTR}="shape-4" visibility="hidden" cx="1" cy="1" rx="1" ry="1"/><g><rect ${EDITOR_ID_ATTR}="shape-5" width="1" height="1"/></g></svg>`
    );
    const summaries = getElementSummaries(root);
    expect(summaries.length).toBe(6);
    expect(summaries[0].label).toBe('named');
    expect(summaries[1].label).toBe('Hello');
    expect(summaries[2].hidden).toBe(true);
    expect(summaries[3].hidden).toBe(true);
    expect(summaries.some((s) => s.label.includes('rect'))).toBe(true);
  });
});

describe('parseSvg error paths', () => {
  it('reports parse errors and non-svg roots', () => {
    expect(parseSvg('<svg><broken').root).toBeNull();
    expect(parseSvg('<div></div>').root).toBeNull();
    expect(parseSvg('').root).toBeNull();
  });
});
