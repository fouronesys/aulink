import {
  db,
  topicsTable,
  studyPlanModulesTable,
  studyPlanItemsTable,
  assignmentsTable,
  submissionsTable,
} from "@workspace/db";

async function seed() {
  const forceReset = process.argv.includes("--reset");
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
      console.log("Seed skipped: data already exists.");
      process.exit(0);
    }
  }

  const insertedTopics = await db
    .insert(topicsTable)
    .values([
      {
        title: "Fundamentos de TypeScript y tipado estricto",
        subject: "TypeScript",
        summary:
          "Cómo diseñar interfaces limpias, tipos unión discriminados y funciones genéricas que eviten errores en tiempo de ejecución.",
        content: `## Por qué tipar desde el primer día\n\nTypeScript añade verificación estática sobre JavaScript para detectar contratos rotos antes de ejecutar el programa. En proyectos reales, un buen modelo de tipos actúa como documentación viva.\n\n## Conceptos clave\n\n### 1. Interfaces y alias de tipo\nUsa \`interface\` para contratos de objetos extensibles y \`type\` para uniones, tuplas o composiciones.\n\n### 2. Uniones discriminadas\nModela estados excluyentes (por ejemplo \`loading | success | error\`) con una propiedad literal \`status\` para que el compilador verifique cada rama.\n\n### 3. Narrowing y validación en frontera\nNunca confíes en \`any\`. Valida las entradas externas (formularios, APIs, JSON) en la frontera con esquemas y trabaja con tipos seguros dentro del dominio.`,
        objectives: [
          "Modelar entidades de dominio sin recurrir a any",
          "Aplicar uniones discriminadas para controlar estados de UI y respuestas HTTP",
          "Configurar y leer errores del compilador con strict: true",
        ],
        readingTimeMinutes: 14,
        isCompletedByStudent: true,
        orderIndex: 1,
      },
      {
        title: "Estructuras de datos y complejidad temporal (Big O)",
        subject: "Algoritmos",
        summary:
          "Cuándo elegir arreglos, Map o Set, y cómo estimar el costo temporal O(1), O(n) y O(n log n) al procesar colecciones.",
        content: `## Pensar en el crecimiento de los datos\n\nUn algoritmo que funciona en 2 milisegundos con 50 elementos puede bloquear una aplicación con 50,000. La notación Big O describe cómo escala el tiempo o la memoria conforme crece la entrada.\n\n## Estructuras esenciales en práctica\n\n### Arreglos vs. Map y Set\nBuscar un elemento en un arreglo recorriéndolo cuesta O(n). Indexar por clave en un \`Map\` o comprobar pertenencia en un \`Set\` cuesta O(1) en promedio.\n\n### Evitar bucles anidados innecesarios\nCuando necesites cruzar dos listas por identificador, construye primero un índice \`Map<id, item>\` en una pasada O(n) y consulta en O(1) en la segunda pasada.`,
        objectives: [
          "Identificar bucles O(n²) y refactorizarlos a O(n) usando Map o Set",
          "Evaluar compromisos entre memoria adicional y velocidad de consulta",
        ],
        readingTimeMinutes: 16,
        isCompletedByStudent: false,
        orderIndex: 2,
      },
      {
        title: "Diseño de APIs REST y persistencia con SQL",
        subject: "Backend",
        summary:
          "Diseño de recursos HTTP, códigos de estado correctos, consultas parametrizadas y relaciones con claves foráneas en PostgreSQL.",
        content: `## Contratos predecibles en el servidor\n\nUna API REST bien diseñada utiliza sustantivos en plural para los recursos, verbos HTTP con semántica clara (GET, POST, PATCH, DELETE) y códigos de estado precisos (200, 201, 204, 400, 404).\n\n## Buenas prácticas con SQL\n\n### Consultas parametrizadas\nNunca concatenes entradas del usuario en una cadena SQL. Usa siempre parámetros vinculados o un ORM tipado.\n\n### Integridad referencial\nDeclara claves foráneas (\`REFERENCES\`) y reglas \`ON DELETE CASCADE\` o \`SET NULL\` directamente en el esquema para que la base de datos garantice consistencia.`,
        objectives: [
          "Estructurar rutas CRUD coherentes con validación de entrada",
          "Relacionar tablas padre-hijo con claves foráneas en PostgreSQL",
          "Devolver errores legibles y códigos HTTP consistentes",
        ],
        readingTimeMinutes: 18,
        isCompletedByStudent: false,
        orderIndex: 3,
      },
    ])
    .returning();

  const [topicTs, topicAlgo, topicBackend] = insertedTopics;

  const insertedAssignments = await db
    .insert(assignmentsTable)
    .values([
      {
        title: "Práctica 01: Validador tipado de carrito de compras",
        subject: "TypeScript",
        description:
          "Implementa en TypeScript un módulo que calcule subtotales, descuentos por cupón y total final de un carrito. Debe usar uniones discriminadas para los cupones (porcentaje vs. monto fijo) y compilar sin errores bajo strict: true. Pega tu solución o sube el archivo .ts / .zip.",
        assignmentType: "practica",
        topicId: topicTs.id,
        dueDate: "2026-12-12",
        maxScore: 100,
      },
      {
        title: "Desafío 02: Indexador de logs en tiempo lineal O(n)",
        subject: "Algoritmos",
        description:
          "Dado un arreglo de eventos de servidor con timestamp, ruta y statusCode, escribe una función que agrupe los errores 5xx por endpoint y devuelva los 3 más frecuentes en tiempo O(n) usando Map. Incluye pruebas con al menos 3 casos borde.",
        assignmentType: "tarea",
        topicId: topicAlgo.id,
        dueDate: "2026-12-18",
        maxScore: 100,
      },
      {
        title: "Proyecto 03: Mini API REST de gestor de snippets",
        subject: "Backend",
        description:
          "Construye los endpoints GET, POST, PATCH y DELETE para guardar fragmentos de código con título, lenguaje y contenido. Valida el body con Zod, persiste en PostgreSQL y sube el repositorio comprimido en .zip o pega el enlace y explicación técnica.",
        assignmentType: "proyecto",
        topicId: topicBackend.id,
        dueDate: "2026-12-22",
        maxScore: 100,
      },
    ])
    .returning();

  const [assignTs, assignAlgo, assignBackend] = insertedAssignments;

  await db.insert(submissionsTable).values([
    {
      assignmentId: assignTs.id,
      studentName: "Lucas Méndez",
      answerText:
        "Implementé el tipo discriminado Coupon = { kind: 'percent'; rate: number } | { kind: 'fixed'; amount: number } y una función pura calculateCartTotal(items, coupon). Agregué guardas para evitar totales negativos cuando el cupón fijo supera el subtotal.",
      score: 96,
      feedback:
        "Código muy limpio, bien tipado y sin ningún any. Excelente detalle prevenir totales negativos. Como mejora menor, extrae la validación del rango 0-100 en cupones de porcentaje a una función auxiliar.",
      status: "calificada",
      gradedAt: new Date("2026-12-13T16:10:00Z"),
    },
    {
      assignmentId: assignAlgo.id,
      studentName: "Lucas Méndez",
      answerText:
        "Usé un Map<string, number> para contar ocurrencias de statusCode >= 500 en una sola pasada O(n), luego ordené solo las claves únicas para retornar el top 3. Probé arreglos vacíos, sin errores 5xx y empates en conteo.",
      status: "entregada",
    },
  ]);

  const insertedModules = await db
    .insert(studyPlanModulesTable)
    .values([
      {
        title: "Sprint 01 · TypeScript estricto y estructuras O(n)",
        description:
          "Dominar el modelado de tipos en TypeScript y optimizar colecciones con Map y Set.",
        startDate: "2026-12-10",
        endDate: "2026-12-18",
        orderIndex: 1,
      },
      {
        title: "Sprint 02 · Backend REST y modelado SQL",
        description:
          "Diseñar contratos HTTP limpios, validar entradas y persistir relaciones en PostgreSQL.",
        startDate: "2026-12-19",
        endDate: "2026-12-26",
        orderIndex: 2,
      },
    ])
    .returning();

  const [mod1, mod2] = insertedModules;

  await db.insert(studyPlanItemsTable).values([
    {
      moduleId: mod1.id,
      title: "Estudiar: Fundamentos de TypeScript y tipado estricto",
      itemType: "topic",
      topicId: topicTs.id,
      notes: "Probar los ejemplos de uniones discriminadas en el editor local.",
      targetDate: "2026-12-11",
      isCompleted: true,
      orderIndex: 1,
    },
    {
      moduleId: mod1.id,
      title: "Entregar Práctica 01: Validador tipado de carrito",
      itemType: "assignment",
      assignmentId: assignTs.id,
      notes: "Verificar que tsc --noEmit pase con 0 errores.",
      targetDate: "2026-12-12",
      isCompleted: true,
      orderIndex: 2,
    },
    {
      moduleId: mod1.id,
      title: "Estudiar: Estructuras de datos y complejidad Big O",
      itemType: "topic",
      topicId: topicAlgo.id,
      notes: "Comparar búsquedas en Array.find vs. Map.get.",
      targetDate: "2026-12-16",
      isCompleted: false,
      orderIndex: 3,
    },
    {
      moduleId: mod2.id,
      title: "Estudiar: Diseño de APIs REST y persistencia con SQL",
      itemType: "topic",
      topicId: topicBackend.id,
      notes: "Repasar códigos 201, 204, 400 y 404 y claves foráneas.",
      targetDate: "2026-12-20",
      isCompleted: false,
      orderIndex: 1,
    },
    {
      moduleId: mod2.id,
      title: "Entregar Proyecto 03: Mini API REST de snippets",
      itemType: "assignment",
      assignmentId: assignBackend.id,
      notes: "Subir el proyecto comprimido en .zip con README de pruebas.",
      targetDate: "2026-12-22",
      isCompleted: false,
      orderIndex: 2,
    },
  ]);

  console.log("Aulink seed completed successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
