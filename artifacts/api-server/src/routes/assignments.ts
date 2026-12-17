import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { requireTeacher } from "../middlewares/authMiddleware";
import {
  db,
  assignmentsTable,
  submissionsTable,
  topicsTable,
  usersTable,
  type AssignmentRow,
  type SubmissionRow,
} from "@workspace/db";
import {
  sendWhatsAppGraded,
  sendWhatsAppNewSubmission,
} from "../lib/whatsapp";
import {
  ListAssignmentsQueryParams,
  ListAssignmentsResponse,
  CreateAssignmentBody,
  CreateAssignmentResponse,
  GetAssignmentParams,
  GetAssignmentResponse,
  UpdateAssignmentParams,
  UpdateAssignmentBody,
  UpdateAssignmentResponse,
  DeleteAssignmentParams,
  CreateSubmissionParams,
  CreateSubmissionBody,
  CreateSubmissionResponse,
  ListSubmissionsQueryParams,
  ListSubmissionsResponse,
  GradeSubmissionParams,
  GradeSubmissionBody,
  GradeSubmissionResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

export function hydrateAssignment(
  assignment: AssignmentRow,
  submissionsForAssignment: SubmissionRow[],
) {
  const sorted = [...submissionsForAssignment].sort(
    (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime(),
  );
  const latestSubmission = sorted[0] ?? null;
  const status: "pendiente" | "entregada" | "calificada" = !latestSubmission
    ? "pendiente"
    : latestSubmission.status === "calificada"
      ? "calificada"
      : "entregada";

  return {
    ...assignment,
    assignmentType: assignment.assignmentType as
      | "tarea"
      | "examen"
      | "practica"
      | "proyecto",
    status,
    latestSubmission: latestSubmission
      ? {
          ...latestSubmission,
          status: latestSubmission.status as "entregada" | "calificada",
        }
      : null,
  };
}

router.get("/assignments", async (req, res): Promise<void> => {
  const query = ListAssignmentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const assignments = await db
    .select()
    .from(assignmentsTable)
    .orderBy(desc(assignmentsTable.createdAt));

  const submissions = await db
    .select()
    .from(submissionsTable)
    .orderBy(desc(submissionsTable.submittedAt));

  const subsByAssignment = new Map<number, SubmissionRow[]>();
  for (const sub of submissions) {
    const list = subsByAssignment.get(sub.assignmentId) ?? [];
    list.push(sub);
    subsByAssignment.set(sub.assignmentId, list);
  }

  let hydrated = assignments.map((a) =>
    hydrateAssignment(a, subsByAssignment.get(a.id) ?? []),
  );

  const { status, subject, assignmentType } = query.data;
  if (status) {
    hydrated = hydrated.filter((a) => a.status === status);
  }
  if (subject && subject.trim() !== "") {
    const s = subject.trim().toLowerCase();
    hydrated = hydrated.filter((a) => a.subject.toLowerCase() === s);
  }
  if (assignmentType) {
    hydrated = hydrated.filter((a) => a.assignmentType === assignmentType);
  }

  res.json(ListAssignmentsResponse.parse(hydrated));
});

router.post("/assignments", requireTeacher, async (req, res): Promise<void> => {
  const parsed = CreateAssignmentBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid assignment body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(assignmentsTable)
    .values({
      title: parsed.data.title,
      subject: parsed.data.subject,
      description: parsed.data.description,
      assignmentType: parsed.data.assignmentType,
      topicId: parsed.data.topicId ?? null,
      dueDate: parsed.data.dueDate ?? null,
      maxScore: parsed.data.maxScore ?? 100,
      attachmentUrl: parsed.data.attachmentUrl ?? null,
      attachmentName: parsed.data.attachmentName ?? null,
      questions: parsed.data.questions ?? [],
      timeLimitMinutes: parsed.data.timeLimitMinutes ?? null,
      isSecureExam: parsed.data.isSecureExam ?? false,
      blockCopyPaste: parsed.data.blockCopyPaste ?? false,
      requireFullscreen: parsed.data.requireFullscreen ?? false,
      maxAttempts: parsed.data.maxAttempts ?? null,
      teacherNotes: parsed.data.teacherNotes ?? null,
      isEnabled: parsed.data.isEnabled ?? false,
      availableFrom: parsed.data.availableFrom ?? null,
    })
    .returning();

  res
    .status(201)
    .json(CreateAssignmentResponse.parse(hydrateAssignment(created, [])));
});

router.get("/assignments/:id", async (req, res): Promise<void> => {
  const params = GetAssignmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [assignment] = await db
    .select()
    .from(assignmentsTable)
    .where(eq(assignmentsTable.id, params.data.id));

  if (!assignment) {
    res.status(404).json({ error: "Evaluación no encontrada" });
    return;
  }

  const submissions = await db
    .select()
    .from(submissionsTable)
    .where(eq(submissionsTable.assignmentId, assignment.id))
    .orderBy(desc(submissionsTable.submittedAt));

  let topicTitle: string | null = null;
  if (assignment.topicId) {
    const [topic] = await db
      .select({ title: topicsTable.title })
      .from(topicsTable)
      .where(eq(topicsTable.id, assignment.topicId));
    topicTitle = topic?.title ?? null;
  }

  res.json(
    GetAssignmentResponse.parse({
      assignment: hydrateAssignment(assignment, submissions),
      topicTitle,
      submissions: submissions.map((s) => ({
        ...s,
        status: s.status as "entregada" | "calificada",
      })),
    }),
  );
});

router.patch("/assignments/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = UpdateAssignmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAssignmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(assignmentsTable)
    .set(parsed.data)
    .where(eq(assignmentsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Evaluación no encontrada" });
    return;
  }

  const submissions = await db
    .select()
    .from(submissionsTable)
    .where(eq(submissionsTable.assignmentId, updated.id))
    .orderBy(desc(submissionsTable.submittedAt));

  res.json(
    UpdateAssignmentResponse.parse(hydrateAssignment(updated, submissions)),
  );
});

router.delete("/assignments/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = DeleteAssignmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(assignmentsTable)
    .where(eq(assignmentsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Evaluación no encontrada" });
    return;
  }

  res.sendStatus(204);
});

router.post(
  "/assignments/:id/submissions",
  async (req, res): Promise<void> => {
    const params = CreateSubmissionParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = CreateSubmissionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [assignment] = await db
      .select()
      .from(assignmentsTable)
      .where(eq(assignmentsTable.id, params.data.id));

    if (!assignment) {
      res.status(404).json({ error: "Evaluación no encontrada" });
      return;
    }

    const todayIso = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Santo_Domingo",
    }).format(new Date());

    if (!assignment.isEnabled) {
      res.status(403).json({
        error: "Esta evaluación aún no ha sido habilitada por el profesor.",
      });
      return;
    }

    if (assignment.availableFrom && todayIso < assignment.availableFrom) {
      res.status(403).json({
        error: `Esta evaluación estará disponible a partir del ${assignment.availableFrom}.`,
      });
      return;
    }

    if (assignment.maxAttempts != null) {
      const existingSubs = await db
        .select({ id: submissionsTable.id })
        .from(submissionsTable)
        .where(eq(submissionsTable.assignmentId, assignment.id));
      if (existingSubs.length >= assignment.maxAttempts) {
        res.status(409).json({
          error:
            "Ya alcanzaste el límite de intentos permitido para esta evaluación.",
        });
        return;
      }
    }

    const [created] = await db
      .insert(submissionsTable)
      .values({
        assignmentId: assignment.id,
        studentName: parsed.data.studentName,
        answerText: parsed.data.answerText,
        answers: parsed.data.answers ?? [],
        fileUrl: parsed.data.fileUrl ?? null,
        fileName: parsed.data.fileName ?? null,
        fileContentType: parsed.data.fileContentType ?? null,
        startedAt: parsed.data.startedAt ?? null,
        durationSeconds: parsed.data.durationSeconds ?? null,
        autoSubmitted: parsed.data.autoSubmitted ?? false,
        tabSwitchCount: parsed.data.tabSwitchCount ?? 0,
        fullscreenExitCount: parsed.data.fullscreenExitCount ?? 0,
        copyAttemptCount: parsed.data.copyAttemptCount ?? 0,
        securityLog: parsed.data.securityLog ?? [],
        status: "entregada",
      })
      .returning();

    // Non-blocking WhatsApp notification to teachers with saved phone
    void db
      .select()
      .from(usersTable)
      .where(eq(usersTable.role, "profesor"))
      .then((teachers) =>
        Promise.all(
          teachers
            .filter((t) => Boolean(t.phone))
            .map((t) =>
              sendWhatsAppNewSubmission({
                to: t.phone!,
                teacherName:
                  [t.firstName, t.lastName].filter(Boolean).join(" ") || "Profesor",
                studentName: created.studentName,
                assignmentTitle: assignment.title,
              }),
            ),
        ),
      )
      .catch(() => {});

    res.status(201).json(
      CreateSubmissionResponse.parse({
        ...created,
        status: created.status as "entregada" | "calificada",
      }),
    );
  },
);

router.get("/submissions", async (req, res): Promise<void> => {
  const query = ListSubmissionsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows = await db
    .select({
      id: submissionsTable.id,
      assignmentId: submissionsTable.assignmentId,
      assignmentTitle: assignmentsTable.title,
      assignmentSubject: assignmentsTable.subject,
      assignmentMaxScore: assignmentsTable.maxScore,
      studentName: submissionsTable.studentName,
      answerText: submissionsTable.answerText,
      answers: submissionsTable.answers,
      fileUrl: submissionsTable.fileUrl,
      fileName: submissionsTable.fileName,
      fileContentType: submissionsTable.fileContentType,
      startedAt: submissionsTable.startedAt,
      durationSeconds: submissionsTable.durationSeconds,
      autoSubmitted: submissionsTable.autoSubmitted,
      tabSwitchCount: submissionsTable.tabSwitchCount,
      fullscreenExitCount: submissionsTable.fullscreenExitCount,
      copyAttemptCount: submissionsTable.copyAttemptCount,
      securityLog: submissionsTable.securityLog,
      score: submissionsTable.score,
      feedback: submissionsTable.feedback,
      status: submissionsTable.status,
      submittedAt: submissionsTable.submittedAt,
      gradedAt: submissionsTable.gradedAt,
    })
    .from(submissionsTable)
    .innerJoin(
      assignmentsTable,
      eq(submissionsTable.assignmentId, assignmentsTable.id),
    )
    .orderBy(desc(submissionsTable.submittedAt));

  const filtered = query.data.status
    ? rows.filter((r) => r.status === query.data.status)
    : rows;

  res.json(
    ListSubmissionsResponse.parse(
      filtered.map((r) => ({
        ...r,
        status: r.status as "entregada" | "calificada",
      })),
    ),
  );
});

router.patch("/submissions/:id/grade", requireTeacher, async (req, res): Promise<void> => {
  const params = GradeSubmissionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = GradeSubmissionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(submissionsTable)
    .set({
      score: parsed.data.score,
      feedback: parsed.data.feedback ?? null,
      status: "calificada",
      gradedAt: new Date(),
    })
    .where(eq(submissionsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Entrega no encontrada" });
    return;
  }

  // Non-blocking WhatsApp notification to students with saved phone
  void Promise.all([
    db
      .select()
      .from(assignmentsTable)
      .where(eq(assignmentsTable.id, updated.assignmentId)),
    db
      .select()
      .from(usersTable)
      .where(eq(usersTable.role, "estudiante")),
  ])
    .then(([assignmentRows, students]) => {
      const assignmentTitle = assignmentRows[0]?.title ?? "tu evaluación";
      const maxScore = assignmentRows[0]?.maxScore ?? 100;
      return Promise.all(
        students
          .filter((s) => Boolean(s.phone))
          .map((s) =>
            sendWhatsAppGraded({
              to: s.phone!,
              studentName:
                [s.firstName, s.lastName].filter(Boolean).join(" ") ||
                updated.studentName,
              assignmentTitle,
              score: updated.score ?? parsed.data.score,
              maxScore,
            }),
          ),
      );
    })
    .catch(() => {});

  res.json(
    GradeSubmissionResponse.parse({
      ...updated,
      status: updated.status as "entregada" | "calificada",
    }),
  );
});

export default router;
