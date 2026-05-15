"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  pointerWithin,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import type { Task, TaskInput, TaskStatus } from "@/types/task";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";
import DeleteConfirm from "./DeleteConfirm";

const COLUMNS: { status: TaskStatus; label: string; sub: string; accent: string }[] = [
  { status: "todo",        label: "Belum Mula",      sub: "TO DO",        accent: "#2D9D8F" },
  { status: "in-progress", label: "Sedang Berjalan",  sub: "IN PROGRESS",  accent: "#D4A017" },
  { status: "done",        label: "Selesai",           sub: "DONE",         accent: "#4DB87A" },
];

const CONFETTI_COLORS = ["#D4A017", "#F0C040", "#F5ECD7", "#2D9D8F", "#E07040", "#4DB87A"];

const PRIORITY_BG: Record<string, string> = {
  high: "#E07040", medium: "#D4A017", low: "#4DB87A",
};
const PRIORITY_LABEL: Record<string, string> = {
  high: "TINGGI", medium: "SEDANG", low: "RENDAH",
};
const PRIORITY_TEXT: Record<string, string> = {
  high: "#fff", medium: "#1a0d00", low: "#041a0e",
};

async function fireConfetti() {
  const { default: confetti } = await import("canvas-confetti");
  const opts = {
    colors: CONFETTI_COLORS,
    startVelocity: 52,
    gravity: 0.85,
    scalar: 1.1,
    ticks: 280,
    disableForReducedMotion: true,
  };
  // Crossed burst from both sides
  confetti({ ...opts, angle: 135, spread: 52, origin: { x: 1, y: 0.22 }, particleCount: 60 });
  confetti({ ...opts, angle: 45,  spread: 52, origin: { x: 0, y: 0.22 }, particleCount: 60 });
  setTimeout(() => {
    confetti({ ...opts, angle: 130, spread: 70, origin: { x: 1, y: 0.24 }, particleCount: 30, startVelocity: 28, gravity: 0.6, scalar: 0.85 });
    confetti({ ...opts, angle: 50,  spread: 70, origin: { x: 0, y: 0.24 }, particleCount: 30, startVelocity: 28, gravity: 0.6, scalar: 0.85 });
  }, 220);
}

/* ── Droppable column body ── */
function DroppableBody({ status, accent, children }: { status: TaskStatus; accent: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      style={{
        background: isOver ? `rgba(${hexToRgb(accent)},0.12)` : "rgba(10,40,40,0.78)",
        border: isOver
          ? `1.5px dashed ${accent}`
          : "1px solid rgba(212,160,23,0.18)",
        borderTop: "none",
        borderRadius: "0 0 16px 16px",
        padding: 14,
        minHeight: 220,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        transition: "background 0.18s, border-color 0.18s",
        boxShadow: isOver ? `0 0 24px ${accent}25` : "none",
      }}
    >
      {children}
    </div>
  );
}

/* ── Floating overlay card while dragging ── */
function OverlayCard({ task }: { task: Task }) {
  return (
    <div
      style={{
        background: "rgba(245,236,215,0.14)",
        border: "1.5px solid rgba(212,160,23,0.60)",
        borderRadius: 14,
        padding: "13px 14px",
        boxShadow: "0 16px 40px rgba(0,0,0,0.45), 0 0 0 1px rgba(212,160,23,0.20)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        cursor: "grabbing",
        display: "flex",
        flexDirection: "column",
        gap: 9,
        transform: "rotate(2.5deg) scale(1.03)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ color: "rgba(212,160,23,0.60)", fontSize: 17 }}>⠿</span>
        <span
          style={{
            background: PRIORITY_BG[task.priority],
            color: PRIORITY_TEXT[task.priority],
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: "0.12em",
            padding: "3px 9px",
            borderRadius: 20,
          }}
        >
          {PRIORITY_LABEL[task.priority]}
        </span>
      </div>
      <p style={{ fontWeight: 700, fontSize: 14, color: "#F5ECD7", margin: 0, lineHeight: 1.4 }}>
        {task.title}
      </p>
    </div>
  );
}

/* ── Hex → "r,g,b" helper ── */
function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

/* ── Main board ── */
interface KanbanBoardProps { initialTasks: Task[] }

export default function KanbanBoard({ initialTasks }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<number>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("todo");
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  function markCompleted(id: number) {
    fireConfetti();
    setCompletedIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 1100);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveTask(tasks.find((t) => t.id === event.active.id) ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;
    const task = tasks.find((t) => t.id === active.id);
    const newStatus = over.id as TaskStatus;
    if (task && task.status !== newStatus) await handleStatusChange(task, newStatus);
  }

  function openAddModal(status: TaskStatus) {
    setEditingTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  }

  async function handleSave(input: TaskInput) {
    if (editingTask) {
      const res = await fetch(`/api/tasks/${editingTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const updated: Task = await res.json();
      if (input.status === "done" && editingTask.status !== "done") markCompleted(updated.id);
      setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
    } else {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const created: Task = await res.json();
      if (input.status === "done") markCompleted(created.id);
      setTasks((ts) => [created, ...ts]);
    }
  }

  async function handleStatusChange(task: Task, newStatus: TaskStatus) {
    setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)));
    if (newStatus === "done") markCompleted(task.id);
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, status: newStatus }),
    });
    const updated: Task = await res.json();
    setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function handleDeleteConfirm() {
    if (!deletingTask) return;
    await fetch(`/api/tasks/${deletingTask.id}`, { method: "DELETE" });
    setTasks((ts) => ts.filter((t) => t.id !== deletingTask.id));
    setDeletingTask(null);
  }

  const done = tasks.filter((t) => t.status === "done").length;
  const overdue = tasks.filter(
    (t) => t.due_date && new Date(t.due_date + "T00:00:00") < new Date()
  ).length;

  return (
    <DndContext
      id="kanban-dnd"
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div style={{ paddingBottom: 40 }}>
        {/* Stats bar */}
        {tasks.length > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 24,
              marginBottom: 28,
              fontSize: 12,
              color: "rgba(245,236,215,0.45)",
            }}
          >
            <span>
              <strong style={{ color: "#F5ECD7" }}>{tasks.length}</strong> tugas
            </span>
            <span style={{ color: "rgba(245,236,215,0.20)" }}>·</span>
            <span>
              <strong style={{ color: "#4DB87A" }}>{done}</strong> selesai
            </span>
            {overdue > 0 && (
              <>
                <span style={{ color: "rgba(245,236,215,0.20)" }}>·</span>
                <span>
                  <strong style={{ color: "#E07040" }}>{overdue}</strong> tertunggak
                </span>
              </>
            )}
          </div>
        )}

        {/* Kanban columns */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 20,
            alignItems: "start",
          }}
        >
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status);
            return (
              <div key={col.status}>
                {/* Column header */}
                <div
                  style={{
                    background: "linear-gradient(135deg, #1B6B6B 0%, #0D4040 100%)",
                    borderRadius: "16px 16px 0 0",
                    padding: "14px 18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottom: `2.5px solid ${col.accent}`,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 9,
                        color: col.accent,
                        letterSpacing: "0.18em",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        opacity: 0.85,
                      }}
                    >
                      {col.sub}
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        color: "#F5ECD7",
                        fontWeight: 800,
                        marginTop: 3,
                        letterSpacing: "0.01em",
                      }}
                    >
                      {col.label}
                    </div>
                  </div>
                  {/* Count pill */}
                  <div
                    style={{
                      background: `rgba(${hexToRgb(col.accent)},0.15)`,
                      border: `1px solid rgba(${hexToRgb(col.accent)},0.40)`,
                      borderRadius: 20,
                      padding: "4px 12px",
                      fontSize: 13,
                      fontWeight: 700,
                      color: col.accent,
                    }}
                  >
                    {colTasks.length}
                  </div>
                </div>

                {/* Droppable body */}
                <DroppableBody status={col.status} accent={col.accent}>
                  {colTasks.length === 0 && (
                    <div
                      style={{
                        textAlign: "center",
                        color: "rgba(245,236,215,0.20)",
                        fontSize: 12,
                        fontStyle: "italic",
                        padding: "28px 0",
                        borderTop: "1px dashed rgba(212,160,23,0.12)",
                      }}
                    >
                      Tiada tugas di sini
                    </div>
                  )}

                  {colTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      justCompleted={completedIds.has(task.id)}
                      onEdit={(t) => { setEditingTask(t); setModalOpen(true); }}
                      onDelete={setDeletingTask}
                      onStatusChange={handleStatusChange}
                    />
                  ))}

                  <button
                    className="add-task-btn"
                    onClick={() => openAddModal(col.status)}
                    style={{
                      marginTop: 4,
                      padding: "9px 0",
                      background: "rgba(212,160,23,0.07)",
                      border: "1px dashed rgba(212,160,23,0.30)",
                      borderRadius: 10,
                      color: "rgba(245,236,215,0.50)",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 700,
                      fontFamily: "inherit",
                      letterSpacing: "0.04em",
                    }}
                  >
                    + Tambah Tugas
                  </button>
                </DroppableBody>
              </div>
            );
          })}
        </div>

        <TaskModal
          open={modalOpen}
          task={editingTask}
          defaultStatus={defaultStatus}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
        <DeleteConfirm
          task={deletingTask}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingTask(null)}
        />
      </div>

      {/* Drag overlay */}
      <DragOverlay dropAnimation={null}>
        {activeTask && <OverlayCard task={activeTask} />}
      </DragOverlay>
    </DndContext>
  );
}
