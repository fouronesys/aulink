import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { topicsTable } from "./topics";

export const studyPlanModulesTable = sqliteTable("study_plan_modules", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  startDate: text("start_date"),
  endDate: text("end_date"),
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull().default(false),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const studyPlanItemsTable = sqliteTable("study_plan_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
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
  targetDate: text("target_date"),
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull().default(false),
  isCompleted: integer("is_completed", { mode: "boolean" })
    .notNull()
    .default(false),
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
