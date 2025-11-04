import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { listProducts } from "./routes/products";

// In-memory push subscription store (demo only)
const pushSubscriptions: any[] = [];

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // E‑commerce demo routes
  app.get('/api/products', listProducts);

  // Push (demo) routes: no VAPID keys by default; used to accept/store subscriptions
  app.get('/api/push/vapidPublicKey', (_req, res) => {
    const key = process.env.VAPID_PUBLIC_KEY || null;
    res.json({ key });
  });

  app.post('/api/push/subscribe', (req, res) => {
    const sub = req.body;
    if (sub && !pushSubscriptions.find((s) => JSON.stringify(s) === JSON.stringify(sub))) {
      pushSubscriptions.push(sub);
    }
    res.status(201).json({ ok: true });
  });

  return app;
}
