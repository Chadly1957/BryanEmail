"use client";

import { useEffect, useMemo, useState } from "react";
import { nanoid } from "nanoid";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Block, BlockType, EmailTemplate, BLOCK_LABELS, createBlock, defaultTemplate } from "@/lib/types";
import { exportTemplateToHtml } from "@/lib/exportHtml";
import Palette from "@/components/Palette";
import Canvas from "@/components/Canvas";
import PropertiesPanel from "@/components/PropertiesPanel";
import ExportModal from "@/components/ExportModal";

const STORAGE_KEY = "email-template-builder:template";

export default function EmailBuilder() {
  const [template, setTemplate] = useState<EmailTemplate>(defaultTemplate);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [draggingType, setDraggingType] = useState<BlockType | null>(null);
  const [loaded, setLoaded] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  useEffect(() => {
    let initial: EmailTemplate | null = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) initial = JSON.parse(saved);
    } catch {
      // ignore corrupt storage
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage on mount
    if (initial) setTemplate(initial);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(template));
  }, [template, loaded]);

  const selectedBlock = useMemo(
    () => template.blocks.find((b) => b.id === selectedId) ?? null,
    [template.blocks, selectedId]
  );

  const addBlock = (type: BlockType, index?: number) => {
    const block = createBlock(type, nanoid(8));
    setTemplate((t) => {
      const blocks = [...t.blocks];
      blocks.splice(index ?? blocks.length, 0, block);
      return { ...t, blocks };
    });
    setSelectedId(block.id);
  };

  const deleteBlock = (id: string) => {
    setTemplate((t) => ({ ...t, blocks: t.blocks.filter((b) => b.id !== id) }));
    setSelectedId((cur) => (cur === id ? null : cur));
  };

  const duplicateBlock = (id: string) => {
    setTemplate((t) => {
      const idx = t.blocks.findIndex((b) => b.id === id);
      if (idx === -1) return t;
      const copy = { ...t.blocks[idx], id: nanoid(8) };
      const blocks = [...t.blocks];
      blocks.splice(idx + 1, 0, copy);
      return { ...t, blocks };
    });
  };

  const updateBlock = (patch: Partial<Block>) => {
    if (!selectedId) return;
    setTemplate((t) => ({
      ...t,
      blocks: t.blocks.map((b) => (b.id === selectedId ? ({ ...b, ...patch } as Block) : b)),
    }));
  };

  const updateTemplate = (patch: Partial<EmailTemplate>) => {
    setTemplate((t) => ({ ...t, ...patch }));
  };

  const resetTemplate = () => {
    if (!confirm("Clear the current template and start over? This cannot be undone.")) return;
    setTemplate(defaultTemplate());
    setSelectedId(null);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.fromPalette) setDraggingType(data.blockType as BlockType);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggingType(null);
    if (!over) return;

    const activeData = active.data.current;

    if (activeData?.fromPalette) {
      const type = activeData.blockType as BlockType;
      if (over.id === "canvas") {
        addBlock(type);
      } else {
        const overIndex = template.blocks.findIndex((b) => b.id === over.id);
        addBlock(type, overIndex === -1 ? undefined : overIndex);
      }
      return;
    }

    if (active.id !== over.id) {
      setTemplate((t) => {
        const oldIndex = t.blocks.findIndex((b) => b.id === active.id);
        const newIndex = t.blocks.findIndex((b) => b.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return t;
        return { ...t, blocks: arrayMove(t.blocks, oldIndex, newIndex) };
      });
    }
  };

  const html = useMemo(() => exportTemplateToHtml(template), [template]);

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex h-screen flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3">
          <h1 className="text-lg font-semibold text-gray-800">Email Template Builder</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={resetTemplate}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Reset
            </button>
            <button
              onClick={() => setShowExport(true)}
              className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Export HTML
            </button>
          </div>
        </header>

        <div className="grid flex-1 grid-cols-[240px_1fr_340px] overflow-hidden">
          <aside className="border-r border-gray-200 bg-white">
            <Palette onAdd={(type) => addBlock(type)} />
          </aside>

          <main className="overflow-hidden">
            <Canvas
              blocks={template.blocks}
              containerWidth={template.containerWidth}
              backgroundColor={template.backgroundColor}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onDelete={deleteBlock}
              onDuplicate={duplicateBlock}
            />
          </main>

          <aside className="border-l border-gray-200 bg-gray-50">
            <PropertiesPanel
              template={template}
              onUpdateTemplate={updateTemplate}
              selectedBlock={selectedBlock}
              onUpdateBlock={updateBlock}
            />
          </aside>
        </div>
      </div>

      <DragOverlay>
        {draggingType ? (
          <div className="rounded-md border border-blue-300 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 shadow-lg">
            {BLOCK_LABELS[draggingType]}
          </div>
        ) : null}
      </DragOverlay>

      {showExport && <ExportModal html={html} onClose={() => setShowExport(false)} />}
    </DndContext>
  );
}
