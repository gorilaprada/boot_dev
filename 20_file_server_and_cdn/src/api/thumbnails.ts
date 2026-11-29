import { getBearerToken, validateJWT } from "../auth";
import { respondWithJSON } from "./json";
import { getVideo, updateVideo } from "../db/videos";
import type { ApiConfig } from "../config";
import type { BunRequest } from "bun";
import { BadRequestError, UserForbiddenError } from "./errors";
import path from "node:path";
import { mediaTypeToExt } from "./assets";
import { randomBytes } from "node:crypto";

export async function handlerUploadThumbnail(cfg: ApiConfig, req: BunRequest) {
  const { videoId } = req.params as { videoId?: string };
  if (!videoId) {
    throw new BadRequestError("Invalid video ID");
  }

  const token = getBearerToken(req.headers);
  const userID = validateJWT(token, cfg.jwtSecret);

  console.log("uploading thumbnail for video", videoId, "by user", userID);

  const video = getVideo(cfg.db, videoId);
  if (!video) {
    throw new BadRequestError("Video file missing");
  }
  if (video.userID !== userID) {
    throw new UserForbiddenError("Cannot perform this operation");
  }

  const formData = await req.formData();
  const file = formData.get("thumbnail");
  if (!(file instanceof File)) {
    throw new BadRequestError("Thumbnail file missing");
  }

  const MAX_UPLOAD_SIZE = 10 << 20;
  if (file.size > MAX_UPLOAD_SIZE) {
    throw new BadRequestError("File size must not exceed 10MB");
  }

  const mediaType = file.type;
  if (mediaType !== "image/jpeg" && mediaType !== "image/png") {
    throw new BadRequestError("File has to be png or jpeg");
  }

  const fileExt = mediaTypeToExt(mediaType);
  const fileArrayBuffer = await file.arrayBuffer();
  if (!fileArrayBuffer) {
    throw new Error("Error reading the file data");
  }

  const fileId = randomBytes(32).toString("base64url");
  const dest = path.join(cfg.assetsRoot,`${fileId}${fileExt}`);
  await Bun.write(dest, fileArrayBuffer);

  video.thumbnailURL = `http://localhost:${cfg.port}/assets/${fileId}${fileExt}`;
  updateVideo(cfg.db, video)

  return respondWithJSON(200, video);
}
