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
import { topicsTable } from "./topics";

export const studyPlanModulesTable = pgTable("study_plan_modules", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  isEnabled: boolean("is_enabled").notNull().default(false),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const studyPlanItemsTable = pgTable("study_plan_items", {
  id: serial("id").primaryKey(),
  moduleId: integer("module_id")
    .notNull()
    .references(() => studyPlanModulesTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  itemType: text("item_type").notNull().default("topic"),
  topicId: integer("topic_id").references(() => topicsTable.id, {
    onDelete: "set null",
  }),
  assignmentId: integer("assignment_id"),
  notes: text("notes"),
  targetDate: date("target_date", { mode: "string" }),
  isEnabled: boolean("is_enabled").notNull().default(false),
  isCompleted: boolean("is_completed").notNull().default(false),
  orderIndex: integer("order_index").notNull().default(0),
});

export const insertStudyPlanModuleSchema = createInsertSchema(
  studyPlanModulesTable,
).omit({
  id: true,
  createdAt: true,
});
export type InsertStudyPlanModule = z.infer<typeof insertStudyPlanModuleSchema>;
export type StudyPlanModuleRow = typeof studyPlanModulesTable.$inferSelect;

export const insertStudyPlanItemSchema = createInsertSchema(
  studyPlanItemsTable,
).omit({
  id: true,
});
export type InsertStudyPlanItem = z.infer<typeof insertStudyPlanItemSchema>;
export type StudyPlanItemRow = typeof studyPlanItemsTable.$inferSelect;
