
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  Phone,
  CalendarDays,
  Save,
} from "lucide-react";
import { supabase } from "./lib/supabase";

type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  interested_fish: string | null;
  enquiry: string | null;
  status: "New" | "Contacted" | "Converted";
  follow_up_date: string | null;
  notes: string | null;
  created_at: string;
};

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  interested_fish: "",
  enquiry: "",
  status: "New" as Customer["status"],
  follow_up_date: "",
  notes: "",
};

export default function CustomersWorkspace() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  async function loadCustomers() {
    setLoading(true);

    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setCustomers((data || []) as Customer[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadCustomers();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  }

  function openEditForm(customer: Customer) {
    setEditingId(customer.id);
    setForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || "",
      interested_fish: customer.interested_fish || "",
      enquiry: customer.enquiry || "",
      status: customer.status,
      follow_up_date: customer.follow_up_date || "",
      notes: customer.notes || "",
    });
    setShowForm(true);
    setMessage("");
  }

  async function saveCustomer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const customerData = {
      ...form,
      email: form.email || null,
      interested_fish: form.interested_fish || null,
      enquiry: form.enquiry || null,
      follow_up_date: form.follow_up_date || null,
      notes: form.notes || null,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("customers")
          .update(customerData)
          .eq("id", editingId)
      : await supabase
          .from("customers")
          .insert(customerData);

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadCustomers();
    }

    setSaving(false);
  }

  async function deleteCustomer(customer: Customer) {
    const confirmed = window.confirm(
      `Delete customer ${customer.name}? This cannot be undone.`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", customer.id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadCustomers();
    }
  }

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(search.toLowerCase()) ||
      customer.phone.includes(search) ||
      (customer.interested_fish || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || customer.status === filter;

    return matchesSearch && matchesFilter;
  });

  const total = customers.length;
  const newCount = customers.filter((c) => c.status === "New").length;
  const contactedCount = customers.filter(
    (c) => c.status === "Contacted"
  ).length;
  const convertedCount = customers.filter(
    (c) => c.status === "Converted"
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
          <h2 style={{ margin: 0 }}>Customers</h2>
          <p style={{ color: "#91a4b9", marginBottom: 0 }}>
            Manage customer enquiries and follow-ups.
          </p>
        </div>

        <button style={buttonStyle} onClick={openAddForm}>
          <Plus size={16} style={{ verticalAlign: "middle" }} /> Add Customer
        </button>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: 14,
      }}>
        {[
          { label: "Total Customers", value: total, icon: <Users /> },
          { label: "New Enquiries", value: newCount, icon: <Plus /> },
          { label: "Contacted", value: contactedCount, icon: <Phone /> },
          { label: "Converted", value: convertedCount, icon: <Users /> },
        ].map((item) => (
          <div key={item.label} style={cardStyle}>
            <div style={{ color: "#13b8a6" }}>{item.icon}</div>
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
        <form onSubmit={saveCustomer} style={cardStyle}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 18,
          }}>
            <h3 style={{ margin: 0 }}>
              {editingId ? "Edit Customer" : "Add New Customer"}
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
              Customer Name *
              <input
                required
                style={inputStyle}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter customer name"
              />
            </label>

            <label>
              Phone Number *
              <input
                required
                style={inputStyle}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter phone number"
              />
            </label>

            <label>
              Email
              <input
                type="email"
                style={inputStyle}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Optional email"
              />
            </label>

            <label>
              Interested Fish
              <input
                style={inputStyle}
                value={form.interested_fish}
                onChange={(e) => setForm({ ...form, interested_fish: e.target.value })}
                placeholder="e.g. Koi Betta"
              />
            </label>

            <label>
              Enquiry Status
              <select
                style={inputStyle}
                value={form.status}
                onChange={(e) => setForm({
                  ...form,
                  status: e.target.value as Customer["status"],
                })}
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Converted">Converted</option>
              </select>
            </label>

            <label>
              Follow-up Date
              <input
                type="date"
                style={inputStyle}
                value={form.follow_up_date}
                onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
              />
            </label>

            <label style={{ gridColumn: "1 / -1" }}>
              Enquiry Details
              <textarea
                style={{ ...inputStyle, minHeight: 75 }}
                value={form.enquiry}
                onChange={(e) => setForm({ ...form, enquiry: e.target.value })}
                placeholder="What did the customer ask?"
              />
            </label>

            <label style={{ gridColumn: "1 / -1" }}>
              Notes
              <textarea
                style={{ ...inputStyle, minHeight: 75 }}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Additional notes"
              />
            </label>
          </div>

          <button type="submit" disabled={saving} style={{ ...buttonStyle, marginTop: 18 }}>
            <Save size={16} style={{ verticalAlign: "middle" }} />
            {saving ? "Saving..." : editingId ? "Update Customer" : "Save Customer"}
          </button>
        </form>
      )}

      <div style={{
        display: "flex",
        gap: 12,
        flexWrap: "wrap",
      }}>
        <div style={{ ...cardStyle, flex: "1 1 220px", display: "flex", alignItems: "center", gap: 10 }}>
          <Search color="#13b8a6" />
          <input
            style={{ ...inputStyle, border: 0, padding: 4 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone or fish..."
          />
        </div>

        <select
          style={{ ...inputStyle, width: "auto", minWidth: 150 }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Customers</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Converted">Converted</option>
        </select>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Customer Records</h3>

        {loading ? (
          <p style={{ color: "#91a4b9" }}>Loading customers...</p>
        ) : filteredCustomers.length === 0 ? (
          <p style={{ color: "#91a4b9" }}>
            No customers found. Click Add Customer to create your first record.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {filteredCustomers.map((customer) => (
              <div
                key={customer.id}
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
                  <strong>{customer.name}</strong>
                  <p style={{ margin: "6px 0", color: "#91a4b9" }}>
                    <Phone size={13} style={{ verticalAlign: "middle" }} /> {customer.phone}
                    {customer.interested_fish && ` · Interested in ${customer.interested_fish}`}
                  </p>
                  {customer.enquiry && (
                    <p style={{ margin: "4px 0", fontSize: 13 }}>
                      {customer.enquiry}
                    </p>
                  )}
                  {customer.follow_up_date && (
                    <p style={{ margin: "6px 0", color: "#91a4b9", fontSize: 13 }}>
                      <CalendarDays size={13} style={{ verticalAlign: "middle" }} /> Follow-up: {customer.follow_up_date}
                    </p>
                  )}
                </div>

                <span style={{
                  padding: "6px 10px",
                  borderRadius: 20,
                  background: customer.status === "Converted"
                    ? "#164d3d"
                    : customer.status === "Contacted"
                      ? "#3d3b1c"
                      : "#263b55",
                  color: customer.status === "Converted"
                    ? "#75e0b2"
                    : customer.status === "Contacted"
                      ? "#f4df83"
                      : "#b8d5f5",
                  fontSize: 12,
                }}>
                  {customer.status}
                </span>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    title="Edit customer"
                    onClick={() => openEditForm(customer)}
                    style={{ ...buttonStyle, padding: 9 }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    title="Delete customer"
                    onClick={() => void deleteCustomer(customer)}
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
