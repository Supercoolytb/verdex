import fs from "fs";
import path from "path";
const historyPath = path.join(process.cwd(), "data", "history.json");

function loadHistory() {
  if (!fs.existsSync(historyPath)) return [];
  return JSON.parse(fs.readFileSync(historyPath, "utf8"));
}

function saveHistory(data) {
  fs.writeFileSync(historyPath, JSON.stringify(data, null, 2));
}

let history = loadHistory();

const filePath = path.join(process.cwd(), "data", "giveaways.json");

// Charger les giveaways depuis le fichier JSON
function loadGiveaways() {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

// Sauvegarder les giveaways dans le fichier JSON
function saveGiveaways(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

let giveaways = loadGiveaways();

// Tirage automatique toutes les 60 secondes
setInterval(() => {
  let changed = false;

  for (const [id, gw] of Object.entries(giveaways)) {
    if (gw.endTime && Date.now() >= gw.endTime && !gw.winner) {
      let weighted = [];

      for (const uid of gw.participants) {
        const weight = gw.chances[uid] || 1;
        for (let i = 0; i < weight; i++) weighted.push(uid);
      }

      if (weighted.length > 0) {
        const winner = weighted[Math.floor(Math.random() * weighted.length)];
        gw.winner = winner;

        // 🔥 AJOUT HISTORIQUE ICI
         history.push({
          giveaway: id,
          winner,
          date: Date.now()
        });
        saveHistory(history);

        console.log(`Giveaway ${id} auto-drawn: ${gw.winner}`);
    } else {
        gw.winner = null;
    }


      changed = true;
    }
  }

  if (changed) saveGiveaways(giveaways);
}, 60000);

export default function handler(req, res) {
  const { action, gwId, userId, chance, newName, duration } = req.body;

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Récupérer tous les giveaways
  if (action === "getAll") {
    return res.status(200).json({ giveaways });
  }

  // Créer un giveaway
  if (action === "create") {
    giveaways[gwId] = {
      name: newName,
      participants: [],
      chances: {},
      endTime: duration ? Date.now() + duration * 60 * 1000 : null,
      winner: null
    };
    saveGiveaways(giveaways);
    return res.status(200).json({ ok: true });
  }

  // Supprimer un giveaway
  if (action === "delete") {
    delete giveaways[gwId];
    saveGiveaways(giveaways);
    return res.status(200).json({ ok: true });
  }

  const gw = giveaways[gwId];
  if (!gw) return res.status(400).json({ error: "Giveaway not found" });

  // Rejoindre un giveaway
  if (action === "join") {
    if (!gw.participants.includes(userId)) {
      gw.participants.push(userId);
      gw.chances[userId] = gw.chances[userId] || 1;
    }
    saveGiveaways(giveaways);
    return res.status(200).json({ ok: true });
  }

  // Modifier chance
  if (action === "setChance") {
    gw.chances[userId] = Number(chance);
    saveGiveaways(giveaways);
    return res.status(200).json({ ok: true });
  }

  // Tirage manuel
  if (action === "draw") {
    let weighted = [];

    for (const id of gw.participants) {
      const weight = gw.chances[id] || 1;
      for (let i = 0; i < weight; i++) weighted.push(id);
    }

    if (weighted.length === 0) {
      gw.winner = null;
      saveGiveaways(giveaways);
      return res.status(200).json({ winner: null });
    }
    

    const winner = weighted[Math.floor(Math.random() * weighted.length)];
    gw.winner = winner;
    history.push({
        giveaway: gwId,
        winner,
        date: Date.now()
});
    saveHistory(history);

    saveGiveaways(giveaways);

    return res.status(200).json({ winner });
  }

  // Reset
  if (action === "reset") {
    gw.participants = [];
    gw.chances = {};
    gw.winner = null;
    gw.endTime = null;
    saveGiveaways(giveaways);
    return res.status(200).json({ ok: true });
  }

  res.status(400).json({ error: "Invalid action" });
}
const newGiveaway = {
  title: req.body.title,
  description: req.body.description,
  image: req.body.image, // 👈 ajoute cette ligne
  createdAt: new Date(),
};
