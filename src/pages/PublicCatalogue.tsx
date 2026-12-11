
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Fish,
  Phone,
  MessageCircle,
  Play,
  X,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { supabase } from "../lib/supabase";
type FishItem = {
  id: string;
  name: string;
  species: string;
  price: number;
  description: string | null;
  image_url: string | null;
  video_url: string | null;
  status: "Available" | "Reserved" | "Sold";
  is_published: boolean;
  created_at: string;
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#07131f",
    color: "#eaf7fa",
    fontFamily: "Arial, sans-serif",
  } as React.CSSProperties,
  container: {
    width: "min(1200px, 92%)",
    margin: "0 auto",
  } as React.CSSProperties,
  card: {
    background: "#102333",
    border: "1px solid #1d3b4b",
    borderRadius: 16,
    overflow: "hidden",
  } as React.CSSProperties,
  button: {
    border: 0,
    borderRadius: 9,
    padding: "11px 15px",
    cursor: "pointer",
    fontWeight: 700,
  } as React.CSSProperties,
};

export default function PublicCatalogue() {
  const [fish, setFish] = useState<FishItem[]>([]);
  const [contactNumber, setContactNumber] = useState("");
  const [search, setSearch] = useState("");
  const [selectedSpecies, setSelectedSpecies] = useState("All");
  const [selectedFish, setSelectedFish] = useState<FishItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCatalogue() {
    setLoading(true);
    setError("");

    const [fishResult, settingsResult] = await Promise.all([
      supabase
        .from("fish_listings")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("business_settings")
        .select("contact_number")
        .eq("id", true)
        .maybeSingle(),
    ]);

    if (fishResult.error) {
      setError(fishResult.error.message);
      setFish([]);
    } else {
      setFish((fishResult.data || []) as FishItem[]);
    }

    if (!settingsResult.error && settingsResult.data) {
      setContactNumber(settingsResult.data.contact_number || "");
    }

    setLoading(false);
  }

  useEffect(() => {
    loadCatalogue();
  }, []);

  const speciesList = useMemo(
    () => ["All", ...Array.from(new Set(fish.map((item) => item.species)))],
    [fish]
  );

  const filteredFish = useMemo(() => {
    return fish.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.species.toLowerCase().includes(search.toLowerCase());

      const matchesSpecies =
        selectedSpecies === "All" || item.species === selectedSpecies;

      return matchesSearch && matchesSpecies;
    });
  }, [fish, search, selectedSpecies]);

  const whatsappNumber = contactNumber.replace(/\D/g, "");

  function whatsappLink(item: FishItem) {
    const message = `Hello Boomi Aquatics, I am interested in ${item.name} (${item.species}).`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  return (
    <main style={styles.page}>
      <header
        style={{
          borderBottom: "1px solid #1d3b4b",
          background: "#091a28",
          padding: "20px 0",
        }}
      >
        <div
          style={{
            ...styles.container,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 15,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                background: "#0d9488",
                borderRadius: 12,
                padding: 11,
              }}
            >
              <Fish size={27} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 21, fontWeight: 800 }}>
                BOOMI AQUATICS
              </div>
              <div style={{ color: "#8daab8", fontSize: 12 }}>
                Discover beautiful aquatic life
              </div>
            </div>
          </div>

          {contactNumber && (
            <a
              href={`tel:${contactNumber}`}
              style={{
                color: "#8ce9dc",
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              <Phone size={17} />
              Contact us
            </a>
          )}
        </div>
      </header>

      <section
        style={{
          ...styles.container,
          paddingTop: 55,
          paddingBottom: 35,
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: "#5eead4",
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 3,
          }}
        >
          OUR FISH COLLECTION
        </div>
        <h1 style={{ fontSize: "clamp(30px, 5vw, 48px)", margin: "14px 0" }}>
          Find Your Perfect Fish
        </h1>
        <p style={{ color: "#9bb2c0", lineHeight: 1.7 }}>
          Explore our published collection of beautiful aquarium fish.
          Contact us directly for enquiries and availability.
        </p>
      </section>

      <section style={{ ...styles.container, paddingBottom: 70 }}>
        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 25,
          }}
        >
          <div
            style={{
              flex: "1 1 240px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#102333",
              border: "1px solid #294454",
              borderRadius: 10,
              padding: "0 13px",
            }}
          >
            <Search color="#8daab8" size={19} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search fish or species..."
              style={{
                width: "100%",
                background: "transparent",
                border: 0,
                outline: 0,
                color: "white",
                padding: 14,
                fontSize: 14,
              }}
            />
          </div>

          <select
            value={selectedSpecies}
            onChange={(event) => setSelectedSpecies(event.target.value)}
            style={{
              background: "#102333",
              color: "white",
              border: "1px solid #294454",
              borderRadius: 10,
              padding: "0 15px",
              minWidth: 150,
            }}
          >
            {speciesList.map((species) => (
              <option key={species} value={species}>
                {species === "All" ? "All species" : species}
              </option>
            ))}
          </select>

          <button
            onClick={loadCatalogue}
            style={{
              ...styles.button,
              background: "#164e63",
              color: "white",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            color: "#91aab8",
            fontSize: 13,
            marginBottom: 18,
          }}
        >
          <span>{filteredFish.length} published fish</span>
          <span>Updated from our catalogue</span>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "#9bb2c0" }}>
            Loading fish catalogue...
          </div>
        ) : error ? (
          <div
            style={{
              textAlign: "center",
              padding: 30,
              color: "#fca5a5",
              background: "#2b1720",
              borderRadius: 12,
            }}
          >
            Could not load catalogue: {error}
            <div style={{ marginTop: 15 }}>
              <button
                onClick={loadCatalogue}
                style={{ ...styles.button, background: "#0d9488", color: "white" }}
              >
                Try again
              </button>
            </div>
          </div>
        ) : filteredFish.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 60,
              background: "#102333",
              borderRadius: 15,
              color: "#9bb2c0",
            }}
          >
            <ShoppingBag size={35} />
            <h3>No published fish found</h3>
            <p>Try another search or check back later.</p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(245px, 1fr))",
              gap: 22,
            }}
          >
            {filteredFish.map((item) => (
              <article key={item.id} style={styles.card}>
                <div
                  style={{
                    height: 210,
                    background: "#0a1925",
                    position: "relative",
                  }}
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        height: "100%",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Fish size={48} color="#4b7181" />
                    </div>
                  )}

                  <span
                    style={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      background:
                        item.status === "Available"
                          ? "#087f5b"
                          : item.status === "Reserved"
                            ? "#a16207"
                            : "#64748b",
                      color: "white",
                      padding: "6px 10px",
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {item.status}
                  </span>

                  {item.video_url && (
                    <span
                      style={{
                        position: "absolute",
                        bottom: 12,
                        right: 12,
                        background: "#07131fdd",
                        color: "white",
                        padding: "7px 10px",
                        borderRadius: 20,
                        display: "flex",
                        gap: 5,
                        alignItems: "center",
                        fontSize: 12,
                      }}
                    >
                      <Play size={13} /> Video
                    </span>
                  )}
                </div>

                <div style={{ padding: 17 }}>
                  <div style={{ color: "#5eead4", fontSize: 12 }}>
                    {item.species}
                  </div>
                  <h3 style={{ margin: "7px 0", fontSize: 19 }}>
                    {item.name}
                  </h3>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      margin: "12px 0",
                    }}
                  >
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </div>

                  <p
                    style={{
                      color: "#9bb2c0",
                      fontSize: 13,
                      lineHeight: 1.6,
                      minHeight: 38,
                    }}
                  >
                    {item.description || "Contact us for more details."}
                  </p>

                  <button
                   onClick={() => { window.location.hash = `/fish/${item.id}`; }}
                    style={{
                      ...styles.button,
                      width: "100%",
                      background: "#0d9488",
                      color: "white",
                      marginTop: 10,
                    }}
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer
        style={{
          borderTop: "1px solid #1d3b4b",
          textAlign: "center",
          padding: 25,
          color: "#7894a3",
          fontSize: 13,
        }}
      >
        © {new Date().getFullYear()} Boomi Aquatics. All rights reserved.
      </footer>

      {selectedFish && (
        <div
          onClick={() => setSelectedFish(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "#000b",
            display: "grid",
            placeItems: "center",
            padding: 16,
            overflowY: "auto",
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "min(650px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#102333",
              border: "1px solid #294454",
              borderRadius: 16,
              padding: 20,
              position: "relative",
            }}
          >
            <button
              onClick={() => setSelectedFish(null)}
              aria-label="Close details"
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                zIndex: 2,
                background: "#07131f",
                color: "white",
                border: 0,
                borderRadius: 50,
                padding: 8,
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            {selectedFish.image_url && (
              <img
                src={selectedFish.image_url}
                alt={selectedFish.name}
                style={{
                  width: "100%",
                  maxHeight: 300,
                  objectFit: "cover",
                  borderRadius: 10,
                }}
              />
            )}

            <h2>{selectedFish.name}</h2>
            <p style={{ color: "#5eead4" }}>{selectedFish.species}</p>
            <h2>₹{Number(selectedFish.price).toLocaleString("en-IN")}</h2>
            <p style={{ color: "#9bb2c0", lineHeight: 1.7 }}>
              {selectedFish.description || "Contact us for more details."}
            </p>
            <p>
              Status: <strong>{selectedFish.status}</strong>
            </p>

            {selectedFish.video_url && (
              <div style={{ marginTop: 20 }}>
                <h3>Fish Video</h3>
                <video
                  src={selectedFish.video_url}
                  controls
                  playsInline
                  preload="metadata"
                  style={{
                    width: "100%",
                    maxHeight: 350,
                    borderRadius: 10,
                    background: "black",
                  }}
                >
                  Your browser does not support video playback.
                </video>
              </div>
            )}

            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 22,
              }}
            >
              {contactNumber && (
                <>
                  <a
                    href={whatsappLink(selectedFish)}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      ...styles.button,
                      background: "#128c55",
                      color: "white",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <MessageCircle size={17} /> WhatsApp
                  </a>
                  <a
                    href={`tel:${contactNumber}`}
                    style={{
                      ...styles.button,
                      background: "#164e63",
                      color: "white",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Phone size={17} /> Call Now
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
