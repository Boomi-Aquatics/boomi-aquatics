import OrdersWorkspace from "./OrdersWorkspace";
import ContentCalendarWorkspace from "./ContentCalendarWorkspace";
import CustomersWorkspace from "./CustomersWorkspace";
import CatalogueWorkspace from "./CatalogueWorkspace";
import { useEffect, useState } from "react";
import type { SyntheticEvent, ReactNode, ChangeEvent } from "react";
import {
  LayoutDashboard, Fish, Video, Package, Users, ShoppingBag,
  CalendarDays, Settings, Bell, Search, Plus, Menu, X,
  ArrowUpRight, Share2, TrendingUp, Clock, Waves,
  ImagePlus, CheckCircle2, Pencil, Trash2, LogOut,
  Upload, Phone, MessageCircle, ExternalLink
} from "lucide-react";
import { supabase } from "./lib/supabase";
import "./App.css"
type FishStatus = "Available" | "Sold" | "Reserved";

type FishItem = {
  id: string;
  name: string;
  species: string;
  price: number;
  status: FishStatus;
  description: string;
  image_url: string | null;
  video_url: string | null;
  is_published: boolean;
};

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Fish Inventory", icon: Fish },
  { label: "Daily Publishing", icon: Video },
  { label: "Catalogue", icon: Package },
  { label: "Customers", icon: Users },
  { label: "Orders", icon: ShoppingBag },
  { label: "Content Calendar", icon: CalendarDays }
];

const MAX_FILE_SIZE = 50 * 1024 * 1024;

function App() {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fish, setFish] = useState<FishItem[]>([]);
  const [activePage, setActivePage] = useState("Overview");
  const [showAdd, setShowAdd] = useState(false);
  const [editingFish, setEditingFish] = useState<FishItem | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<FishStatus>("Available");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const [contactNumber, setContactNumber] = useState("");
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) setError(error.message);
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setUser(session?.user ?? null);
          setAuthLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) {
      loadFish();
      loadBusinessSettings();
    } else {
      setFish([]);
      setContactNumber("");
    }
  }, [user]);

  async function loadFish() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("fish_listings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Unable to load fish: " + error.message);
    } else {
      setFish((data ?? []) as FishItem[]);
    }

    setLoading(false);
  }

  async function loadBusinessSettings() {
    const { data, error } = await supabase
      .from("business_settings")
      .select("contact_number")
      .eq("id", true)
      .maybeSingle();

    if (error) {
      setError("Unable to load business contact: " + error.message);
    } else {
      setContactNumber(data?.contact_number ?? "");
    }
  }

  function showMessage(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  async function handleLogin(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) setError(error.message);
    setLoginLoading(false);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
    } else {
      setFish([]);
      setPassword("");
      showMessage("Signed out successfully.");
    }
  }

  function resetForm() {
    setName("");
    setSpecies("");
    setPrice("");
    setDescription("");
    setStatus("Available");
    setImageFile(null);
    setVideoFile(null);
    setEditingFish(null);
  }

  function openAdd() {
    resetForm();
    setShowAdd(true);
  }

  function openEdit(item: FishItem) {
    setEditingFish(item);
    setName(item.name);
    setSpecies(item.species);
    setPrice(String(item.price));
    setDescription(item.description ?? "");
    setStatus(item.status);
    setImageFile(null);
    setVideoFile(null);
    setShowAdd(true);
  }

  function validateFile(file: File | null, label: string) {
    if (file && file.size > MAX_FILE_SIZE) {
      setError(`${label} must be 50 MB or smaller.`);
      return false;
    }
    return true;
  }

  async function uploadMedia(file: File, folder: string): Promise<string> {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${user.id}/${folder}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage
      .from("fish-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || undefined
      });

    if (error) {
      throw new Error(`Upload failed for ${file.name}: ${error.message}`);
    }

    const { data } = supabase.storage
      .from("fish-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function saveFish(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !species.trim() || !price || Number(price) <= 0) {
      setError("Please enter valid fish details and price.");
      return;
    }

    if (!validateFile(imageFile, "Photo")) return;
    if (!validateFile(videoFile, "Video")) return;

    if (imageFile && !imageFile.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (videoFile && !videoFile.type.startsWith("video/")) {
      setError("Please select a valid video file.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      let imageUrl = editingFish?.image_url ?? null;
      let videoUrl = editingFish?.video_url ?? null;

      if (imageFile) {
        imageUrl = await uploadMedia(imageFile, "photos");
      }

      if (videoFile) {
        videoUrl = await uploadMedia(videoFile, "videos");
      }

      const fishData = {
        name: name.trim(),
        species: species.trim(),
        price: Number(price),
        description: description.trim(),
        status,
        image_url: imageUrl,
        video_url: videoUrl
      };

      if (editingFish) {
        const { error } = await supabase
          .from("fish_listings")
          .update(fishData)
          .eq("id", editingFish.id);

        if (error) throw error;

        showMessage("Fish listing updated successfully.");
      } else {
        const { error } = await supabase
          .from("fish_listings")
          .insert({
            ...fishData,
            is_published: false
          });

        if (error) throw error;

        showMessage("Fish listing added successfully.");
        setActivePage("Fish Inventory");
      }

      setShowAdd(false);
      resetForm();
      await loadFish();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save fish.");
    }

    setSaving(false);
  }

  async function saveBusinessContact(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanedNumber = contactNumber.trim();

    if (!cleanedNumber || !/^\+?[0-9\s()-]{7,20}$/.test(cleanedNumber)) {
      setError("Enter a valid business contact number.");
      return;
    }

    setSavingContact(true);
    setError("");

    const { error } = await supabase
      .from("business_settings")
      .update({
        contact_number: cleanedNumber,
        updated_at: new Date().toISOString()
      })
      .eq("id", true);

    if (error) {
      setError("Unable to save contact number: " + error.message);
    } else {
      showMessage("Business contact number saved successfully.");
    }

    setSavingContact(false);
  }

  async function changeStatus(id: string, next: FishStatus) {
    setError("");

    const { error } = await supabase
      .from("fish_listings")
      .update({ status: next })
      .eq("id", id);

    if (error) {
      setError("Status update failed: " + error.message);
    } else {
      setFish(current =>
        current.map(item =>
          item.id === id ? { ...item, status: next } : item
        )
      );
      showMessage("Fish availability updated.");
    }
  }

  async function togglePublish(item: FishItem) {
    const nextValue = !item.is_published;

    setError("");

    const { error } = await supabase
      .from("fish_listings")
      .update({ is_published: nextValue })
      .eq("id", item.id);

    if (error) {
      setError("Publish update failed: " + error.message);
    } else {
      setFish(current =>
        current.map(f =>
          f.id === item.id
            ? { ...f, is_published: nextValue }
            : f
        )
      );

      showMessage(
        nextValue
          ? "Fish published successfully."
          : "Fish unpublished successfully."
      );
    }
  }

  async function deleteFish(item: FishItem) {
    const confirmed = window.confirm(
      `Delete "${item.name}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("fish_listings")
      .delete()
      .eq("id", item.id);

    if (error) {
      setError("Delete failed: " + error.message);
    } else {
      setFish(current => current.filter(f => f.id !== item.id));
      showMessage("Fish listing deleted.");
    }
  }

  const available = fish.filter(item => item.status === "Available").length;
  const sold = fish.filter(item => item.status === "Sold").length;
  const published = fish.filter(item => item.is_published).length;

  const filteredFish = fish.filter(item =>
    `${item.name} ${item.species}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const pageTitle =
    activePage === "Overview" ? "Dashboard Overview" : activePage;

  if (authLoading) {
    return (
      <div style={centerStyle}>
        <Waves size={35} />
        <h2>Loading Boomi Aquatics...</h2>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={centerStyle}>
        <form onSubmit={handleLogin} style={loginCardStyle}>
          <Waves size={38} color="#31d6c1" />
          <h1 style={{ marginBottom: 5 }}>BOOMI AQUATICS</h1>
          <p style={{ color: "#91a7b7" }}>Administrator Login</p>

          {error && <p style={{ color: "#ff8585" }}>{error}</p>}

          <label style={loginLabelStyle}>
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter administrator email"
              style={loginInputStyle}
            />
          </label>

          <label style={loginLabelStyle}>
            Password
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              style={loginInputStyle}
            />
          </label>

          <button
            type="submit"
            disabled={loginLoading}
            className="primary-button"
            style={{ width: "100%", justifyContent: "center" }}
          >
            {loginLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Waves size={25} /></div>
          <div>
            <h2>BOOMI<span> AQUATICS</span></h2>
            <small>PREMIUM AQUATIC BUSINESS</small>
          </div>
          <button className="close-menu" onClick={() => setMobileMenu(false)}>
            <X />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${activePage === item.label ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.label);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.label === "Daily Publishing" && <span className="nav-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="nav-label management-label">PREFERENCES</div>

        <button
          className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
          onClick={() => {
            setActivePage("Settings");
            setMobileMenu(false);
          }}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-bottom">
          <div className="operator-card">
            <div className="operator-avatar">EJ</div>
            <div className="operator-info">
              <strong>{user.email}</strong>
              <small>Business Operator</small>
            </div>
            <span className="online-dot" />
          </div>

          <button
            onClick={handleLogout}
            className="nav-item"
            style={{ width: "100%", marginTop: 10 }}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>

          <div className="sidebar-version">BOOMI AQUATICS · v1.0</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMobileMenu(true)}>
              <Menu />
            </button>
            <div>
              <div className="breadcrumb">
                Workspace / <span>{activePage}</span>
              </div>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input
                placeholder="Search fish..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </div>

            <button className="notification-button" aria-label="Notifications">
              <Bell size={19} />
              <span />
            </button>

            <div className="top-avatar">EJ</div>
          </div>
        </header>

        <div className="content">
          {notice && (
            <div className="success-notice">
              <CheckCircle2 size={18} />
              {notice}
            </div>
          )}

          {error && (
            <div style={{
              padding: 13,
              marginBottom: 15,
              borderRadius: 9,
              background: "#542c35",
              color: "#ffd4d4"
            }}>
              {error}
              <button
                onClick={() => setError("")}
                style={{ float: "right", background: "none", color: "inherit", border: 0 }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {loading && <p style={{ color: "#91a7b7" }}>Loading fish inventory...</p>}

          {activePage === "Overview" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="live-dot" />
                    BUSINESS AT A GLANCE
                  </div>
                  <h2>Welcome back, Ebin <span>👋</span></h2>
                  <p>Here's what's happening with Boomi Aquatics today.</p>
                </div>

                <button className="primary-button" onClick={openAdd}>
                  <Plus size={18} /> Add New Fish
                </button>
              </section>

              <section className="stats-grid">
                <StatCard icon={<Fish />} label="Total Fish Listings" value={fish.length} note="Your inventory" />
                <StatCard icon={<CheckCircle2 />} label="Available Fish" value={available} note="Ready for customers" />
                <StatCard icon={<Share2 />} label="Published Fish" value={published} note="Visible to customers" />
                <StatCard icon={<ShoppingBag />} label="Fish Sold" value={sold} note="Completed sales" />
              </section>

              <section className="dashboard-grid">
                <div className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Quick Actions</h3>
                      <p>Your everyday business tools</p>
                    </div>
                    <span className="heading-icon"><TrendingUp size={18} /></span>
                  </div>

                  <div className="quick-actions">
                    <QuickAction icon={<Plus />} title="Add New Fish" subtitle="Create a listing" onClick={openAdd} />
                    <QuickAction icon={<Video />} title="Publish Content" subtitle="Upload a fish video" onClick={() => setActivePage("Daily Publishing")} />
                    <QuickAction icon={<Share2 />} title="Share Catalogue" subtitle="Promote your fish" onClick={() => setActivePage("Catalogue")} />
                    <QuickAction icon={<Users />} title="Customers" subtitle="Manage enquiries" onClick={() => setActivePage("Customers")} />
                  </div>
                </div>

                <div className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Today's Activity</h3>
                      <p>Your daily business summary</p>
                    </div>
                    <span className="today-tag">TODAY</span>
                  </div>

                  <div className="activity-empty">
                    <div className="empty-icon"><Clock size={24} /></div>
                    <strong>Ready for a fresh start!</strong>
                    <p>Your business activities will appear here as you work.</p>
                  </div>
                </div>
              </section>

              <FishSection
                fish={filteredFish.slice(0, 4)}
                onAdd={openAdd}
                onView={() => setActivePage("Fish Inventory")}
                onStatus={changeStatus}
                onEdit={openEdit}
                onDelete={deleteFish}
                onPublish={togglePublish}
              />
            </>
          )}

          {activePage === "Fish Inventory" && (
            <section className="panel inventory-panel">
              <div className="panel-heading inventory-heading">
                <div>
                  <h3>Fish Inventory</h3>
                  <p>Manage your fish listings, publishing and availability.</p>
                </div>
                <button className="primary-button" onClick={openAdd}>
                  <Plus size={17} /> Add Fish
                </button>
              </div>

              <FishSection
                fish={filteredFish}
                onAdd={openAdd}
                onView={() => {}}
                onStatus={changeStatus}
                onEdit={openEdit}
                onDelete={deleteFish}
                onPublish={togglePublish}
              />
            </section>
          )}
          {activePage === "Catalogue" && (
  <CatalogueWorkspace
    fish={fish}
    onPublish={togglePublish}
    onEdit={openEdit}
    onDelete={deleteFish}
  />

)}

{activePage === "Customers" && (
  <CustomersWorkspace />
)}
{activePage === "Orders" && (
  <OrdersWorkspace />
)}
{activePage === "Content Calendar" && (
  <ContentCalendarWorkspace />
)}

          {activePage === "Settings" && (
            <section className="panel" style={{ padding: 24, maxWidth: 650 }}>
              <div className="panel-heading">
                <div>
                  <h3>Business Settings</h3>
                  <p>Manage the common contact details shown to customers.</p>
                </div>
                <span className="heading-icon"><Settings size={19} /></span>
              </div>

              <form onSubmit={saveBusinessContact} style={{ display: "grid", gap: 16, marginTop: 22 }}>
                <label style={loginLabelStyle}>
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Phone size={17} /> Boomi Aquatics Contact Number
                  </span>
                  <input
                    type="tel"
                    value={contactNumber}
                    onChange={e => setContactNumber(e.target.value)}
                    placeholder="Example: +91 9876543210"
                    style={loginInputStyle}
                    required
                  />
                </label>

                <p style={{ color: "#91a7b7", margin: 0, fontSize: 13 }}>
                  This is the common business number. It will be used for the Call and WhatsApp buttons on your public fish listings and catalogue.
                </p>

                <button type="submit" className="primary-button" disabled={savingContact}>
                  {savingContact ? "Saving Contact..." : "Save Contact Number"}
                </button>
              </form>

              {contactNumber.trim() && (
                <div style={{ marginTop: 22, padding: 16, borderRadius: 10, background: "#102b38" }}>
                  <strong>Contact Preview</strong>
                  <p style={{ color: "#91a7b7" }}>{contactNumber}</p>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <a
                      href={`tel:${contactNumber.replace(/[^\d+]/g, "")}`}
                      className="primary-button"
                      style={{ textDecoration: "none" }}
                    >
                      <Phone size={16} /> Call
                    </a>
                    <a
                      href={`https://wa.me/${contactNumber.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="secondary-button"
                      style={{ textDecoration: "none" }}
                    >
                      <MessageCircle size={16} /> WhatsApp
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              )}
            </section>
          )}
          {activePage !== "Overview" &&
  activePage !== "Fish Inventory" &&
  activePage !== "Catalogue" &&
  activePage !== "Customers" &&
  activePage !== "Orders" &&
  activePage !== "Content Calendar" &&
  activePage !== "Settings" && (

              <section className="panel coming-panel">
                <div className="coming-icon"><Waves size={32} /></div>
                <h2>{activePage}</h2>
                <p>This workspace is part of the Boomi Aquatics platform.</p>
                <span>We'll build this module in the next development stage.</span>
                <button className="primary-button" onClick={() => setActivePage("Overview")}>
                  Back to Overview
                </button>
              </section>
            )}
        </div>
      </main>

      {showAdd && (
        <div className="modal-backdrop" onClick={() => {
          setShowAdd(false);
          resetForm();
        }}>
          <form className="add-modal" onSubmit={saveFish} onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">INVENTORY MANAGEMENT</span>
                <h2>{editingFish ? "Edit Fish" : "Add New Fish"}</h2>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => {
                  setShowAdd(false);
                  resetForm();
                }}
              >
                <X />
              </button>
            </div>

            <div className="form-grid">
              <label>
                Fish Name
                <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Premium Betta" />
              </label>

              <label>
                Species
                <input required value={species} onChange={e => setSpecies(e.target.value)} placeholder="e.g. Betta Fish" />
              </label>

              <label>
                Price (₹)
                <input required type="number" min="1" value={price} onChange={e => setPrice(e.target.value)} placeholder="Enter price" />
              </label>

              <label>
                Availability
                <select value={status} onChange={e => setStatus(e.target.value as FishStatus)}>
                  <option>Available</option>
                  <option>Reserved</option>
                  <option>Sold</option>
                </select>
              </label>

              <label className="full-field">
                Description
                <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Add fish details..." rows={3} />
              </label>

              <label className="full-field" style={{ display: "grid", gap: 9 }}>
                <span><ImagePlus size={17} style={{ verticalAlign: "middle" }} /> Fish Photo (maximum 50 MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setImageFile(e.target.files?.[0] ?? null)}
                />
                {imageFile && <small>Selected photo: {imageFile.name}</small>}
                {!imageFile && editingFish?.image_url && (
                  <small>Existing photo will be kept unless you select a replacement.</small>
                )}
                {imageFile && (
                  <img
                    src={URL.createObjectURL(imageFile)}
                    alt="Selected fish preview"
                    style={{ maxWidth: 180, maxHeight: 140, objectFit: "cover", borderRadius: 9 }}
                  />
                )}
              </label>

              <label className="full-field" style={{ display: "grid", gap: 9 }}>
                <span><Video size={17} style={{ verticalAlign: "middle" }} /> Fish Video (maximum 50 MB)</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setVideoFile(e.target.files?.[0] ?? null)}
                />
                {videoFile && <small>Selected video: {videoFile.name}</small>}
                {!videoFile && editingFish?.video_url && (
                  <small>Existing video will be kept unless you select a replacement.</small>
                )}
                {videoFile && (
                  <video
                    src={URL.createObjectURL(videoFile)}
                    controls
                    style={{ maxWidth: 240, maxHeight: 160, borderRadius: 9 }}
                  />
                )}
              </label>

              <div className="upload-placeholder full-field">
                <Upload size={20} />
                <strong>Media uploads use Supabase Storage</strong>
                <span>Selected files are uploaded when you save the fish listing.</span>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="secondary-button" onClick={() => {
                setShowAdd(false);
                resetForm();
              }}>
                Cancel
              </button>

              <button type="submit" className="primary-button" disabled={saving}>
                {saving ? "Uploading and Saving..." : editingFish ? "Save Changes" : <><Plus size={17} /> Save Fish</>}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const centerStyle: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexDirection: "column",
  background: "#071923",
  color: "#eaf7f7",
  padding: 20
};

const loginCardStyle: React.CSSProperties = {
  width: "100%",
  maxWidth: 420,
  display: "flex",
  flexDirection: "column",
  gap: 17,
  padding: 35,
  borderRadius: 18,
  background: "#102b38",
  border: "1px solid #24505b"
};

const loginLabelStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  color: "#d8e9ed"
};

const loginInputStyle: React.CSSProperties = {
  padding: 13,
  borderRadius: 8,
  border: "1px solid #315463",
  background: "#071923",
  color: "white",
  width: "100%",
  boxSizing: "border-box"
};

function StatCard({
  icon, label, value, note
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  note: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
        <ArrowUpRight size={17} className="stat-arrow" />
      </div>
      <p>{label}</p>
      <h2>{value}</h2>
      <small>{note}</small>
    </div>
  );
}

function QuickAction({
  icon, title, subtitle, onClick
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button className="quick-action" onClick={onClick}>
      <span className="quick-icon">{icon}</span>
      <span className="quick-text">
        <strong>{title}</strong>
        <small>{subtitle}</small>
      </span>
      <ArrowUpRight size={16} className="quick-arrow" />
    </button>
  );
}

function FishSection({
  fish, onAdd, onView, onStatus, onEdit, onDelete, onPublish
}: {
  fish: FishItem[];
  onAdd: () => void;
  onView: () => void;
  onStatus: (id: string, status: FishStatus) => void;
  onEdit: (item: FishItem) => void;
  onDelete: (item: FishItem) => void;
  onPublish: (item: FishItem) => void;
}) {
  return (
    <section className="panel fish-panel">
      <div className="panel-heading">
        <div>
          <h3>Recent Fish Listings</h3>
          <p>Manage fish details, availability and publishing.</p>
        </div>
        <button className="text-button" onClick={onView}>
          View All <ArrowUpRight size={16} />
        </button>
      </div>

      {fish.length === 0 ? (
        <div className="empty-inventory">
          <Fish size={28} />
          <p>No fish found. Add your first fish listing.</p>
          <button className="primary-button" onClick={onAdd}>
            <Plus size={17} /> Add Fish
          </button>
        </div>
      ) : (
        <div className="fish-table-wrap">
          <table className="fish-table">
            <thead>
              <tr>
                <th>FISH DETAILS</th>
                <th>SPECIES</th>
                <th>PRICE</th>
                <th>STATUS</th>
                <th>PUBLISHING</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {fish.map(item => (
                <tr key={item.id}>
                  <td>
                    <div className="fish-name-cell">
                      <img
                        src={item.image_url || "https://images.unsplash.com/photo-1524704654690-b56c05c78a00?w=500"}
                        alt={item.name}
                      />
                      <strong>{item.name}</strong>
                    </div>
                  </td>
                  <td>{item.species}</td>
                  <td className="price-cell">₹{Number(item.price).toLocaleString("en-IN")}</td>
                  <td>
                    <select
                      className={`status-select ${item.status.toLowerCase()}`}
                      value={item.status}
                      onChange={e => onStatus(item.id, e.target.value as FishStatus)}
                    >
                      <option>Available</option>
                      <option>Reserved</option>
                      <option>Sold</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className={item.is_published ? "secondary-button" : "primary-button"}
                      style={{ padding: "8px 11px", fontSize: 12, whiteSpace: "nowrap" }}
                      title={item.is_published ? "Unpublish this fish" : "Publish this fish"}
                      onClick={() => onPublish(item)}
                    >
                      <Share2 size={15} />
                      {item.is_published ? "Unpublish" : "Publish"}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 7 }}>
                      <button className="table-action" title="Edit fish" onClick={() => onEdit(item)}>
                        <Pencil size={17} />
                      </button>
                      <button className="table-action" title="Delete fish" onClick={() => onDelete(item)}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default App;
