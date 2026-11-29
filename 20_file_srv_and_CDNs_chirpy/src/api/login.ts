import { Request, Response } from "express";
import { BadRequestError, UnauthorizedError } from "./middleware.js";
import { getUserByEmail } from "../db/queries/users.js";
import { checkPasswordHash, makeJWT, storeRefreshToken } from "./auth.js";
import { config } from "../config.js";
import type { UserResponse } from "./users.js";


type LoginResponse = UserResponse & {
  token: string;
  refreshToken: string;
}


export async function handlerLogin(req: Request, res: Response) {
  const params = req.body;
  if (!params.email || !params.password) {
    throw new BadRequestError("Please provide email and password");
  }

  const user = await getUserByEmail(params.email);
  const passwordCheck = await checkPasswordHash(params.password, user.hashedPassword);
  if (!user || !passwordCheck) {
    throw new UnauthorizedError("incorrect email or password");
  }

  const token = makeJWT(user.id, config.jwt.defaultDuration, config.jwt.secret);

  const refreshToken = await storeRefreshToken(user.id);

  const loginRes = {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
    isChirpyRed: user.isChirpyRed,
    token: token,
    refreshToken: refreshToken.token,
  } satisfies LoginResponse;

  res.status(200).json(loginRes);
}





