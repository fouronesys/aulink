import crypto from "node:crypto";
import { GetCurrentAuthUserResponse } from "@workspace/api-zod";
import { db, usersTable, verificationCodesTable, type VerificationPurpose } from "@workspace/db";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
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
import { logger } from "../lib/logger";
import {
  getMailerStatus,
  isMailerConfigured,
  sendEmailChangeCode,
  sendPasswordChangedNotice,
  sendPasswordResetCode,
  sendTestEmail,
} from "../lib/mailer";
import {
  getWhatsAppStatus,
  isWhatsAppConfigured,
  normalizePhoneNumber,
  sendWhatsAppOtp,
  sendWhatsAppReminder,
} from "../lib/whatsapp";
import { requireAuth, requireTeacher } from "../middlewares/authMiddleware";

const router: IRouter = Router();

const CODE_TTL_MS = 15 * 60 * 1000;

function generateSixDigitCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function hashCode(code: string): string {
  return crypto.createHash("sha256").update(code.trim()).digest("hex");
}

function displayName(u: { firstName?: string | null; lastName?: string | null; email: string }): string {
  return [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email;
}

async function createVerificationCode({
  userId,
  purpose,
  targetEmail,
}: {
  userId: string;
  purpose: VerificationPurpose;
  targetEmail: string;
}): Promise<string> {
  // Invalidate previous unused codes for this user + purpose
  await db
    .update(verificationCodesTable)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(verificationCodesTable.userId, userId),
        eq(verificationCodesTable.purpose, purpose),
        isNull(verificationCodesTable.usedAt),
      ),
    );

  const code = generateSixDigitCode();
  await db.insert(verificationCodesTable).values({
    id: crypto.randomUUID(),
    userId,
    purpose,
    targetEmail,
    codeHash: hashCode(code),
    expiresAt: new Date(Date.now() + CODE_TTL_MS),
    usedAt: null,
  });
  return code;
}

const LoginSchema = z.object({
  email: z.string().trim().min(1),
  password: z.string().min(1),
});

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
});

const UpdateProfileSchema = z.object({
  firstName: z.string().trim().min(1, "El nombre es obligatorio.").max(80).optional(),
  lastName: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(320).optional(),
  phone: z.string().trim().max(24).optional(),
  profileImageUrl: z
    .string()
    .trim()
    .refine(
      (v) =>
        v === "" ||
        v.startsWith("/api/storage/objects/") ||
        v.startsWith("/objects/") ||
        v.startsWith("https://"),
      "URL de imagen de perfil no válida.",
    )
    .nullable()
    .optional(),
});

const RequestEmailChangeSchema = z.object({
  newEmail: z.string().trim().email("Ingresa un correo electrónico válido."),
  currentPassword: z.string().min(1, "Ingresa tu contraseña actual."),
});

const ConfirmEmailChangeSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "El código debe tener 6 dígitos."),
});

const ForgotPasswordSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido."),
});

const ResetPasswordSchema = z.object({
  email: z.string().trim().email("Correo inválido."),
  code: z.string().trim().regex(/^\d{6}$/, "El código debe tener 6 dígitos."),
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
  bio: z.string().trim().max(320).optional(),
  phone: z.string().trim().max(24).optional(),
  profileImageUrl: z.string().trim().nullable().optional(),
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

router.patch("/auth/profile", requireAuth, async (req: Request, res: Response) => {
  const parsed = UpdateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Datos inválidos." });
    return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.firstName !== undefined) updates.firstName = parsed.data.firstName;
  if (parsed.data.lastName !== undefined) updates.lastName = parsed.data.lastName || null;
  if (parsed.data.bio !== undefined) updates.bio = parsed.data.bio || null;
  if (parsed.data.phone !== undefined) {
    const cleaned = normalizePhoneNumber(parsed.data.phone);
    updates.phone = cleaned ? `+${cleaned}` : null;
  }
  if (parsed.data.profileImageUrl !== undefined) {
    const raw = parsed.data.profileImageUrl;
    if (!raw) {
      updates.profileImageUrl = null;
    } else if (raw.startsWith("/objects/")) {
      updates.profileImageUrl = `/api/storage${raw}`;
    } else {
      updates.profileImageUrl = raw;
    }
  }

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, req.user!.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Usuario no encontrado." });
    return;
  }

  res.json({ user: toAuthUser(updated) });
});

router.post("/auth/profile/request-email-change", requireAuth, async (req: Request, res: Response) => {
  const parsed = RequestEmailChangeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Datos inválidos." });
    return;
  }

  if (!isMailerConfigured()) {
    res.status(503).json({
      error: "El correo SMTP de Zoho no está configurado en el servidor.",
    });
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

  const nextEmail = parsed.data.newEmail.toLowerCase();
  if (nextEmail === dbUser.email.toLowerCase()) {
    res.status(400).json({ error: "Ese ya es tu correo electrónico actual." });
    return;
  }

  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, nextEmail));
  if (existing) {
    res.status(409).json({ error: "Ya existe otra cuenta registrada con ese correo." });
    return;
  }

  const code = await createVerificationCode({
    userId: dbUser.id,
    purpose: "email_change",
    targetEmail: nextEmail,
  });

  try {
    await sendEmailChangeCode({
      to: nextEmail,
      name: displayName(dbUser),
      code,
    });
  } catch (err) {
    logger.error({ err, to: nextEmail }, "Failed to send email change verification code");
    const detail = err instanceof Error ? err.message : "";
    res.status(502).json({
      error: detail
        ? `No se pudo enviar el correo por Zoho SMTP: ${detail}`
        : "No se pudo enviar el correo de verificación por Zoho SMTP. Verifica la configuración SMTP.",
    });
    return;
  }

  if (isWhatsAppConfigured() && dbUser.phone) {
    void sendWhatsAppOtp({
      to: dbUser.phone,
      name: displayName(dbUser),
      code,
    }).catch((err) => {
      logger.warn({ err, to: dbUser.phone }, "Failed to send WhatsApp OTP copy for email change");
    });
  }

  res.json({ ok: true, targetEmail: nextEmail });
});

router.post("/auth/profile/confirm-email-change", requireAuth, async (req: Request, res: Response) => {
  const parsed = ConfirmEmailChangeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Código inválido." });
    return;
  }

  const [latest] = await db
    .select()
    .from(verificationCodesTable)
    .where(
      and(
        eq(verificationCodesTable.userId, req.user!.id),
        eq(verificationCodesTable.purpose, "email_change"),
        isNull(verificationCodesTable.usedAt),
      ),
    )
    .orderBy(desc(verificationCodesTable.createdAt))
    .limit(1);

  if (!latest || latest.expiresAt < new Date()) {
    res.status(400).json({ error: "El código venció o no existe. Solicita uno nuevo." });
    return;
  }

  if (latest.codeHash !== hashCode(parsed.data.code)) {
    res.status(400).json({ error: "El código de verificación no coincide." });
    return;
  }

  const [collision] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, latest.targetEmail));
  if (collision && collision.id !== req.user!.id) {
    res.status(409).json({ error: "Ese correo ya está en uso por otra cuenta." });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({
      email: latest.targetEmail,
      updatedAt: new Date(),
    })
    .where(eq(usersTable.id, req.user!.id))
    .returning();

  await db
    .update(verificationCodesTable)
    .set({ usedAt: new Date() })
    .where(eq(verificationCodesTable.id, latest.id));

  if (!updated) {
    res.status(404).json({ error: "Usuario no encontrado." });
    return;
  }

  res.json({ user: toAuthUser(updated) });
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

  void sendPasswordChangedNotice({
    to: dbUser.email,
    name: displayName(dbUser),
  });

  res.json({ success: true });
});

router.post("/auth/forgot-password", async (req: Request, res: Response) => {
  const parsed = ForgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Correo inválido." });
    return;
  }

  if (!isMailerConfigured()) {
    res.status(503).json({
      error: "El envío de correos por Zoho SMTP aún no está configurado. Pide ayuda al profesor.",
    });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const [dbUser] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (dbUser) {
    const code = await createVerificationCode({
      userId: dbUser.id,
      purpose: "password_reset",
      targetEmail: dbUser.email,
    });
    try {
      await sendPasswordResetCode({
        to: dbUser.email,
        name: displayName(dbUser),
        code,
      });
    } catch (err) {
      logger.error({ err, to: dbUser.email }, "Failed to send password reset code via Zoho SMTP");
      const detail = err instanceof Error ? err.message : "";
      res.status(502).json({
        error: detail
          ? `No se pudo enviar el correo por Zoho SMTP: ${detail}`
          : "No se pudo enviar el correo de recuperación por Zoho SMTP.",
      });
      return;
    }
    if (isWhatsAppConfigured() && dbUser.phone) {
      void sendWhatsAppOtp({
        to: dbUser.phone,
        name: displayName(dbUser),
        code,
      }).catch((err) => {
        logger.warn({ err, to: dbUser.phone }, "Failed to send WhatsApp OTP copy for password reset");
      });
    }
  }

  res.json({
    ok: true,
    message: "Si el correo está registrado en Aulink, te enviamos un código de 6 dígitos.",
  });
});

router.post("/auth/reset-password", async (req: Request, res: Response) => {
  const parsed = ResetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Datos inválidos." });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const [dbUser] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (!dbUser) {
    res.status(400).json({ error: "El código no es válido o ha expirado." });
    return;
  }

  const [latest] = await db
    .select()
    .from(verificationCodesTable)
    .where(
      and(
        eq(verificationCodesTable.userId, dbUser.id),
        eq(verificationCodesTable.purpose, "password_reset"),
        isNull(verificationCodesTable.usedAt),
      ),
    )
    .orderBy(desc(verificationCodesTable.createdAt))
    .limit(1);

  if (!latest || latest.expiresAt < new Date() || latest.codeHash !== hashCode(parsed.data.code)) {
    res.status(400).json({ error: "El código no es válido o ha expirado." });
    return;
  }

  await db
    .update(usersTable)
    .set({
      passwordHash: hashPassword(parsed.data.newPassword),
      updatedAt: new Date(),
    })
    .where(eq(usersTable.id, dbUser.id));

  await db
    .update(verificationCodesTable)
    .set({ usedAt: new Date() })
    .where(eq(verificationCodesTable.id, latest.id));

  void sendPasswordChangedNotice({
    to: dbUser.email,
    name: displayName(dbUser),
  });

  res.json({ ok: true });
});

router.get("/auth/smtp-status", requireTeacher, (_req: Request, res: Response) => {
  res.json(getMailerStatus());
});

router.post("/auth/smtp-test", requireTeacher, async (req: Request, res: Response) => {
  const targetSchema = z.object({
    to: z.string().trim().email("Correo de destino inválido.").optional(),
  });
  const parsed = targetSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Correo inválido." });
    return;
  }

  const to = parsed.data.to || req.user!.email;
  if (!to) {
    res.status(400).json({ error: "Indica un correo de destino para la prueba." });
    return;
  }

  try {
    await sendTestEmail({
      to,
      name: [req.user!.firstName, req.user!.lastName].filter(Boolean).join(" ") || to,
    });
    res.json({ ok: true, to });
  } catch (err) {
    logger.error({ err, to }, "Zoho SMTP test failed");
    res.status(502).json({
      error:
        err instanceof Error
          ? `Error SMTP: ${err.message}`
          : "No se pudo enviar el correo de prueba por Zoho SMTP.",
    });
  }
});

router.get("/auth/whatsapp-status", requireTeacher, (_req: Request, res: Response) => {
  res.json(getWhatsAppStatus());
});

router.post("/auth/whatsapp-test", requireTeacher, async (req: Request, res: Response) => {
  const schema = z.object({
    to: z.string().trim().optional(),
  });
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: "Número de WhatsApp inválido." });
    return;
  }

  const to = parsed.data.to || req.user!.phone || "";
  if (!normalizePhoneNumber(to)) {
    res.status(400).json({
      error: "Indica un número de WhatsApp con código de país (ej. +18095551234) o guárdalo en Mi perfil.",
    });
    return;
  }

  try {
    const result = await sendWhatsAppOtp({
      to,
      name: [req.user!.firstName, req.user!.lastName].filter(Boolean).join(" ") || "Profesor",
      code: "123456",
    });
    res.json({ ok: true, to, messageId: result.messageId ?? null });
  } catch (err) {
    logger.error({ err, to }, "Zoho CPaaS WhatsApp test failed");
    res.status(502).json({
      error:
        err instanceof Error
          ? `Error WhatsApp: ${err.message}`
          : "No se pudo enviar el mensaje de prueba por Zoho CPaaS.",
    });
  }
});

router.post("/auth/whatsapp-reminder", requireTeacher, async (req: Request, res: Response) => {
  const schema = z.object({
    title: z.string().trim().min(1, "Indica el título de la clase o evaluación.").max(140),
    dateLabel: z.string().trim().min(1, "Indica la fecha u hora del recordatorio.").max(80),
    to: z.string().trim().optional(),
  });
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Datos inválidos." });
    return;
  }

  if (!isWhatsAppConfigured()) {
    res.status(503).json({
      error: "WhatsApp (Zoho CPaaS) no está configurado. Agrega ZOHO_WHATSAPP_API_KEY y ZOHO_WHATSAPP_FROM.",
    });
    return;
  }

  try {
    if (parsed.data.to && normalizePhoneNumber(parsed.data.to)) {
      await sendWhatsAppReminder({
        to: parsed.data.to,
        studentName: "Estudiante",
        title: parsed.data.title,
        dateLabel: parsed.data.dateLabel,
      });
      res.json({ ok: true, sentCount: 1 });
      return;
    }

    const students = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.role, "estudiante"));

    const recipients = students.filter((s) => Boolean(normalizePhoneNumber(s.phone)));
    if (recipients.length === 0) {
      res.status(400).json({
        error: "Ningún alumno tiene un número de WhatsApp guardado todavía. Agrégalo en Cuentas o pídele que lo guarde en Mi perfil.",
      });
      return;
    }

    for (const student of recipients) {
      await sendWhatsAppReminder({
        to: student.phone!,
        studentName: displayName(student),
        title: parsed.data.title,
        dateLabel: parsed.data.dateLabel,
      });
    }
    res.json({ ok: true, sentCount: recipients.length });
  } catch (err) {
    logger.error({ err }, "Zoho CPaaS WhatsApp reminder failed");
    res.status(502).json({
      error:
        err instanceof Error
          ? `Error WhatsApp: ${err.message}`
          : "No se pudo enviar el recordatorio por WhatsApp.",
    });
  }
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
      bio: null,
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
  if (parsed.data.bio !== undefined) updates.bio = parsed.data.bio || null;
  if (parsed.data.phone !== undefined) {
    const cleaned = normalizePhoneNumber(parsed.data.phone);
    updates.phone = cleaned ? `+${cleaned}` : null;
  }
  if (parsed.data.profileImageUrl !== undefined) {
    updates.profileImageUrl = parsed.data.profileImageUrl || null;
  }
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
