import type { FC } from 'react';
import { isHexColor } from '@/lib/svgEditor';

interface PropertiesPanelProps {
  root: SVGSVGElement | null;
  selected: Element | null;
  onCanvasAttribute: (name: string, value: string) => void;
  onElementAttribute: (name: string, value: string) => void;
  onTextContent: (value: string) => void;
}

const SHAPE_FIELDS: Record<string, string[]> = {
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
  circle: ['cx', 'cy', 'r'],
  ellipse: ['cx', 'cy', 'rx', 'ry'],
  line: ['x1', 'y1', 'x2', 'y2'],
  polyline: ['points'],
  polygon: ['points'],
  path: ['d'],
  text: ['x', 'y', 'font-size', 'font-family', 'text-anchor'],
  image: ['x', 'y', 'width', 'height', 'href'],
  use: ['x', 'y', 'width', 'height', 'href'],
  g: [],
};

const inputClass = 'input input-bordered input-sm w-full';
const labelClass = 'text-base-content/55 mb-1 block text-xs font-semibold';

const Field: FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}> = ({ label, value, onChange, multiline = false }) => (
  <label className="block">
    <span className={labelClass}>{label}</span>
    {multiline ? (
      <textarea
        value={value}
        rows={3}
        onChange={(event) => onChange(event.target.value)}
        className="textarea textarea-bordered w-full font-mono text-xs"
      />
    ) : (
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    )}
  </label>
);

const ColorField: FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <span className={labelClass}>{label}</span>
    <div className="flex gap-2">
      <input
        type="color"
        aria-label={`${label} color picker`}
        value={isHexColor(value) ? value : '#000000'}
        onChange={(event) => onChange(event.target.value)}
        className="border-base-content/15 h-9 w-10 shrink-0 cursor-pointer rounded-lg border bg-transparent p-1"
      />
      <input
        aria-label={`${label} value`}
        value={value}
        placeholder="none"
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </div>
  </div>
);

const PropertiesPanel: FC<PropertiesPanelProps> = ({
  root,
  selected,
  onCanvasAttribute,
  onElementAttribute,
  onTextContent,
}) => {
  if (!selected) {
    return (
      <section className="border-base-content/10 bg-base-100 rounded-2xl border p-4">
        <h2 className="mb-4 text-sm font-bold">Canvas</h2>
        <div className="space-y-3">
          <Field
            label="width"
            value={root?.getAttribute('width') ?? ''}
            onChange={(value) => onCanvasAttribute('width', value)}
          />
          <Field
            label="height"
            value={root?.getAttribute('height') ?? ''}
            onChange={(value) => onCanvasAttribute('height', value)}
          />
          <Field
            label="viewBox"
            value={root?.getAttribute('viewBox') ?? ''}
            onChange={(value) => onCanvasAttribute('viewBox', value)}
          />
          <p className="text-base-content/55 bg-base-200 rounded-xl px-3 py-2 text-xs leading-relaxed">
            Select a shape on the canvas or in Layers to edit its geometry,
            paint, opacity, transform, and text.
          </p>
        </div>
      </section>
    );
  }

  const tag = selected.tagName.toLowerCase();
  const fields = SHAPE_FIELDS[tag] ?? [];
  const opacity = selected.getAttribute('opacity') ?? '1';

  return (
    <section className="border-base-content/10 bg-base-100 rounded-2xl border p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-bold">Properties</h2>
        <span className="badge badge-sm font-mono">{tag}</span>
      </div>
      <div className="space-y-3">
        {fields.map((field) => (
          <Field
            key={field}
            label={field}
            value={selected.getAttribute(field) ?? ''}
            multiline={field === 'd' || field === 'points'}
            onChange={(value) => onElementAttribute(field, value)}
          />
        ))}

        {tag === 'text' && (
          <label className="block">
            <span className={labelClass}>text content</span>
            <textarea
              value={selected.textContent ?? ''}
              rows={2}
              onChange={(event) => onTextContent(event.target.value)}
              className="textarea textarea-bordered w-full text-sm"
            />
          </label>
        )}

        <div className="border-base-content/10 grid grid-cols-1 gap-3 border-t pt-3">
          <ColorField
            label="fill"
            value={selected.getAttribute('fill') ?? ''}
            onChange={(value) => onElementAttribute('fill', value)}
          />
          <ColorField
            label="stroke"
            value={selected.getAttribute('stroke') ?? ''}
            onChange={(value) => onElementAttribute('stroke', value)}
          />
          <Field
            label="stroke-width"
            value={selected.getAttribute('stroke-width') ?? ''}
            onChange={(value) => onElementAttribute('stroke-width', value)}
          />
          <label className="block">
            <span className={labelClass}>opacity · {opacity}</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={Number(opacity) || 0}
              onChange={(event) =>
                onElementAttribute('opacity', event.target.value)
              }
              className="range range-xs range-primary w-full"
            />
          </label>
          <Field
            label="transform"
            value={selected.getAttribute('transform') ?? ''}
            onChange={(value) => onElementAttribute('transform', value)}
          />
        </div>
      </div>
    </section>
  );
};

export default PropertiesPanel;
