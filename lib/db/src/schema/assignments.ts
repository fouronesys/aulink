import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  date,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { topicsTable } from "./topics";

export interface AssignmentQuestion {
  id: string;
  title: string;
  prompt: string;
  points: number;
  inputType: "text" | "code";
  teacherKey?: string | null;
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

export const assignmentsTable = pgTable("assignments", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  description: text("description").notNull().default(""),
  assignmentType: text("assignment_type").notNull().default("tarea"),
  topicId: integer("topic_id").references(() => topicsTable.id, {
    onDelete: "set null",
  }),
  dueDate: date("due_date", { mode: "string" }),
  maxScore: integer("max_score").notNull().default(100),
  attachmentUrl: text("attachment_url"),
  attachmentName: text("attachment_name"),
  questions: jsonb("questions").$type<AssignmentQuestion[]>().notNull().default([]),
  timeLimitMinutes: integer("time_limit_minutes"),
  isSecureExam: boolean("is_secure_exam").notNull().default(false),
  blockCopyPaste: boolean("block_copy_paste").notNull().default(false),
  requireFullscreen: boolean("require_fullscreen").notNull().default(false),
  maxAttempts: integer("max_attempts"),
  teacherNotes: text("teacher_notes"),
  isEnabled: boolean("is_enabled").notNull().default(false),
  availableFrom: date("available_from", { mode: "string" }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const submissionsTable = pgTable("submissions", {
  id: serial("id").primaryKey(),
  assignmentId: integer("assignment_id")
    .notNull()
    .references(() => assignmentsTable.id, { onDelete: "cascade" }),
  studentName: text("student_name").notNull(),
  answerText: text("answer_text").notNull().default(""),
  answers: jsonb("answers").$type<SubmissionAnswer[]>().notNull().default([]),
  fileUrl: text("file_url"),
  fileName: text("file_name"),
  fileContentType: text("file_content_type"),
  startedAt: timestamp("started_at", { withTimezone: true }),
  durationSeconds: integer("duration_seconds"),
  autoSubmitted: boolean("auto_submitted").notNull().default(false),
  tabSwitchCount: integer("tab_switch_count").notNull().default(0),
  fullscreenExitCount: integer("fullscreen_exit_count").notNull().default(0),
  copyAttemptCount: integer("copy_attempt_count").notNull().default(0),
  securityLog: jsonb("security_log").$type<SecurityEvent[]>().notNull().default([]),
  score: integer("score"),
  feedback: text("feedback"),
  status: text("status").notNull().default("entregada"),
  submittedAt: timestamp("submitted_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  gradedAt: timestamp("graded_at", { withTimezone: true }),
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
