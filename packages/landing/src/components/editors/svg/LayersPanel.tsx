import type { FC } from 'react';
import {
  PiArrowDown,
  PiArrowUp,
  PiCopySimple,
  PiEye,
  PiEyeSlash,
  PiTrash,
} from 'react-icons/pi';
import type { ElementSummary } from '@/lib/svgEditor';

interface LayersPanelProps {
  elements: ElementSummary[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onToggleVisibility: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onDelete: (id: string) => void;
}

const iconButton =
  'btn btn-ghost btn-xs btn-square text-base-content/55 hover:text-base-content';

const LayersPanel: FC<LayersPanelProps> = ({
  elements,
  selectedId,
  onSelect,
  onToggleVisibility,
  onDuplicate,
  onMove,
  onDelete,
}) => {
  const ordered = [...elements].reverse();

  return (
    <aside className="border-base-content/10 bg-base-100 rounded-2xl border p-3">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-sm font-bold">Layers</h2>
        <span className="text-base-content/45 text-xs">{elements.length}</span>
      </div>
      {ordered.length === 0 ? (
        <p className="text-base-content/55 px-1 py-8 text-center text-sm">
          No editable shapes yet.
        </p>
      ) : (
        <ul className="space-y-1">
          {ordered.map((element) => {
            const selected = element.id === selectedId;
            return (
              <li
                key={element.id}
                className={`group rounded-xl border transition-colors ${
                  selected
                    ? 'border-primary bg-primary/10'
                    : 'hover:bg-base-200 border-transparent'
                }`}>
                <div className="flex items-center gap-1 px-1 py-1">
                  <button
                    type="button"
                    onClick={() => onSelect(element.id)}
                    className="min-w-0 flex-1 rounded-lg px-2 py-1.5 text-left">
                    <span className="block truncate text-sm font-semibold">
                      {element.label}
                    </span>
                    <span className="text-base-content/45 block text-xs">
                      {element.tag}
                    </span>
                  </button>
                  <button
                    type="button"
                    title={element.hidden ? 'Show layer' : 'Hide layer'}
                    aria-label={element.hidden ? 'Show layer' : 'Hide layer'}
                    onClick={() => onToggleVisibility(element.id)}
                    className={iconButton}>
                    {element.hidden ? (
                      <PiEyeSlash className="h-3.5 w-3.5" />
                    ) : (
                      <PiEye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Duplicate layer"
                    aria-label="Duplicate layer"
                    onClick={() => onDuplicate(element.id)}
                    className={iconButton}>
                    <PiCopySimple className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Move layer up"
                    aria-label="Move layer up"
                    onClick={() => onMove(element.id, 'up')}
                    className={iconButton}>
                    <PiArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Move layer down"
                    aria-label="Move layer down"
                    onClick={() => onMove(element.id, 'down')}
                    className={iconButton}>
                    <PiArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Delete layer"
                    aria-label="Delete layer"
                    onClick={() => onDelete(element.id)}
                    className={`${iconButton} hover:text-error`}>
                    <PiTrash className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {selectedId && (
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="btn btn-ghost btn-sm mt-3 w-full">
          Select canvas
        </button>
      )}
    </aside>
  );
};

export default LayersPanel;
