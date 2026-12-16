import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  date,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const topicsTable = pgTable("topics", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  summary: text("summary").notNull().default(""),
  content: text("content").notNull().default(""),
  objectives: text("objectives").array().notNull().default([]),
  readingTimeMinutes: integer("reading_time_minutes").notNull().default(10),
  attachmentUrl: text("attachment_url"),
  attachmentName: text("attachment_name"),
  teacherKey: text("teacher_key"),
  isEnabled: boolean("is_enabled").notNull().default(false),
  availableFrom: date("available_from", { mode: "string" }),
  isCompletedByStudent: boolean("is_completed_by_student")
    .notNull()
    .default(false),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertTopicSchema = createInsertSchema(topicsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTopic = z.infer<typeof insertTopicSchema>;
export type TopicRow = typeof topicsTable.$inferSelect;
