import { createApp } from "./app";
import { env } from "./config/env";
import { closeDb } from "./db/connection";
import { migrate } from "./db/schema";

// Ensure the schema exists before accepting traffic (idempotent).
migrate();

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(
    `[server] listening on http://localhost:${env.port} (${env.nodeEnv})`,
  );
});

// Clean shutdown so the SQLite WAL is checkpointed on exit.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => {
      closeDb();
      process.exit(0);
    });
  });
}
