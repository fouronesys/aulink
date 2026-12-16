import fs from "node:fs";
import path from "node:path";
import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { authMiddleware } from "./middlewares/authMiddleware";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

// Trust CapRover / reverse proxy X-Forwarded-* headers for secure cookies
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors({ credentials: true, origin: true }));
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(authMiddleware);

app.use("/api", router);

// In production (e.g. CapRover single-container deploy), serve the compiled Vite frontend
function resolveStaticDir(): string | null {
  const candidates = [
    process.env.STATIC_DIR ? path.resolve(process.env.STATIC_DIR) : null,
    path.resolve(process.cwd(), "public"),
    path.resolve(process.cwd(), "../aula-estudio/dist/public"),
    path.resolve(process.cwd(), "artifacts/aula-estudio/dist/public"),
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html"))) {
      return dir;
    }
  }
  return null;
}

if (process.env.NODE_ENV === "production" || process.env.SERVE_STATIC === "true") {
  const staticDir = resolveStaticDir();
  if (staticDir) {
    app.use(express.static(staticDir));
    app.get("*splat", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        next();
        return;
      }
      res.sendFile(path.join(staticDir, "index.html"));
    });
  }
}

export default app;
