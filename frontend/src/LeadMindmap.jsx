import React, { useState } from "react";

export default function LeadMindmap({ lead, onAddNote, onStatusChange, onClose }) {
  const [newNoteText, setNewNoteText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!lead) return null;

  const notes = Array.isArray(lead.notes) ? lead.notes : [];

  if (!lead) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setSubmitting(true);
    try {
      await onAddNote(lead._id, newNoteText.trim());
      setNewNoteText("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Top bar */}
        <div style={styles.topBar}>
          <span style={styles.title}>Lead Mindmap</span>
          <button onClick={onClose} style={styles.closeBtn}>✕ Close</button>
        </div>

        {/* Mindmap Area: Left Root Node -> Curved Lines -> Right Follow-up Boxes */}
        <div style={styles.mindmapContainer}>
          {/* Primary Node (Lead) */}
          <div style={styles.rootNode}>
            <div style={styles.nodeTag}>LEAD</div>
            <h2 style={styles.leadName}>{lead.name}</h2>
            <p style={styles.leadEmail}>{lead.email}</p>
            <div style={styles.metaRow}>
              <span style={styles.badge}>{lead.source || "Direct"}</span>
              <select
                value={lead.status}
                onChange={(e) => onStatusChange(lead._id, e.target.value)}
                style={styles.statusSelect}
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="converted">Converted</option>
              </select>
            </div>
            {lead.createdAt && (
              <div style={styles.timestamp}>
                Added: {new Date(lead.createdAt).toLocaleDateString()}
              </div>
            )}
          </div>

          {/* Secondary Nodes (Follow-up Notes) */}
          <div style={styles.branchesColumn}>
            {notes.length === 0 ? (
              <div style={styles.branchRow}>
                <svg width="48" height="40" style={styles.connectorSvg}>
                  <path d="M 0 20 C 24 20, 24 20, 48 20" stroke="#4b5563" strokeWidth="2" fill="none" />
                </svg>
                <div style={styles.emptyNode}>No follow-up notes yet. Add one below!</div>
              </div>
            ) : (
              notes.map((note, idx) => (
                <div key={note._id || idx} style={styles.branchRow}>
                  {/* NotebookLM-style curved connector line */}
                  <svg width="48" height="60" style={styles.connectorSvg}>
                    <path
                      d="M 0 30 C 24 30, 24 30, 48 30"
                      stroke="#6366f1"
                      strokeWidth="2"
                      fill="none"
                    />
                    <circle cx="46" cy="30" r="3" fill="#6366f1" />
                  </svg>

                  {/* Secondary Box */}
                  <div style={styles.noteNode}>
                    <div style={styles.noteHeader}>
                      <span style={styles.noteTag}>Follow-up #{idx + 1}</span>
                      {note.createdAt && (
                        <span style={styles.timestamp}>
                          {new Date(note.createdAt).toLocaleString([], {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </span>
                      )}
                    </div>
                    <p style={styles.noteText}>{note.content || note.text || note.note}</p>
                  </div>
                </div>
              ))
            )}

            {/* Add New Follow-up Branch */}
            <div style={styles.branchRow}>
              <svg width="48" height="50" style={styles.connectorSvg}>
                <path
                  d="M 0 25 C 24 25, 24 25, 48 25"
                  stroke="#374151"
                  strokeDasharray="4 4"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
              <form onSubmit={handleSubmit} style={styles.addNoteBox}>
                <input
                  type="text"
                  placeholder="Write a follow-up note..."
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  style={styles.input}
                />
                <button type="submit" disabled={submitting} style={styles.addBtn}>
                  {submitting ? "Saving..." : "+ Add"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.78)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },
  modal: {
    backgroundColor: "#0b0c0f",
    border: "1px solid #1f2937",
    borderRadius: "14px",
    width: "100%",
    maxWidth: "860px",
    maxHeight: "85vh",
    overflowY: "auto",
    padding: "24px",
    color: "#f3f4f6",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    borderBottom: "1px solid #1f2937",
    paddingBottom: "12px",
  },
  title: { fontSize: "14px", color: "#9ca3af", letterSpacing: "0.05em", textTransform: "uppercase" },
  closeBtn: {
    background: "transparent",
    border: "1px solid #374151",
    color: "#e5e7eb",
    padding: "6px 12px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  mindmapContainer: {
    display: "flex",
    alignItems: "center",
    gap: "0px",
    overflowX: "auto",
    padding: "16px 4px",
  },
  rootNode: {
    minWidth: "240px",
    backgroundColor: "#111318",
    border: "1.5px solid #6366f1",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "0 0 20px rgba(99, 102, 241, 0.15)",
  },
  nodeTag: { fontSize: "10px", fontWeight: 700, color: "#818cf8", letterSpacing: "0.08em", marginBottom: "6px" },
  leadName: { margin: "0 0 4px 0", fontSize: "18px", color: "#ffffff" },
  leadEmail: { margin: "0 0 12px 0", fontSize: "13px", color: "#9ca3af" },
  metaRow: { display: "flex", gap: "8px", alignItems: "center" },
  badge: {
    fontSize: "12px",
    backgroundColor: "#1f2937",
    padding: "4px 8px",
    borderRadius: "6px",
    color: "#d1d5db",
  },
  statusSelect: {
    backgroundColor: "#1f2937",
    color: "#f9fafb",
    border: "1px solid #374151",
    borderRadius: "6px",
    padding: "4px 8px",
    fontSize: "12px",
  },
  branchesColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    borderLeft: "2px solid #262b36",
    marginLeft: "20px",
    paddingLeft: "0px",
  },
  branchRow: {
    display: "flex",
    alignItems: "center",
  },
  connectorSvg: {
    flexShrink: 0,
  },
  noteNode: {
    backgroundColor: "#111318",
    border: "1px solid #262b36",
    borderRadius: "10px",
    padding: "12px 16px",
    minWidth: "280px",
    maxWidth: "420px",
  },
  emptyNode: {
    backgroundColor: "#111318",
    border: "1px dashed #374151",
    borderRadius: "10px",
    padding: "12px 16px",
    color: "#9ca3af",
    fontSize: "13px",
  },
  noteHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "6px",
    gap: "12px",
  },
  noteTag: { fontSize: "11px", fontWeight: 600, color: "#a5b4fc" },
  timestamp: { fontSize: "11px", color: "#6b7280", marginTop: "6px" },
  noteText: { margin: 0, fontSize: "14px", color: "#e5e7eb", lineHeight: "1.4" },
  addNoteBox: {
    display: "flex",
    gap: "8px",
    backgroundColor: "#111318",
    border: "1px dashed #4b5563",
    borderRadius: "10px",
    padding: "8px",
  },
  input: {
    backgroundColor: "transparent",
    border: "none",
    outline: "none",
    color: "#f3f4f6",
    fontSize: "13px",
    minWidth: "210px",
  },
  addBtn: {
    backgroundColor: "#6366f1",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
  },
};