import { Request, Response } from "express";
import { createUser, updateUser, updateUserToRed } from "../db/queries/users.js";
import { hashPassword, getBearerToken, validateJWT } from "./auth.js";
import type { NewUser, User } from "../db/schema.js";
import { BadRequestError, NotFoundError } from "./middleware.js";
import { config } from "../config.js";

export type UserResponse = Omit<User, "hashedPassword">;

export async function handlerCreateUsers(req: Request, res: Response) {
  const params = req.body;
  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }

  const newUser: NewUser = {
    email: params.email,
    hashedPassword: await hashPassword(params.password),
  };

  const user: User = await createUser(newUser);

  if (!user) {
    throw new Error("New user could not be created");
  }

  const userRes = {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
    isChirpyRed: user.isChirpyRed,
  } satisfies UserResponse;

  res.status(201).json(userRes);
}

export async function handlerUpdateUsers(req: Request, res: Response) {
  const params = req.body;
  const token = getBearerToken(req);
  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }

  const tokenUserId = validateJWT(token, config.jwt.secret);
  const email = params.email;
  const hashedPassword = await hashPassword(params.password);

  const user = await updateUser(tokenUserId, email, hashedPassword);

  if (!user) {
    throw new Error("New user could not be updated");
  }

  const userRes = {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
    isChirpyRed: user.isChirpyRed,
  } satisfies UserResponse;

  res.status(200).json(userRes);
}

