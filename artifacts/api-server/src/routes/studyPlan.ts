import { Router, type IRouter } from "express";
import { asc, eq, inArray } from "drizzle-orm";
import { requireTeacher } from "../middlewares/authMiddleware";
import {
  db,
  studyPlanModulesTable,
  studyPlanItemsTable,
  topicsTable,
  assignmentsTable,
} from "@workspace/db";
import {
  ListStudyPlanModulesResponse,
  CreateStudyPlanModuleBody,
  CreateStudyPlanModuleResponse,
  UpdateStudyPlanModuleParams,
  UpdateStudyPlanModuleBody,
  UpdateStudyPlanModuleResponse,
  DeleteStudyPlanModuleParams,
  CreateStudyPlanItemParams,
  CreateStudyPlanItemBody,
  CreateStudyPlanItemResponse,
  UpdateStudyPlanItemParams,
  UpdateStudyPlanItemBody,
  UpdateStudyPlanItemResponse,
  DeleteStudyPlanItemParams,
  ToggleStudyPlanItemParams,
  ToggleStudyPlanItemResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/study-plan", async (_req, res): Promise<void> => {
  const modules = await db
    .select()
    .from(studyPlanModulesTable)
    .orderBy(asc(studyPlanModulesTable.orderIndex), asc(studyPlanModulesTable.id));

  const items = await db
    .select()
    .from(studyPlanItemsTable)
    .orderBy(asc(studyPlanItemsTable.orderIndex), asc(studyPlanItemsTable.id));

  const itemsByModule = new Map<number, typeof items>();
  for (const item of items) {
    const list = itemsByModule.get(item.moduleId) ?? [];
    list.push(item);
    itemsByModule.set(item.moduleId, list);
  }

  const result = modules.map((mod) => ({
    ...mod,
    items: itemsByModule.get(mod.id) ?? [],
  }));

  res.json(ListStudyPlanModulesResponse.parse(result));
});

router.post("/study-plan/modules", requireTeacher, async (req, res): Promise<void> => {
  const parsed = CreateStudyPlanModuleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(studyPlanModulesTable)
    .values({
      title: parsed.data.title,
      description: parsed.data.description ?? "",
      startDate: parsed.data.startDate ?? null,
      endDate: parsed.data.endDate ?? null,
      isEnabled: parsed.data.isEnabled ?? false,
      orderIndex: parsed.data.orderIndex ?? 0,
    })
    .returning();

  res.status(201).json(
    CreateStudyPlanModuleResponse.parse({
      ...created,
      items: [],
    }),
  );
});

router.patch("/study-plan/modules/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = UpdateStudyPlanModuleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudyPlanModuleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(studyPlanModulesTable)
    .set(parsed.data)
    .where(eq(studyPlanModulesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Módulo del plan no encontrado" });
    return;
  }

  // When teacher enables/disables a unit, cascade to its items and linked topics/assignments
  if (parsed.data.isEnabled !== undefined) {
    const enabled = parsed.data.isEnabled;
    await db
      .update(studyPlanItemsTable)
      .set({ isEnabled: enabled })
      .where(eq(studyPlanItemsTable.moduleId, updated.id));

    const modItems = await db
      .select()
      .from(studyPlanItemsTable)
      .where(eq(studyPlanItemsTable.moduleId, updated.id));

    const topicIds = Array.from(
      new Set(modItems.map((i) => i.topicId).filter((x): x is number => x != null)),
    );
    const assignIds = Array.from(
      new Set(modItems.map((i) => i.assignmentId).filter((x): x is number => x != null)),
    );

    if (topicIds.length > 0) {
      await db
        .update(topicsTable)
        .set({ isEnabled: enabled })
        .where(inArray(topicsTable.id, topicIds));
    }
    if (assignIds.length > 0) {
      await db
        .update(assignmentsTable)
        .set({ isEnabled: enabled })
        .where(inArray(assignmentsTable.id, assignIds));
    }
  }

  const items = await db
    .select()
    .from(studyPlanItemsTable)
    .where(eq(studyPlanItemsTable.moduleId, updated.id))
    .orderBy(asc(studyPlanItemsTable.orderIndex), asc(studyPlanItemsTable.id));

  res.json(
    UpdateStudyPlanModuleResponse.parse({
      ...updated,
      items,
    }),
  );
});

router.delete("/study-plan/modules/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = DeleteStudyPlanModuleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(studyPlanModulesTable)
    .where(eq(studyPlanModulesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Módulo del plan no encontrado" });
    return;
  }

  res.sendStatus(204);
});

router.post(
  "/study-plan/modules/:moduleId/items",
  requireTeacher,
  async (req, res): Promise<void> => {
    const params = CreateStudyPlanItemParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = CreateStudyPlanItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [created] = await db
      .insert(studyPlanItemsTable)
      .values({
        moduleId: params.data.moduleId,
        title: parsed.data.title,
        itemType: parsed.data.itemType,
        topicId: parsed.data.topicId ?? null,
        assignmentId: parsed.data.assignmentId ?? null,
        notes: parsed.data.notes ?? null,
        targetDate: parsed.data.targetDate ?? null,
        isEnabled: parsed.data.isEnabled ?? false,
        orderIndex: parsed.data.orderIndex ?? 0,
      })
      .returning();

    res.status(201).json(CreateStudyPlanItemResponse.parse(created));
  },
);

router.patch("/study-plan/items/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = UpdateStudyPlanItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudyPlanItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(studyPlanItemsTable)
    .set(parsed.data)
    .where(eq(studyPlanItemsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Elemento del plan no encontrado" });
    return;
  }

  // When teacher unlocks an individual item, ensure its parent module and linked topic/assignment are also enabled
  if (parsed.data.isEnabled === true) {
    await db
      .update(studyPlanModulesTable)
      .set({ isEnabled: true })
      .where(eq(studyPlanModulesTable.id, updated.moduleId));

    if (updated.topicId != null) {
      await db
        .update(topicsTable)
        .set({ isEnabled: true })
        .where(eq(topicsTable.id, updated.topicId));
    }
    if (updated.assignmentId != null) {
      await db
        .update(assignmentsTable)
        .set({ isEnabled: true })
        .where(eq(assignmentsTable.id, updated.assignmentId));
    }
  }

  res.json(UpdateStudyPlanItemResponse.parse(updated));
});

router.delete("/study-plan/items/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = DeleteStudyPlanItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(studyPlanItemsTable)
    .where(eq(studyPlanItemsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Elemento del plan no encontrado" });
    return;
  }

  res.sendStatus(204);
});

router.patch(
  "/study-plan/items/:id/toggle",
  async (req, res): Promise<void> => {
    const params = ToggleStudyPlanItemParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [existing] = await db
      .select()
      .from(studyPlanItemsTable)
      .where(eq(studyPlanItemsTable.id, params.data.id));

    if (!existing) {
      res.status(404).json({ error: "Elemento del plan no encontrado" });
      return;
    }

    const [updated] = await db
      .update(studyPlanItemsTable)
      .set({ isCompleted: !existing.isCompleted })
      .where(eq(studyPlanItemsTable.id, params.data.id))
      .returning();

    res.json(ToggleStudyPlanItemResponse.parse(updated));
  },
);

export default router;
