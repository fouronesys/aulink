import { db, topicsTable, studyPlanModulesTable, studyPlanItemsTable, assignmentsTable, submissionsTable } from "@workspace/db";

async function seed() {
  const existingTopics = await db.select({ id: topicsTable.id }).from(topicsTable);
  if (existingTopics.length > 0) {
    console.log("Seed skipped: data already exists.");
    process.exit(0);
  }

  const insertedTopics = await db
    .insert(topicsTable)
    .values([
      {
        title: "Ecuaciones lineales y sistemas de dos incógnitas",
        subject: "Matemáticas",
        summary:
          "Cómo plantear y resolver ecuaciones de primer grado y sistemas 2x2 mediante sustitución, igualación y reducción.",
        content: `## Introducción\n\nUna ecuación lineal expresa una igualdad donde la incógnita aparece elevada únicamente a la primera potencia. Cuando trabajamos con dos variables relacionadas al mismo tiempo, formamos un sistema de ecuaciones lineales.\n\n## Métodos principales de resolución\n\n### 1. Método de sustitución\nDespejamos una incógnita en una de las ecuaciones y la reemplazamos en la otra. Es especialmente útil cuando una variable ya tiene coeficiente 1.\n\n### 2. Método de reducción\nMultiplicamos una o ambas ecuaciones por constantes adecuadas para que, al sumarlas o restarlas, se elimine una de las incógnitas.\n\n### 3. Interpretación gráfica\nCada ecuación representa una recta en el plano cartesiano. La solución del sistema es el punto de intersección (x, y) donde ambas rectas se cruzan.\n\n## Ejemplo guiado\n\nResuelve el sistema:\n- 2x + y = 11\n- x - y = 1\n\nSumando ambas ecuaciones obtenemos 3x = 12, por lo que x = 4. Sustituyendo en la segunda ecuación: 4 - y = 1, luego y = 3.`,
        objectives: [
          "Identificar cuándo un problema cotidiano se modela con un sistema 2x2",
          "Aplicar los métodos de sustitución y reducción sin errores de signo",
          "Verificar las soluciones sustituyendo en ambas ecuaciones originales",
        ],
        readingTimeMinutes: 12,
        isCompletedByStudent: true,
        orderIndex: 1,
      },
      {
        title: "Estructura del ensayo argumentativo",
        subject: "Lengua y Redacción",
        summary:
          "Guía práctica para construir una tesis clara, desarrollar argumentos con evidencia y redactar una conclusión convincente.",
        content: `## ¿Qué distingue a un ensayo argumentativo?\n\nA diferencia de un texto puramente expositivo, el ensayo argumentativo defiende una postura razonada frente a un tema debatible. Su fuerza no depende del tono emocional, sino de la solidez de las razones y pruebas presentadas.\n\n## Partes esenciales\n\n### Introducción y tesis\nPresenta el contexto del problema en 3 o 4 líneas y cierra el párrafo con una oración de tesis precisa que anuncie tu postura.\n\n### Desarrollo por párrafos\nCada párrafo del cuerpo debe sostener una idea principal distinta, respaldada por ejemplos, datos o citas, y anticipar posibles objeciones (contraargumento).\n\n### Conclusión\nRetoma la tesis con otras palabras, sintetiza los argumentos clave y proyecta una reflexión final relevante para el lector.`,
        objectives: [
          "Formular una tesis clara, debatible y específica",
          "Organizar párrafos con conectores lógicos de causa, contraste y cierre",
          "Integrar al menos un contraargumento y su refutación",
        ],
        readingTimeMinutes: 15,
        isCompletedByStudent: false,
        orderIndex: 2,
      },
      {
        title: "Leyes de Newton y análisis de fuerzas",
        subject: "Física",
        summary:
          "Comprensión de la inercia, la relación F = m·a y la acción-reacción aplicada a diagramas de cuerpo libre.",
        content: `## Las tres leyes del movimiento\n\n### Primera ley (Inercia)\nTodo cuerpo conserva su estado de reposo o de movimiento rectilíneo uniforme mientras la fuerza neta que actúa sobre él sea cero.\n\n### Segunda ley (Dinámica)\nLa aceleración de un objeto es directamente proporcional a la fuerza neta e inversamente proporcional a su masa: F = m · a.\n\n### Tercera ley (Acción y reacción)\nCuando un cuerpo ejerce una fuerza sobre otro, este responde con una fuerza de igual magnitud y dirección, pero en sentido opuesto.\n\n## Pasos para un diagrama de cuerpo libre\n1. Aísla el objeto de interés.\n2. Dibuja todas las fuerzas externas (peso, normal, tensión, fricción).\n3. Elige un sistema de ejes conveniente y aplica la suma de fuerzas en X y en Y.`,
        objectives: [
          "Dibujar diagramas de cuerpo libre completos",
          "Calcular aceleraciones y tensiones usando la segunda ley de Newton",
        ],
        readingTimeMinutes: 18,
        isCompletedByStudent: false,
        orderIndex: 3,
      },
    ])
    .returning();

  const [topicMath, topicEssay, topicPhysics] = insertedTopics;

  const insertedAssignments = await db
    .insert(assignmentsTable)
    .values([
      {
        title: "Práctica guiada: Sistemas de ecuaciones 2x2",
        subject: "Matemáticas",
        description:
          "Resuelve los 5 sistemas de ecuaciones propuestos indicando qué método elegiste en cada caso y realiza la comprobación paso a paso. Puedes redactar tu procedimiento aquí o subir una foto/PDF de tu cuaderno.",
        assignmentType: "practica",
        topicId: topicMath.id,
        dueDate: "2026-12-12",
        maxScore: 100,
      },
      {
        title: "Borrador de ensayo: Tecnología y hábitos de lectura",
        subject: "Lengua y Redacción",
        description:
          "Redacta un ensayo breve (400-600 palabras) defendiendo una postura sobre cómo influyen las pantallas en la comprensión lectora de los estudiantes. Incluye introducción con tesis, dos argumentos, un contraargumento y conclusión.",
        assignmentType: "tarea",
        topicId: topicEssay.id,
        dueDate: "2026-12-18",
        maxScore: 100,
      },
      {
        title: "Evaluación corta: Diagramas de cuerpo libre",
        subject: "Física",
        description:
          "Analiza tres escenarios (bloque sobre plano inclinado, caja jalada con cuerda horizontal y ascensor acelerando hacia arriba). Dibuja los diagramas de fuerzas y calcula la fuerza neta en cada caso.",
        assignmentType: "examen",
        topicId: topicPhysics.id,
        dueDate: "2026-12-22",
        maxScore: 50,
      },
    ])
    .returning();

  const [assignMath, assignEssay, assignPhysics] = insertedAssignments;

  await db.insert(submissionsTable).values([
    {
      assignmentId: assignMath.id,
      studentName: "Mateo Rivera",
      answerText:
        "Resolví los 5 sistemas usando reducción en los ejercicios 1, 2 y 4, y sustitución en el 3 y el 5. En el ejercicio 4 comprobé que (x = 4, y = 3) satisface ambas ecuaciones: 2(4) + 3 = 11 y 4 - 3 = 1.",
      score: 94,
      feedback:
        "Excelente orden y verificación en todos los ejercicios. Solo cuida el signo negativo al despejar y en el ejercicio 3; el procedimiento general está muy sólido.",
      status: "calificada",
      gradedAt: new Date("2026-12-13T15:30:00Z"),
    },
    {
      assignmentId: assignEssay.id,
      studentName: "Mateo Rivera",
      answerText:
        "Tesis: Aunque los dispositivos digitales facilitan el acceso inmediato a textos variados, fomentar la lectura profunda sigue requiriendo pausas sin notificaciones y técnicas activas de anotación.\n\nEn primer lugar, los estudios sobre atención muestran que las interrupciones frecuentes fragmentan la memoria de trabajo...",
      status: "entregada",
    },
  ]);

  const insertedModules = await db
    .insert(studyPlanModulesTable)
    .values([
      {
        title: "Semana 1: Álgebra aplicada y redacción base",
        description:
          "Consolidar el dominio de ecuaciones lineales y sentar las bases de escritura argumentativa.",
        startDate: "2026-12-10",
        endDate: "2026-12-17",
        orderIndex: 1,
      },
      {
        title: "Semana 2: Dinámica clásica y evaluación integradora",
        description:
          "Introducir las leyes de Newton con ejercicios visuales y cerrar el ciclo con evaluación práctica.",
        startDate: "2026-12-18",
        endDate: "2026-12-24",
        orderIndex: 2,
      },
    ])
    .returning();

  const [mod1, mod2] = insertedModules;

  await db.insert(studyPlanItemsTable).values([
    {
      moduleId: mod1.id,
      title: "Estudiar: Ecuaciones lineales y sistemas 2x2",
      itemType: "topic",
      topicId: topicMath.id,
      notes: "Revisar los 3 métodos y copiar el ejemplo guiado.",
      targetDate: "2026-12-11",
      isCompleted: true,
      orderIndex: 1,
    },
    {
      moduleId: mod1.id,
      title: "Completar práctica guiada de sistemas 2x2",
      itemType: "assignment",
      assignmentId: assignMath.id,
      notes: "Entregar antes del viernes con comprobación.",
      targetDate: "2026-12-12",
      isCompleted: true,
      orderIndex: 2,
    },
    {
      moduleId: mod1.id,
      title: "Leer: Estructura del ensayo argumentativo",
      itemType: "topic",
      topicId: topicEssay.id,
      notes: "Subrayar conectores de contraste y cierre.",
      targetDate: "2026-12-15",
      isCompleted: false,
      orderIndex: 3,
    },
    {
      moduleId: mod2.id,
      title: "Estudiar: Leyes de Newton y análisis de fuerzas",
      itemType: "topic",
      topicId: topicPhysics.id,
      notes: "Practicar al menos 3 diagramas de cuerpo libre en papel.",
      targetDate: "2026-12-19",
      isCompleted: false,
      orderIndex: 1,
    },
    {
      moduleId: mod2.id,
      title: "Presentar evaluación corta de diagramas de cuerpo libre",
      itemType: "assignment",
      assignmentId: assignPhysics.id,
      notes: "Subir foto clara o PDF con ejes y vectores etiquetados.",
      targetDate: "2026-12-22",
      isCompleted: false,
      orderIndex: 2,
    },
  ]);

  console.log("Seed completed successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
