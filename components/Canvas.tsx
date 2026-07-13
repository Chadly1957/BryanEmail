"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Block } from "@/lib/types";
import BlockCard from "./BlockCard";

export default function Canvas({
  blocks,
  containerWidth,
  backgroundColor,
  selectedId,
  onSelect,
  onDelete,
  onDuplicate,
}: {
  blocks: Block[];
  containerWidth: number;
  backgroundColor: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "canvas" });

  return (
    <div className="h-full overflow-y-auto bg-gray-100 py-10">
      <div
        ref={setNodeRef}
        style={{ width: containerWidth, backgroundColor }}
        className={`mx-auto min-h-[400px] shadow-md ring-1 ring-gray-200 transition-shadow ${
          isOver ? "ring-2 ring-blue-400" : ""
        }`}
      >
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.length === 0 && (
            <div className="flex h-64 items-center justify-center px-6 text-center text-sm text-gray-400">
              Drag blocks here from the left panel to start building your email.
            </div>
          )}
          {blocks.map((block) => (
            <BlockCard
              key={block.id}
              block={block}
              selected={block.id === selectedId}
              onSelect={() => onSelect(block.id)}
              onDelete={() => onDelete(block.id)}
              onDuplicate={() => onDuplicate(block.id)}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
