'use client';

import type { ReactNode } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export interface DataColumn<T> { key: string; header: string; render: (row: T) => ReactNode; }
function TableRow<T extends { id: string }>({ row, index, columns, onEdit, onDelete, sortable }: { row: T; index: number; columns: DataColumn<T>[]; onEdit: (row: T) => void; onDelete: (row: T) => void; sortable: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: row.id, disabled: !sortable });
  return <tr ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.55 : 1 }} className="transition-colors hover:bg-surface-2/70">{sortable && <td className="px-3 py-3"><button type="button" aria-label={`Reorder item ${index + 1}`} {...attributes} {...listeners} className="cursor-grab touch-none text-muted active:cursor-grabbing">⠿</button></td>}{columns.map((column) => <td key={column.key} className="max-w-xs px-4 py-3 text-text">{column.render(row)}</td>)}<td className="whitespace-nowrap px-4 py-3 text-right"><button onClick={() => onEdit(row)} className="rounded-lg px-2.5 py-1.5 text-accent hover:bg-accent-soft">Edit</button><button onClick={() => onDelete(row)} className="rounded-lg px-2.5 py-1.5 text-muted hover:bg-red-500/10 hover:text-red-600">Delete</button></td></tr>;
}
export function DataTable<T extends { id: string }>({ rows, columns, onEdit, onDelete, onReorder }: {
  rows: T[]; columns: DataColumn<T>[]; onEdit: (row: T) => void; onDelete: (row: T) => void; onReorder?: (rows: T[]) => void;
}) {
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  function handleDragEnd(event: DragEndEvent) { if (!onReorder || !event.over || event.active.id === event.over.id) return; const from = rows.findIndex((row) => row.id === event.active.id); const to = rows.findIndex((row) => row.id === event.over?.id); if (from >= 0 && to >= 0) onReorder(arrayMove(rows, from, to)); }
  const table = <div className="overflow-x-auto rounded-2xl border border-border bg-surface"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-border bg-surface-2 text-xs uppercase tracking-wide text-muted"><tr>{onReorder && <th className="w-10 px-3 py-3">↕</th>}{columns.map((column) => <th key={column.key} className="px-4 py-3 font-medium">{column.header}</th>)}<th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-border">{rows.map((row, index) => <TableRow key={row.id} row={row} index={index} columns={columns} onEdit={onEdit} onDelete={onDelete} sortable={Boolean(onReorder)} />)}</tbody></table>{rows.length === 0 && <p className="px-5 py-12 text-center text-sm text-muted">No records yet. Create your first one to get started.</p>}</div>;
  return onReorder ? <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}><SortableContext items={rows.map((row) => row.id)} strategy={verticalListSortingStrategy}>{table}</SortableContext></DndContext> : table;
}
