import fs from "node:fs";
import path from "node:path";
import express, { type Express } from "express";
import { env, isProd } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { facetsRouter } from "./modules/facets/facets.routes";
import { usersRouter } from "./modules/users/users.routes";

export function createApp(): Express {
  const app = express();

  app.use(express.json());

  // Dev-only permissive CORS fallback. In normal use the client shares the
  // server's origin (Vite proxy in dev, Express static in prod), so CORS isn't
  // needed — this just lets you hit the API directly from another port while
  // developing. Never enabled in production.
  if (!isProd) {
    app.use((req, res, next) => {
      res.header("Access-Control-Allow-Origin", "*");
      res.header("Access-Control-Allow-Methods", "GET,OPTIONS");
      res.header("Access-Control-Allow-Headers", "Content-Type");
      if (req.method === "OPTIONS") {
        res.sendStatus(204);
        return;
      }
      next();
    });
  }

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.use("/api/users", usersRouter);
  app.use("/api/facets", facetsRouter);
  app.use("/api", notFound); // unknown /api/* → JSON 404

  // Production: serve the built client from the same origin and fall back to
  // index.html for client-side routes. Skipped in dev (Vite serves the client).
  const indexHtml = path.join(env.clientDist, "index.html");
  if (fs.existsSync(indexHtml)) {
    app.use(express.static(env.clientDist));
    app.get(/.*/, (_req, res) => res.sendFile(indexHtml)); // SPA fallback
  } else {
    app.use(notFound);
  }

  app.use(errorHandler);

  return app;
}
