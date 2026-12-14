import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import { init as initDb } from "./db";
import { api } from "./routes";

const app = express();
const PORT = process.env.PORT ?? 3000;

const publicDir = path.join(__dirname, "..", "public");

app.set("trust proxy", 1);
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use("/api", api);

// HTML shells must be registered before express.static so paths like /r/... are never
// mistaken for missing static files (and so behavior matches tsx dev and node dist).
app.get("/", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});
app.get("/review/:projectId/:stackId", (_req, res) => {
  res.sendFile(path.join(publicDir, "review.html"));
});
app.get("/review/:stackId", (_req, res) => {
  res.sendFile(path.join(publicDir, "review.html"));
});
// Short review links (preferred for sharing)
app.get("/r/:projectId/:stackId", (_req, res) => {
  res.sendFile(path.join(publicDir, "review.html"));
});
app.get("/r/:stackId", (_req, res) => {
  res.sendFile(path.join(publicDir, "review.html"));
});
// Scores: /scores/{projectId} | /scores/{projectId}/{stackId} | /scores/{projectId}/{stackId}/{sessionId}
// Legacy: /scores/{stackId}/{sessionId} — scores.html parses path and fetches accordingly
app.get(/^\/scores(\/.*)?$/, (_req, res) => {
  res.sendFile(path.join(publicDir, "scores.html"));
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/webhook-test", (_req, res) => {
  res.sendFile(path.join(publicDir, "webhook-test.html"));
});

app.use(express.static(publicDir));

initDb()
  .then(() => {
    const port = Number(PORT);
    app.listen(port, "0.0.0.0", () => {
      const storage = process.env.DATABASE_URL ? "PostgreSQL" : "JSON";
      console.log(`uhmm.link API http://localhost:${port} (LAN: 0.0.0.0:${port}) (storage: ${storage})`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  });
