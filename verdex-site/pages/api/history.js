import fs from "fs";
import path from "path";

const historyPath = path.join(process.cwd(), "data", "history.json");

export default function handler(req, res) {
  if (!fs.existsSync(historyPath)) {
    return res.status(200).json([]);
  }

  const history = JSON.parse(fs.readFileSync(historyPath, "utf8"));
  return res.status(200).json(history);
}
