
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Save,
  
} from "lucide-react";
import { supabase } from "./lib/supabase";

type ContentItem = {
  id: string;
  title: string;
  description: string | null;
  platform: string;
  content_type: string;
  scheduled_date: string;
  status: "Planned" | "Ready" | "Published" | "Cancelled";
  image_url: string | null;
  notes: string | null;
};

const emptyForm = {
  title: "",
  description: "",
  platform: "Instagram",
  content_type: "Fish Post",
  scheduled_date: new Date().toISOString().slice(0, 10),
  status: "Planned" as ContentItem["status"],
  image_url: "",
  notes: "",
};

export default function ContentCalendarWorkspace() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  async function loadItems() {
    setLoading(true);

    const { data, error } = await supabase
      .from("content_calendar")
      .select("*")
      .order("scheduled_date", { ascending: true });

    if (error) {
      setMessage(error.message);
    } else {
      setItems((data || []) as ContentItem[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadItems();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  }

  function openEditForm(item: ContentItem) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description || "",
      platform: item.platform,
      content_type: item.content_type,
      scheduled_date: item.scheduled_date,
      status: item.status,
      image_url: item.image_url || "",
      notes: item.notes || "",
    });
    setShowForm(true);
    setMessage("");
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const itemData = {
      ...form,
      title: form.title.trim(),
      description: form.description || null,
      image_url: form.image_url || null,
      notes: form.notes || null,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("content_calendar")
          .update(itemData)
          .eq("id", editingId)
      : await supabase
          .from("content_calendar")
          .insert(itemData);

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadItems();
    }

    setSaving(false);
  }

  async function deleteItem(item: ContentItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    const { error } = await supabase
      .from("content_calendar")
      .delete()
      .eq("id", item.id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadItems();
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  const filteredItems = items.filter((item) => {
    const term = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(term) ||
      item.platform.toLowerCase().includes(term) ||
      item.content_type.toLowerCase().includes(term);

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const planned = items.filter((i) => i.status === "Planned").length;
  const ready = items.filter((i) => i.status === "Ready").length;
  const published = items.filter((i) => i.status === "Published").length;
  const todayItems = items.filter(
    (i) => i.scheduled_date === today && i.status !== "Cancelled"
  ).length;

  const cardStyle: React.CSSProperties = {
    background: "#101f32",
    border: "1px solid #24364b",
    borderRadius: 14,
    padding: 18,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    borderRadius: 8,
    border: "1px solid #34475d",
    background: "#0b1727",
    color: "#ffffff",
    outline: "none",
    marginTop: 6,
  };

  const buttonStyle: React.CSSProperties = {
    border: "none",
    borderRadius: 8,
    padding: "10px 14px",
    background: "#13b8a6",
    color: "#061522",
    fontWeight: 700,
    cursor: "pointer",
  };

  function statusColor(status: string) {
    if (status === "Published") return "#75e0b2";
    if (status === "Ready") return "#85c8ff";
    if (status === "Cancelled") return "#ff9999";
    return "#f4df83";
  }

  return (
    <div style={{ display: "grid", gap: 20, color: "#e8f0f8" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
      }}>
        <div>
          <h2 style={{ margin: 0 }}>Content Calendar</h2>
          <p style={{ color: "#91a4b9", marginBottom: 0 }}>
            Plan and track your fish posts and promotions.
          </p>
        </div>

        <button style={buttonStyle} onClick={openAddForm}>
          <Plus size={16} style={{ verticalAlign: "middle" }} /> Plan Content
        </button>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: 14,
      }}>
        {[
          { label: "Planned", value: planned },
          { label: "Ready", value: ready },
          { label: "Published", value: published },
          { label: "Scheduled Today", value: todayItems },
        ].map((item) => (
          <div key={item.label} style={cardStyle}>
            <CalendarDays color="#13b8a6" />
            <h2 style={{ margin: "12px 0 4px" }}>{item.value}</h2>
            <span style={{ color: "#91a4b9", fontSize: 13 }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {message && (
        <div style={{
          ...cardStyle,
          color: "#ffb4b4",
          borderColor: "#854545",
        }}>
          {message}
        </div>
      )}

      {showForm && (
        <form onSubmit={saveItem} style={cardStyle}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 18,
          }}>
            <h3 style={{ margin: 0 }}>
              {editingId ? "Edit Planned Content" : "Plan New Content"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              style={{ background: "transparent", color: "#fff", border: 0, cursor: "pointer" }}
            >
              <X />
            </button>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
          }}>
            <label>
              Content Title *
              <input
                required
                style={inputStyle}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. New Koi Betta Arrival"
              />
            </label>

            <label>
              Platform
              <select
                style={inputStyle}
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
              >
                <option>Instagram</option>
                <option>Facebook</option>
                <option>WhatsApp</option>
                <option>YouTube</option>
                <option>Telegram</option>
                <option>Website</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Content Type
              <select
                style={inputStyle}
                value={form.content_type}
                onChange={(e) => setForm({ ...form, content_type: e.target.value })}
              >
                <option>Fish Post</option>
                <option>Fish Video</option>
                <option>Promotion</option>
                <option>New Arrival</option>
                <option>Educational</option>
                <option>Announcement</option>
                <option>Story</option>
              </select>
            </label>

            <label>
              Scheduled Date *
              <input
                required
                type="date"
                style={inputStyle}
                value={form.scheduled_date}
                onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
              />
            </label>

            <label>
              Content Status
              <select
                style={inputStyle}
                value={form.status}
                onChange={(e) => setForm({
                  ...form,
                  status: e.target.value as ContentItem["status"],
                })}
              >
                <option>Planned</option>
                <option>Ready</option>
                <option>Published</option>
                <option>Cancelled</option>
              </select>
            </label>

            <label>
              Image URL (optional)
              <input
                type="url"
                style={inputStyle}
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <label style={{ gridColumn: "1 / -1" }}>
              Description / Caption
              <textarea
                style={{ ...inputStyle, minHeight: 85 }}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Write the caption or post description..."
              />
            </label>

            <label style={{ gridColumn: "1 / -1" }}>
              Notes
              <textarea
                style={{ ...inputStyle, minHeight: 70 }}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Additional planning notes..."
              />
            </label>
          </div>

          <button type="submit" disabled={saving} style={{ ...buttonStyle, marginTop: 18 }}>
            <Save size={16} style={{ verticalAlign: "middle" }} />
            {saving ? "Saving..." : editingId ? "Update Content" : "Save Content Plan"}
          </button>
        </form>
      )}

      <div style={{
        display: "flex",
        gap: 12,
        flexWrap: "wrap",
      }}>
        <div style={{
          ...cardStyle,
          flex: "1 1 220px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}>
          <Search color="#13b8a6" />
          <input
            style={{ ...inputStyle, border: 0, padding: 4, marginTop: 0 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search planned content..."
          />
        </div>

        <select
          style={{ ...inputStyle, width: "auto", minWidth: 150, marginTop: 0 }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Content</option>
          <option value="Planned">Planned</option>
          <option value="Ready">Ready</option>
          <option value="Published">Published</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Scheduled Content</h3>

        {loading ? (
          <p style={{ color: "#91a4b9" }}>Loading calendar...</p>
        ) : filteredItems.length === 0 ? (
          <p style={{ color: "#91a4b9" }}>
            No content plans found. Click Plan Content to add your first post.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {filteredItems.map((item) => (
              <div
                key={item.id}
                style={{
                  border: "1px solid #2b4057",
                  borderRadius: 10,
                  padding: 14,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 14,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: "1 1 220px" }}>
                  <strong>{item.title}</strong>
                  <p style={{ margin: "6px 0", color: "#91a4b9" }}>
                    {item.platform} · {item.content_type}
                  </p>
                  <p style={{ margin: "4px 0", color: "#91a4b9", fontSize: 13 }}>
                    <CalendarDays size={13} style={{ verticalAlign: "middle" }} /> {item.scheduled_date}
                  </p>
                  {item.description && (
                    <p style={{ margin: "6px 0", fontSize: 13 }}>
                      {item.description}
                    </p>
                  )}
                </div>

                <span style={{
                  color: statusColor(item.status),
                  background: "#0b1727",
                  borderRadius: 20,
                  padding: "7px 11px",
                  fontSize: 12,
                }}>
                  {item.status}
                </span>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    title="Edit content"
                    onClick={() => openEditForm(item)}
                    style={{ ...buttonStyle, padding: 9 }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    title="Delete content"
                    onClick={() => void deleteItem(item)}
                    style={{
                      ...buttonStyle,
                      padding: 9,
                      background: "#783c48",
                      color: "#fff",
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
