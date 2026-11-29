import { Request, Response, NextFunction } from "express";
import { config } from "../config.js";

export function middlewareLogResponses(req: Request, res: Response, next: NextFunction) {
  res.on("finish", () => {
    const code = res.statusCode;
    if (code < 300) {
      return;
    }
    console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${code}`);
  })

  next();
}

export function middlewareMetricsInc(_: Request, __: Response, next: NextFunction) {
  config.api.fileserverHits++;

  next();
}

// =====================
//   Error Handling
// =====================

export function middlewareError(err: Error, req: Request, res: Response, next: NextFunction) {
  switch (true) {
    case err instanceof BadRequestError:
      res.status(400).json({ error: err.message });
      break;
    case err instanceof UnauthorizedError:
      res.status(401).json({ error: err.message });
      break;
    case err instanceof ForbiddenError:
      res.status(403).json({ error: err.message });
      break;
    case err instanceof NotFoundError:
      res.status(404).json({ error: err.message });
      break;
    default:
      res.status(500).json({ error: "Something went wrong on our end" });
      break;
  }
}

export class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
  }
}
