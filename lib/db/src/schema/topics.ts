import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const topicsTable = sqliteTable("topics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  summary: text("summary").notNull().default(""),
  content: text("content").notNull().default(""),
  objectives: text("objectives", { mode: "json" })
    .$type<string[]>()
    .notNull()
    .default([]),
  readingTimeMinutes: integer("reading_time_minutes").notNull().default(10),
  attachmentUrl: text("attachment_url"),
  attachmentName: text("attachment_name"),
  teacherKey: text("teacher_key"),
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull().default(false),
  availableFrom: text("available_from"),
  isCompletedByStudent: integer("is_completed_by_student", { mode: "boolean" })
    .notNull()
    .default(false),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdate(() => new Date()),
});

export const insertTopicSchema = createInsertSchema(topicsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTopic = z.infer<typeof insertTopicSchema>;
export type TopicRow = typeof topicsTable.$inferSelect;
