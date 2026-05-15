import { kv } from "@vercel/kv";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { action, gwId, userId, chance, newName, duration, image } = req.body;

  // Charger giveaways depuis KV
  let giveaways = (await kv.get("giveaways")) || {};

  // Charger historique
  let history = (await kv.get("history")) || [];

  // GET ALL
  if (action === "getAll") {
    return res.status(200).json({ giveaways });
  }

  // CREATE
  if (action === "create") {
    giveaways[gwId] = {
      name: newName,
      participants: [],
      chances: {},
      endTime: duration ? Date.now() + duration * 60 * 1000 : null,
      winner: null,
      image: image || null
    };

    await kv.set("giveaways", giveaways);
    return res.status(200).json({ ok: true });
  }

  // DELETE
  if (action === "delete") {
    delete giveaways[gwId];
    await kv.set("giveaways", giveaways);
    return res.status(200).json({ ok: true });
  }

  const gw = giveaways[gwId];
  if (!gw) return res.status(400).json({ error: "Giveaway not found" });

  // JOIN
  if (action === "join") {
    if (!gw.participants.includes(userId)) {
      gw.participants.push(userId);
      gw.chances[userId] = gw.chances[userId] || 1;
    }

    await kv.set("giveaways", giveaways);
    return res.status(200).json({ ok: true });
  }

  // SET CHANCE
  if (action === "setChance") {
    gw.chances[userId] = Number(chance);
    await kv.set("giveaways", giveaways);
    return res.status(200).json({ ok: true });
  }

  // DRAW WINNER
  if (action === "draw") {
    let weighted = [];

    for (const id of gw.participants) {
      const weight = gw.chances[id] || 1;
      for (let i = 0; i < weight; i++) weighted.push(id);
    }

    if (weighted.length === 0) {
      gw.winner = null;
      await kv.set("giveaways", giveaways);
      return res.status(200).json({ winner: null });
    }

    const winner = weighted[Math.floor(Math.random() * weighted.length)];
    gw.winner = winner;

    history.push({
      giveaway: gwId,
      winner,
      date: Date.now()
    });

    await kv.set("history", history);
    await kv.set("giveaways", giveaways);

    return res.status(200).json({ winner });
  }

  // RESET
  if (action === "reset") {
    gw.participants = [];
    gw.chances = {};
    gw.winner = null;
    gw.endTime = null;

    await kv.set("giveaways", giveaways);
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: "Invalid action" });
}
