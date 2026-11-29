import { respondWithJSON } from "./json";
import { BadRequestError, UserForbiddenError } from "./errors";
import { getBearerToken, validateJWT } from "../auth";
import { getVideo, updateVideo, type Video } from "../db/videos";
import { mediaTypeToExt } from "./assets";
import path from "node:path";

import type { ApiConfig } from "../config";
import type { BunRequest } from "bun";
import { uploadVideoToS3 } from "./s3";

export async function handlerUploadVideo(cfg: ApiConfig, req: BunRequest) {
  const MAX_UPLOAD_SIZE = 1 << 30;
  const { videoId } = req.params as { videoId?: string };
  if (!videoId) {
    throw new BadRequestError("Invalid video ID");
  }

  const token = getBearerToken(req.headers);
  const userID = validateJWT(token, cfg.jwtSecret);

  console.log("uploading video", videoId, "by user", userID);

  const video = getVideo(cfg.db, videoId);
  if (!video) {
    throw new BadRequestError("Video file missing");
  }
  if (video.userID !== userID) {
    throw new UserForbiddenError("Cannot perform this operation");
  }

  const formData = await req.formData();
  const file = formData.get("video");
  if (!(file instanceof File)) {
    throw new BadRequestError("Video file missing");
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    throw new BadRequestError("File size must not exceed 1GB");
  }

  const mediaType = file.type;
  if (mediaType !== "video/mp4" ) {
    throw new BadRequestError("File has to be png or jpeg");
  }

  const fileExt = mediaTypeToExt(mediaType);
  const fileArrayBuffer = await file.arrayBuffer();
  if (!fileArrayBuffer) {
    throw new Error("Error reading the file data");
  }

  const tmpDest = path.join("/tmp/",`${videoId}${fileExt}`);
  await Bun.write(tmpDest, fileArrayBuffer);
  const dest = await processVideoForFastStart(tmpDest);

  const aspectRatio = await getVideoAspectRatio(tmpDest);
  let key = `${aspectRatio}/${videoId}.mp4`;
  await uploadVideoToS3(cfg, key, dest, "video/mp4");

  video.videoURL = `https://${cfg.s3CfDistribution}/${key}`;
  updateVideo(cfg.db, video)

  await Bun.file(tmpDest).delete();
  await Bun.file(dest).delete();

  return respondWithJSON(200, video);
}

// ================
// Helper Function
// ================
async function getVideoAspectRatio(filePath: string): Promise<string> {
  const proc = Bun.spawn(
    [
      "ffprobe",
      "-v", "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height",
      "-of",
      "json",
      filePath
    ], {
      stdout: "pipe",
      stderr: "pipe",
    }
  );

  const stdoutText = await new Response(proc.stdout).text();
  const stderrText = await new Response(proc.stderr).text();

  const exitCode = await proc.exited;
  if (exitCode !== 0) {
    throw new Error(`ffprobe error: ${stderrText}`);
  }

  const parsedStdout = JSON.parse(stdoutText);
  if (!parsedStdout.streams || parsedStdout.streams.length === 0) {
    throw new Error("No video dtreams found");
  }

  const { width, height } = parsedStdout.streams[0];

  const aspectRatioNum = Math.floor(width/height * 100);
  let aspectRatio = "other";
  switch (aspectRatioNum) {
    case 177: // 16/9 * 100 = 177
      aspectRatio = "landscape";
      break;
    case 56: // 9/16 * 100 = 56
      aspectRatio = "portrait";
      break;
    default:
      break;
  }

  return aspectRatio;
}

async function processVideoForFastStart(inputFilePath: string): Promise<string> {
  const newPath = `${inputFilePath}.processed`;

  const proc = Bun.spawn(
  [
    "ffmpeg",
    "-i",
    inputFilePath,
    "-movflags",
    "faststart",
    "-map_metadata",
    "0",
    "-codec",
    "copy",
    "-f",
    "mp4",
    newPath
  ], {
      stderr: "pipe",
    }
  );

  const stderrText = await new Response(proc.stderr).text();

  const exitCode = await proc.exited;
  if (exitCode !== 0) {
    throw new Error(`ffmpeg error: ${stderrText}`);
  }

  return newPath;
}
