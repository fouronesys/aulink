import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import {
  db,
  topicsTable,
  studyPlanItemsTable,
  assignmentsTable,
  submissionsTable,
  type SubmissionRow,
} from "@workspace/db";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";
import { hydrateAssignment } from "./assignments";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [topics, planItems, assignments, submissions] = await Promise.all([
    db.select().from(topicsTable).orderBy(desc(topicsTable.createdAt)),
    db.select().from(studyPlanItemsTable),
    db.select().from(assignmentsTable).orderBy(desc(assignmentsTable.createdAt)),
    db
      .select({
        submission: submissionsTable,
        assignmentTitle: assignmentsTable.title,
        assignmentSubject: assignmentsTable.subject,
        assignmentMaxScore: assignmentsTable.maxScore,
      })
      .from(submissionsTable)
      .innerJoin(
        assignmentsTable,
        eq(submissionsTable.assignmentId, assignmentsTable.id),
      )
      .orderBy(desc(submissionsTable.submittedAt)),
  ]);

  const subsByAssignment = new Map<number, SubmissionRow[]>();
  for (const row of submissions) {
    const list = subsByAssignment.get(row.submission.assignmentId) ?? [];
    list.push(row.submission);
    subsByAssignment.set(row.submission.assignmentId, list);
  }

  const hydratedAssignments = assignments.map((a) =>
    hydrateAssignment(a, subsByAssignment.get(a.id) ?? []),
  );

  const totalTopics = topics.length;
  const completedTopics = topics.filter((t) => t.isCompletedByStudent).length;

  const totalAssignments = hydratedAssignments.length;
  const pendingAssignments = hydratedAssignments.filter(
    (a) => a.status === "pendiente",
  ).length;
  const submittedAssignments = hydratedAssignments.filter(
    (a) => a.status === "entregada",
  ).length;
  const gradedAssignments = hydratedAssignments.filter(
    (a) => a.status === "calificada",
  ).length;

  const gradedWithScores = submissions.filter(
    (s) => s.submission.status === "calificada" && s.submission.score != null,
  );
  const averageScore =
    gradedWithScores.length > 0
      ? Math.round(
          (gradedWithScores.reduce(
            (acc, s) =>
              acc +
              ((s.submission.score ?? 0) / Math.max(1, s.assignmentMaxScore)) *
                100,
            0,
          ) /
            gradedWithScores.length) *
            10,
        ) / 10
      : null;

  const totalPlanItems = planItems.length;
  const completedPlanItems = planItems.filter((i) => i.isCompleted).length;
  const studyPlanProgress =
    totalPlanItems > 0
      ? Math.round((completedPlanItems / totalPlanItems) * 100)
      : 0;

  const upcomingAssignments = hydratedAssignments
    .filter((a) => a.status === "pendiente")
    .sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    })
    .slice(0, 5);

  const pendingReviewSubmissions = submissions
    .filter((s) => s.submission.status === "entregada")
    .map((s) => ({
      ...s.submission,
      status: s.submission.status as "entregada" | "calificada",
      assignmentTitle: s.assignmentTitle,
      assignmentSubject: s.assignmentSubject,
      assignmentMaxScore: s.assignmentMaxScore,
    }))
    .slice(0, 5);

  type Activity = {
    id: string;
    kind: "topic" | "assignment" | "submission" | "grade" | "study_plan";
    title: string;
    subtitle: string;
    timestamp: Date;
    linkPath: string;
  };

  const activities: Activity[] = [];

  for (const t of topics.slice(0, 4)) {
    activities.push({
      id: `topic-${t.id}`,
      kind: "topic",
      title: `Tema publicado: ${t.title}`,
      subtitle: `${t.subject} · ${t.readingTimeMinutes} min de lectura`,
      timestamp: t.createdAt,
      linkPath: `/temas/${t.id}`,
    });
  }

  for (const a of assignments.slice(0, 4)) {
    activities.push({
      id: `assignment-${a.id}`,
      kind: "assignment",
      title: `Nueva evaluación: ${a.title}`,
      subtitle: `${a.subject} · ${a.maxScore} pts`,
      timestamp: a.createdAt,
      linkPath: `/evaluaciones/${a.id}`,
    });
  }

  for (const s of submissions.slice(0, 5)) {
    if (s.submission.gradedAt && s.submission.score != null) {
      activities.push({
        id: `grade-${s.submission.id}`,
        kind: "grade",
        title: `Calificada: ${s.assignmentTitle}`,
        subtitle: `${s.submission.studentName} obtuvo ${s.submission.score}/${s.assignmentMaxScore} pts`,
        timestamp: s.submission.gradedAt,
        linkPath: `/evaluaciones/${s.submission.assignmentId}`,
      });
    } else {
      activities.push({
        id: `submission-${s.submission.id}`,
        kind: "submission",
        title: `Entrega recibida: ${s.assignmentTitle}`,
        subtitle: `Enviada por ${s.submission.studentName}`,
        timestamp: s.submission.submittedAt,
        linkPath: `/evaluaciones/${s.submission.assignmentId}`,
      });
    }
  }

  const recentActivity = activities
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 8);

  res.json(
    GetDashboardSummaryResponse.parse({
      totalTopics,
      completedTopics,
      totalAssignments,
      pendingAssignments,
      submittedAssignments,
      gradedAssignments,
      averageScore,
      studyPlanProgress,
      totalPlanItems,
      completedPlanItems,
      upcomingAssignments,
      pendingReviewSubmissions,
      recentActivity,
    }),
  );
});

export default router;
