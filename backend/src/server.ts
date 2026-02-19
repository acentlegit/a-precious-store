import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { connectMongo } from "./db";
import { authRouter } from "./routes/auth";
import { spacesRouter } from "./routes/spaces";
import livekitRouter from "./routes/livekit";
import "./redis";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/spaces", spacesRouter);
app.use("/api/livekit", livekitRouter);

const defaultPort = Number(process.env.PORT || 3000);

function tryListen(port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`🚀 Backend running on http://localhost:${port}`);
      resolve();
    });
    server.on("error", (e: NodeJS.ErrnoException) => {
      if (e.code === "EADDRINUSE" && port === defaultPort) {
        console.warn(`Port ${port} in use, trying ${port + 1}...`);
        tryListen(port + 1).then(resolve).catch(reject);
      } else {
        reject(e);
      }
    });
  });
}

async function boot() {
  await connectMongo();
  await tryListen(defaultPort);
}

boot().catch((e) => {
  console.error("Boot error:", e);
  process.exit(1);
});
