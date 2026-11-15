"use client";

import {
  DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useState, type ReactNode } from "react";

type Item = { id: string };

/** Sudrab tartiblanadigan ro'yxat. Ushlagich (⋮⋮) orqali yoki klaviatura (Probel + strelkalar) bilan. */
export function SortableList<T extends Item>({
  items,
  onReorder,
  renderItem,
  // grid-cols-1: uzun matnli qatorlar ro'yxatni ekrandan kengaytirib yubormasin (minmax(0,1fr))
  className = "grid grid-cols-1 gap-2.5",
}: {
  items: T[];
  /** Yangi tartibdagi id lar. false qaytarsa, tartib oldingi holatga qaytadi. */
  onReorder: (ids: string[]) => Promise<boolean> | boolean;
  renderItem: (item: T, handle: ReactNode) => ReactNode;
  className?: string;
}) {
  // Ro'yxat tarkibi o'zgarganda (qo'shish/o'chirish) komponent `key` orqali qayta yaratiladi
  const [list, setList] = useState(items);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = list.findIndex((i) => i.id === active.id);
    const to = list.findIndex((i) => i.id === over.id);
    if (from < 0 || to < 0) return;
    const previous = list;
    const next = arrayMove(list, from, to);
    setList(next);
    const saved = await onReorder(next.map((i) => i.id));
    if (!saved) setList(previous);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={list.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className={className}>
          {list.map((item) => (
            <Row key={item.id} id={item.id}>
              {(handle) => renderItem(item, handle)}
            </Row>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function Row({ id, children }: { id: string; children: (handle: ReactNode) => ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });

  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label="Tartibni o‘zgartirish uchun ushlab suring"
      title="Ushlab suring"
      className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg active:cursor-grabbing"
    >
      <GripVertical className="size-[18px]" />
    </button>
  );

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "relative z-20 opacity-90 shadow-pop" : ""}
    >
      {children(handle)}
    </div>
  );
}
