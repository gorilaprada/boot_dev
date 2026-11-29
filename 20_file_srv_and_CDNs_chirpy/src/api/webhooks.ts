import { Request, Response } from "express";
import { NotFoundError, UnauthorizedError } from "./middleware.js";
import { updateUserToRed } from "../db/queries/users.js";
import { config } from "../config.js";
import { getAPIKey } from "./auth.js";

export async function handlerChirpyRed(req: Request, res: Response) {
  const params = req.body;
  if (params.event !== "user.upgraded") {
    res.status(204).send();
    return;
  }

  const apiKey = getAPIKey(req);
  if (apiKey !== config.api.polkaKey) {
    throw new UnauthorizedError("Request did not originate from authorized client");
  }

  const updatedUser = await updateUserToRed(params.data.userId);

  if (!updatedUser) {
    throw new NotFoundError("User not found");
  }

  res.status(204).send();
}

