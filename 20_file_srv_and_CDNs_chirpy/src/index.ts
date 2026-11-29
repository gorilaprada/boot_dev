import express from "express";
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";


import { handlerCreateUsers, handlerUpdateUsers } from "./api/users.js";
import { handlerLogin } from "./api/login.js";
import { handlerChirps, handlerDeleteChirp, handlerGetChirps, handlerGetChirpById } from "./api/chirps.js";
import { handlerReadiness, handlerMetrics } from "./api/handlers.js";
import { handlerChirpyRed } from "./api/webhooks.js";
import { middlewareError, middlewareLogResponses, middlewareMetricsInc } from "./api/middleware.js";
import { handlerReset } from "./api/reset.js";
import { handlerRefresh, handlerRevoke } from "./api/refreshTokens.js";
import { config } from "./config.js";


const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

const app = express();

app.use(middlewareLogResponses, express.json());
app.use("/app", middlewareMetricsInc, express.static("./src/app"));

app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", handlerMetrics);
app.get("/api/chirps", handlerGetChirps);
app.get("/api/chirps/:chirpId", handlerGetChirpById);

app.post("/admin/reset", handlerReset);
app.post("/api/users", handlerCreateUsers);
app.post("/api/chirps", handlerChirps);
app.post("/api/login", handlerLogin);
app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);
app.post("/api/polka/webhooks", handlerChirpyRed);

app.put("/api/users", handlerUpdateUsers)

app.delete("/api/chirps/:chirpId", handlerDeleteChirp);

app.use(middlewareError);

app.listen(config.api.port, () => {
  console.log(`Server is running at: http://localhost:${config.api.port}`);
});

