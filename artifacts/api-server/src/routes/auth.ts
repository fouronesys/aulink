import crypto from "node:crypto";
import { GetCurrentAuthUserResponse } from "@workspace/api-zod";
import { db, usersTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { z } from "zod/v4";

import {
  clearSession,
  createSession,
  getSessionId,
  hashPassword,
  setSessionCookie,
  toAuthUser,
  verifyPassword,
} from "../lib/auth";
import { requireAuth, requireTeacher } from "../middlewares/authMiddleware";

const router: IRouter = Router();

const LoginSchema = z.object({
  email: z.string().trim().min(1),
  password: z.string().min(1),
});

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
});

const CreateUserSchema = z.object({
  email: z.string().trim().email("Correo inválido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres."),
  role: z.enum(["profesor", "estudiante"]).default("estudiante"),
  firstName: z.string().trim().min(1, "El nombre es obligatorio."),
  lastName: z.string().trim().optional().default(""),
});

const UpdateUserSchema = z.object({
  firstName: z.string().trim().min(1, "El nombre es obligatorio.").optional(),
  lastName: z.string().trim().optional(),
  role: z.enum(["profesor", "estudiante"]).optional(),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres.").optional(),
});

router.get("/auth/user", (req: Request, res: Response) => {
  res.json(
    GetCurrentAuthUserResponse.parse({
      user: req.isAuthenticated() ? req.user : null,
    }),
  );
});

router.post("/auth/login", async (req: Request, res: Response) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Ingresa tu correo y contraseña." });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    res.status(401).json({ error: "Correo o contraseña incorrectos." });
    return;
  }

  const authUser = toAuthUser(user);
  const sid = await createSession({ user: authUser });
  setSessionCookie(req, res, sid);
  res.json({ user: authUser });
});

router.post("/auth/logout", async (req: Request, res: Response) => {
  const sid = getSessionId(req);
  await clearSession(res, sid);
  res.json({ success: true });
});

router.post("/auth/change-password", requireAuth, async (req: Request, res: Response) => {
  const parsed = ChangePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Datos inválidos." });
    return;
  }

  const [dbUser] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.user!.id));

  if (!dbUser || !verifyPassword(parsed.data.currentPassword, dbUser.passwordHash)) {
    res.status(400).json({ error: "La contraseña actual no coincide." });
    return;
  }

  await db
    .update(usersTable)
    .set({
      passwordHash: hashPassword(parsed.data.newPassword),
      updatedAt: new Date(),
    })
    .where(eq(usersTable.id, dbUser.id));

  res.json({ success: true });
});

router.get("/auth/users", requireTeacher, async (_req: Request, res: Response) => {
  const rows = await db
    .select()
    .from(usersTable)
    .orderBy(asc(usersTable.createdAt));
  res.json(rows.map(toAuthUser));
});

router.post("/auth/users", requireTeacher, async (req: Request, res: Response) => {
  const parsed = CreateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Datos inválidos." });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ error: "Ya existe una cuenta con ese correo." });
    return;
  }

  const [created] = await db
    .insert(usersTable)
    .values({
      id: crypto.randomUUID(),
      email,
      passwordHash: hashPassword(parsed.data.password),
      role: parsed.data.role,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName || null,
      profileImageUrl: null,
    })
    .returning();

  res.status(201).json(toAuthUser(created));
});

router.patch("/auth/users/:id", requireTeacher, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const parsed = UpdateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Datos inválidos." });
    return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.firstName !== undefined) updates.firstName = parsed.data.firstName;
  if (parsed.data.lastName !== undefined) updates.lastName = parsed.data.lastName || null;
  if (parsed.data.role !== undefined) updates.role = parsed.data.role;
  if (parsed.data.password) updates.passwordHash = hashPassword(parsed.data.password);

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Usuario no encontrado." });
    return;
  }
  res.json(toAuthUser(updated));
});

router.delete("/auth/users/:id", requireTeacher, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (req.user?.id === id) {
    res.status(400).json({ error: "No puedes eliminar tu propia cuenta activa." });
    return;
  }

  const deleted = await db
    .delete(usersTable)
    .where(eq(usersTable.id, id))
    .returning();

  if (deleted.length === 0) {
    res.status(404).json({ error: "Usuario no encontrado." });
    return;
  }
  res.status(204).end();
});

export default router;
