import type { ErrorRequestHandler } from "express";
import { isProd } from "../config/env";

/** Optional helper so routes can throw errors with an explicit HTTP status. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

// Express 5 forwards rejected async handlers here automatically.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err instanceof HttpError ? err.status : 500;
  const message =
    err instanceof Error ? err.message : "Internal Server Error";

  if (status >= 500) console.error("[server] unhandled error:", err);

  res.status(status).json({
    error: {
      message,
      ...(isProd || !(err instanceof Error) ? {} : { stack: err.stack }),
    },
  });
};
