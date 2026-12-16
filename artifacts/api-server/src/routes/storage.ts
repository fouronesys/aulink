import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { RequestUploadUrlBody } from "@workspace/api-zod";
import { DATA_DIR } from "@workspace/db";
import express, { Router, type IRouter, type Request, type Response } from "express";
import { requireAuth } from "../middlewares/authMiddleware";

const router: IRouter = Router();
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function safeFileId(raw: string): string | null {
  const cleaned = raw.replace(/^uploads\//, "");
  if (!/^[a-zA-Z0-9_-]+$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * POST /storage/uploads/request-url
 * Issues a local upload endpoint URL so useUpload works identically without cloud storage.
 */
router.post(
  "/storage/uploads/request-url",
  requireAuth,
  async (req: Request, res: Response) => {
    const parsed = RequestUploadUrlBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Faltan metadatos del archivo." });
      return;
    }

    try {
      const { name, size, contentType } = parsed.data;
      const id = crypto.randomUUID();
      await fsp.mkdir(UPLOADS_DIR, { recursive: true });
      await fsp.writeFile(
        path.join(UPLOADS_DIR, `${id}.meta.json`),
        JSON.stringify({ name, size, contentType }),
        "utf-8",
      );

      res.json({
        uploadURL: `/api/storage/uploads/${id}`,
        objectPath: `/objects/uploads/${id}`,
        metadata: { name, size, contentType },
      });
    } catch (error) {
      req.log.error({ err: error }, "Error preparando subida local");
      res.status(500).json({ error: "No se pudo preparar la subida del archivo." });
    }
  },
);

/**
 * PUT /storage/uploads/:id
 * Receives the raw file bytes and stores them in DATA_DIR/uploads/:id.
 */
router.put(
  "/storage/uploads/:id",
  requireAuth,
  express.raw({ type: "*/*", limit: "50mb" }),
  async (req: Request, res: Response) => {
    const id = safeFileId(String(req.params.id ?? ""));
    if (!id) {
      res.status(400).json({ error: "Identificador de archivo inválido." });
      return;
    }

    const body = req.body;
    if (!Buffer.isBuffer(body)) {
      res.status(400).json({ error: "Cuerpo binario inválido." });
      return;
    }

    try {
      await fsp.mkdir(UPLOADS_DIR, { recursive: true });
      await fsp.writeFile(path.join(UPLOADS_DIR, id), body);
      res.status(200).json({ ok: true });
    } catch (error) {
      req.log.error({ err: error }, "Error guardando archivo local");
      res.status(500).json({ error: "No se pudo guardar el archivo." });
    }
  },
);

/**
 * GET /storage/objects/*path
 * Serves uploaded files from DATA_DIR/uploads.
 */
router.get(
  "/storage/objects/*path",
  requireAuth,
  async (req: Request, res: Response) => {
    const raw = req.params.path;
    const wildcardPath = Array.isArray(raw) ? raw.join("/") : String(raw ?? "");
    const id = safeFileId(wildcardPath);
    if (!id) {
      res.status(404).json({ error: "Archivo no encontrado." });
      return;
    }

    const filePath = path.join(UPLOADS_DIR, id);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: "Archivo no encontrado." });
      return;
    }

    let contentType = "application/octet-stream";
    let fileName = id;
    const metaPath = path.join(UPLOADS_DIR, `${id}.meta.json`);
    if (fs.existsSync(metaPath)) {
      try {
        const meta = JSON.parse(await fsp.readFile(metaPath, "utf-8")) as {
          contentType?: string;
          name?: string;
        };
        if (meta.contentType) contentType = meta.contentType;
        if (meta.name) fileName = meta.name.replace(/[\r\n"]/g, "_");
      } catch {
        // ignore malformed metadata
      }
    }

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `inline; filename="${fileName}"`);
    fs.createReadStream(filePath).pipe(res);
  },
);

export default router;
