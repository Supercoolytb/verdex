import { useRouter } from "next/router";
import { useSession, signIn } from "next-auth/react";
import { useEffect, useState } from "react";

export default function GiveawayPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session } = useSession();

  const [gw, setGw] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [winner, setWinner] = useState(null);

  // Charger le giveaway
  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      const res = await fetch("/api/giveaways", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "getAll" })
      });

      const data = await res.json();
      const g = data.giveaways[id];

      setGw(g || null);
      setWinner(g?.winner || null);

      if (g?.endTime) {
        const diff = g.endTime - Date.now();
        setTimeLeft(diff > 0 ? diff : 0);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, [id]);

  // Timer live local
  useEffect(() => {
    if (!gw || !gw.endTime) return;

    const interval = setInterval(() => {
      const diff = gw.endTime - Date.now();
      setTimeLeft(diff > 0 ? diff : 0);
    }, 1000);

    return () => clearInterval(interval);
  }, [gw]);

  if (!session) {
    return (
      <div style={page}>
        <h1>Login required</h1>
        <button style={btn} onClick={() => signIn("discord")}>
          Login with Discord
        </button>
      </div>
    );
  }

  const join = async () => {
    await fetch("/api/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "join",
        gwId: id,
        userId: session.user.id
      })
    });
    alert("You joined the giveaway!");
  };

  const formatTime = (ms) => {
    if (ms == null) return "No timer";
    if (ms <= 0) return "Finished";
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m ${s % 60}s`;
  };

  return (
    <div style={page}>
      <h1>🎁 {gw?.name || id?.toUpperCase()}</h1>

      {/* 🔥 AFFICHAGE DE L'IMAGE DU GIVEAWAY */}
      {gw?.image && (
        <img
          src={gw.image}
          alt="Giveaway image"
          style={{
            width: "100%",
            maxWidth: "400px",
            borderRadius: "10px",
            marginTop: "20px",
            marginBottom: "20px"
          }}
        />
      )}

      {gw?.endTime && (
        <h2 style={{ color: "#00ff88" }}>
          ⏳ Time left: {formatTime(timeLeft)}
        </h2>
      )}

      {winner && (
        <h2 style={{ color: "#00ff88", marginTop: "20px" }}>
          🏆 Winner: {winner}
        </h2>
      )}

      {!winner && (
        <button style={btn} onClick={join}>
          Join Giveaway
        </button>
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

const btn = {
  background: "#00ff88",
  color: "#000",
  padding: "12px 20px",
  borderRadius: "8px",
  border: "none",
  fontWeight: "bold",
  cursor: "pointer",
  marginTop: "20px"
};
