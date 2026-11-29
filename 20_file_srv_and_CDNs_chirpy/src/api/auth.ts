import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { UnauthorizedError } from "./middleware.js";
import { Request, Response } from "express";
import { config } from "../config.js";
import { NewRefreshToken } from "../db/schema.js";
import { createRefreshToken } from "../db/queries/refreshTokens.js";

type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;


export async function hashPassword(password: string): Promise<string> {
  return await argon2.hash(password);
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + expiresIn;

  const token = jwt.sign(
    {
      iss: config.jwt.issuer,
      sub: userID,
      iat: issuedAt,
      exp: expiresAt,
    } satisfies Payload,
    secret,
    { algorithm: "HS256" },
  );

  return token;
}

export function validateJWT(tokenString: string, secret: string): string {
  let decoded: Payload;
  try {
    decoded = jwt.verify(tokenString, secret) as JwtPayload;
  } catch (e) {
    throw new UnauthorizedError("Invalid token");
  }

  if (decoded.iss !== config.jwt.issuer) {
    throw new UnauthorizedError("Invalid issuer");
  }

  if (!decoded.sub) {
    throw new UnauthorizedError("No user ID in token");
  }

  return decoded.sub;
}

export function getBearerToken(req: Request): string {
  const auth = req.get("Authorization");
  if (!auth) {
    throw new UnauthorizedError("Malformed Authorization Header");
  }

  const authSplit = auth.split(" ");
  if (auth.length < 2 || authSplit[0] !== "Bearer") {
    throw new UnauthorizedError("Malformed authorization header");
  }

  const token_string = authSplit[1];
  return token_string;
}

export function makeRefreshToken(): string {
  return randomBytes(32).toString("hex");
}

export async function storeRefreshToken(userId: string) {
  const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
  const refreshToken = await createRefreshToken({
    token: makeRefreshToken(),
    userId: userId,
    expiresAt: expiresAt,
  } satisfies NewRefreshToken);

  return refreshToken;
}

export function getAPIKey(req: Request): string {
  const auth = req.get("Authorization");
  if (!auth) {
    throw new UnauthorizedError("Malformed Authorization Header");
  }

  const authSplit = auth.split(" ");
  if (auth.length < 2 || authSplit[0] !== "ApiKey") {
    throw new UnauthorizedError("Malformed authorization header");
  }

  const apiKey = authSplit[1];
  return apiKey;
}
