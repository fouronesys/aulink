import crypto from "node:crypto";
import { db, seedCurriculum, usersTable } from "@workspace/db";
import { hashPassword } from "./auth";
import { logger } from "./logger";

export async function bootstrapDatabase() {
  const existingUsers = await db.select({ id: usersTable.id }).from(usersTable);

  if (existingUsers.length === 0) {
    const adminEmail = (process.env.ADMIN_EMAIL || "profesor@aulink.local")
      .trim()
      .toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "profesor123";
    const studentEmail = (process.env.STUDENT_EMAIL || "alumno@aulink.local")
      .trim()
      .toLowerCase();
    const studentPassword = process.env.STUDENT_PASSWORD || "alumno123";

    await db.insert(usersTable).values([
      {
        id: crypto.randomUUID(),
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        role: "profesor",
        firstName: "Profesor",
        lastName: "Aulink",
        profileImageUrl: null,
      },
      {
        id: crypto.randomUUID(),
        email: studentEmail,
        passwordHash: hashPassword(studentPassword),
        role: "estudiante",
        firstName: "Alumno",
        lastName: "Aulink",
        profileImageUrl: null,
      },
    ]);

    logger.info(
      { adminEmail, studentEmail },
      "Initial local accounts created (Profesor and Alumno)",
    );
  }

  const seedResult = await seedCurriculum({ reset: false });
  if (seedResult.seeded) {
    logger.info(seedResult, "Embedded SQLite database seeded with Aulink curriculum");
  }
}
