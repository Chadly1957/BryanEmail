"use client";

import { useDraggable } from "@dnd-kit/core";
import { BLOCK_LABELS, BlockType } from "@/lib/types";

const BLOCK_TYPES: BlockType[] = ["text", "image", "spacer", "divider", "html"];

const ICONS: Record<BlockType, string> = {
  text: "T",
  image: "🖼",
  spacer: "↕",
  divider: "―",
  html: "</>",
};

const DESCRIPTIONS: Record<BlockType, string> = {
  text: "A paragraph of text",
  image: "An image with optional link",
  spacer: "Blank vertical space",
  divider: "A horizontal line",
  html: "Swappable raw HTML content",
};

function PaletteItem({ type, onAdd }: { type: BlockType; onAdd: (type: BlockType) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { fromPalette: true, blockType: type },
  });

  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => onAdd(type)}
      className={`w-full flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-left shadow-sm hover:border-blue-400 hover:shadow transition-all cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 text-sm font-semibold">
        {ICONS[type]}
      </span>
      <span>
        <span className="block text-sm font-medium text-gray-800">{BLOCK_LABELS[type]}</span>
        <span className="block text-xs text-gray-400">{DESCRIPTIONS[type]}</span>
      </span>
    </button>
  );
}

export default function Palette({ onAdd }: { onAdd: (type: BlockType) => void }) {
  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-3">
      <h2 className="px-1 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
        Blocks
      </h2>
      {BLOCK_TYPES.map((type) => (
        <PaletteItem key={type} type={type} onAdd={onAdd} />
      ))}
      <p className="mt-2 px-1 text-xs text-gray-400">
        Drag a block onto the canvas, or click to add it to the end.
      </p>
    </div>
  );
}
