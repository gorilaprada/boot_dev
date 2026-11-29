import { getRefreshTokenbyToken, revokeRefreshTokenNow } from "../db/queries/refreshTokens.js";
import { RefreshToken } from "../db/schema.js";
import { UnauthorizedError } from "./middleware.js";
import { config } from "../config.js";
import { makeJWT, getBearerToken } from "./auth.js";
import { Request, Response } from "express";

export async function handlerRefresh(req: Request, res: Response) {
  const rToken = getBearerToken(req);
  const refreshToken = await getRefreshTokenbyToken(rToken);

  const now = new Date();
  if (!refreshToken || refreshToken.revokedAt || refreshToken.expiresAt < now) {
    throw new UnauthorizedError("Refresh Token Invalid or non existant")
  }

  const accessToken = makeJWT(refreshToken.userId, config.jwt.defaultDuration, config.jwt.secret);
  const payload = {
    token: accessToken,
  }

  res.status(200).json(payload);
}

export async function handlerRevoke(req: Request, res: Response) {
  const rToken = getBearerToken(req);
  const refreshToken: RefreshToken = await getRefreshTokenbyToken(rToken);

  const now = new Date();
  if (!refreshToken || refreshToken.revokedAt || refreshToken.expiresAt < now) {
    throw new UnauthorizedError("Refresh Token Already Rovoked or Non existant")
  }

  await revokeRefreshTokenNow(refreshToken.token);

  res.status(204).send();
}
