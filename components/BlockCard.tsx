"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Block, BLOCK_LABELS } from "@/lib/types";

function BlockBody({ block }: { block: Block }) {
  switch (block.type) {
    case "text":
      return (
        <div
          style={{
            paddingTop: block.paddingTop,
            paddingBottom: block.paddingBottom,
            fontSize: block.fontSize,
            color: block.color,
            textAlign: block.align,
            fontWeight: block.bold ? 700 : 400,
          }}
          className="px-6 whitespace-pre-wrap break-words"
        >
          {block.content || <span className="text-gray-300">Empty text block</span>}
        </div>
      );

    case "image":
      return (
        <div
          style={{ paddingTop: block.paddingTop, paddingBottom: block.paddingBottom }}
          className="px-6"
        >
          <div
            style={{
              display: "flex",
              justifyContent:
                block.align === "center" ? "center" : block.align === "right" ? "flex-end" : "flex-start",
            }}
          >
            {block.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={block.src}
                alt={block.alt}
                style={{ width: Math.min(block.width, 552), maxWidth: "100%", display: "block" }}
              />
            ) : (
              <div className="flex h-24 w-full items-center justify-center rounded border border-dashed border-gray-300 text-xs text-gray-400">
                No image URL set — edit in the panel →
              </div>
            )}
          </div>
        </div>
      );

    case "spacer":
      return <div style={{ height: block.height, backgroundColor: block.color || "#ffffff" }} />;

    case "divider":
      return (
        <div
          style={{ paddingTop: block.paddingTop, paddingBottom: block.paddingBottom }}
          className="px-6"
        >
          <div style={{ borderTop: `${block.thickness}px solid ${block.color}` }} />
        </div>
      );

    case "html":
      return (
        <div style={{ paddingTop: block.paddingTop, paddingBottom: block.paddingBottom }}>
          <div className="mx-6 rounded border border-dashed border-purple-300 bg-purple-50 px-3 py-2 text-xs text-purple-700">
            <span className="font-semibold">{block.name}</span>
            <div className="mt-1 max-h-16 overflow-hidden font-mono text-[11px] text-purple-500">
              {block.html || "<!-- empty -->"}
            </div>
          </div>
        </div>
      );
  }
}

export default function BlockCard({
  block,
  selected,
  onSelect,
  onDelete,
  onDuplicate,
}: {
  block: Block;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group relative rounded-md border-2 bg-white transition-colors ${
        selected ? "border-blue-500" : "border-transparent hover:border-blue-200"
      } ${isDragging ? "opacity-50 z-10" : ""}`}
    >
      <div className="pointer-events-none absolute -top-3 left-3 z-10 hidden items-center gap-1 rounded bg-blue-500 px-2 py-0.5 text-[10px] font-medium text-white group-hover:flex peer-focus:flex">
        {BLOCK_LABELS[block.type]}
      </div>
      <div
        className={`absolute right-2 top-2 z-10 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 ${
          selected ? "opacity-100" : ""
        }`}
      >
        <button
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          title="Drag to reorder"
          className="cursor-grab rounded bg-white/90 px-1.5 py-1 text-xs text-gray-500 shadow hover:text-gray-800 active:cursor-grabbing"
        >
          ⠿
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          title="Duplicate"
          className="rounded bg-white/90 px-1.5 py-1 text-xs text-gray-500 shadow hover:text-gray-800"
        >
          ⧉
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          title="Delete"
          className="rounded bg-white/90 px-1.5 py-1 text-xs text-red-500 shadow hover:text-red-700"
        >
          ✕
        </button>
      </div>
      <BlockBody block={block} />
    </div>
  );
}
