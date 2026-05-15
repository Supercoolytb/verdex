import fs from "fs";
import path from "path";

const historyPath = path.join(process.cwd(), "data", "history.json");

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    fs.writeFileSync(historyPath, JSON.stringify([], null, 2));
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Error clearing history:", err);
    return res.status(500).json({ error: "Failed to clear history" });
  }
}
