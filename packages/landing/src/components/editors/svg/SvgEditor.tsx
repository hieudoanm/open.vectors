'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { FC, PointerEvent as ReactPointerEvent } from 'react';
import type { IconType } from 'react-icons';
import {
  PiArrowClockwise,
  PiArrowCounterClockwise,
  PiBezierCurve,
  PiCircle,
  PiCopy,
  PiDownloadSimple,
  PiFilePlus,
  PiLineSegment,
  PiMagnifyingGlassMinus,
  PiMagnifyingGlassPlus,
  PiPolygon,
  PiSquare,
  PiTextT,
  PiUpload,
} from 'react-icons/pi';
import {
  DEFAULT_SVG,
  EDITOR_ID_ATTR,
  SVG_EDITOR_IMPORT_KEY,
  createShapeElement,
  duplicateEditorElement,
  findEditorElement,
  formatNumber,
  getElementSummaries,
  moveElementInPaintOrder,
  parseSvg,
  prepareSvgMarkup,
  serializeSvg,
  setOptionalAttribute,
  stripEditorMetadata,
  translatedTransform,
} from '@/lib/svgEditor';
import type { ShapeKind, SvgParseResult } from '@/lib/svgEditor';
import LayersPanel from '@/components/editors/svg/LayersPanel';
import PropertiesPanel from '@/components/editors/svg/PropertiesPanel';

interface DragSession {
  id: string;
  startX: number;
  startY: number;
  baseTransform: string;
  finalTransform: string;
  before: string;
  moved: boolean;
}

interface SelectionBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

const SHAPES: Array<{ kind: ShapeKind; label: string; icon: IconType }> = [
  { kind: 'rect', label: 'Add rectangle', icon: PiSquare },
  { kind: 'circle', label: 'Add circle', icon: PiCircle },
  { kind: 'ellipse', label: 'Add ellipse', icon: PiCircle },
  { kind: 'line', label: 'Add line', icon: PiLineSegment },
  { kind: 'polygon', label: 'Add polygon', icon: PiPolygon },
  { kind: 'path', label: 'Add path', icon: PiBezierCurve },
  { kind: 'text', label: 'Add text', icon: PiTextT },
];

const EMPTY_PARSE: SvgParseResult = { root: null, error: null };
const noopSubscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const renderShadowSvg = (host: HTMLDivElement, markup: string): void => {
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  shadow.innerHTML = markup
    ? `<style>:host{display:block}svg{display:block;width:100%;height:auto}</style>${markup}`
    : '';
};

const findRenderedElement = (
  host: HTMLDivElement | null,
  id: string
): Element | null => {
  const elements = host?.shadowRoot?.querySelectorAll(`[${EDITOR_ID_ATTR}]`);
  return (
    Array.from(elements ?? []).find(
      (element) => element.getAttribute(EDITOR_ID_ATTR) === id
    ) ?? null
  );
};

const SvgEditor: FC = () => {
  const mounted = useSyncExternalStore(
    noopSubscribe,
    clientSnapshot,
    serverSnapshot
  );
  const [present, setPresent] = useState(DEFAULT_SVG);
  const [past, setPast] = useState<string[]>([]);
  const [future, setFuture] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [codeDraft, setCodeDraft] = useState<string | null>(null);
  const [dragSession, setDragSession] = useState<DragSession | null>(null);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const shadowHostRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const historyBatchRef = useRef<{ scope: string; time: number } | null>(null);

  const flash = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(''), 1800);
  }, []);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const pending = sessionStorage.getItem(SVG_EDITOR_IMPORT_KEY);
        if (!pending) return;
        sessionStorage.removeItem(SVG_EDITOR_IMPORT_KEY);
        const prepared = prepareSvgMarkup(pending);
        if (prepared) {
          historyBatchRef.current = null;
          setPast([]);
          setFuture([]);
          setPresent(prepared);
          setSelectedId(null);
          setCodeDraft(null);
          flash('Imported SVG from the converter');
        } else {
          setError('The converted SVG could not be opened in the editor.');
        }
      } catch {
        // Storage can be unavailable in private browsing; the editor still works.
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [flash]);

  const parsed = useMemo(
    () => (mounted ? parseSvg(present) : EMPTY_PARSE),
    [mounted, present]
  );

  const elements = useMemo(
    () => (parsed.root ? getElementSummaries(parsed.root) : []),
    [parsed]
  );

  const selectedElement = useMemo(() => {
    if (!parsed.root || !selectedId) return null;
    return findEditorElement(parsed.root, selectedId);
  }, [parsed, selectedId]);

  const commit = useCallback(
    (next: string, before = present, batchScope?: string): boolean => {
      if (next === before) return false;
      const now = Date.now();
      const batch = batchScope ? historyBatchRef.current : null;
      const coalesce =
        !!batchScope && batch?.scope === batchScope && now - batch.time < 900;

      if (!coalesce) {
        setPast((items) => [...items.slice(-49), before]);
      }
      historyBatchRef.current = batchScope
        ? { scope: batchScope, time: now }
        : null;
      setFuture([]);
      setPresent(next);
      return true;
    },
    [present]
  );

  const mutateDocument = useCallback(
    (
      mutator: (root: SVGSVGElement) => void | false,
      batchScope?: string
    ): boolean => {
      const result = parseSvg(present);
      if (!result.root) {
        setError(result.error ?? 'The SVG could not be parsed.');
        return false;
      }
      if (mutator(result.root) === false) return false;
      const next = serializeSvg(result.root);
      setError('');
      return commit(next, present, batchScope);
    },
    [commit, present]
  );

  const mutateElement = useCallback(
    (
      id: string,
      mutator: (element: Element) => void,
      batchScope?: string
    ): boolean =>
      mutateDocument((root) => {
        const element = findEditorElement(root, id);
        if (!element) return false;
        mutator(element);
      }, batchScope),
    [mutateDocument]
  );

  const undo = useCallback(() => {
    if (past.length === 0) return;
    historyBatchRef.current = null;
    const previous = past[past.length - 1];
    setPast(past.slice(0, -1));
    setFuture([present, ...future]);
    setPresent(previous);
  }, [future, past, present]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    historyBatchRef.current = null;
    const [next, ...rest] = future;
    setFuture(rest);
    setPast([...past, present]);
    setPresent(next);
  }, [future, past, present]);

  const svgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = shadowHostRef.current?.shadowRoot?.querySelector('svg');
    if (!svg) return null;
    const matrix = svg.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  }, []);

  useEffect(() => {
    const host = shadowHostRef.current;
    if (!host || !mounted) return;
    renderShadowSvg(host, parsed.root ? present : '');
  }, [mounted, parsed, present]);

  useEffect(() => {
    if (!dragSession) return undefined;

    const onPointerMove = (event: PointerEvent) => {
      const point = svgPoint(event.clientX, event.clientY);
      if (!point) return;
      const dx = point.x - dragSession.startX;
      const dy = point.y - dragSession.startY;
      const transform = translatedTransform(dragSession.baseTransform, dx, dy);
      const element = findRenderedElement(
        shadowHostRef.current,
        dragSession.id
      );
      if (!element) return;
      element.setAttribute('transform', transform);
      dragSession.finalTransform = transform;
      dragSession.moved = true;

      const canvas = canvasRef.current;
      if (canvas) {
        const elementRect = element.getBoundingClientRect();
        const canvasRect = canvas.getBoundingClientRect();
        setSelectionBox({
          left: elementRect.left - canvasRect.left,
          top: elementRect.top - canvasRect.top,
          width: elementRect.width,
          height: elementRect.height,
        });
      }
    };

    const onPointerUp = () => {
      if (dragSession.moved) {
        const result = parseSvg(dragSession.before);
        const element = result.root
          ? findEditorElement(result.root, dragSession.id)
          : null;
        if (result.root && element) {
          element.setAttribute('transform', dragSession.finalTransform);
          historyBatchRef.current = null;
          setPast((items) => [...items.slice(-49), dragSession.before]);
          setFuture([]);
          setPresent(serializeSvg(result.root));
        }
      }
      setDragSession(null);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp, { once: true });
    window.addEventListener('pointercancel', onPointerUp, { once: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [dragSession, svgPoint]);

  useEffect(() => {
    const updateSelectionBox = () => {
      const canvas = canvasRef.current;
      if (!canvas || !selectedId) {
        setSelectionBox(null);
        return;
      }
      const element = findRenderedElement(shadowHostRef.current, selectedId);
      if (!element) {
        setSelectionBox(null);
        return;
      }
      const elementRect = element.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      setSelectionBox({
        left: elementRect.left - canvasRect.left,
        top: elementRect.top - canvasRect.top,
        width: elementRect.width,
        height: elementRect.height,
      });
    };

    updateSelectionBox();
    window.addEventListener('resize', updateSelectionBox);
    return () => window.removeEventListener('resize', updateSelectionBox);
  }, [mounted, present, selectedId, zoom]);

  const handleCanvasPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;
    const composedTarget = event.nativeEvent.composedPath()[0];
    const target =
      composedTarget instanceof Element
        ? composedTarget
        : (event.target as Element);
    const editable = target.closest(`[${EDITOR_ID_ATTR}]`);
    if (!editable) {
      setSelectedId(null);
      return;
    }
    const id = editable.getAttribute(EDITOR_ID_ATTR);
    const point = svgPoint(event.clientX, event.clientY);
    if (!id || !point) return;
    event.preventDefault();
    setSelectedId(id);
    setDragSession({
      id,
      startX: point.x,
      startY: point.y,
      baseTransform: editable.getAttribute('transform') ?? '',
      finalTransform: editable.getAttribute('transform') ?? '',
      before: present,
      moved: false,
    });
  };

  const addShape = (kind: ShapeKind) => {
    let id = '';
    const changed = mutateDocument((root) => {
      id = createShapeElement(root, kind).getAttribute(EDITOR_ID_ATTR) ?? '';
    });
    if (changed && id) {
      setSelectedId(id);
      flash('Shape added');
    }
  };

  const duplicateElement = useCallback(
    (id: string) => {
      let cloneId = '';
      const changed = mutateDocument((root) => {
        const element = findEditorElement(root, id);
        if (!element) return false;
        const clone = duplicateEditorElement(root, element);
        cloneId = clone?.getAttribute(EDITOR_ID_ATTR) ?? '';
      });
      if (changed && cloneId) setSelectedId(cloneId);
    },
    [mutateDocument]
  );

  const deleteElement = useCallback(
    (id: string) => {
      const changed = mutateDocument((root) => {
        const element = findEditorElement(root, id);
        if (!element) return false;
        element.remove();
      });
      if (changed && selectedId === id) setSelectedId(null);
    },
    [mutateDocument, selectedId]
  );

  const nudgeSelected = useCallback(
    (dx: number, dy: number) => {
      if (!selectedId) return;
      mutateElement(selectedId, (element) => {
        element.setAttribute(
          'transform',
          translatedTransform(element.getAttribute('transform') ?? '', dx, dy)
        );
      });
    },
    [mutateElement, selectedId]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }

      const command = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (command && key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (
        (command && key === 'y') ||
        (command && event.shiftKey && key === 'z')
      ) {
        event.preventDefault();
        redo();
      } else if (
        (event.key === 'Delete' || event.key === 'Backspace') &&
        selectedId
      ) {
        event.preventDefault();
        deleteElement(selectedId);
      } else if (event.key.startsWith('Arrow') && selectedId) {
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        const dx =
          event.key === 'ArrowLeft'
            ? -step
            : event.key === 'ArrowRight'
              ? step
              : 0;
        const dy =
          event.key === 'ArrowUp'
            ? -step
            : event.key === 'ArrowDown'
              ? step
              : 0;
        nudgeSelected(dx, dy);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteElement, nudgeSelected, redo, selectedId, undo]);

  const openFile = (file: File | undefined) => {
    setError('');
    if (!file) return;
    if (file.type !== 'image/svg+xml' && !/\.svg$/i.test(file.name)) {
      setError('Please choose an SVG file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('That SVG is larger than 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const result = parseSvg(text);
      if (!result.root) {
        setError(result.error ?? 'That SVG could not be parsed.');
        return;
      }
      commit(serializeSvg(result.root), present);
      setSelectedId(null);
      setCodeDraft(null);
      flash(`Opened ${file.name}`);
    };
    reader.onerror = () => setError('Could not read that file.');
    reader.readAsText(file);
  };

  const newDocument = () => {
    commit(DEFAULT_SVG, present);
    setSelectedId(null);
    setCodeDraft(null);
    flash('New document');
  };

  const exportMarkup = (): string => {
    const clean = stripEditorMetadata(present);
    return clean.startsWith('<?xml')
      ? clean
      : `<?xml version="1.0" encoding="UTF-8"?>\n${clean}`;
  };

  const download = () => {
    const blob = new Blob([exportMarkup()], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'edited.svg';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    flash('Downloaded edited.svg');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportMarkup());
      flash('SVG copied');
    } catch {
      setError('Could not copy the SVG to the clipboard.');
    }
  };

  const activeCode = codeDraft ?? present;
  const codeParse = useMemo(
    () => (mounted && codeDraft !== null ? parseSvg(codeDraft) : EMPTY_PARSE),
    [codeDraft, mounted]
  );

  const applyCode = () => {
    if (codeDraft === null) return;
    const result = parseSvg(codeDraft);
    if (!result.root) return;
    commit(serializeSvg(result.root), present);
    setCodeDraft(null);
    setSelectedId(null);
    flash('SVG updated');
  };

  const setCanvasAttribute = (name: string, value: string) => {
    mutateDocument(
      (root) => setOptionalAttribute(root, name, value),
      `canvas:${name}`
    );
  };

  const setSelectedAttribute = (name: string, value: string) => {
    if (!selectedId) return;
    mutateElement(
      selectedId,
      (element) => setOptionalAttribute(element, name, value),
      `attribute:${selectedId}:${name}`
    );
  };

  const setSelectedText = (value: string) => {
    if (!selectedId) return;
    mutateElement(
      selectedId,
      (element) => {
        element.textContent = value;
      },
      `text:${selectedId}`
    );
  };

  const zoomTo = (value: number) =>
    setZoom(Math.min(300, Math.max(25, Math.round(value))));

  return (
    <div
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes('Files')) event.preventDefault();
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.files.length) return;
        event.preventDefault();
        openFile(event.dataTransfer.files[0]);
      }}
      className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">SVG editor</h1>
          <p className="text-base-content/60 mt-1 max-w-2xl text-sm">
            Edit vector geometry visually or as code. Drop an SVG anywhere here
            — everything runs locally in your browser.
          </p>
        </div>
        <div className="text-base-content/50 font-mono text-xs">
          {elements.length} layers ·{' '}
          {formatNumber(new Blob([present]).size / 1024)} KB
        </div>
      </div>

      {error && (
        <div role="alert" className="alert alert-error alert-soft text-sm">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="alert alert-success alert-soft text-sm">
          {notice}
        </div>
      )}
      {parsed.error && (
        <div role="alert" className="alert alert-error alert-soft text-sm">
          {parsed.error}
        </div>
      )}

      <div className="border-base-content/10 bg-base-100 flex flex-wrap items-center gap-1 rounded-2xl border p-2 shadow-sm">
        <button
          type="button"
          onClick={newDocument}
          className="btn btn-ghost btn-sm gap-1.5">
          <PiFilePlus className="h-4 w-4" /> New
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="btn btn-ghost btn-sm gap-1.5">
          <PiUpload className="h-4 w-4" /> Open
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".svg,image/svg+xml"
          className="hidden"
          onChange={(event) => {
            openFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <span className="bg-base-content/10 mx-1 h-6 w-px" />
        <button
          type="button"
          onClick={undo}
          disabled={past.length === 0}
          title="Undo"
          aria-label="Undo"
          className="btn btn-ghost btn-sm btn-square">
          <PiArrowCounterClockwise className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={future.length === 0}
          title="Redo"
          aria-label="Redo"
          className="btn btn-ghost btn-sm btn-square">
          <PiArrowClockwise className="h-4 w-4" />
        </button>
        <span className="bg-base-content/10 mx-1 h-6 w-px" />
        {SHAPES.map((shape) => {
          const Icon = shape.icon;
          return (
            <button
              key={shape.kind}
              type="button"
              onClick={() => addShape(shape.kind)}
              title={shape.label}
              aria-label={shape.label}
              className="btn btn-ghost btn-sm btn-square">
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
        <span className="bg-base-content/10 mx-1 h-6 w-px" />
        <div className="flex items-center gap-1 px-1">
          <button
            type="button"
            onClick={() => zoomTo(zoom - 25)}
            title="Zoom out"
            aria-label="Zoom out"
            className="btn btn-ghost btn-sm btn-square">
            <PiMagnifyingGlassMinus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min="25"
            max="300"
            step="25"
            value={zoom}
            onChange={(event) => zoomTo(Number(event.target.value))}
            aria-label="Canvas zoom"
            className="range range-xs w-24"
          />
          <button
            type="button"
            onClick={() => zoomTo(zoom + 25)}
            title="Zoom in"
            aria-label="Zoom in"
            className="btn btn-ghost btn-sm btn-square">
            <PiMagnifyingGlassPlus className="h-4 w-4" />
          </button>
          <span className="text-base-content/55 w-11 text-right font-mono text-xs">
            {zoom}%
          </span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={copy}
            className="btn btn-ghost btn-sm gap-1.5">
            <PiCopy className="h-4 w-4" /> Copy
          </button>
          <button
            type="button"
            onClick={download}
            className="btn btn-primary btn-sm gap-1.5">
            <PiDownloadSimple className="h-4 w-4" /> Export
          </button>
        </div>
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[250px_minmax(0,1fr)_310px]">
        <LayersPanel
          elements={elements}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onToggleVisibility={(id) =>
            mutateElement(id, (element) => {
              if (element.getAttribute('display') === 'none') {
                element.removeAttribute('display');
              } else {
                element.setAttribute('display', 'none');
              }
            })
          }
          onDuplicate={duplicateElement}
          onMove={(id, direction) =>
            mutateElement(id, (element) => {
              moveElementInPaintOrder(element, direction);
            })
          }
          onDelete={deleteElement}
        />

        <section className="min-w-0">
          <div className="border-base-content/10 bg-base-200 max-h-[72vh] min-h-[560px] overflow-auto rounded-2xl border p-4 shadow-inner">
            <div className="flex min-w-full justify-center">
              <div
                ref={canvasRef}
                onPointerDown={handleCanvasPointerDown}
                className="relative block overflow-hidden rounded-xl bg-white shadow-md transition-[width]"
                style={{ width: `${zoom}%` }}>
                <div
                  ref={shadowHostRef}
                  data-svg-editor-canvas
                  className="bg-[repeating-conic-gradient(#e5e7eb_0%_25%,#ffffff_0%_50%)] [background-size:20px_20px]"
                />
                {selectionBox && (
                  <div
                    aria-hidden="true"
                    className="border-primary pointer-events-none absolute rounded-sm border-2 shadow-[0_0_0_1px_white]"
                    style={{
                      left: selectionBox.left,
                      top: selectionBox.top,
                      width: selectionBox.width,
                      height: selectionBox.height,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
          <div className="text-base-content/50 mt-2 flex flex-wrap justify-between gap-2 px-1 text-xs">
            <span>
              Drag shapes to move them. Arrow keys nudge; Shift+arrow moves
              faster.
            </span>
            <span>⌘/Ctrl+Z undo · Delete removes selection</span>
          </div>
        </section>

        <div className="min-w-0 space-y-4">
          <PropertiesPanel
            root={parsed.root}
            selected={selectedElement}
            onCanvasAttribute={setCanvasAttribute}
            onElementAttribute={setSelectedAttribute}
            onTextContent={setSelectedText}
          />

          <section className="border-base-content/10 bg-base-100 rounded-2xl border p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">SVG code</h2>
              {codeDraft !== null && (
                <span className="badge badge-warning badge-sm">unsaved</span>
              )}
            </div>
            <textarea
              value={activeCode}
              rows={13}
              spellCheck={false}
              onChange={(event) => setCodeDraft(event.target.value)}
              className="textarea textarea-bordered w-full resize-y font-mono text-xs leading-relaxed"
            />
            {codeDraft !== null && codeParse.error && (
              <p className="text-error mt-2 text-xs">{codeParse.error}</p>
            )}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={applyCode}
                disabled={codeDraft === null || !!codeParse.error}
                className="btn btn-primary btn-sm flex-1">
                Apply code
              </button>
              <button
                type="button"
                onClick={() => setCodeDraft(null)}
                disabled={codeDraft === null}
                className="btn btn-ghost btn-sm">
                Revert
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default SvgEditor;
