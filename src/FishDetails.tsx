
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Fish,
  ArrowLeft,
  Phone,
  MessageCircle,
  Share2,
} from "lucide-react";
import { supabase } from "./lib/supabase";

type FishItem = {
  id: string;
  name: string;
  species: string;
  price: number;
  description: string | null;
  image_url: string | null;
  video_url: string | null;
  status: "Available" | "Reserved" | "Sold";
};

export default function FishDetails() {
  const { id } = useParams<{ id: string }>();

  const [fish, setFish] = useState<FishItem | null>(null);
  const [contactNumber, setContactNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFish() {
      if (!id) {
        setError("Fish listing not found.");
        setLoading(false);
        return;
      }

      const [fishResult, settingsResult] = await Promise.all([
        supabase
          .from("fish_listings")
          .select("*")
          .eq("id", id)
          .eq("is_published", true)
          .maybeSingle(),

        supabase
          .from("business_settings")
          .select("contact_number")
          .eq("id", true)
          .maybeSingle(),
      ]);

      if (fishResult.error) {
        setError(fishResult.error.message);
      } else if (!fishResult.data) {
        setError("This fish listing is unavailable or has been unpublished.");
      } else {
        setFish(fishResult.data as FishItem);
      }

      if (!settingsResult.error && settingsResult.data) {
        setContactNumber(settingsResult.data.contact_number || "");
      }

      setLoading(false);
    }

    loadFish();
  }, [id]);

  async function shareFish() {
    if (!fish) return;

    const shareData = {
      title: `${fish.name} | Boomi Aquatics`,
      text: `Check out ${fish.name} at Boomi Aquatics!`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("Fish link copied!");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        alert("Unable to share this link.");
      }
    }
  }

  const whatsappNumber = contactNumber.replace(/\D/g, "");

  const whatsappLink = fish
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hello Boomi Aquatics, I am interested in ${fish.name} (${fish.species}).`
      )}`
    : "#";

  const statusColor =
    fish?.status === "Available"
      ? "#087f5b"
      : fish?.status === "Reserved"
        ? "#a16207"
        : "#64748b";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#07131f",
        color: "#eaf7fa",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <header
        style={{
          background: "#091a28",
          borderBottom: "1px solid #1d3b4b",
          padding: "20px 4%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 15,
        }}
      >
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: "white",
            textDecoration: "none",
          }}
        >
          <Fish size={28} color="#5eead4" />
          <strong style={{ fontSize: 21 }}>BOOMI AQUATICS</strong>
        </Link>

        <Link
          to="/catalogue"
          style={{
            color: "#5eead4",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          <ArrowLeft size={17} />
          Back to Catalogue
        </Link>
      </header>

      <section
        style={{
          width: "min(1000px, 92%)",
          margin: "45px auto",
        }}
      >
        {loading ? (
          <p style={{ textAlign: "center", padding: 70 }}>
            Loading fish details...
          </p>
        ) : error ? (
          <div
            style={{
              background: "#102333",
              borderRadius: 15,
              padding: 35,
              textAlign: "center",
            }}
          >
            <Fish size={40} color="#5eead4" />
            <h2>Fish Not Available</h2>
            <p style={{ color: "#9bb2c0" }}>{error}</p>
            <Link
              to="/catalogue"
              style={{ color: "#5eead4" }}
            >
              Return to Catalogue
            </Link>
          </div>
        ) : fish ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 350px), 1fr))",
              gap: 30,
              alignItems: "start",
            }}
          >
            <div>
              {fish.image_url ? (
                <img
                  src={fish.image_url}
                  alt={fish.name}
                  style={{
                    width: "100%",
                    maxHeight: 500,
                    objectFit: "cover",
                    borderRadius: 16,
                    background: "#102333",
                  }}
                />
              ) : (
                <div
                  style={{
                    height: 350,
                    display: "grid",
                    placeItems: "center",
                    background: "#102333",
                    borderRadius: 16,
                  }}
                >
                  <Fish size={65} color="#5eead4" />
                </div>
              )}

              {fish.video_url && (
                <div style={{ marginTop: 22 }}>
                  <h3>Fish Video</h3>
                  <video
                    src={fish.video_url}
                    controls
                    playsInline
                    preload="metadata"
                    style={{
                      width: "100%",
                      maxHeight: 400,
                      borderRadius: 12,
                      background: "black",
                    }}
                  >
                    Your browser does not support video playback.
                  </video>
                </div>
              )}
            </div>

            <div
              style={{
                background: "#102333",
                border: "1px solid #1d3b4b",
                borderRadius: 16,
                padding: 25,
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  background: statusColor,
                  padding: "7px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {fish.status}
              </div>

              <p
                style={{
                  color: "#5eead4",
                  marginTop: 22,
                  fontSize: 13,
                }}
              >
                {fish.species}
              </p>

              <h1 style={{ fontSize: 34, margin: "8px 0 15px" }}>
                {fish.name}
              </h1>

              <div style={{ fontSize: 30, fontWeight: 800 }}>
                ₹{Number(fish.price).toLocaleString("en-IN")}
              </div>

              <hr
                style={{
                  border: 0,
                  borderTop: "1px solid #294454",
                  margin: "24px 0",
                }}
              />

              <h3>About this fish</h3>
              <p style={{ color: "#a8bdc8", lineHeight: 1.8 }}>
                {fish.description || "Contact us for more information about this fish."}
              </p>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginTop: 30,
                }}
              >
                {contactNumber && (
                  <>
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        background: "#128c55",
                        color: "white",
                        textDecoration: "none",
                        padding: 14,
                        borderRadius: 10,
                        textAlign: "center",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 9,
                      }}
                    >
                      <MessageCircle size={19} />
                      Enquire on WhatsApp
                    </a>

                    <a
                      href={`tel:${contactNumber}`}
                      style={{
                        background: "#164e63",
                        color: "white",
                        textDecoration: "none",
                        padding: 14,
                        borderRadius: 10,
                        textAlign: "center",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 9,
                      }}
                    >
                      <Phone size={19} />
                      Call Boomi Aquatics
                    </a>
                  </>
                )}

                <button
                  onClick={shareFish}
                  style={{
                    background: "#203746",
                    color: "white",
                    border: 0,
                    padding: 14,
                    borderRadius: 10,
                    cursor: "pointer",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 9,
                  }}
                >
                  <Share2 size={19} />
                  Share Fish Listing
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <footer
        style={{
          borderTop: "1px solid #1d3b4b",
          textAlign: "center",
          padding: 25,
          color: "#7894a3",
        }}
      >
        © {new Date().getFullYear()} Boomi Aquatics. All rights reserved.
      </footer>
    </main>
  );
}
