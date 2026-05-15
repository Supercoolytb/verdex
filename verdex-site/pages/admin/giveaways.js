import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";

const MODS = ["1280181568450728040"]; // Ton ID Discord

export default function AdminGiveaways() {
  const { data: session, status } = useSession();

  const [giveaways, setGiveaways] = useState({});
  const [selected, setSelected] = useState(null);

  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [newDuration, setNewDuration] = useState("");

  const [chanceUser, setChanceUser] = useState("");
  const [chanceValue, setChanceValue] = useState("");

  const [history, setHistory] = useState([]);
  const [image, setImage] = useState("");

  // Charger giveaways + historique
  const refresh = async () => {
    const res = await fetch("/api/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "getAll" })
    });
    const data = await res.json();
    setGiveaways(data.giveaways || {});

    const resHistory = await fetch("/api/history");
    const dataHistory = await resHistory.json();
    setHistory(dataHistory);
  };

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 1000); // Timer live
    return () => clearInterval(interval);
  }, []);

  if (status === "loading") return <div style={page}>Loading...</div>;
  if (!session) return <div style={page}>Login required.</div>;

  const isMod = MODS.includes(session.user.id);
  if (!isMod) return <div style={page}>Access restricted.</div>;

  // Format timer
  const formatTime = (endTime) => {
    if (!endTime) return "No timer";
    const diff = endTime - Date.now();
    if (diff <= 0) return "Finished";
    const s = Math.floor(diff / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m ${s % 60}s`;
  };

  // Créer un giveaway
  const createGiveaway = async () => {
    if (!newId || !newName) return alert("Fill all fields");

    await fetch("/api/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create",
        gwId: newId,
        newName,
        duration: newDuration ? Number(newDuration) : null
      })
    });

    setNewId("");
    setNewName("");
    setNewDuration("");
    refresh();
  };

  // Supprimer un giveaway
  const deleteGiveaway = async (id) => {
    await fetch("/api/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete",
        gwId: id
      })
    });

    if (selected === id) setSelected(null);
    refresh();
  };

  // Modifier chance
  const setChance = async () => {
    if (!selected) return alert("Select a giveaway first");
    if (!chanceUser || !chanceValue) return alert("Fill fields");

    await fetch("/api/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "setChance",
        gwId: selected,
        userId: chanceUser,
        chance: chanceValue
      })
    });

    setChanceUser("");
    setChanceValue("");
    refresh();
  };

  // Tirer un gagnant
  const drawWinner = async () => {
    if (!selected) return alert("Select a giveaway first");

    const res = await fetch("/api/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "draw",
        gwId: selected
      })
    });

    const data = await res.json();
    alert(data.winner ? "Winner: " + data.winner : "No participants");
    refresh();
  };

  // Reset
  const resetGiveaway = async () => {
    if (!selected) return alert("Select a giveaway first");

    await fetch("/api/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reset",
        gwId: selected
      })
    });

    refresh();
  };

  // Clear history
  const clearHistory = async () => {
    await fetch("/api/clearHistory", { method: "POST" });
    refresh();
  };

  return (
    <div style={dashboard}>
      {/* Sidebar */}
      <div style={sidebar}>
        <h2 style={{ color: "#00ff88" }}>VERDEX ADMIN</h2>

        <h3 style={{ marginTop: "20px" }}>🎁 Giveaways</h3>

        {Object.keys(giveaways).map(id => (
          <button
            key={id}
            style={navButton(selected === id)}
            onClick={() => setSelected(id)}
          >
            <div>
              {giveaways[id].name}
              {giveaways[id].winner && (
                <div style={{ fontSize: "12px", color: "#00ff88" }}>
                  🏆 {giveaways[id].winner}
                </div>
              )}
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#00ff88", fontWeight: "bold" }}>
                👤 {giveaways[id].participants.length}
              </div>
              <div style={{ color: "#00ff88", fontSize: "12px" }}>
                ⏳ {formatTime(giveaways[id].endTime)}
              </div>
            </div>
          </button>
        ))}

        <div style={{ marginTop: "20px" }}>
          <input
            placeholder="new id"
            value={newId}
            onChange={e => setNewId(e.target.value)}
            style={input}
          />
          <input
            placeholder="new name"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            style={input}
          />
          <input
            placeholder="duration (minutes)"
            value={newDuration}
            onChange={e => setNewDuration(e.target.value)}
            style={input}
          />
          <label htmlFor="image">Image du giveaway (URL) :</label>
          <input
            type="text"
            id="image"
            name="image"
            placeholder="https://exemple.com/image.png"
            value={image}
           onChange={(e) => setImage(e.target.value)}
          />

          <button style={primaryButton} onClick={createGiveaway}>
            ➕ Create
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={main}>
        {!selected && <h1>Select a giveaway</h1>}

        {selected && (
          <>
            <h1>{giveaways[selected].name}</h1>

            <h3>
              Timer: {formatTime(giveaways[selected].endTime)}
              {giveaways[selected].winner && (
                <span style={{ marginLeft: "10px", color: "#00ff88" }}>
                  🏆 Winner: {giveaways[selected].winner}
                </span>
              )}
            </h3>

            <h2>Participants</h2>
            <table style={table}>
              <thead>
                <tr>
                  <th style={th}>User ID</th>
                  <th style={th}>Chance</th>
                </tr>
              </thead>
              <tbody>
                {giveaways[selected].participants.map(p => (
                  <tr key={p}>
                    <td style={td}>{p}</td>
                    <td style={td}>{giveaways[selected].chances[p]}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: "20px" }}>
              <input
                placeholder="User ID"
                value={chanceUser}
                onChange={e => setChanceUser(e.target.value)}
                style={input}
              />
              <input
                placeholder="Chance"
                value={chanceValue}
                onChange={e => setChanceValue(e.target.value)}
                style={input}
              />
              <button style={primaryButton} onClick={setChance}>
                Save Chance
              </button>
            </div>

            <div style={{ marginTop: "30px" }}>
              <button style={primaryButton} onClick={drawWinner}>
                🎲 Draw Winner
              </button>
              <button style={secondaryButton} onClick={resetGiveaway}>
                🔄 Reset
              </button>
              <button style={dangerButton} onClick={() => deleteGiveaway(selected)}>
                ❌ Delete Giveaway
              </button>
            </div>
          </>
        )}

        {/* Historique */}
        <h2 style={{ marginTop: "40px" }}>🏆 Winners History</h2>

        <button style={dangerButton} onClick={clearHistory}>
          🗑️ Clear History
        </button>

        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Giveaway</th>
              <th style={th}>Winner</th>
              <th style={th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h, i) => (
              <tr key={i}>
                <td style={td}>{h.giveaway}</td>
                <td style={td}>{h.winner}</td>
                <td style={td}>{new Date(h.date).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* STYLES */

const dashboard = {
  display: "flex",
  minHeight: "100vh",
  background: "#000",
  color: "#00ff88",
  fontFamily: "Arial"
};

const sidebar = {
  width: "260px",
  background: "#0d0d0d",
  borderRight: "1px solid #00ff88",
  padding: "20px"
};

const navButton = (active) => ({
  width: "100%",
  padding: "10px",
  marginTop: "10px",
  background: active ? "#00ff88" : "transparent",
  color: active ? "#000" : "#00ff88",
  border: "1px solid #00ff88",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
  textAlign: "left",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
});

const main = {
  flex: 1,
  padding: "40px"
};

const input = {
  width: "100%",
  padding: "10px",
  marginTop: "10px",
  borderRadius: "8px",
  border: "1px solid #00ff88",
  background: "#000",
  color: "#00ff88"
};

const primaryButton = {
  background: "#00ff88",
  color: "#000",
  padding: "10px 20px",
  borderRadius: "8px",
  border: "none",
  cursor: "pointer",
  fontWeight: "bold",
  marginTop: "10px"
};

const secondaryButton = {
  background: "transparent",
  color: "#00ff88",
  padding: "10px 20px",
  borderRadius: "8px",
  border: "1px solid #00ff88",
  cursor: "pointer",
  fontWeight: "bold",
  marginLeft: "10px"
};

const dangerButton = {
  background: "#ff0044",
  color: "#fff",
  padding: "10px 20px",
  borderRadius: "8px",
  border: "none",
  cursor: "pointer",
  fontWeight: "bold",
  marginLeft: "10px",
  marginTop: "10px"
};

const table = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: "20px"
};

const th = {
  borderBottom: "1px solid #00ff88",
  padding: "10px",
  textAlign: "left"
};

const td = {
  borderBottom: "1px solid #00ff88",
  padding: "10px"
};

const page = {
  background: "#000",
  color: "#00ff88",
  minHeight: "100vh",
  padding: "40px"
};
