import {
  db,
  sqlite,
  topicsTable,
  studyPlanModulesTable,
  studyPlanItemsTable,
  assignmentsTable,
  submissionsTable,
  type AssignmentQuestion,
} from "./index";

export const CURRICULUM_VERSION = "2026-12-17-v2-forms-theory";
import { WEEKS_1_TO_6, type WeekSeed } from "./curriculumWeeks1to6";
import { WEEKS_7_TO_12 } from "./curriculumWeeks7to12";
import {
  EXAM_A_QUESTIONS,
  EXAM_B_QUESTIONS,
  EXAM_C_QUESTIONS,
  PROJECT_QUESTIONS,
} from "./curriculumExams";

const WEEKS: WeekSeed[] = [...WEEKS_1_TO_6, ...WEEKS_7_TO_12];

const UNITY_REFERENCE_SOLUTION = `Referencia docente · Viaje.cs (Unity):

using UnityEngine;

public class Viaje : MonoBehaviour
{
    public int inicial = 10;
    public int[] costes = { 2, 4, 3 };
    int energia, indice;
    bool terminado;

    void Start() { Reiniciar(); }

    public void Reiniciar()
    {
        energia = inicial;
        indice = 0;
        terminado = false;
        Debug.Log($"Inicio: energía {energia}, etapa {indice}");
    }

    static bool PuedeAvanzar(int energia, int coste)
    {
        return coste > 0 && energia >= coste;
    }

    public void Avanzar()
    {
        if (terminado) return;
        int coste = costes[indice];
        if (!PuedeAvanzar(energia, coste))
        {
            terminado = true;
            Debug.Log("Energía insuficiente");
            return;
        }
        energia -= coste;
        indice++;
        terminado = indice == costes.Length;
        Debug.Log($"Etapa {indice}, energía {energia}");
        if (terminado) Debug.Log("¡Faro encendido!");
    }
}

Rúbrica (25 pts · 5 aspectos de 0 a 5):
1. Reglas de avance y saldo
2. Organización en métodos y arreglo
3. Final y reinicio
4. Pruebas con evidencias
5. Explicación y adaptación en directo`;

function generateClassCalendar(
  startIso: string,
  count: number,
): { date: string; dayName: string }[] {
  const DAY_NAMES: Record<number, string> = {
    3: "Miércoles",
    4: "Jueves",
    6: "Sábado",
  };
  const result: { date: string; dayName: string }[] = [];
  const d = new Date(`${startIso}T12:00:00Z`);
  while (result.length < count) {
    const dow = d.getUTCDay();
    if (DAY_NAMES[dow]) {
      result.push({
        date: d.toISOString().slice(0, 10),
        dayName: DAY_NAMES[dow],
      });
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return result;
}

function buildTopicContent(
  w: WeekSeed,
  dayNames: string[],
): string {
  const sections = w.classes
    .map((c, idx) => {
      const dayLabel = dayNames[idx] ?? "";
      return [
        `### Clase ${c.num} (${dayLabel}) · ${c.title}`,
        `**Concepto:** ${c.concept}`,
        `**Explicación:** ${c.explanation}`,
        "```csharp\n" + c.exampleCode + "\n```",
        `> **Error frecuente:** ${c.commonMistake}`,
        `> **Regla clave:** ${c.keyRule}`,
        `**Práctica en el aula:** ${c.practice}`,
        `**Pregunta clave:** ${c.question}`,
      ].join("\n\n");
    })
    .join("\n\n");

  return [
    `## Idea central de la semana\n${w.concept}`,
    `## Sesiones y teoría de la semana\n\n${sections}`,
    `## Ampliación opcional (10–15 min)\n${w.extension}`,
    `## Evidencia recomendada\n${w.evidenceNote}`,
  ].join("\n\n");
}

function buildTopicTeacherKey(w: WeekSeed): string {
  return w.classes
    .map((c) => `• Clase ${c.num} (${c.title}): ${c.teacherKey}`)
    .join("\n");
}

function distributePoints(count: number, total = 10): number[] {
  if (count <= 0) return [];
  const base = Math.floor(total / count);
  const rem = total - base * count;
  return Array.from({ length: count }, (_, i) =>
    i >= count - rem ? base + 1 : base,
  );
}

function buildWeeklyQuestions(
  w: WeekSeed,
  dayNames: string[],
): AssignmentQuestion[] {
  const active = w.classes
    .map((c, idx) => ({ c, dayName: dayNames[idx] ?? "" }))
    .filter(({ c }) => !c.isDedicatedEval);
  const pts = distributePoints(active.length, 10);

  const qs: AssignmentQuestion[] = active.map(({ c, dayName }, idx) => ({
    id: `w${w.week}-c${c.num}`,
    title: `Clase ${c.num} (${dayName}) · ${c.title}`,
    prompt: `${c.practice}\n\nPregunta clave: ${c.question}`,
    points: pts[idx] ?? 0,
    inputType: c.inputType,
    teacherKey: c.teacherKey,
    fields: c.fields,
  }));

  qs.push({
    id: `w${w.week}-ext`,
    title: "Ampliación opcional (10–15 min)",
    prompt: w.extension,
    points: 0,
    inputType: "text",
    teacherKey: "Ejercicio opcional de profundización si domina los retos principales.",
    fields: w.extensionFields,
  });

  return qs;
}

export async function seedCurriculum(
  options: { reset?: boolean; upgradeIfOutdated?: boolean } = {},
) {
  const existingMeta = sqlite
    .prepare("SELECT value FROM app_meta WHERE key = 'curriculum_version'")
    .get() as { value: string } | undefined;
  const submissionCountRow = sqlite
    .prepare("SELECT COUNT(*) as c FROM submissions")
    .get() as { c: number } | undefined;
  const submissionCount = submissionCountRow?.c ?? 0;

  const isOutdated = existingMeta?.value !== CURRICULUM_VERSION;
  const forceReset =
    Boolean(options.reset) ||
    process.env.FORCE_RESEED === "true" ||
    (Boolean(options.upgradeIfOutdated) && isOutdated && submissionCount === 0);

  if (forceReset) {
    await db.delete(studyPlanItemsTable);
    await db.delete(studyPlanModulesTable);
    await db.delete(submissionsTable);
    await db.delete(assignmentsTable);
    await db.delete(topicsTable);
  } else {
    const existingTopics = await db
      .select({ id: topicsTable.id })
      .from(topicsTable);
    if (existingTopics.length > 0) {
      return { seeded: false, version: existingMeta?.value ?? "legacy" };
    }
  }

  // Wednesday Dec 16, 2026: Intro & diagnostic evaluation completed.
  // Class 01 starts Thursday Dec 17, 2026 on a strict Thu / Sat / Wed cadence.
  const introDate = "2026-12-16";
  const calendar = generateClassCalendar("2026-12-17", 36);

  const [introTopic] = await db
    .insert(topicsTable)
    .values({
      title: "Sesión 00 · Introducción y evaluación diagnóstica",
      subject: "C# · Fundamentos",
      summary:
        "Introducción a los conceptos iniciales de programación y evaluación diagnóstica («El aventurero y el tesoro»).",
      content: `## Punto de partida\n\nEn esta sesión introductoria revisamos los conceptos iniciales de programación (variables, seguimiento de estado paso a paso y lógica básica) y realizamos la evaluación diagnóstica.\n\n## Cómo trabajaremos en el aula\n\nEn cada clase el profesor explica la teoría con ejemplos en C# y errores frecuentes, y enseguida resolvemos los ejercicios directamente en los formularios digitales de la plataforma (sin necesidad de copiar teoría ni usar cuaderno en papel).\n\n## Estado registrado\n\nEl diagnóstico inicial queda registrado como superado, sin sumarlo a la nota del bloque. A partir del jueves 17 de diciembre comienza la Semana 01 del bloque de 12 semanas (clases los jueves, sábados y miércoles).`,
      objectives: [
        "Comprender cómo funciona el seguimiento de estado paso a paso",
        "Completar la evaluación diagnóstica inicial sin presión de nota",
        "Establecer el ritmo de trabajo digital de 3 clases semanales",
      ],
      readingTimeMinutes: 10,
      teacherKey:
        "Diagnóstico «El aventurero y el tesoro» superado el miércoles 16 de diciembre. Ya sigue cambios de estado; el bloque 01 evalúa si formula reglas y depura código propio.",
      isEnabled: true,
      availableFrom: introDate,
      isCompletedByStudent: true,
      orderIndex: 0,
    })
    .returning();

  const insertedTopics = await db
    .insert(topicsTable)
    .values(
      WEEKS.map((w, wIdx) => {
        const weekSlots = calendar.slice(wIdx * 3, wIdx * 3 + 3);
        const dayNames = weekSlots.map((s) => s.dayName);
        return {
          title: w.title,
          subject: w.subject,
          summary: w.summary,
          content: buildTopicContent(w, dayNames),
          objectives: w.objectives,
          readingTimeMinutes: 20,
          teacherKey: buildTopicTeacherKey(w),
          isEnabled: false,
          availableFrom: weekSlots[0].date,
          isCompletedByStudent: false,
          orderIndex: w.week,
        };
      }),
    )
    .returning();

  const topicByWeek = new Map<number, number>();
  insertedTopics.forEach((t, idx) => topicByWeek.set(WEEKS[idx].week, t.id));

  const weeklyAssignmentRows = WEEKS.map((w, wIdx) => {
    const weekSlots = calendar.slice(wIdx * 3, wIdx * 3 + 3);
    const dayNames = weekSlots.map((s) => s.dayName);
    return {
      title: `Ficha Semana ${String(w.week).padStart(2, "0")} · ${w.title.split("· ")[1]}`,
      subject: w.subject,
      description: `${w.summary}\n\nCompleta el formulario estructurado de cada ejercicio directamente en esta página. Tus respuestas se guardan automáticamente.\n\n${w.evidenceNote}`,
      assignmentType: "practica",
      topicId: topicByWeek.get(w.week) ?? null,
      dueDate: weekSlots[2].date,
      availableFrom: weekSlots[0].date,
      isEnabled: false,
      maxScore: 10,
      questions: buildWeeklyQuestions(w, dayNames),
      timeLimitMinutes: null,
      isSecureExam: false,
      blockCopyPaste: false,
      requireFullscreen: false,
      maxAttempts: null,
      teacherNotes: `Portafolio semanal (10 pts): hasta 4 pts procedimiento, 3 pts comprobación de resultados y 3 pts explicación o corrección.\n\nClaves de la semana:\n${buildTopicTeacherKey(w)}`,
    };
  });

  const examADate = calendar[11].date; // Class 12
  const examBDate = calendar[23].date; // Class 24
  const examCDate = calendar[34].date; // Class 35
  const projectStartDate = calendar[24].date; // Class 25 (Week 9)
  const projectDueDate = calendar[35].date; // Class 36 (Week 12)

  const examRows = [
    {
      title: "Examen A · Decisiones",
      subject: "C# · Fundamentos",
      description:
        "Evaluación del cierre de Semanas 1–4. 45 minutos · 20 puntos por pregunta (100 pts en total). Completa todos los campos y tablas del formulario individualmente.",
      assignmentType: "examen",
      topicId: topicByWeek.get(4) ?? null,
      dueDate: examADate,
      availableFrom: examADate,
      isEnabled: false,
      maxScore: 100,
      questions: EXAM_A_QUESTIONS,
      timeLimitMinutes: 45,
      isSecureExam: true,
      blockCopyPaste: true,
      requireFullscreen: true,
      maxAttempts: 1,
      teacherNotes:
        "Peso en el bloque: 15%. Cinco apartados de 20 pts. Acepta procedimientos equivalentes y evita descontar dos veces por error de arrastre.",
    },
    {
      title: "Examen B · Métodos y arreglos",
      subject: "C# · Consola",
      description:
        "Evaluación del cierre de Semanas 5–8. 45 minutos · 20 puntos por pregunta (100 pts en total). Completa las trazas, corrige el índice y programa ContarPares con sus pruebas.",
      assignmentType: "examen",
      topicId: topicByWeek.get(8) ?? null,
      dueDate: examBDate,
      availableFrom: examBDate,
      isEnabled: false,
      maxScore: 100,
      questions: EXAM_B_QUESTIONS,
      timeLimitMinutes: 45,
      isSecureExam: true,
      blockCopyPaste: true,
      requireFullscreen: true,
      maxAttempts: 1,
      teacherNotes:
        "Peso en el bloque: 20%. Dedica 5 min a instrucciones, 45 min a resolver (últimos 20 min para comprobar código sin asistencia) y 10 min a revisar.",
    },
    {
      title: "Examen C · Problemas nuevos",
      subject: "Unity · Proyecto",
      description:
        "Evaluación de transferencia en Semana 12. 45 minutos · 20 puntos por pregunta (100 pts en total). Trabaja sin consultar el proyecto y completa cada bloque del formulario.",
      assignmentType: "examen",
      topicId: topicByWeek.get(12) ?? null,
      dueDate: examCDate,
      availableFrom: examCDate,
      isEnabled: false,
      maxScore: 100,
      questions: EXAM_C_QUESTIONS,
      timeLimitMinutes: 45,
      isSecureExam: true,
      blockCopyPaste: true,
      requireFullscreen: true,
      maxAttempts: 1,
      teacherNotes:
        "Peso en el bloque: 20%. Registra separadamente errores de sintaxis y errores de razonamiento.",
    },
    {
      title: "Proyecto Final · El faro de las islas",
      subject: "Unity · Proyecto",
      description:
        "Tu misión es encender el faro completando una ruta de tres etapas con costes { 2, 4, 3 } empezando con 10 unidades de energía. Completa la tabla de predicciones vs. observado, pega tu código Viaje.cs y documenta el fallo corregido.",
      assignmentType: "proyecto",
      topicId: topicByWeek.get(9) ?? null,
      dueDate: projectDueDate,
      availableFrom: projectStartDate,
      isEnabled: false,
      maxScore: 25,
      questions: PROJECT_QUESTIONS,
      timeLimitMinutes: null,
      isSecureExam: false,
      blockCopyPaste: false,
      requireFullscreen: false,
      maxAttempts: null,
      teacherNotes: UNITY_REFERENCE_SOLUTION,
    },
  ];

  const insertedAssignments = await db
    .insert(assignmentsTable)
    .values([...weeklyAssignmentRows, ...examRows])
    .returning();

  const weeklyAssignByWeek = new Map<number, number>();
  for (let i = 0; i < WEEKS.length; i++) {
    weeklyAssignByWeek.set(WEEKS[i].week, insertedAssignments[i].id);
  }
  const examAId = insertedAssignments[WEEKS.length].id;
  const examBId = insertedAssignments[WEEKS.length + 1].id;
  const examCId = insertedAssignments[WEEKS.length + 2].id;
  const projectId = insertedAssignments[WEEKS.length + 3].id;

  const [introModule] = await db
    .insert(studyPlanModulesTable)
    .values({
      title: "Sesión 00 · Introducción y evaluación diagnóstica",
      description:
        "Miércoles 16 de diciembre · Introducción a conceptos iniciales y diagnóstico completado.",
      startDate: introDate,
      endDate: introDate,
      isEnabled: true,
      orderIndex: 0,
    })
    .returning();

  const insertedModules = await db
    .insert(studyPlanModulesTable)
    .values(
      WEEKS.map((w, wIdx) => {
        const start = calendar[wIdx * 3].date;
        const end = calendar[wIdx * 3 + 2].date;
        return {
          title: w.title,
          description: `${w.phase} · ${w.evidenceNote}`,
          startDate: start,
          endDate: end,
          isEnabled: false,
          orderIndex: w.week,
        };
      }),
    )
    .returning();

  const planItemsToInsert: {
    moduleId: number;
    title: string;
    itemType: string;
    topicId: number | null;
    assignmentId: number | null;
    notes: string | null;
    targetDate: string | null;
    isEnabled: boolean;
    isCompleted: boolean;
    orderIndex: number;
  }[] = [
    {
      moduleId: introModule.id,
      title: "Introducción a conceptos iniciales y evaluación diagnóstica",
      itemType: "topic",
      topicId: introTopic.id,
      assignmentId: null,
      notes: "Diagnóstico completado en la sesión del miércoles 16 de diciembre.",
      targetDate: introDate,
      isEnabled: true,
      isCompleted: true,
      orderIndex: 1,
    },
  ];

  WEEKS.forEach((w, idx) => {
    const mod = insertedModules[idx];
    const topicId = topicByWeek.get(w.week) ?? null;
    const sheetId = weeklyAssignByWeek.get(w.week) ?? null;

    w.classes.forEach((c, cIdx) => {
      const slot = calendar[idx * 3 + cIdx];
      const isExamClass =
        (w.hasExam === "A" && c.num === "12") ||
        (w.hasExam === "B" && c.num === "24") ||
        (w.hasExam === "C" && c.num === "35");
      const linkedExamId =
        w.hasExam === "A" && isExamClass
          ? examAId
          : w.hasExam === "B" && isExamClass
            ? examBId
            : w.hasExam === "C" && isExamClass
              ? examCId
              : w.week === 12 && c.num === "36"
                ? projectId
                : null;

      planItemsToInsert.push({
        moduleId: mod.id,
        title: `Clase ${c.num} (${slot.dayName}) · ${c.title}`,
        itemType: linkedExamId ? "assignment" : "topic",
        topicId: linkedExamId ? null : topicId,
        assignmentId: linkedExamId,
        notes: c.practice,
        targetDate: slot.date,
        isEnabled: false,
        isCompleted: false,
        orderIndex: cIdx + 1,
      });
    });

    const lastClassDate = calendar[idx * 3 + 2].date;
    planItemsToInsert.push({
      moduleId: mod.id,
      title: `Entregar Ficha Semana ${String(w.week).padStart(2, "0")} (ejercicios interactivos)`,
      itemType: "assignment",
      topicId: null,
      assignmentId: sheetId,
      notes: `Ampliación opcional: ${w.extension}`,
      targetDate: lastClassDate,
      isEnabled: false,
      isCompleted: false,
      orderIndex: 4,
    });
  });

  await db.insert(studyPlanItemsTable).values(planItemsToInsert);

  sqlite
    .prepare(
      "INSERT INTO app_meta (key, value) VALUES ('curriculum_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(CURRICULUM_VERSION);

  return {
    seeded: true,
    upgraded: isOutdated,
    version: CURRICULUM_VERSION,
    topics: insertedTopics.length + 1,
    modules: insertedModules.length + 1,
    items: planItemsToInsert.length,
    assignments: insertedAssignments.length,
  };
}
