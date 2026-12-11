   

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Fish,
  ArrowRight,
  MessageCircle,
  Phone,
  Play,
  Sparkles,
  ShoppingBag,
  LockKeyhole,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type FishItem = {
  id: string;
  name: string;
  species: string;
  price: number;
  image_url: string | null;
  video_url: string | null;
  status: string;
};

export default function Home() {
  const [fish, setFish] = useState<FishItem[]>([]);
  const [contactNumber, setContactNumber] = useState("");

  useEffect(() => {
    async function loadHome() {
      const [fishResult, settingsResult] = await Promise.all([
        supabase
          .from("fish_listings")
          .select("id,name,species,price,image_url,video_url,status")
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("business_settings")
          .select("contact_number")
          .eq("id", true)
          .maybeSingle(),
      ]);

      if (!fishResult.error && fishResult.data) {
        setFish(fishResult.data as FishItem[]);
      }

      if (!settingsResult.error && settingsResult.data) {
        setContactNumber(settingsResult.data.contact_number || "");
      }
    }

    loadHome();
  }, []);

  const whatsappNumber = contactNumber.replace(/\D/g, "");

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
          padding: "17px 5%",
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
          <Fish size={30} color="#5eead4" />
          <div>
            <strong style={{ fontSize: 21 }}>BOOMI AQUATICS</strong>
            <div style={{ fontSize: 11, color: "#8daab8" }}>
              Discover beautiful aquatic life
            </div>
          </div>
        </Link>

        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <a href="#home" style={navStyle}>Home</a>
          <a href="#featured" style={navStyle}>Featured Fish</a>
          <a href="#about" style={navStyle}>About</a>
          <a href="#contact" style={navStyle}>Contact</a>

          <Link to="/catalogue" style={navButtonStyle}>
            Catalogue
          </Link>

          <Link to="/admin" style={adminButtonStyle}>
            <LockKeyhole size={15} />
            Admin Login
          </Link>
        </nav>
      </header>

      <section
        id="home"
        style={{
          padding: "85px 6%",
          background:
            "radial-gradient(ellipse at 75% 45%, #11505a 0%, #0b2635 35%, #07131f 75%)",
        }}
      >
        <div
          style={{
            maxWidth: 1150,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
            alignItems: "center",
            gap: 45,
          }}
        >
          <div>
            <div
              style={{
                color: "#5eead4",
                fontWeight: 800,
                letterSpacing: 3,
                fontSize: 12,
              }}
            >
              <Sparkles size={15} style={{ verticalAlign: "middle" }} />
              WELCOME TO BOOMI AQUATICS
            </div>

            <h1
              style={{
                fontSize: "clamp(38px, 6vw, 65px)",
                lineHeight: 1.12,
                margin: "22px 0",
              }}
            >
              Bring the beauty of the underwater world home.
            </h1>

            <p
              style={{
                color: "#a7bdc9",
                fontSize: 17,
                lineHeight: 1.8,
                maxWidth: 540,
              }}
            >
              Explore our collection of beautiful aquarium fish.
              Discover your favourites and contact Boomi Aquatics
              for enquiries.
            </p>

            <div
              style={{
                display: "flex",
                gap: 13,
                flexWrap: "wrap",
                marginTop: 30,
              }}
            >
              <Link to="/catalogue" style={primaryButtonStyle}>
                Explore Fish Collection <ArrowRight size={18} />
              </Link>

              {contactNumber && (
                <a
                  href={`tel:${contactNumber}`}
                  style={secondaryButtonStyle}
                >
                  <Phone size={17} /> Call Us
                </a>
              )}
            </div>
          </div>

          <div
            style={{
              minHeight: 330,
              borderRadius: 25,
              border: "1px solid #28606a",
              background:
                "linear-gradient(145deg, #164b53, #0b2635 65%, #07131f)",
              display: "grid",
              placeItems: "center",
              padding: 30,
              textAlign: "center",
            }}
          >
            <div>
              <Fish size={110} color="#5eead4" strokeWidth={1.2} />
              <h2 style={{ fontSize: 27, marginBottom: 8 }}>
                Discover. Explore. Enjoy.
              </h2>
              <p style={{ color: "#a7bdc9" }}>
                Your aquatic collection starts here.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        style={{
          padding: "35px 6%",
          background: "#0b1d2a",
          borderTop: "1px solid #1d3b4b",
          borderBottom: "1px solid #1d3b4b",
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 25,
            textAlign: "center",
          }}
        >
          <div>
            <Fish color="#5eead4" size={28} />
            <h3>Fish Collection</h3>
            <p style={mutedStyle}>Explore published fish listings</p>
          </div>

          <div>
            <Play color="#5eead4" size={28} />
            <h3>Photo & Video</h3>
            <p style={mutedStyle}>See available fish media</p>
          </div>

          <div>
            <MessageCircle color="#5eead4" size={28} />
            <h3>Direct Enquiries</h3>
            <p style={mutedStyle}>Contact us through WhatsApp</p>
          </div>

          <div>
            <ShoppingBag color="#5eead4" size={28} />
            <h3>Updated Listings</h3>
            <p style={mutedStyle}>Browse published inventory</p>
          </div>
        </div>
      </section>

      <section
        id="featured"
        style={{
          maxWidth: 1200,
          width: "90%",
          margin: "auto",
          padding: "75px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 15,
            marginBottom: 30,
          }}
        >
          <div>
            <div style={eyebrowStyle}>OUR COLLECTION</div>
            <h2 style={{ fontSize: 32, margin: "10px 0" }}>
              Featured Fish
            </h2>
            <p style={mutedStyle}>
              Discover some of our latest published listings.
            </p>
          </div>

          <Link to="/catalogue" style={textLinkStyle}>
            View All Fish <ArrowRight size={17} />
          </Link>
        </div>

        {fish.length === 0 ? (
          <div
            style={{
              background: "#102333",
              padding: 35,
              borderRadius: 15,
              textAlign: "center",
              color: "#9bb2c0",
            }}
          >
            New fish listings will appear here when published.
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: 22,
            }}
          >
            {fish.map((item) => (
              <Link
                key={item.id}
                to={`/fish/${item.id}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  background: "#102333",
                  border: "1px solid #1d3b4b",
                  borderRadius: 15,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: 190,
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
                      <Fish size={50} color="#5eead4" />
                    </div>
                  )}

                  {item.video_url && (
                    <span
                      style={{
                        position: "absolute",
                        right: 12,
                        bottom: 12,
                        background: "#07131fdd",
                        padding: "6px 10px",
                        borderRadius: 20,
                        fontSize: 12,
                      }}
                    >
                      <Play size={12} style={{ verticalAlign: "middle" }} />
                      {" "}Video
                    </span>
                  )}
                </div>

                <div style={{ padding: 17 }}>
                  <div style={eyebrowStyle}>{item.species}</div>
                  <h3 style={{ margin: "9px 0" }}>{item.name}</h3>
                  <strong style={{ fontSize: 21 }}>
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </strong>
                  <p style={{ color: "#5eead4", fontSize: 13 }}>
                    {item.status} · View Details →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section
        id="about"
        style={{
          background: "#0b1d2a",
          borderTop: "1px solid #1d3b4b",
          borderBottom: "1px solid #1d3b4b",
          padding: "70px 6%",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 750, margin: "auto" }}>
          <div style={eyebrowStyle}>ABOUT BOOMI AQUATICS</div>
          <h2 style={{ fontSize: 32, margin: "12px 0 20px" }}>
            A world of aquatic beauty
          </h2>
          <p style={{ color: "#a7bdc9", lineHeight: 1.9 }}>
            Boomi Aquatics brings together a collection of aquarium fish
            for people who appreciate aquatic life. Browse our published
            collection and contact us to enquire about individual fish.
          </p>
          <Link to="/catalogue" style={primaryButtonStyle}>
            Browse Our Catalogue <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section
        id="contact"
        style={{
          maxWidth: 900,
          width: "90%",
          margin: "auto",
          padding: "70px 0",
          textAlign: "center",
        }}
      >
        <div style={eyebrowStyle}>GET IN TOUCH</div>
        <h2 style={{ fontSize: 32, margin: "12px 0" }}>
          Looking for a particular fish?
        </h2>
        <p style={mutedStyle}>
          Explore our catalogue or contact Boomi Aquatics directly.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 13,
            flexWrap: "wrap",
            marginTop: 25,
          }}
        >
          <Link to="/catalogue" style={primaryButtonStyle}>
            <ShoppingBag size={18} /> Browse Catalogue
          </Link>

          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                "Hello Boomi Aquatics, I would like to enquire about your fish collection."
              )}`}
              target="_blank"
              rel="noreferrer"
              style={{
                ...primaryButtonStyle,
                background: "#128c55",
              }}
            >
              <MessageCircle size={18} /> WhatsApp Us
            </a>
          )}
        </div>
      </section>

      <footer
        style={{
          background: "#091a28",
          borderTop: "1px solid #1d3b4b",
          textAlign: "center",
          padding: 25,
          color: "#7894a3",
          fontSize: 13,
        }}
      >
        <strong style={{ color: "#5eead4" }}>BOOMI AQUATICS</strong>
        <p>Discover beautiful aquatic life.</p>
        © {new Date().getFullYear()} Boomi Aquatics. All rights reserved.
      </footer>
    </main>
  );
}

const navStyle: React.CSSProperties = {
  color: "#c0d2dc",
  textDecoration: "none",
  fontSize: 13,
};

const navButtonStyle: React.CSSProperties = {
  background: "#0d9488",
  color: "white",
  textDecoration: "none",
  padding: "11px 16px",
  borderRadius: 9,
  fontWeight: 700,
  fontSize: 13,
};

const adminButtonStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 7,
  background: "#164e63",
  border: "1px solid #5eead4",
  color: "#5eead4",
  textDecoration: "none",
  padding: "11px 16px",
  borderRadius: 9,
  fontWeight: 700,
  fontSize: 13,
};

const primaryButtonStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 9,
  background: "#0d9488",
  color: "white",
  textDecoration: "none",
  padding: "13px 19px",
  borderRadius: 10,
  fontWeight: 700,
  fontSize: 14,
};

const secondaryButtonStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 9,
  background: "#173849",
  color: "white",
  textDecoration: "none",
  padding: "13px 19px",
  borderRadius: 10,
  fontWeight: 700,
  fontSize: 14,
};

const mutedStyle: React.CSSProperties = {
  color: "#91aab8",
  lineHeight: 1.7,
};

const eyebrowStyle: React.CSSProperties = {
  color: "#5eead4",
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: 2,
};

const textLinkStyle: React.CSSProperties = {
  color: "#5eead4",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  fontWeight: 700,
};

          
            
             
