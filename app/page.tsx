import { getAllTasks } from "@/lib/db";
import KanbanBoard from "@/components/KanbanBoard";

export default function Home() {
  const tasks = getAllTasks();

  return (
    <main style={{ maxWidth: 1300, margin: "0 auto", padding: "36px 24px 60px" }}>
      {/* Hero heading */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: "#F5ECD7",
            margin: 0,
            letterSpacing: "0.02em",
            lineHeight: 1.25,
          }}
        >
          Susun Langkah Anda
        </h1>
        <p
          style={{
            fontSize: 13,
            color: "rgba(245,236,215,0.50)",
            marginTop: 8,
            fontStyle: "italic",
            letterSpacing: "0.04em",
          }}
        >
          Langkah demi langkah, matlamat kian hampir.
        </p>
        {/* Gold divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            marginTop: 20,
          }}
        >
          <div
            style={{
              height: 1,
              width: 70,
              background: "linear-gradient(to right, transparent, rgba(212,160,23,0.55))",
            }}
          />
          <span style={{ color: "#D4A017", fontSize: 11 }}>◆</span>
          <div
            style={{
              height: 1,
              width: 70,
              background: "linear-gradient(to left, transparent, rgba(212,160,23,0.55))",
            }}
          />
        </div>
      </div>

      <KanbanBoard initialTasks={tasks} />
    </main>
  );
}
