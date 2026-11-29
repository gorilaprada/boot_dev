import { Request, Response } from "express";
import { config } from "../config.js";
import { ForbiddenError } from "./middleware.js";
import { resetUsersDb } from "../db/queries/users.js";

export async function handlerReset(_: Request, res: Response) {
  if (config.api.platform !== "dev") {
    throw new ForbiddenError("Cannot perform reset - you are not in a dev env");
  }

  config.api.fileserverHits = 0;
  await resetUsersDb();
  res.status(200).send("users table and hits reset to 0");
}
