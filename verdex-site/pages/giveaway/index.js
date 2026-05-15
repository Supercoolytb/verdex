import Link from "next/link";
import { useEffect, useState } from "react";

export default function GiveawayList() {
  const [giveaways, setGiveaways] = useState({});

  useEffect(() => {
    const fetchGiveaways = async () => {
      const res = await fetch("/api/giveaways", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "getAll" })
      });
      const data = await res.json();
      setGiveaways(data.giveaways || {});
    };
    fetchGiveaways();
  }, []);

  const gwKeys = Object.keys(giveaways);

  return (
    <div style={page}>
      <h1>🎁 Choose a Giveaway</h1>

      {gwKeys.length === 0 ? (
        <p style={{ color: "#888", marginTop: "20px" }}>
          No giveaways available yet. Come back later!
        </p>
      ) : (
        gwKeys.map((id) => (
          <Link
            key={id}
             href={`/giveaway/${id}`}
             style={{ textDecoration: "none", color: "#00ff88" }}
            >
            <div style={box}>
             <span style={{ color: "#00ff88" }}>{giveaways[id].name}</span>
              <span style={{ color: "#00ff88", fontWeight: "bold" }}>
               👤 {giveaways[id].participants.length}
             </span>
             </div>
        </Link>

        ))
      )}
    </div>
  );
}

const page = {
  background: "#000",
  color: "#00ff88",
  minHeight: "100vh",
  padding: "40px",
  fontFamily: "Arial"
};

const box = {
  background: "#0d0d0d",
  border: "1px solid #00ff88",
  padding: "20px",
  borderRadius: "10px",
  marginBottom: "20px",
  cursor: "pointer",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};
