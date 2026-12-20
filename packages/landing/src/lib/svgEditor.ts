export const EDITOR_ID_ATTR = 'data-vectors-editor-id';
export const SVG_EDITOR_IMPORT_KEY = 'vectors-editor-import';

export const DEFAULT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
  <rect data-vectors-editor-id="shape-1" x="70" y="70" width="220" height="150" rx="18" fill="#6366f1" opacity="0.9" />
  <circle data-vectors-editor-id="shape-2" cx="420" cy="145" r="78" fill="#f97316" opacity="0.88" />
  <path data-vectors-editor-id="shape-3" d="M 110 320 C 190 240, 290 390, 370 300 S 510 260, 550 340" fill="none" stroke="#111827" stroke-width="12" stroke-linecap="round" />
  <text data-vectors-editor-id="shape-4" x="320" y="380" text-anchor="middle" font-family="ui-monospace, monospace" font-size="28" fill="#111827">editable svg</text>
</svg>`;

export type ShapeKind =
  'rect' | 'circle' | 'ellipse' | 'line' | 'polygon' | 'path' | 'text';

export interface SvgParseResult {
  root: SVGSVGElement | null;
  error: string | null;
}

export interface ElementSummary {
  id: string;
  tag: string;
  label: string;
  hidden: boolean;
}

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

const EDITABLE_TAGS = new Set([
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'text',
  'image',
  'use',
  'g',
]);

const BLOCKED_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
]);

const unsafeUrl = (value: string): boolean => {
  const compact = value.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
  return (
    compact.startsWith('javascript:') ||
    compact.startsWith('vbscript:') ||
    (compact.startsWith('data:') && !compact.startsWith('data:image/'))
  );
};

const sanitizeElement = (element: Element): void => {
  for (const child of Array.from(element.children)) {
    if (BLOCKED_TAGS.has(child.tagName.toLowerCase())) {
      child.remove();
    } else {
      sanitizeElement(child);
    }
  }

  for (const attr of Array.from(element.attributes)) {
    const name = attr.name.toLowerCase();
    const value = attr.value;
    if (name.startsWith('on')) {
      element.removeAttribute(attr.name);
    } else if (
      (name === 'href' || name === 'xlink:href' || name === 'src') &&
      unsafeUrl(value)
    ) {
      element.removeAttribute(attr.name);
    } else if (
      name === 'style' &&
      /(?:expression\s*\(|javascript:|vbscript:)/i.test(value)
    ) {
      element.removeAttribute(attr.name);
    }
  }
};

export const formatNumber = (value: number): string => {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.abs(value) < 0.000001 ? 0 : value;
  return String(Number(rounded.toFixed(3)));
};

export const parseViewBox = (
  value: string | null
): [number, number, number, number] => {
  const parts = (value ?? '')
    .trim()
    .split(/[\s,]+/)
    .map((part) => Number(part));
  if (parts.length === 4 && parts.every((part) => Number.isFinite(part))) {
    return [parts[0], parts[1], parts[2], parts[3]];
  }
  return [0, 0, 640, 420];
};

export const translatedTransform = (
  baseTransform: string,
  dx: number,
  dy: number
): string => {
  const trimmed = baseTransform.trim();
  const leadingTranslate = trimmed.match(
    /^translate\(\s*([-+0-9.eE]+)(?:[\s,]+([-+0-9.eE]+))?\s*\)/
  );

  if (leadingTranslate) {
    const baseX = Number(leadingTranslate[1]);
    const baseY = Number(leadingTranslate[2] ?? 0);
    if (Number.isFinite(baseX) && Number.isFinite(baseY)) {
      const rest = trimmed.slice(leadingTranslate[0].length).trim();
      const translation = `translate(${formatNumber(baseX + dx)} ${formatNumber(
        baseY + dy
      )})`;
      return rest ? `${translation} ${rest}` : translation;
    }
  }

  const translation = `translate(${formatNumber(dx)} ${formatNumber(dy)})`;
  return trimmed ? `${translation} ${trimmed}` : translation;
};

export const isHexColor = (value: string): boolean =>
  /^#[0-9a-f]{6}$/i.test(value.trim());

const ensureVisualIds = (root: SVGSVGElement): void => {
  const seen = new Set<string>();
  let next = 1;

  const visit = (parent: Element): void => {
    for (const child of Array.from(parent.children)) {
      if (EDITABLE_TAGS.has(child.tagName.toLowerCase())) {
        let id = child.getAttribute(EDITOR_ID_ATTR) ?? '';
        if (!id || seen.has(id)) {
          do {
            id = `shape-${next}`;
            next += 1;
          } while (seen.has(id));
          child.setAttribute(EDITOR_ID_ATTR, id);
        }
        seen.add(id);
      }
      visit(child);
    }
  };

  visit(root);
};

export const parseSvg = (markup: string): SvgParseResult => {
  if (typeof DOMParser === 'undefined') return { root: null, error: null };

  const documentXml = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const parserError = documentXml.getElementsByTagName('parsererror')[0];
  if (parserError) {
    return {
      root: null,
      error:
        parserError.textContent?.split('\n').find((line) => line.trim()) ??
        'The SVG could not be parsed.',
    };
  }

  const root = documentXml.documentElement;
  if (!root || root.tagName.toLowerCase() !== 'svg') {
    return { root: null, error: 'The document root must be an <svg> element.' };
  }

  const svgRoot = root as unknown as SVGSVGElement;
  sanitizeElement(svgRoot);
  ensureVisualIds(svgRoot);
  return { root: svgRoot, error: null };
};

export const serializeSvg = (root: SVGSVGElement): string =>
  new XMLSerializer().serializeToString(root);

export const prepareSvgMarkup = (markup: string): string | null => {
  const parsed = parseSvg(markup);
  return parsed.root ? serializeSvg(parsed.root) : null;
};

export const stripEditorMetadata = (markup: string): string => {
  const parsed = parseSvg(markup);
  if (!parsed.root) return markup;
  parsed.root
    .querySelectorAll(`[${EDITOR_ID_ATTR}]`)
    .forEach((element) => element.removeAttribute(EDITOR_ID_ATTR));
  return serializeSvg(parsed.root);
};

export const findEditorElement = (
  root: SVGSVGElement,
  id: string
): Element | null => {
  for (const element of Array.from(
    root.querySelectorAll(`[${EDITOR_ID_ATTR}]`)
  )) {
    if (element.getAttribute(EDITOR_ID_ATTR) === id) return element;
  }
  return null;
};

export const getElementSummaries = (root: SVGSVGElement): ElementSummary[] => {
  const summaries: ElementSummary[] = [];

  const visit = (parent: Element): void => {
    for (const child of Array.from(parent.children)) {
      const tag = child.tagName.toLowerCase();
      const editorId = child.getAttribute(EDITOR_ID_ATTR);
      if (editorId && EDITABLE_TAGS.has(tag)) {
        const regularId = child.getAttribute('id');
        const text = tag === 'text' ? child.textContent?.trim() : '';
        summaries.push({
          id: editorId,
          tag,
          label:
            regularId || text || `${tag} ${editorId.replace('shape-', '')}`,
          hidden:
            child.getAttribute('display') === 'none' ||
            child.getAttribute('visibility') === 'hidden',
        });
      }
      visit(child);
    }
  };

  visit(root);
  return summaries;
};

const nextEditorId = (root: SVGSVGElement, kind: ShapeKind): string => {
  let index = 1;
  const existing = new Set(
    Array.from(root.querySelectorAll(`[${EDITOR_ID_ATTR}]`)).map((element) =>
      element.getAttribute(EDITOR_ID_ATTR)
    )
  );
  while (existing.has(`${kind}-${index}`)) index += 1;
  return `${kind}-${index}`;
};

const canvasBox = (root: SVGSVGElement): [number, number, number, number] => {
  const viewBox = root.getAttribute('viewBox');
  if (viewBox?.trim()) return parseViewBox(viewBox);
  const width = Number.parseFloat(root.getAttribute('width') ?? '');
  const height = Number.parseFloat(root.getAttribute('height') ?? '');
  return [
    0,
    0,
    Number.isFinite(width) && width > 0 ? width : 640,
    Number.isFinite(height) && height > 0 ? height : 420,
  ];
};

export const createShapeElement = (
  root: SVGSVGElement,
  kind: ShapeKind
): Element => {
  const [vx, vy, vw, vh] = canvasBox(root);
  const cx = vx + vw / 2;
  const cy = vy + vh / 2;
  const unit = Math.min(vw, vh);
  const element = root.ownerDocument.createElementNS(SVG_NAMESPACE, kind);
  element.setAttribute(EDITOR_ID_ATTR, nextEditorId(root, kind));

  if (kind === 'rect') {
    element.setAttribute('x', formatNumber(cx - vw * 0.15));
    element.setAttribute('y', formatNumber(cy - vh * 0.13));
    element.setAttribute('width', formatNumber(vw * 0.3));
    element.setAttribute('height', formatNumber(vh * 0.26));
    element.setAttribute('rx', formatNumber(unit * 0.025));
    element.setAttribute('fill', '#6366f1');
  } else if (kind === 'circle') {
    element.setAttribute('cx', formatNumber(cx));
    element.setAttribute('cy', formatNumber(cy));
    element.setAttribute('r', formatNumber(unit * 0.14));
    element.setAttribute('fill', '#f97316');
  } else if (kind === 'ellipse') {
    element.setAttribute('cx', formatNumber(cx));
    element.setAttribute('cy', formatNumber(cy));
    element.setAttribute('rx', formatNumber(vw * 0.18));
    element.setAttribute('ry', formatNumber(vh * 0.13));
    element.setAttribute('fill', '#14b8a6');
  } else if (kind === 'line') {
    element.setAttribute('x1', formatNumber(cx - vw * 0.18));
    element.setAttribute('y1', formatNumber(cy + vh * 0.14));
    element.setAttribute('x2', formatNumber(cx + vw * 0.18));
    element.setAttribute('y2', formatNumber(cy - vh * 0.14));
    element.setAttribute('stroke', '#111827');
    element.setAttribute(
      'stroke-width',
      formatNumber(Math.max(2, unit * 0.015))
    );
    element.setAttribute('stroke-linecap', 'round');
  } else if (kind === 'polygon') {
    const radius = unit * 0.16;
    const points = Array.from({ length: 5 }, (_, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
      return `${formatNumber(cx + Math.cos(angle) * radius)},${formatNumber(
        cy + Math.sin(angle) * radius
      )}`;
    }).join(' ');
    element.setAttribute('points', points);
    element.setAttribute('fill', '#eab308');
  } else if (kind === 'path') {
    element.setAttribute(
      'd',
      `M ${formatNumber(cx - vw * 0.2)} ${formatNumber(cy + vh * 0.12)} C ${formatNumber(
        cx - vw * 0.08
      )} ${formatNumber(cy - vh * 0.18)}, ${formatNumber(cx + vw * 0.08)} ${formatNumber(
        cy + vh * 0.18
      )}, ${formatNumber(cx + vw * 0.2)} ${formatNumber(cy - vh * 0.12)}`
    );
    element.setAttribute('fill', 'none');
    element.setAttribute('stroke', '#111827');
    element.setAttribute(
      'stroke-width',
      formatNumber(Math.max(2, unit * 0.015))
    );
    element.setAttribute('stroke-linecap', 'round');
  } else {
    element.setAttribute('x', formatNumber(cx));
    element.setAttribute('y', formatNumber(cy));
    element.setAttribute('text-anchor', 'middle');
    element.setAttribute('font-size', formatNumber(Math.max(18, unit * 0.08)));
    element.setAttribute('fill', '#111827');
    element.textContent = 'Text';
  }

  root.appendChild(element);
  return element;
};

export const duplicateEditorElement = (
  root: SVGSVGElement,
  element: Element
): Element | null => {
  const clone = element.cloneNode(true) as Element;
  const existingIds = new Set(
    Array.from(root.querySelectorAll('[id]')).map((item) =>
      item.getAttribute('id')
    )
  );
  const clonedElements = [clone, ...Array.from(clone.querySelectorAll('[id]'))];

  for (const item of clonedElements) {
    const id = item.getAttribute('id');
    if (!id) continue;
    let suffix = 1;
    let candidate = `${id}-copy`;
    while (existingIds.has(candidate)) {
      suffix += 1;
      candidate = `${id}-copy-${suffix}`;
    }
    item.setAttribute('id', candidate);
    existingIds.add(candidate);
  }

  clone.removeAttribute(EDITOR_ID_ATTR);
  clone
    .querySelectorAll(`[${EDITOR_ID_ATTR}]`)
    .forEach((child) => child.removeAttribute(EDITOR_ID_ATTR));
  element.parentNode?.insertBefore(clone, element.nextSibling);
  ensureVisualIds(root);
  return clone.getAttribute(EDITOR_ID_ATTR) ? clone : null;
};

export const moveElementInPaintOrder = (
  element: Element,
  direction: 'up' | 'down'
): boolean => {
  const parent = element.parentNode;
  if (!parent) return false;
  if (direction === 'up') {
    const next = element.nextElementSibling;
    if (!next) return false;
    parent.insertBefore(next, element);
    return true;
  }
  const previous = element.previousElementSibling;
  if (!previous) return false;
  parent.insertBefore(element, previous);
  return true;
};

export const setOptionalAttribute = (
  element: Element,
  name: string,
  value: string
): void => {
  if (value === '') element.removeAttribute(name);
  else element.setAttribute(name, value);
};
