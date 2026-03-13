import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:8000/api";

const COLORS = [
  "#10b981", "#6366f1", "#f59e0b", "#ef4444",
  "#8b5cf6", "#06b6d4", "#f97316", "#ec4899",
];

function useLists() {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLists = useCallback(async () => {
    const res = await fetch(`${API_BASE}/lists/`);
    const data = await res.json();
    setLists(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchLists(); }, [fetchLists]);
  return { lists, loading, refetch: fetchLists };
}

function useList(id) {
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchList = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const res = await fetch(`${API_BASE}/lists/${id}/`);
    const data = await res.json();
    setList(data);
    setLoading(false);
  }, [id]);

  useEffect(() => { fetchList(); }, [fetchList]);
  return { list, loading, refetch: fetchList };
}

function ProgressRing({ percent, color, size = 36 }) {
  const r = 14;
  const circ = 2 * Math.PI * r;
  const dash = (percent / 100) * circ;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)" }}>
      <circle cx="18" cy="18" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
      <circle
        cx="18" cy="18" r={r} fill="none"
        stroke={color} strokeWidth="3"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.5s ease" }}
      />
    </svg>
  );
}

function ListCard({ list, onSelect, onDelete }) {
  const pct = list.item_count > 0 ? Math.round((list.completed_count / list.item_count) * 100) : 0;
  return (
    <div
      onClick={() => onSelect(list.id)}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16,
        padding: "20px 22px",
        cursor: "pointer",
        transition: "all 0.2s ease",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = "rgba(255,255,255,0.07)";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.borderColor = `${list.color}50`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = "rgba(255,255,255,0.04)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
      }}
    >
      {/* Color accent bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: list.color, borderRadius: "16px 16px 0 0",
      }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <h3 style={{
            margin: "0 0 6px", fontSize: 17, fontWeight: 700,
            color: "#f1f5f9", fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.02em",
          }}>{list.name}</h3>
          <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.4)", fontFamily: "'DM Mono', monospace" }}>
            {list.completed_count}/{list.item_count} items
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ProgressRing percent={pct} color={list.color} />
          <button
            onClick={e => { e.stopPropagation(); onDelete(list.id); }}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(255,255,255,0.2)", fontSize: 18, padding: 4,
              lineHeight: 1, transition: "color 0.2s",
            }}
            onMouseEnter={e => e.target.style.color = "#ef4444"}
            onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.2)"}
          >×</button>
        </div>
      </div>

      {list.item_count > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{
            height: 4, borderRadius: 99,
            background: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}>
            <div style={{
              height: "100%", borderRadius: 99,
              background: list.color,
              width: `${pct}%`,
              transition: "width 0.5s ease",
            }} />
          </div>
        </div>
      )}
    </div>
  );
}

function ItemRow({ item, onToggle, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [qty, setQty] = useState(item.quantity);

  const save = async () => {
    await onUpdate(item.id, { name, quantity: qty });
    setEditing(false);
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "12px 16px",
      borderRadius: 10,
      background: item.completed ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.06)",
      transition: "all 0.2s",
      marginBottom: 6,
      opacity: item.completed ? 0.6 : 1,
    }}>
      <button
        onClick={() => onToggle(item.id, !item.completed)}
        style={{
          width: 22, height: 22, borderRadius: 6, border: "2px solid",
          borderColor: item.completed ? "#10b981" : "rgba(255,255,255,0.2)",
          background: item.completed ? "#10b981" : "transparent",
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, transition: "all 0.2s",
          fontSize: 12, color: "#fff",
        }}
      >{item.completed ? "✓" : ""}</button>

      {editing ? (
        <div style={{ display: "flex", gap: 8, flex: 1 }}>
          <input
            value={name} onChange={e => setName(e.target.value)}
            style={{
              flex: 1, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 6, padding: "4px 8px", color: "#f1f5f9", fontSize: 14,
              fontFamily: "'Outfit', sans-serif", outline: "none",
            }}
            onKeyDown={e => e.key === "Enter" && save()}
          />
          <input
            value={qty} onChange={e => setQty(e.target.value)}
            placeholder="qty"
            style={{
              width: 60, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 6, padding: "4px 8px", color: "#f1f5f9", fontSize: 14,
              fontFamily: "'DM Mono', monospace", outline: "none", textAlign: "center",
            }}
            onKeyDown={e => e.key === "Enter" && save()}
          />
          <button onClick={save} style={{
            background: "#10b981", border: "none", color: "#fff", borderRadius: 6,
            padding: "4px 10px", cursor: "pointer", fontSize: 13,
          }}>✓</button>
        </div>
      ) : (
        <span
          onDoubleClick={() => setEditing(true)}
          style={{
            flex: 1, fontSize: 14, color: "#f1f5f9",
            textDecoration: item.completed ? "line-through" : "none",
            fontFamily: "'Outfit', sans-serif", cursor: "text",
          }}
        >
          {item.name}
          {item.quantity && (
            <span style={{
              marginLeft: 8, fontSize: 12,
              color: "rgba(255,255,255,0.35)",
              fontFamily: "'DM Mono', monospace",
            }}>× {item.quantity}{item.unit ? ` ${item.unit}` : ""}</span>
          )}
        </span>
      )}

      <button
        onClick={() => onDelete(item.id)}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: "rgba(255,255,255,0.15)", fontSize: 16, padding: 2,
          lineHeight: 1, transition: "color 0.2s",
        }}
        onMouseEnter={e => e.target.style.color = "#ef4444"}
        onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.15)"}
      >×</button>
    </div>
  );
}

function AddItemForm({ listId, onAdded }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [unit, setUnit] = useState("");
  const [expanded, setExpanded] = useState(false);

  const submit = async () => {
    if (!name.trim()) return;
    await fetch(`${API_BASE}/lists/${listId}/items/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, quantity: qty, unit }),
    });
    setName(""); setQty(""); setUnit("");
    onAdded();
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px dashed rgba(255,255,255,0.12)",
      borderRadius: 10, padding: "12px 14px", marginTop: 8,
    }}>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          onFocus={() => setExpanded(true)}
          onKeyDown={e => e.key === "Enter" && submit()}
          placeholder="Add item..."
          style={{
            flex: 1, background: "transparent", border: "none",
            color: "#f1f5f9", fontSize: 14, outline: "none",
            fontFamily: "'Outfit', sans-serif",
          }}
        />
        {expanded && (
          <>
            <input
              value={qty} onChange={e => setQty(e.target.value)}
              placeholder="qty"
              style={{
                width: 52, background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 6, padding: "4px 6px", color: "#f1f5f9",
                fontSize: 13, textAlign: "center", outline: "none",
                fontFamily: "'DM Mono', monospace",
              }}
            />
            <input
              value={unit} onChange={e => setUnit(e.target.value)}
              placeholder="unit"
              style={{
                width: 52, background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 6, padding: "4px 6px", color: "#f1f5f9",
                fontSize: 13, textAlign: "center", outline: "none",
                fontFamily: "'DM Mono', monospace",
              }}
            />
          </>
        )}
        <button
          onClick={submit}
          style={{
            background: "#6366f1", border: "none", color: "#fff",
            borderRadius: 7, padding: "6px 14px", cursor: "pointer",
            fontSize: 13, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
          }}
        >+ Add</button>
      </div>
    </div>
  );
}

function ListDetail({ listId, onBack }) {
  const { list, loading, refetch } = useList(listId);
  const [filter, setFilter] = useState("all");

  const toggleItem = async (itemId, completed) => {
    await fetch(`${API_BASE}/lists/${listId}/items/${itemId}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    refetch();
  };

  const deleteItem = async (itemId) => {
    await fetch(`${API_BASE}/lists/${listId}/items/${itemId}/`, { method: "DELETE" });
    refetch();
  };

  const updateItem = async (itemId, data) => {
    await fetch(`${API_BASE}/lists/${listId}/items/${itemId}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    refetch();
  };

  const clearCompleted = async () => {
    await fetch(`${API_BASE}/lists/${listId}/clear_completed/`, { method: "POST" });
    refetch();
  };

  const toggleAll = async (completed) => {
    await fetch(`${API_BASE}/lists/${listId}/toggle_all/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    refetch();
  };

  if (loading) return (
    <div style={{ textAlign: "center", padding: 60, color: "rgba(255,255,255,0.3)" }}>
      Loading...
    </div>
  );

  const items = list.items || [];
  const filtered = items.filter(i =>
    filter === "active" ? !i.completed :
    filter === "done" ? i.completed : true
  );

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <button
        onClick={onBack}
        style={{
          background: "none", border: "none", color: "rgba(255,255,255,0.4)",
          cursor: "pointer", fontSize: 14, marginBottom: 24, padding: 0,
          display: "flex", alignItems: "center", gap: 6,
          fontFamily: "'Outfit', sans-serif",
        }}
      >← Back to lists</button>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{
          width: 12, height: 12, borderRadius: 99,
          background: list.color, flexShrink: 0, boxShadow: `0 0 12px ${list.color}80`,
        }} />
        <h1 style={{
          margin: 0, fontSize: 28, fontWeight: 800, color: "#f1f5f9",
          fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.03em",
        }}>{list.name}</h1>
        <span style={{
          marginLeft: "auto", fontSize: 13, fontFamily: "'DM Mono', monospace",
          color: "rgba(255,255,255,0.3)",
        }}>{list.completed_count}/{list.item_count}</span>
      </div>

      {/* Filter + Actions */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {["all", "active", "done"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? "rgba(255,255,255,0.1)" : "transparent",
            border: "1px solid",
            borderColor: filter === f ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)",
            color: filter === f ? "#f1f5f9" : "rgba(255,255,255,0.35)",
            borderRadius: 7, padding: "5px 12px", cursor: "pointer",
            fontSize: 13, fontFamily: "'Outfit', sans-serif", textTransform: "capitalize",
          }}>{f}</button>
        ))}
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <button onClick={() => toggleAll(true)} title="Check all" style={{
            background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
            color: "rgba(255,255,255,0.35)", borderRadius: 7, padding: "5px 10px",
            cursor: "pointer", fontSize: 12,
          }}>✓ All</button>
          <button onClick={clearCompleted} title="Clear done" style={{
            background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
            color: "rgba(255,255,255,0.35)", borderRadius: 7, padding: "5px 10px",
            cursor: "pointer", fontSize: 12,
          }}>Clear done</button>
        </div>
      </div>

      {/* Items */}
      <div>
        {filtered.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "40px 20px",
            color: "rgba(255,255,255,0.2)", fontSize: 14,
            fontFamily: "'Outfit', sans-serif",
          }}>
            {filter === "all" ? "No items yet — add one below!" : `No ${filter} items`}
          </div>
        ) : filtered.map(item => (
          <ItemRow
            key={item.id}
            item={item}
            onToggle={toggleItem}
            onDelete={deleteItem}
            onUpdate={updateItem}
          />
        ))}
      </div>

      <AddItemForm listId={listId} onAdded={refetch} />
    </div>
  );
}

function CreateListModal({ onClose, onCreated }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);

  const create = async () => {
    if (!name.trim()) return;
    const res = await fetch(`${API_BASE}/lists/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    const data = await res.json();
    onCreated(data);
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 100, backdropFilter: "blur(4px)",
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: "#131620", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 20, padding: 32, width: "100%", maxWidth: 420,
        boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
      }}>
        <h2 style={{
          margin: "0 0 24px", fontFamily: "'Outfit', sans-serif",
          color: "#f1f5f9", fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em",
        }}>New Shopping List</h2>

        <input
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === "Enter" && create()}
          placeholder="List name..."
          style={{
            width: "100%", boxSizing: "border-box",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10, padding: "12px 14px",
            color: "#f1f5f9", fontSize: 15,
            fontFamily: "'Outfit', sans-serif", outline: "none",
            marginBottom: 20,
          }}
        />

        <div style={{ marginBottom: 24 }}>
          <p style={{ margin: "0 0 10px", fontSize: 13, color: "rgba(255,255,255,0.4)", fontFamily: "'Outfit', sans-serif" }}>Color</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => setColor(c)} style={{
                width: 30, height: 30, borderRadius: 99, background: c,
                border: color === c ? "3px solid #fff" : "3px solid transparent",
                cursor: "pointer", boxSizing: "border-box",
              }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.6)", borderRadius: 10, padding: 12,
            cursor: "pointer", fontFamily: "'Outfit', sans-serif", fontSize: 14,
          }}>Cancel</button>
          <button onClick={create} style={{
            flex: 2, background: color, border: "none",
            color: "#fff", borderRadius: 10, padding: 12,
            cursor: "pointer", fontFamily: "'Outfit', sans-serif",
            fontSize: 14, fontWeight: 700,
          }}>Create List</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { lists, loading, refetch } = useLists();
  const [selectedId, setSelectedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  const deleteList = async (id) => {
    await fetch(`${API_BASE}/lists/${id}/`, { method: "DELETE" });
    refetch();
  };

  const handleCreated = (list) => {
    setShowCreate(false);
    refetch();
    setSelectedId(list.id);
  };

  const totalItems = lists.reduce((s, l) => s + l.item_count, 0);
  const totalDone = lists.reduce((s, l) => s + l.completed_count, 0);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0c0f1a",
      padding: "0",
      fontFamily: "'Outfit', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        input::placeholder { color: rgba(255,255,255,0.2) !important; }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "20px 32px",
        display: "flex", alignItems: "center", gap: 16,
        background: "rgba(255,255,255,0.02)",
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18,
        }}>🛒</div>
        <div>
          <h1 style={{
            margin: 0, fontSize: 18, fontWeight: 800, color: "#f1f5f9",
            letterSpacing: "-0.02em",
          }}>Listify</h1>
          <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.3)", fontFamily: "'DM Mono', monospace" }}>
            {totalDone}/{totalItems} items · {lists.length} lists
          </p>
        </div>
        {!selectedId && (
          <button
            onClick={() => setShowCreate(true)}
            style={{
              marginLeft: "auto",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              border: "none", color: "#fff", borderRadius: 10,
              padding: "9px 18px", cursor: "pointer",
              fontSize: 14, fontWeight: 700,
              fontFamily: "'Outfit', sans-serif",
              boxShadow: "0 4px 20px rgba(99,102,241,0.3)",
            }}
          >+ New List</button>
        )}
      </div>

      {/* Main Content */}
      <div style={{ padding: "32px", maxWidth: 800, margin: "0 auto" }}>
        {selectedId ? (
          <ListDetail
            listId={selectedId}
            onBack={() => { setSelectedId(null); refetch(); }}
          />
        ) : loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "rgba(255,255,255,0.2)" }}>
            Loading your lists...
          </div>
        ) : lists.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "80px 20px",
            color: "rgba(255,255,255,0.25)",
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
            <p style={{ fontSize: 16, fontWeight: 500 }}>No lists yet</p>
            <p style={{ fontSize: 14, opacity: 0.7 }}>Create your first shopping list to get started</p>
          </div>
        ) : (
          <>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 14,
            }}>
              {lists.map(list => (
                <ListCard
                  key={list.id}
                  list={list}
                  onSelect={setSelectedId}
                  onDelete={deleteList}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {showCreate && (
        <CreateListModal
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}
