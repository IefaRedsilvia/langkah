"use client";

import { useDraggable } from "@dnd-kit/core";
import type { Task, TaskStatus } from "@/types/task";

const PRIORITY: Record<string, { bg: string; text: string; label: string; glow: string }> = {
  high:   { bg: "#E07040", text: "#fff",     label: "TINGGI", glow: "rgba(224,112,64,0.40)" },
  medium: { bg: "#D4A017", text: "#1a0d00",  label: "SEDANG", glow: "rgba(212,160,23,0.40)" },
  low:    { bg: "#4DB87A", text: "#041a0e",  label: "RENDAH", glow: "rgba(77,184,122,0.40)" },
};

const STATUS_ORDER: TaskStatus[] = ["todo", "in-progress", "done"];

function formatDate(d: string | null): { label: string; overdue: boolean } | null {
  if (!d) return null;
  const date = new Date(d + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return {
    label: date.toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" }),
    overdue: date < today,
  };
}

interface Props {
  task: Task;
  justCompleted?: boolean;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
  onStatusChange: (t: Task, s: TaskStatus) => void;
}

export default function TaskCard({ task, justCompleted, onEdit, onDelete, onStatusChange }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id });

  const p = PRIORITY[task.priority];
  const dateInfo = formatDate(task.due_date);
  const idx = STATUS_ORDER.indexOf(task.status);
  const prev = idx > 0 ? STATUS_ORDER[idx - 1] : null;
  const next = idx < 2 ? STATUS_ORDER[idx + 1] : null;

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      className="task-card"
      style={{
        background: "rgba(245,236,215,0.08)",
        border: "1px solid rgba(212,160,23,0.22)",
        borderRadius: 14,
        padding: "13px 14px",
        boxShadow: isDragging ? "none" : "0 4px 20px rgba(0,0,0,0.28)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        display: "flex",
        flexDirection: "column",
        gap: 9,
        opacity: isDragging ? 0.30 : 1,
        touchAction: "none",
        position: "relative",
        animation: justCompleted ? "taskCompleted 1.1s ease-out forwards" : undefined,
      }}
    >
      {/* Completion checkmark */}
      {justCompleted && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          <span
            style={{
              fontSize: 42,
              color: "#4DB87A",
              animation: "checkmarkPop 1.1s ease-out forwards",
              filter: "drop-shadow(0 2px 10px rgba(77,184,122,0.55))",
            }}
          >
            ✓
          </span>
        </div>
      )}

      {/* Top row: drag handle + priority pill + due date */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {/* Drag grip */}
        <span
          {...listeners}
          style={{
            cursor: isDragging ? "grabbing" : "grab",
            color: "rgba(212,160,23,0.75)",
            fontSize: 17,
            lineHeight: 1,
            userSelect: "none",
            flexShrink: 0,
            transition: "color 0.15s",
          }}
          title="Seret untuk pindah"
        >
          ⠿
        </span>

        {/* Priority badge */}
        <span
          style={{
            background: p.bg,
            color: p.text,
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: "0.12em",
            padding: "3px 9px",
            borderRadius: 20,
            boxShadow: `0 2px 8px ${p.glow}`,
          }}
        >
          {p.label}
        </span>

        <div style={{ flex: 1 }} />

        {/* Due date */}
        {dateInfo && (
          <span
            style={{
              fontSize: 10,
              color: dateInfo.overdue ? "#E07040" : "rgba(245,236,215,0.75)",
              fontStyle: "italic",
              fontWeight: dateInfo.overdue ? 700 : 400,
            }}
          >
            {dateInfo.overdue ? "⚠ " : ""}
            {dateInfo.label}
          </span>
        )}
      </div>

      {/* Title */}
      <p
        style={{
          fontWeight: 700,
          fontSize: 14,
          color: "#F5ECD7",
          margin: 0,
          lineHeight: 1.45,
          letterSpacing: "0.01em",
        }}
      >
        {task.title}
      </p>

      {/* Description */}
      {task.description && (
        <p
          style={{
            fontSize: 12,
            color: "rgba(245,236,215,0.75)",
            margin: 0,
            lineHeight: 1.55,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {task.description}
        </p>
      )}

      {/* Divider */}
      <div style={{ height: 1, background: "rgba(212,160,23,0.12)", margin: "0 -2px" }} />

      {/* Action row */}
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        {prev && (
          <button onClick={() => onStatusChange(task, prev)} title="Gerak ke belakang" style={arrowBtn}>
            ‹
          </button>
        )}
        {next && (
          <button onClick={() => onStatusChange(task, next)} title="Gerak ke hadapan" style={arrowBtn}>
            ›
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={() => onEdit(task)} title="Sunting" style={iconBtn("rgba(45,157,143,0.85)")}>
          ✎
        </button>
        <button onClick={() => onDelete(task)} title="Padam" style={iconBtn("rgba(224,112,64,0.85)")}>
          ✕
        </button>
      </div>
    </div>
  );
}

const arrowBtn: React.CSSProperties = {
  background: "rgba(212,160,23,0.10)",
  border: "1px solid rgba(212,160,23,0.30)",
  borderRadius: 8,
  width: 26,
  height: 26,
  cursor: "pointer",
  fontSize: 17,
  lineHeight: "24px",
  textAlign: "center",
  color: "rgba(245,236,215,0.88)",
  padding: 0,
};

const iconBtn = (color: string): React.CSSProperties => ({
  background: "transparent",
  border: `1px solid ${color}`,
  borderRadius: 8,
  width: 28,
  height: 28,
  cursor: "pointer",
  fontSize: 14,
  color,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  transition: "background 0.15s",
});
