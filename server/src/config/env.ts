import path from "node:path";

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 3001),
  dbPath: process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.resolve(process.cwd(), "data/app.db"),
  seedCount: Number(process.env.SEED_COUNT ?? 5000),
  // Built client to serve in production (same origin → no CORS). Defaults to the
  // sibling client/dist; overridden in Docker via CLIENT_DIST.
  clientDist: process.env.CLIENT_DIST
    ? path.resolve(process.env.CLIENT_DIST)
    : path.resolve(process.cwd(), "../client/dist"),
} as const;

export const isProd = env.nodeEnv === "production";
