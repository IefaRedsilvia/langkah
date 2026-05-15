"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import type { Task } from "@/types/task";

interface Props {
  task: Task | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirm({ task, onConfirm, onCancel }: Props) {
  return (
    <Dialog open={!!task} onClose={onCancel} style={{ position: "relative", zIndex: 200 }}>
      {/* Backdrop */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(5,30,30,0.75)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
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
            background: "rgba(8, 36, 36, 0.96)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(212,160,23,0.28)",
            borderRadius: 18,
            padding: "32px 36px",
            maxWidth: 380,
            width: "100%",
            boxShadow:
              "0 0 60px rgba(212,160,23,0.08), 0 30px 60px rgba(0,0,0,0.55)",
            textAlign: "center",
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "rgba(224,112,64,0.12)",
              border: "1px solid rgba(224,112,64,0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              fontSize: 22,
              color: "#E07040",
            }}
          >
            ✕
          </div>

          <DialogTitle
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: "#F5ECD7",
              margin: "0 0 10px",
              letterSpacing: "0.02em",
            }}
          >
            Padam Tugas?
          </DialogTitle>

          <p
            style={{
              fontSize: 13,
              color: "rgba(245,236,215,0.55)",
              margin: "0 0 26px",
              lineHeight: 1.6,
            }}
          >
            Anda pasti mahu memadam{" "}
            <strong style={{ color: "#F5ECD7" }}>
              &ldquo;{task?.title}&rdquo;
            </strong>
            ?<br />
            Tindakan ini tidak boleh dibatalkan.
          </p>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={onCancel}
              style={{
                flex: 1,
                padding: "10px 0",
                background: "rgba(245,236,215,0.06)",
                border: "1px solid rgba(245,236,215,0.15)",
                borderRadius: 10,
                color: "rgba(245,236,215,0.70)",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 600,
                fontFamily: "inherit",
              }}
            >
              Batal
            </button>
            <button
              onClick={onConfirm}
              style={{
                flex: 1,
                padding: "10px 0",
                background: "#E07040",
                border: "none",
                borderRadius: 10,
                color: "#fff",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 700,
                fontFamily: "inherit",
                boxShadow: "0 4px 16px rgba(224,112,64,0.40)",
              }}
            >
              Ya, Padam
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
