import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { topicsTable } from "./topics";

export interface QuestionField {
  id: string;
  label: string;
  kind: "short_text" | "number" | "select" | "code" | "table" | "long_text";
  placeholder?: string;
  options?: string[];
  columns?: string[];
  rowLabels?: string[];
  cellOptions?: string[];
  helperText?: string;
}

export interface AssignmentQuestion {
  id: string;
  title: string;
  prompt: string;
  points: number;
  inputType: "text" | "code";
  teacherKey?: string | null;
  fields?: QuestionField[];
}

export interface SubmissionAnswer {
  questionId: string;
  answer: string;
}

export interface SecurityEvent {
  type:
    | "tab_switch"
    | "window_blur"
    | "fullscreen_exit"
    | "copy_blocked"
    | "paste_blocked"
    | "context_menu_blocked";
  timestamp: string;
  detail?: string;
}

export const assignmentsTable = sqliteTable("assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  description: text("description").notNull().default(""),
  assignmentType: text("assignment_type").notNull().default("tarea"),
  topicId: integer("topic_id").references(() => topicsTable.id, {
    onDelete: "set null",
  }),
  dueDate: text("due_date"),
  maxScore: integer("max_score").notNull().default(100),
  attachmentUrl: text("attachment_url"),
  attachmentName: text("attachment_name"),
  questions: text("questions", { mode: "json" })
    .$type<AssignmentQuestion[]>()
    .notNull()
    .default([]),
  timeLimitMinutes: integer("time_limit_minutes"),
  isSecureExam: integer("is_secure_exam", { mode: "boolean" })
    .notNull()
    .default(false),
  blockCopyPaste: integer("block_copy_paste", { mode: "boolean" })
    .notNull()
    .default(false),
  requireFullscreen: integer("require_fullscreen", { mode: "boolean" })
    .notNull()
    .default(false),
  maxAttempts: integer("max_attempts"),
  teacherNotes: text("teacher_notes"),
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull().default(false),
  availableFrom: text("available_from"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdate(() => new Date()),
});

export const submissionsTable = sqliteTable("submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  assignmentId: integer("assignment_id")
    .notNull()
    .references(() => assignmentsTable.id, { onDelete: "cascade" }),
  studentName: text("student_name").notNull(),
  answerText: text("answer_text").notNull().default(""),
  answers: text("answers", { mode: "json" })
    .$type<SubmissionAnswer[]>()
    .notNull()
    .default([]),
  fileUrl: text("file_url"),
  fileName: text("file_name"),
  fileContentType: text("file_content_type"),
  startedAt: integer("started_at", { mode: "timestamp_ms" }),
  durationSeconds: integer("duration_seconds"),
  autoSubmitted: integer("auto_submitted", { mode: "boolean" })
    .notNull()
    .default(false),
  tabSwitchCount: integer("tab_switch_count").notNull().default(0),
  fullscreenExitCount: integer("fullscreen_exit_count").notNull().default(0),
  copyAttemptCount: integer("copy_attempt_count").notNull().default(0),
  securityLog: text("security_log", { mode: "json" })
    .$type<SecurityEvent[]>()
    .notNull()
    .default([]),
  score: integer("score"),
  feedback: text("feedback"),
  status: text("status").notNull().default("entregada"),
  submittedAt: integer("submitted_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  gradedAt: integer("graded_at", { mode: "timestamp_ms" }),
});

export const insertAssignmentSchema = createInsertSchema(assignmentsTable).omit(
  {
    id: true,
    createdAt: true,
    updatedAt: true,
  },
);
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type AssignmentRow = typeof assignmentsTable.$inferSelect;

export const insertSubmissionSchema = createInsertSchema(submissionsTable).omit(
  {
    id: true,
    submittedAt: true,
  },
);
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type SubmissionRow = typeof submissionsTable.$inferSelect;
