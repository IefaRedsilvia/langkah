"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import type { Task, TaskInput, TaskStatus, TaskPriority } from "@/types/task";

interface Props {
  open: boolean;
  task: Task | null;
  defaultStatus?: TaskStatus;
  onClose: () => void;
  onSave: (input: TaskInput) => Promise<void>;
}

const EMPTY: TaskInput = {
  title: "",
  description: null,
  status: "todo",
  priority: "medium",
  due_date: null,
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.14em",
  color: "rgba(245,236,215,0.45)",
  marginBottom: 6,
  textTransform: "uppercase",
};

export default function TaskModal({ open, task, defaultStatus, onClose, onSave }: Props) {
  const [form, setForm] = useState<TaskInput>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(
        task
          ? { title: task.title, description: task.description, status: task.status, priority: task.priority, due_date: task.due_date }
          : { ...EMPTY, status: defaultStatus ?? "todo" }
      );
      setError("");
    }
  }, [open, task, defaultStatus]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) { setError("Tajuk tugas diperlukan."); return; }
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, title: form.title.trim() });
      onClose();
    } catch {
      setError("Ralat berlaku. Sila cuba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} style={{ position: "relative", zIndex: 200 }}>
      {/* Backdrop */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(5,28,28,0.78)",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
        }}
        aria-hidden="true"
      />

      <div
        style={{
          position: "fixed",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <DialogPanel
          style={{
            background: "rgba(8, 36, 36, 0.97)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(212,160,23,0.28)",
            borderRadius: 20,
            padding: "30px 28px",
            maxWidth: 500,
            width: "100%",
            boxShadow:
              "0 0 60px rgba(212,160,23,0.07), 0 30px 60px rgba(0,0,0,0.55)",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "rgba(212,160,23,0.12)",
                border: "1px solid rgba(212,160,23,0.30)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                color: "#D4A017",
                flexShrink: 0,
              }}
            >
              ◆
            </div>
            <DialogTitle
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: "#F5ECD7",
                margin: 0,
                letterSpacing: "0.02em",
              }}
            >
              {task ? "Sunting Tugas" : "Tugas Baru"}
            </DialogTitle>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Title */}
            <div>
              <label style={labelStyle}>Tajuk *</label>
              <input
                type="text"
                className="batik-input"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Nama tugas..."
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label style={labelStyle}>Keterangan</label>
              <textarea
                className="batik-input"
                value={form.description ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value || null }))}
                placeholder="Butiran tugas (pilihan)..."
                rows={3}
              />
            </div>

            {/* Status + Priority */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={labelStyle}>Status</label>
                <select
                  className="batik-input"
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as TaskStatus }))}
                >
                  <option value="todo">Belum Mula</option>
                  <option value="in-progress">Sedang Berjalan</option>
                  <option value="done">Selesai</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Keutamaan</label>
                <select
                  className="batik-input"
                  value={form.priority}
                  onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as TaskPriority }))}
                >
                  <option value="high">Tinggi</option>
                  <option value="medium">Sedang</option>
                  <option value="low">Rendah</option>
                </select>
              </div>
            </div>

            {/* Due date */}
            <div>
              <label style={labelStyle}>Tarikh Akhir</label>
              <input
                type="date"
                className="batik-input"
                value={form.due_date ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value || null }))}
              />
            </div>

            {error && (
              <p style={{ color: "#E07040", fontSize: 13, margin: 0 }}>{error}</p>
            )}

            {/* Buttons */}
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  flex: 1,
                  padding: "11px 0",
                  background: "rgba(245,236,215,0.06)",
                  border: "1px solid rgba(245,236,215,0.15)",
                  borderRadius: 10,
                  color: "rgba(245,236,215,0.65)",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 600,
                  fontFamily: "inherit",
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  flex: 2,
                  padding: "11px 0",
                  background: saving
                    ? "rgba(212,160,23,0.50)"
                    : "linear-gradient(135deg, #D4A017 0%, #F0C040 100%)",
                  border: "none",
                  borderRadius: 10,
                  color: "#1a0d00",
                  cursor: saving ? "default" : "pointer",
                  fontSize: 14,
                  fontWeight: 800,
                  fontFamily: "inherit",
                  letterSpacing: "0.03em",
                  boxShadow: saving ? "none" : "0 4px 16px rgba(212,160,23,0.38)",
                }}
              >
                {saving ? "Menyimpan..." : task ? "Kemas Kini" : "Simpan Tugas"}
              </button>
            </div>
          </form>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
