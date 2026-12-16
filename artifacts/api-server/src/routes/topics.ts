import { Router, type IRouter } from "express";
import { asc, eq } from "drizzle-orm";
import { db, topicsTable } from "@workspace/db";
import { requireTeacher } from "../middlewares/authMiddleware";
import {
  ListTopicsQueryParams,
  ListTopicsResponse,
  CreateTopicBody,
  CreateTopicResponse,
  GetTopicParams,
  GetTopicResponse,
  UpdateTopicParams,
  UpdateTopicBody,
  UpdateTopicResponse,
  DeleteTopicParams,
  ToggleTopicCompleteParams,
  ToggleTopicCompleteResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/topics", async (req, res): Promise<void> => {
  const query = ListTopicsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let rows = await db
    .select()
    .from(topicsTable)
    .orderBy(asc(topicsTable.orderIndex), asc(topicsTable.id));

  const { subject, search } = query.data;
  if (subject && subject.trim() !== "") {
    const subjectLower = subject.trim().toLowerCase();
    rows = rows.filter((t) => t.subject.toLowerCase() === subjectLower);
  }
  if (search && search.trim() !== "") {
    const q = search.trim().toLowerCase();
    rows = rows.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q),
    );
  }

  res.json(ListTopicsResponse.parse(rows));
});

router.post("/topics", requireTeacher, async (req, res): Promise<void> => {
  const parsed = CreateTopicBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid topic payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(topicsTable)
    .values({
      title: parsed.data.title,
      subject: parsed.data.subject,
      summary: parsed.data.summary,
      content: parsed.data.content,
      objectives: parsed.data.objectives ?? [],
      readingTimeMinutes: parsed.data.readingTimeMinutes ?? 10,
      attachmentUrl: parsed.data.attachmentUrl ?? null,
      attachmentName: parsed.data.attachmentName ?? null,
      teacherKey: parsed.data.teacherKey ?? null,
      isEnabled: parsed.data.isEnabled ?? false,
      availableFrom: parsed.data.availableFrom ?? null,
      orderIndex: parsed.data.orderIndex ?? 0,
    })
    .returning();

  res.status(201).json(CreateTopicResponse.parse(created));
});

router.get("/topics/:id", async (req, res): Promise<void> => {
  const params = GetTopicParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [topic] = await db
    .select()
    .from(topicsTable)
    .where(eq(topicsTable.id, params.data.id));

  if (!topic) {
    res.status(404).json({ error: "Tema no encontrado" });
    return;
  }

  res.json(GetTopicResponse.parse(topic));
});

router.patch("/topics/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = UpdateTopicParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTopicBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(topicsTable)
    .set(parsed.data)
    .where(eq(topicsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Tema no encontrado" });
    return;
  }

  res.json(UpdateTopicResponse.parse(updated));
});

router.delete("/topics/:id", requireTeacher, async (req, res): Promise<void> => {
  const params = DeleteTopicParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(topicsTable)
    .where(eq(topicsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Tema no encontrado" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/topics/:id/toggle-complete", async (req, res): Promise<void> => {
  const params = ToggleTopicCompleteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(topicsTable)
    .where(eq(topicsTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Tema no encontrado" });
    return;
  }

  const [updated] = await db
    .update(topicsTable)
    .set({ isCompletedByStudent: !existing.isCompletedByStudent })
    .where(eq(topicsTable.id, params.data.id))
    .returning();

  res.json(ToggleTopicCompleteResponse.parse(updated));
});

export default router;
