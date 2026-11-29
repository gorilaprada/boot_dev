import { Request, Response } from "express";
import { BadRequestError, ForbiddenError, NotFoundError } from "./middleware.js";
import { Chirp, NewChirp } from "../db/schema.js";
import { createChirp, getChirpById, deleteChirpById, getChirps } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "./auth.js";
import { config } from "../config.js";

export async function handlerChirps(req: Request, res: Response) {
  const params = req.body;
  if (!params.body) {
    throw new BadRequestError("Missing required fields");
  }

  const token = getBearerToken(req);
  const tokenUserId = validateJWT(token, config.jwt.secret);

  const newChirp: NewChirp = {
    body: validateChirp(params.body),
    userId: tokenUserId,
  };

  const chirp: Chirp = await createChirp(newChirp);

  res.status(201).json(chirp);
}

export async function handlerGetChirps(req: Request, res: Response) {
  const authorId = getAuthorId(req);
  const sort = getSort(req);

  const chirps = await getChirps(authorId, sort);

  if (!chirps) {
    throw new NotFoundError("No chirps were found");
  }

  res.status(200).json(chirps);
}


export async function handlerGetChirpById(req: Request, res: Response) {
  const { chirpId } = req.params;

  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }

  const chirp = await getChirpById(chirpId);
  if (!chirp) {
    throw new NotFoundError(`Chirp with id: ${chirpId}  with not found`);
  }

  res.status(200).json(chirp);
}

export async function handlerDeleteChirp(req: Request, res: Response) {
  const { chirpId } = req.params;
  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }

  const token = getBearerToken(req);
  const tokenUserId = validateJWT(token, config.jwt.secret);

  const { userId } = await getChirpById(chirpId);
  if (userId !== tokenUserId) {
    throw new ForbiddenError("Cannot delete someone else's chirp");
  }

  const chirp = await deleteChirpById(chirpId);
  if (!chirp) {
    throw new NotFoundError("Chirp not found");
  }

  res.status(204).send();
}


// ==================
//   Helper functions
// ==================

function validateChirp(body: string): string {
  if (body.length > 140) {
    throw new BadRequestError("Chirp is too long. Max length is 140");
  }

  const cleanedBody = checkProfanity(body);

  return cleanedBody;
}

function checkProfanity(str: string): string {
  const profanityList = ["kerfuffle", "sharbert", "fornax"];

  const cleanedWords = str
    .split(" ")
    .map((word: string): string => {
      return profanityList.includes(word.toLowerCase()) ? "****" : word;
    });

  return cleanedWords.join(" ");
}

function getAuthorId(req: Request): string {
  let authorId = "";
  let authorIdQuery = req.query.authorId;
  if (typeof authorIdQuery === "string") {
    authorId = authorIdQuery;
  }

  return authorId;
}

function getSort(req: Request): string {
  let sort = "";
  let sortQuery = req.query.sort;
  if (typeof sortQuery === "string") {
    sort = sortQuery;
  }
  return sort;
}
