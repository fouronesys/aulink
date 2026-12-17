import crypto from "node:crypto";
import { db, seedCurriculum, usersTable, type UserRole } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword } from "./auth";
import { logger } from "./logger";

async function upsertAccount({
  email,
  password,
  role,
  firstName,
  lastName,
  replaceDefaultEmail,
}: {
  email: string;
  password: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  replaceDefaultEmail: string;
}) {
  const normalized = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);

  if (normalized !== replaceDefaultEmail) {
    await db
      .delete(usersTable)
      .where(eq(usersTable.email, replaceDefaultEmail));
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, normalized));

  if (existing) {
    await db
      .update(usersTable)
      .set({
        passwordHash,
        role,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, existing.id));
  } else {
    await db.insert(usersTable).values({
      id: crypto.randomUUID(),
      email: normalized,
      passwordHash,
      role,
      firstName,
      lastName,
      profileImageUrl: null,
    });
  }
}

export async function bootstrapDatabase() {
  const hasAdminEnv = Boolean(
    process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD,
  );
  const hasStudentEnv = Boolean(
    process.env.STUDENT_EMAIL?.trim() && process.env.STUDENT_PASSWORD,
  );

  if (hasAdminEnv) {
    await upsertAccount({
      email: process.env.ADMIN_EMAIL!,
      password: process.env.ADMIN_PASSWORD!,
      role: "profesor",
      firstName: "Profesor",
      lastName: "Aulink",
      replaceDefaultEmail: "profesor@aulink.local",
    });
  }

  if (hasStudentEnv) {
    await upsertAccount({
      email: process.env.STUDENT_EMAIL!,
      password: process.env.STUDENT_PASSWORD!,
      role: "estudiante",
      firstName: "Alumno",
      lastName: "Aulink",
      replaceDefaultEmail: "alumno@aulink.local",
    });
  }

  if (hasAdminEnv || hasStudentEnv) {
    logger.info("Synchronized local accounts from environment credentials");
  } else {
    const existingUsers = await db
      .select({ id: usersTable.id })
      .from(usersTable);

    if (existingUsers.length === 0) {
      await upsertAccount({
        email: "profesor@aulink.local",
        password: "profesor123",
        role: "profesor",
        firstName: "Profesor",
        lastName: "Aulink",
        replaceDefaultEmail: "profesor@aulink.local",
      });
      await upsertAccount({
        email: "alumno@aulink.local",
        password: "alumno123",
        role: "estudiante",
        firstName: "Alumno",
        lastName: "Aulink",
        replaceDefaultEmail: "alumno@aulink.local",
      });
      logger.info("Initial default local accounts created (Profesor and Alumno)");
    }
  }

  const seedResult = await seedCurriculum({
    reset: false,
    upgradeIfOutdated: true,
  });
  if (seedResult.seeded) {
    logger.info(
      seedResult,
      "Embedded SQLite database seeded/upgraded with Aulink curriculum",
    );
  }
}
