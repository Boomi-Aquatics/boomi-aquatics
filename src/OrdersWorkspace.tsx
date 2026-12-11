
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ShoppingBag,
  IndianRupee,
  Save,
} from "lucide-react";
import { supabase } from "./lib/supabase";

type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  fish_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  payment_status: "Pending" | "Paid" | "Refunded";
  order_status: "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";
  order_date: string;
  notes: string | null;
};

const emptyForm = {
  customer_name: "",
  customer_phone: "",
  fish_name: "",
  quantity: "1",
  unit_price: "0",
  payment_status: "Pending" as Order["payment_status"],
  order_status: "Pending" as Order["order_status"],
  order_date: new Date().toISOString().slice(0, 10),
  notes: "",
};

export default function OrdersWorkspace() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  async function loadOrders() {
    setLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setOrders((data || []) as Order[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  }

  function openEditForm(order: Order) {
    setEditingId(order.id);
    setForm({
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      fish_name: order.fish_name,
      quantity: String(order.quantity),
      unit_price: String(order.unit_price),
      payment_status: order.payment_status,
      order_status: order.order_status,
      order_date: order.order_date,
      notes: order.notes || "",
    });
    setShowForm(true);
    setMessage("");
  }

  const totalAmount =
    (Number(form.quantity) || 0) * (Number(form.unit_price) || 0);

  async function saveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const quantity = Number(form.quantity);
    const unitPrice = Number(form.unit_price);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0
    ) {
      setMessage("Enter a valid quantity and unit price.");
      setSaving(false);
      return;
    }

    const orderData = {
      customer_name: form.customer_name.trim(),
      customer_phone: form.customer_phone.trim(),
      fish_name: form.fish_name.trim(),
      quantity,
      unit_price: unitPrice,
      total_amount: quantity * unitPrice,
      payment_status: form.payment_status,
      order_status: form.order_status,
      order_date: form.order_date,
      notes: form.notes || null,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase.from("orders").update(orderData).eq("id", editingId)
      : await supabase.from("orders").insert(orderData);

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadOrders();
    }

    setSaving(false);
  }

  async function deleteOrder(order: Order) {
    if (!window.confirm(`Delete the order for ${order.customer_name}?`)) {
      return;
    }

    const { error } = await supabase
      .from("orders")
      .delete()
      .eq("id", order.id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadOrders();
    }
  }

  const filteredOrders = orders.filter((order) => {
    const term = search.toLowerCase();

    const matchesSearch =
      order.customer_name.toLowerCase().includes(term) ||
      order.customer_phone.includes(search) ||
      order.fish_name.toLowerCase().includes(term);

    const matchesFilter =
      filter === "All" || order.order_status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalSales = orders
    .filter((order) => order.payment_status === "Paid")
    .reduce((sum, order) => sum + Number(order.total_amount), 0);

  const pendingPayments = orders
    .filter((order) => order.payment_status === "Pending")
    .reduce((sum, order) => sum + Number(order.total_amount), 0);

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
    if (status === "Delivered" || status === "Paid") return "#75e0b2";
    if (status === "Cancelled" || status === "Refunded") return "#ff9999";
    if (status === "Shipped" || status === "Confirmed") return "#85c8ff";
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
          <h2 style={{ margin: 0 }}>Orders Management</h2>
          <p style={{ color: "#91a4b9", marginBottom: 0 }}>
            Track customer orders, payments and deliveries.
          </p>
        </div>

        <button style={buttonStyle} onClick={openAddForm}>
          <Plus size={16} style={{ verticalAlign: "middle" }} /> Add Order
        </button>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
        gap: 14,
      }}>
        <div style={cardStyle}>
          <ShoppingBag color="#13b8a6" />
          <h2>{orders.length}</h2>
          <span style={{ color: "#91a4b9" }}>Total Orders</span>
        </div>

        <div style={cardStyle}>
          <IndianRupee color="#13b8a6" />
          <h2>₹{totalSales.toLocaleString("en-IN")}</h2>
          <span style={{ color: "#91a4b9" }}>Paid Sales</span>
        </div>

        <div style={cardStyle}>
          <IndianRupee color="#f4df83" />
          <h2>₹{pendingPayments.toLocaleString("en-IN")}</h2>
          <span style={{ color: "#91a4b9" }}>Pending Payments</span>
        </div>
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
        <form onSubmit={saveOrder} style={cardStyle}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 18,
          }}>
            <h3 style={{ margin: 0 }}>
              {editingId ? "Edit Order" : "Create New Order"}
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
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="Customer name"
              />
            </label>

            <label>
              Customer Phone *
              <input
                required
                style={inputStyle}
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                placeholder="Phone number"
              />
            </label>

            <label>
              Fish Name *
              <input
                required
                style={inputStyle}
                value={form.fish_name}
                onChange={(e) => setForm({ ...form, fish_name: e.target.value })}
                placeholder="Fish ordered"
              />
            </label>

            <label>
              Quantity *
              <input
                required
                type="number"
                min="1"
                step="1"
                style={inputStyle}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </label>

            <label>
              Unit Price (₹) *
              <input
                required
                type="number"
                min="0"
                step="0.01"
                style={inputStyle}
                value={form.unit_price}
                onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
              />
            </label>

            <label>
              Order Date *
              <input
                required
                type="date"
                style={inputStyle}
                value={form.order_date}
                onChange={(e) => setForm({ ...form, order_date: e.target.value })}
              />
            </label>

            <label>
              Payment Status
              <select
                style={inputStyle}
                value={form.payment_status}
                onChange={(e) => setForm({
                  ...form,
                  payment_status: e.target.value as Order["payment_status"],
                })}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Refunded">Refunded</option>
              </select>
            </label>

            <label>
              Order Status
              <select
                style={inputStyle}
                value={form.order_status}
                onChange={(e) => setForm({
                  ...form,
                  order_status: e.target.value as Order["order_status"],
                })}
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>

            <label style={{ gridColumn: "1 / -1" }}>
              Notes
              <textarea
                style={{ ...inputStyle, minHeight: 75 }}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Additional order notes"
              />
            </label>
          </div>

          <div style={{
            marginTop: 18,
            padding: 14,
            background: "#0b1727",
            borderRadius: 8,
          }}>
            <span style={{ color: "#91a4b9" }}>Calculated Total</span>
            <h2 style={{ margin: "6px 0 0", color: "#13b8a6" }}>
              ₹{totalAmount.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>

          <button type="submit" disabled={saving} style={{ ...buttonStyle, marginTop: 18 }}>
            <Save size={16} style={{ verticalAlign: "middle" }} />
            {saving ? "Saving..." : editingId ? "Update Order" : "Save Order"}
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
            placeholder="Search customer, phone or fish..."
          />
        </div>

        <select
          style={{ ...inputStyle, width: "auto", minWidth: 160, marginTop: 0 }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Orders</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Order Records</h3>

        {loading ? (
          <p style={{ color: "#91a4b9" }}>Loading orders...</p>
        ) : filteredOrders.length === 0 ? (
          <p style={{ color: "#91a4b9" }}>
            No orders found. Click Add Order to create your first order.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {filteredOrders.map((order) => (
              <div
                key={order.id}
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
                  <strong>{order.customer_name}</strong>
                  <p style={{ margin: "6px 0", color: "#91a4b9" }}>
                    {order.customer_phone}
                  </p>
                  <p style={{ margin: "4px 0" }}>
                    {order.fish_name} × {order.quantity}
                  </p>
                  <strong style={{ color: "#13b8a6" }}>
                    ₹{Number(order.total_amount).toLocaleString("en-IN")}
                  </strong>
                  <p style={{ margin: "5px 0", color: "#91a4b9", fontSize: 13 }}>
                    {order.order_date}
                  </p>
                </div>

                <div style={{ display: "grid", gap: 7 }}>
                  <span style={{ color: statusColor(order.order_status), fontSize: 13 }}>
                    Order: {order.order_status}
                  </span>
                  <span style={{ color: statusColor(order.payment_status), fontSize: 13 }}>
                    Payment: {order.payment_status}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    title="Edit order"
                    onClick={() => openEditForm(order)}
                    style={{ ...buttonStyle, padding: 9 }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    title="Delete order"
                    onClick={() => void deleteOrder(order)}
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
