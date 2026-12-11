
import { useMemo, useState } from "react";
import {
  Package, Search, Share2, ExternalLink, Copy,
  CheckCircle2, Eye, EyeOff, Pencil, Trash2, Fish
} from "lucide-react";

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

type Props = {
  fish: FishItem[];
  onPublish: (item: FishItem) => void;
  onEdit: (item: FishItem) => void;
  onDelete: (item: FishItem) => void;
};

export default function CatalogueWorkspace({
  fish,
  onPublish,
  onEdit,
  onDelete
}: Props) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [copied, setCopied] = useState("");

  const published = fish.filter(item => item.is_published);
  const unpublished = fish.filter(item => !item.is_published);
  const available = published.filter(item => item.status === "Available");

  const filteredFish = useMemo(() => {
    return fish.filter(item => {
      const matchesSearch =
        `${item.name} ${item.species}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Published" && item.is_published) ||
        (filter === "Unpublished" && !item.is_published);

      return matchesSearch && matchesFilter;
    });
  }, [fish, search, filter]);

  async function copyLink(link: string, label: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 2500);
    } catch {
      window.prompt("Copy this link:", link);
    }
  }

  
const catalogueUrl = `${window.location.origin}/boomi-aquatics/index.html#/catalogue`;
  return (
    <div style={{ display: "grid", gap: 22 }}>
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon"><Fish /></span>
          </div>
          <p>Total Listings</p>
          <h2>{fish.length}</h2>
          <small>Complete fish inventory</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon"><Eye /></span>
          </div>
          <p>Published</p>
          <h2>{published.length}</h2>
          <small>Visible to customers</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon"><EyeOff /></span>
          </div>
          <p>Unpublished</p>
          <h2>{unpublished.length}</h2>
          <small>Hidden from customers</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon"><CheckCircle2 /></span>
          </div>
          <p>Available Online</p>
          <h2>{available.length}</h2>
          <small>Published and available</small>
        </div>
      </section>

      <section className="panel" style={{ padding: 22 }}>
        <div className="panel-heading">
          <div>
            <h3>Public Catalogue</h3>
            <p>Manage the fish collection customers can see.</p>
          </div>
          <span className="heading-icon"><Package size={20} /></span>
        </div>

        <div style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          marginTop: 20
        }}>
          <button
            className="primary-button"
            onClick={() => window.open(catalogueUrl, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink size={17} /> Open Public Catalogue
          </button>

          <button
            className="secondary-button"
            onClick={() => copyLink(catalogueUrl, "catalogue")}
          >
            <Copy size={16} />
            {copied === "catalogue" ? "Copied!" : "Copy Catalogue Link"}
          </button>
        </div>
      </section>

      <section className="panel" style={{ padding: 22 }}>
        <div className="panel-heading">
          <div>
            <h3>Catalogue Listings</h3>
            <p>Control which fish appear on your public website.</p>
          </div>
        </div>

        <div style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          margin: "20px 0"
        }}>
          <div className="search-box" style={{ flex: 1, minWidth: 180 }}>
            <Search size={17} />
            <input
              placeholder="Search fish or species..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={{
              padding: "11px 14px",
              borderRadius: 9,
              background: "#102b38",
              border: "1px solid #315463",
              color: "white"
            }}
          >
            <option value="All">All Listings</option>
            <option value="Published">Published Only</option>
            <option value="Unpublished">Unpublished Only</option>
          </select>
        </div>

        {filteredFish.length === 0 ? (
          <div className="empty-inventory">
            <Package size={30} />
            <p>No catalogue listings found.</p>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 245px), 1fr))",
            gap: 16
          }}>
            {filteredFish.map(item => (
              <article
                key={item.id}
                style={{
                  background: "#102b38",
                  border: "1px solid #24505b",
                  borderRadius: 13,
                  overflow: "hidden"
                }}
              >
                <div style={{
                  height: 165,
                  background: "#071923",
                  position: "relative"
                }}>
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover"
                      }}
                    />
                  ) : (
                    <div style={{
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                      color: "#91a7b7"
                    }}>
                      <Fish size={35} />
                    </div>
                  )}

                  <span style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    padding: "6px 10px",
                    borderRadius: 20,
                    background: item.is_published ? "#145b4b" : "#59462a",
                    color: "white",
                    fontSize: 11,
                    fontWeight: 700
                  }}>
                    {item.is_published ? "PUBLISHED" : "HIDDEN"}
                  </span>
                </div>

                <div style={{ padding: 15 }}>
                  <h3 style={{ margin: "0 0 5px", color: "#eaf7f7" }}>
                    {item.name}
                  </h3>

                  <p style={{
                    color: "#91a7b7",
                    fontSize: 13,
                    margin: "0 0 12px"
                  }}>
                    {item.species}
                  </p>

                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 12
                  }}>
                    <strong style={{ color: "#31d6c1", fontSize: 19 }}>
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </strong>
                    <span style={{ fontSize: 12, color: "#b4c9d1" }}>
                      {item.status}
                    </span>
                  </div>

                  {item.video_url && (
                    <p style={{
                      color: "#91a7b7",
                      fontSize: 12,
                      margin: "0 0 12px"
                    }}>
                      <CheckCircle2 size={13} style={{ verticalAlign: "middle" }} /> Video available
                    </p>
                  )}

                  <button
                    className={item.is_published ? "secondary-button" : "primary-button"}
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => onPublish(item)}
                  >
                    <Share2 size={15} />
                    {item.is_published ? "Unpublish Listing" : "Publish Listing"}
                  </button>

                  <div style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 9
                  }}>
                    <button
                      className="secondary-button"
                      style={{ flex: 1, justifyContent: "center", padding: 9 }}
                      onClick={() => onEdit(item)}
                    >
                      <Pencil size={14} /> Edit
                    </button>

                    <button
                      className="secondary-button"
                      style={{ flex: 1, justifyContent: "center", padding: 9 }}
                      onClick={() => copyLink(
                        ,`${window.location.origin}/boomi-aquatics/index.html#/fish/${item.id}`,
                        item.id
                      )}
                    >
                      <Copy size={14} />
                      {copied === item.id ? "Copied!" : "Copy Link"}
                    </button>

                    <button
                      className="table-action"
                      title="Delete fish"
                      onClick={() => onDelete(item)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
