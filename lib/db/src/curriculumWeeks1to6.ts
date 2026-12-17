import type { QuestionField } from "./schema/assignments";

export interface ClassSeed {
  num: string;
  title: string;
  concept: string;
  explanation: string;
  exampleCode: string;
  commonMistake: string;
  keyRule: string;
  practice: string;
  question: string;
  teacherKey: string;
  inputType: "text" | "code";
  isDedicatedEval?: boolean;
  fields: QuestionField[];
}

export interface WeekSeed {
  week: number;
  phase: string;
  subject: string;
  title: string;
  summary: string;
  concept: string;
  objectives: string[];
  classes: ClassSeed[];
  extension: string;
  extensionFields: QuestionField[];
  evidenceNote: string;
  hasExam?: "A" | "B" | "C";
}

export const WEEKS_1_TO_6: WeekSeed[] = [
  {
    week: 1,
    phase: "Semanas 1–4 · Razonar y trazar en el aula",
    subject: "C# · Fundamentos",
    title: "Semana 01 · Variables y estado",
    summary:
      "El estado reúne los valores actuales del programa. Una asignación calcula primero la expresión de la derecha y guarda el resultado en la variable de la izquierda. Una constante conserva su valor.",
    concept:
      "En esta primera semana aprendemos a representar información con tipos de datos en C#, seguir pruebas de escritorio paso a paso y usar división entera `/` y residuo `%`.",
    objectives: [
      "Elegir tipos adecuados en C# (`int`, `bool`, `string`, `float`) según la naturaleza del dato",
      "Realizar pruebas de escritorio registrando cada cambio de estado tras cada instrucción",
      "Calcular cociente entero (`/`) y residuo (`%`) en problemas de niveles y saldo",
    ],
    classes: [
      {
        num: "01",
        title: "Tipos de datos",
        concept:
          "Usa `int` para cantidades enteras, `bool` para estados verdadero/falso, `string` para texto y `float` para decimales como `2.5f`.",
        explanation:
          "Una variable es una caja con nombre y tipo fijo donde el programa guarda un dato. En C# debes declarar el tipo antes del nombre: así el compilador sabe qué operaciones son válidas (sumar números, negar un booleano o unir textos) y te avisa si mezclas datos incompatibles.",
        exampleCode: `string jugador = "Lina";   // texto entre comillas dobles
int vidas = 3;             // número entero sin decimales
float velocidad = 4.5f;    // decimal tipo float: lleva sufijo f
bool tieneEscudo = false;  // solo acepta true o false`,
        commonMistake:
          "Olvidar la `f` al final de un `float` (como `float v = 2.5;`), escribir números entre comillas como texto (`\"7\"`) cuando luego necesitas sumar, o usar `string` (`\"sí\"`) en lugar de `bool`.",
        keyRule:
          "El tipo de una variable se elige según qué operaciones harás con el dato, no solo por cómo se lee.",
        practice:
          "Elige tipos para nombre, monedas, velocidad de 2.5 y posesión de una llave. Declara los cuatro datos en C#.",
        question: "¿Qué dato usarías para una llave que se puede perder?",
        teacherKey:
          'string nombre = "Sol"; int monedas = 7; float velocidad = 2.5f; bool llave = true; Al perderla, llave pasa a false.',
        inputType: "code",
        fields: [
          {
            id: "tabla-tipos",
            label: "Selecciona el tipo C# y un valor inicial para cada dato",
            kind: "table",
            columns: ["Dato", "Tipo C#", "Valor inicial"],
            rowLabels: ["Nombre", "Monedas", "Velocidad (2.5)", "Posesión de llave"],
          },
          {
            id: "declaraciones-cs",
            label: "Declaraciones completas en C#",
            kind: "code",
            placeholder:
              'string nombre = "...";\nint monedas = ...;\nfloat velocidad = ...;\nbool llave = ...;',
          },
          {
            id: "reflexion-llave",
            label: "Reflexión: ¿Qué tipo usarías para una llave que se puede perder y cómo cambia al perderla?",
            kind: "short_text",
            placeholder: "Tipo y valor antes/después de perderla...",
          },
        ],
      },
      {
        num: "02",
        title: "El orden importa",
        concept:
          "Una prueba de escritorio registra los valores después de cada instrucción. `+=` suma al valor anterior.",
        explanation:
          "Las instrucciones se ejecutan una detrás de otra de arriba hacia abajo. Cuando ves `a += b;`, C# calcula primero `a + b` usando los valores actuales y luego sobrescribe `a` con ese nuevo resultado. El valor anterior de `a` desaparece; por eso el orden exacto cambia el resultado final.",
        exampleCode: `int puntos = 10;
int bono = 4;
puntos += bono;   // ahora puntos vale 14, bono sigue en 4
bono = puntos - 2; // bono pasa a valer 12`,
        commonMistake:
          "Usar el valor inicial de una variable en instrucciones posteriores, olvidando que una línea anterior ya la modificó.",
        keyRule:
          "En cada línea evalúa siempre el lado derecho con el estado más reciente antes de actualizar la izquierda.",
        practice:
          "Parte de `int a = 8; int b = 3;` Ejecuta `a += b; b = a - b; a -= b;` Completa una fila por instrucción.",
        question: "¿Qué les pasó a los valores iniciales?",
        teacherKey:
          "Pares (8,3), (11,3), (11,8), (3,8). Se intercambian. Pídele repetir con 5 y 2.",
        inputType: "text",
        fields: [
          {
            id: "traza-ab",
            label: "Tabla de seguimiento paso a paso",
            kind: "table",
            columns: ["Instrucción", "a", "b"],
            rowLabels: [
              "Inicio (int a = 8; int b = 3;)",
              "a += b;",
              "b = a - b;",
              "a -= b;",
            ],
          },
          {
            id: "reflexion-orden",
            label: "Reflexión: ¿Qué les pasó a los valores iniciales de a y b?",
            kind: "short_text",
            placeholder: "Describe el resultado final respecto al inicio...",
          },
        ],
      },
      {
        num: "03",
        title: "Experiencia acumulada",
        concept:
          "Entre enteros positivos, `/` da el cociente entero y `%` el residuo. La entrada es el dato recibido y la salida el resultado.",
        explanation:
          "Cuando divides dos `int` en C#, el operador `/` descarta los decimales y devuelve cuántas veces cabe exactamente el divisor (cociente). El operador `%` (módulo) devuelve lo que sobra. Juntos son ideales para repartir objetos en paquetes, convertir segundos a minutos o subir de nivel con experiencia acumulada.",
        exampleCode: `const int COSTE_NIVEL = 100;
int totalExp = 245;
int nivelesGanados = totalExp / COSTE_NIVEL; // 2
int saldoRestante = totalExp % COSTE_NIVEL;  // 45`,
        commonMistake:
          "Confundir `/` con `%` o pensar que `325 / 100` entre enteros devuelve `3.25` en lugar de `3`.",
        keyRule:
          "Entre enteros: `total / bloque` te da los bloques completos y `total % bloque` lo que sobra.",
        practice:
          "Estás en nivel 3 con 85 puntos y ganas 240. Cada nivel cuesta 100. Calcula nivel y saldo usando `/` y `%`.",
        question: "¿Qué cambia si cada nivel cuesta 120?",
        teacherKey:
          "Total 325. Con 100, gana 3 niveles y queda en 6 con 25. Con 120, llega a 5 con 85. Conviene guardar el coste en una constante.",
        inputType: "text",
        fields: [
          {
            id: "exp-total",
            label: "Experiencia total (85 + 240)",
            kind: "number",
            placeholder: "Número entero",
          },
          {
            id: "tabla-niveles",
            label: "Compara el resultado con coste 100 y con coste 120",
            kind: "table",
            columns: ["Coste por nivel", "Niveles ganados (/)", "Nivel final", "Saldo restante (%)"],
            rowLabels: ["100 puntos", "120 puntos"],
          },
          {
            id: "reflexion-constante",
            label: "Reflexión: ¿Por qué conviene guardar el coste del nivel en una constante?",
            kind: "short_text",
            placeholder: "Explica en una frase...",
          },
        ],
      },
    ],
    extension: "Repite el último cálculo (total 325 puntos desde nivel 3) con 75 puntos por nivel.",
    extensionFields: [
      {
        id: "ext-niveles",
        label: "Niveles ganados (325 / 75)",
        kind: "number",
        placeholder: "Entero",
      },
      {
        id: "ext-nivel-final",
        label: "Nivel final (3 + ganados)",
        kind: "number",
        placeholder: "Entero",
      },
      {
        id: "ext-saldo",
        label: "Saldo restante (325 % 75)",
        kind: "number",
        placeholder: "Entero",
      },
    ],
    evidenceNote: "Aula virtual · Completa las tablas de seguimiento y declaraciones directamente en la ficha.",
  },
  {
    week: 2,
    phase: "Semanas 1–4 · Razonar y trazar en el aula",
    subject: "C# · Fundamentos",
    title: "Semana 02 · Decisiones y lógica",
    summary:
      "Una comparación produce true o false. El signo = asigna y == comprueba igualdad. Una tabla de verdad permite revisar todas las combinaciones de condiciones.",
    concept:
      "Distinguimos límites inclusivos (`>=`) de estrictos (`>`), combinamos expresiones booleanas con `&&`, `||` y `!`, y verificamos casos límite.",
    objectives: [
      "Distinguir `>=` de `>` mediante casos límite",
      "Construir tablas de verdad completas con `&&`, `||` y `!`",
      "Escribir y probar condiciones compuestas con casos de éxito y de fallo controlado",
    ],
    classes: [
      {
        num: "04",
        title: "El precio exacto",
        concept:
          "`>=` incluye el límite; `>` lo excluye. Un caso límite prueba el valor exacto donde cambia la respuesta.",
        explanation:
          "En programación muchos fallos se esconden justo en la frontera: pagar el precio exacto, tener vida 0 o llegar al límite máximo. Para detectar si necesitas `>` o `>=`, siempre debes probar tres valores: uno justo debajo del límite, el límite exacto y uno justo encima.",
        exampleCode: `int precio = 50;
int saldo = 50;
bool estricta = saldo > precio;   // false (rechaza a quien tiene 50 exactos)
bool inclusiva = saldo >= precio; // true  (acepta 50 o más)`,
        commonMistake:
          "Probar solo un número muy alto (como 100) y uno muy bajo (como 10): ambos operadores dan el mismo resultado y el error en 50 pasa inadvertido.",
        keyRule:
          "Prueba siempre el valor frontera exacto, uno menor y uno mayor.",
        practice:
          "Una entrada cuesta 50. Evalúa `saldo > 50` y `saldo >= 50` para 49, 50 y 51 monedas. Elige la regla justa.",
        question: "¿Qué cliente detecta el error?",
        teacherKey:
          "Con > se obtiene F, F, V. Con >= se obtiene F, V, V. El cliente con 50 debe entrar.",
        inputType: "text",
        fields: [
          {
            id: "tabla-frontera",
            label: "Evalúa ambas condiciones (V o F)",
            kind: "table",
            columns: ["Saldo", "saldo > 50", "saldo >= 50"],
            rowLabels: ["49 monedas", "50 monedas", "51 monedas"],
            cellOptions: ["V", "F"],
          },
          {
            id: "regla-justa",
            label: "¿Cuál es la regla justa?",
            kind: "select",
            options: ["saldo >= 50", "saldo > 50"],
          },
          {
            id: "cliente-detector",
            label: "Reflexión: ¿Qué cliente detecta el error y por qué?",
            kind: "short_text",
            placeholder: "Indica el saldo del cliente y qué sucede...",
          },
        ],
      },
      {
        num: "05",
        title: "Dos requisitos",
        concept: "`A && B` exige ambos. `A || B` acepta uno o ambos. `!A` invierte el valor de A.",
        explanation:
          "Los operadores lógicos combinan resultados booleanos: `&&` (Y) solo es verdadero si todas las partes son verdaderas; `||` (O) es verdadero si al menos una se cumple; `!` (NO) convierte `true` en `false` y viceversa. Una tabla de verdad revisa las 4 combinaciones posibles sin dejar huecos.",
        exampleCode: `bool llave = false;
bool permiso = true;
bool ambos = llave && permiso;   // false
bool alguno = llave || permiso;  // true
bool sinLlave = !llave;          // true`,
        commonMistake:
          "Confundir el «o» del lenguaje cotidiano con `&&` (por ejemplo escribir `&&` cuando cualquiera de dos pases debería abrir la puerta).",
        keyRule:
          "`&&` exige que se cumpla todo; `||` basta con que se cumpla uno.",
        practice:
          "Completa la tabla con las cuatro parejas de `llave` y `permiso`. Calcula `llave && permiso`, `llave || permiso` y `!llave`.",
        question: "¿Qué pasa si tienes permiso pero no llave?",
        teacherKey:
          "Orden VV, VF, FV, FF. Y da VFFF, O da VVVF y !llave da FFVV. En FV solo falla la conjunción (&&).",
        inputType: "text",
        fields: [
          {
            id: "tabla-verdad",
            label: "Tabla de verdad completa (elige V o F)",
            kind: "table",
            columns: ["(llave, permiso)", "llave && permiso", "llave || permiso", "!llave"],
            rowLabels: ["(V, V)", "(V, F)", "(F, V)", "(F, F)"],
            cellOptions: ["V", "F"],
          },
          {
            id: "caso-fv",
            label: "Reflexión: Si tienes permiso pero no llave (F, V), ¿qué expresiones son verdaderas y cuál falla?",
            kind: "short_text",
            placeholder: "Indica cuáles dan V y cuál da F...",
          },
        ],
      },
      {
        num: "06",
        title: "La puerta mágica",
        concept:
          "Una condición compuesta combina comparaciones y booleanos. Los paréntesis hacen explícita la agrupación.",
        explanation:
          "Cuando una regla exige varios requisitos a la vez, probarla bien significa diseñar un caso de éxito y luego construir casos de fallo cambiando **un solo dato cada vez**. Así demuestras que ninguno de los requisitos está sobrando ni mal escrito.",
        exampleCode: `bool abre = monedas >= 50 && nivel >= 3 && llave;
// Para avisar qué falta, conviene comprobar por separado:
if (monedas < 50) Console.WriteLine("Faltan monedas");
if (nivel < 3) Console.WriteLine("Nivel insuficiente");
if (!llave) Console.WriteLine("Necesitas la llave");`,
        commonMistake:
          "Cambiar dos o tres datos a la vez en un caso de fallo, lo cual impide saber cuál requisito realmente bloqueó el acceso.",
        keyRule:
          "Para verificar una regla con N requisitos, prueba 1 éxito y N fallos cambiando un único requisito en cada prueba.",
        practice:
          "Exige 50 monedas, nivel 3 o superior y llave. Escribe la expresión en C# y prueba 1 éxito y 3 fallos cambiando un solo dato cada vez.",
        question: "¿Cómo mostrarías todos los requisitos pendientes?",
        teacherKey:
          "monedas >= 50 && nivel >= 3 && llave. Prueba (50,3,V), (49,3,V), (50,2,V), (50,3,F). Usa tres comprobaciones independientes para los avisos.",
        inputType: "code",
        fields: [
          {
            id: "expresion-puerta",
            label: "Condición compuesta en C#",
            kind: "code",
            placeholder: "monedas >= 50 && ...",
          },
          {
            id: "pruebas-puerta",
            label: "Casos de prueba (1 éxito y 3 fallos variando un solo dato)",
            kind: "table",
            columns: ["Caso", "monedas", "nivel", "llave (V/F)", "¿Abre? (V/F)"],
            rowLabels: ["Éxito", "Fallo monedas", "Fallo nivel", "Fallo llave"],
          },
          {
            id: "avisos-pendientes",
            label: "Reflexión: ¿Cómo mostrarías al jugador todos los requisitos que le faltan a la vez?",
            kind: "short_text",
            placeholder: "Ej. usando if independientes en lugar de...",
          },
        ],
      },
    ],
    extension: "Diseña una condición en C# para una puerta que acepte llave o permiso, pero exija siempre nivel 2 o superior.",
    extensionFields: [
      {
        id: "ext-puerta",
        label: "Condición en C# (usa paréntesis donde corresponda)",
        kind: "code",
        placeholder: "(llave || permiso) && ...",
      },
    ],
    evidenceNote: "Aula virtual · Completa la tabla de verdad, la regla de la puerta y sus cuatro pruebas.",
  },
  {
    week: 3,
    phase: "Semanas 1–4 · Razonar y trazar en el aula",
    subject: "C# · Fundamentos",
    title: "Semana 03 · Algoritmos y ramas",
    summary:
      "Un algoritmo da pasos precisos para resolver un problema. El pseudocódigo y las ramas if / else if / else permiten elegir exactamente qué bloque ejecutar.",
    concept:
      "Modelamos decisiones con `if`, `else if` y `else`, cuidamos el orden de prioridad de las ramas y validamos entradas antes de modificar el estado.",
    objectives: [
      "Diseñar ramas `if / else` protegiendo el estado en caso de rechazo",
      "Ordenar correctamente cadenas `if / else if / else` según prioridad",
      "Validar cantidades negativas o inválidas antes de cobrar o descontar",
    ],
    classes: [
      {
        num: "07",
        title: "La tienda",
        concept: "`if` ejecuta un bloque si la condición se cumple; `else` indica la alternativa.",
        explanation:
          "En una transacción (como comprar una poción), el estado solo debe cambiar dentro de la rama de éxito. Si el saldo no alcanza, la rama `else` informa el problema pero deja intactos tanto el dinero como el inventario.",
        exampleCode: `int precio = 12;
if (saldo >= precio)
{
    saldo -= precio;
    pociones += 1;
    Console.WriteLine("Compra realizada");
}
else
{
    Console.WriteLine("Saldo insuficiente");
}`,
        commonMistake:
          "Sumar la poción fuera del `if` (después de la llave de cierre), entregando el objeto incluso cuando falló el pago.",
        keyRule:
          "Toda modificación de estado (dinero, inventario) va exclusivamente dentro de la rama autorizada.",
        practice:
          "Diseña el proceso de comprar una poción de 12 monedas. Si falta dinero, conserva el saldo y muestra un aviso. Prueba 11, 12 y 20.",
        question: "¿En qué rama debe cambiar el inventario?",
        teacherKey:
          "Solo en éxito. Con 11 conserva 11 y no recibe nada. Con 12 queda 0 y con 20 queda 8. En ambos éxitos recibe una poción.",
        inputType: "text",
        fields: [
          {
            id: "pasos-tienda",
            label: "Pasos o código if / else de la compra",
            kind: "code",
            placeholder: "if (saldo >= 12)\n{\n  ...\n}\nelse\n{\n  ...\n}",
          },
          {
            id: "pruebas-tienda",
            label: "Pruebas de compra (precio = 12)",
            kind: "table",
            columns: ["Saldo inicial", "¿Compra? (Sí/No)", "Saldo final", "Pociones ganadas"],
            rowLabels: ["11 monedas", "12 monedas", "20 monedas"],
          },
          {
            id: "rama-inventario",
            label: "Reflexión: ¿En qué rama debe cambiar el inventario?",
            kind: "short_text",
            placeholder: "Respuesta breve...",
          },
        ],
      },
      {
        num: "08",
        title: "Prioridad de reglas",
        concept:
          "En una cadena `if / else if / else` se ejecuta solo la primera rama verdadera. Dos `if` independientes pueden ejecutarse ambos.",
        explanation:
          "C# evalúa una cadena `if / else if / else` de arriba hacia abajo y se detiene en la primera condición que sea `true`. Por eso las condiciones más específicas o restrictivas (como `energia == 0`) deben ir antes que las más amplias (`energia <= 20`).",
        exampleCode: `if (energia == 0)
    Console.WriteLine("Agotada");
else if (energia <= 20)
    Console.WriteLine("Baja");
else
    Console.WriteLine("Normal");`,
        commonMistake:
          "Poner `energia <= 20` primero: como `0 <= 20` es verdadero, nunca se llega a comprobar `energia == 0` y 0 queda mal clasificado como «baja».",
        keyRule:
          "En `if / else if / else`, coloca siempre los casos más específicos arriba.",
        practice:
          "Clasifica la energía de 0 a 100: 0 es agotada, de 1 a 20 es baja y el resto normal. Escribe las ramas y prueba 0, 1, 20 y 21.",
        question: "¿Qué falla si compruebas primero `energia <= 20`?",
        teacherKey:
          "Cero quedaría como baja. Primero == 0, después <= 20 y finalmente else. Resultados: agotada, baja, baja, normal.",
        inputType: "code",
        fields: [
          {
            id: "ramas-energia",
            label: "Cadena if / else if / else en C#",
            kind: "code",
            placeholder: "if (...)\n{\n  ...\n}\nelse if (...)\n{\n  ...\n}\nelse\n{\n  ...\n}",
          },
          {
            id: "pruebas-energia",
            label: "Clasificación resultante para cada caso límite",
            kind: "table",
            columns: ["Energía", "Clasificación"],
            rowLabels: ["0", "1", "20", "21"],
            cellOptions: ["Agotada", "Baja", "Normal"],
          },
          {
            id: "fallo-orden",
            label: "Reflexión: ¿Qué falla si compruebas primero energia <= 20?",
            kind: "short_text",
            placeholder: "Explica qué ocurre con energia = 0...",
          },
        ],
      },
      {
        num: "09",
        title: "Compra segura",
        concept:
          "Validar significa comprobar que los datos de entrada son válidos antes de modificar cualquier variable.",
        explanation:
          "Nunca confíes ciegamente en la entrada del usuario. Si alguien intenta comprar `-3` frutas a `4` monedas, el coste `cantidad * 4` sería `-12` y al restarlo del saldo (`saldo -= -12`) ¡le regalarías dinero! Validar `cantidad > 0` primero cierra ese fallo por completo.",
        exampleCode: `int precio = 4;
if (cantidad > 0 && cantidad * precio <= saldo)
{
    saldo -= cantidad * precio;
    frutas += cantidad;
}
else
{
    Console.WriteLine("Operación rechazada");
}`,
        commonMistake:
          "Comprobar solo `cantidad * 4 <= saldo` sin verificar `cantidad > 0`: cualquier número negativo cumple la desigualdad y suma saldo en vez de restarlo.",
        keyRule:
          "Valida siempre el rango permitido de la entrada antes de calcular o descontar.",
        practice:
          "Una tienda vende frutas a 4 monedas y tienes 12. Escribe un algoritmo que rechace cantidades no positivas o compras caras. Prueba −1, 0, 3 y 4.",
        question: "¿Por qué es peligroso restar el coste de una cantidad negativa?",
        teacherKey:
          "Una resta negativa aumentaría el saldo. Rechaza −1, 0 y 4 sin cobrar. Para 3 cobra 12 y entrega tres frutas. Usa cantidad > 0 && cantidad * 4 <= saldo.",
        inputType: "code",
        fields: [
          {
            id: "codigo-compra-segura",
            label: "Código de validación y compra en C#",
            kind: "code",
            placeholder: "if (cantidad > 0 && ...)\n{\n  ...\n}",
          },
          {
            id: "pruebas-frutas",
            label: "Pruebas con saldo inicial = 12 y precio = 4",
            kind: "table",
            columns: ["Cantidad", "¿Aceptada? (Sí/No)", "Saldo final", "Frutas recibidas"],
            rowLabels: ["-1", "0", "3", "4"],
          },
          {
            id: "peligro-negativo",
            label: "Reflexión: ¿Por qué es peligroso restar el coste de una cantidad negativa?",
            kind: "short_text",
            placeholder: "Explica qué pasa con el saldo...",
          },
        ],
      },
    ],
    extension: "Añade a la tienda una oferta de dos frutas por 7 monedas (manteniendo el precio normal de 4 por unidad suelta).",
    extensionFields: [
      {
        id: "ext-oferta",
        label: "Cómo calcularías el coste total usando / 2 y % 2",
        kind: "code",
        placeholder: "int pares = cantidad / 2;\nint sueltas = cantidad % 2;\nint coste = ...",
      },
    ],
    evidenceNote: "Aula virtual · Completa las ramas if/else y todas las pruebas de validación.",
  },
  {
    week: 4,
    phase: "Semanas 1–4 · Razonar y trazar en el aula",
    subject: "C# · Fundamentos",
    title: "Semana 04 · Primera evaluación",
    summary:
      "Una prueba útil indica entrada, salida esperada y motivo. Un contraejemplo es una entrada concreta que demuestra que una regla falla.",
    concept:
      "Consolidamos el razonamiento buscando contraejemplos, separando entrada-proceso-salida y cerrando la fase 1 con el Examen A.",
    objectives: [
      "Detectar errores lógicos usando contraejemplos aunque la sintaxis compile sin avisos",
      "Separar entrada, proceso y salida con cociente (`/`) y residuo (`%`)",
      "Completar y verificar el Examen A (Decisiones)",
    ],
    classes: [
      {
        num: "10",
        title: "Detectar errores",
        concept:
          "Un error lógico produce un resultado incorrecto aunque el programa no tenga ningún error de sintaxis.",
        explanation:
          "El compilador solo revisa que escribas C# válido; no sabe qué regla querías modelar. Si escribes `||` donde correspondía `&&`, el programa compila y funciona con un usuario que tiene todo, pero falla en silencio con usuarios incompletos. Para cazar errores lógicos necesitas contraejemplos.",
        exampleCode: `// Incorrecto: deja pasar con solo una condición
bool mal = tarjeta || fichas >= 10;

// Correcto: exige ambas condiciones
bool bien = tarjeta && fichas >= 10;`,
        commonMistake:
          "Dar por buena una condición tras probar únicamente un caso autorizado (`tarjeta = true, fichas = 15`), que pasa tanto en la versión mala como en la buena.",
        keyRule:
          "Un buen test siempre incluye contraejemplos diseñados para hacer fallar una regla equivocada.",
        practice:
          "Para entrar se necesitan tarjeta y 10 fichas. Alguien escribió `tarjeta || fichas >= 10`. Encuentra dos contraejemplos y corrígelo.",
        question: "¿Basta con probar un usuario autorizado?",
        teacherKey:
          "Con tarjeta y 0, o sin tarjeta y 10, la regla deja pasar. Cambia || por &&. Un usuario válido pasaría en ambas versiones.",
        inputType: "text",
        fields: [
          {
            id: "contraejemplos",
            label: "Dos casos donde `tarjeta || fichas >= 10` da un resultado equivocado",
            kind: "table",
            columns: ["Contraejemplo", "tarjeta (V/F)", "fichas", "Da con ||", "Debería dar"],
            rowLabels: ["Caso 1", "Caso 2"],
          },
          {
            id: "regla-corregida",
            label: "Expresión corregida en C#",
            kind: "short_text",
            placeholder: "Ej. tarjeta && fichas >= 10",
          },
          {
            id: "basta-autorizado",
            label: "Reflexión: ¿Por qué no basta con probar un usuario autorizado?",
            kind: "short_text",
            placeholder: "Explica brevemente...",
          },
        ],
      },
      {
        num: "11",
        title: "Ensayo con otra historia",
        concept:
          "Separar entrada, proceso y salida permite verificar cualquier algoritmo antes de escribir código.",
        explanation:
          "Muchos problemas distintos comparten la misma estructura matemática. Empacar libros en cajas de 6 usa exactamente `/` y `%`, con un detalle clave: si el residuo es mayor que 0, hace falta una caja extra para los libros sueltos; si el residuo es 0, no se suma ninguna.",
        exampleCode: `int completas = libros / 6;
int sueltos = libros % 6;
int cajasTotales = sueltos > 0 ? completas + 1 : completas;`,
        commonMistake:
          "Sumar siempre `+ 1` sin comprobar si `sueltos > 0`, lo que produce 7 cajas para 36 libros cuando solo hacen falta 6.",
        keyRule:
          "Comprueba siempre el caso exacto sin residuo (`% == 0`) y el caso con residuo (`% > 0`).",
        practice:
          "Distribuye 38 libros en cajas de 6. Calcula cajas completas, sobrantes y cajas totales necesarias. Haz lo mismo con 36.",
        question: "¿Cuándo se necesita una caja adicional?",
        teacherKey:
          "38 da 6 completas, 2 sueltos y 7 cajas. Para 36 son 6, 0 y 6. Suma una caja solo si el residuo es positivo.",
        inputType: "text",
        fields: [
          {
            id: "tabla-libros",
            label: "Cálculo de cajas (capacidad = 6 libros)",
            kind: "table",
            columns: ["Libros", "Cajas completas (/)", "Sobrantes (%)", "Cajas totales"],
            rowLabels: ["38 libros", "36 libros"],
          },
          {
            id: "cuando-adicional",
            label: "Reflexión: ¿Cuándo exactamente se necesita una caja adicional?",
            kind: "short_text",
            placeholder: "Indica la condición sobre el residuo...",
          },
        ],
      },
      {
        num: "12",
        title: "Examen A · Decisiones",
        concept:
          "Resuelve individualmente el Examen A en Evaluaciones (45 min, modo seguro). Escribe tu razonamiento incluso si dudas de la sintaxis.",
        explanation:
          "El Examen A evalúa todo lo trabajado en las Semanas 1 a 4: elección de tipos en C#, traza de variables, condiciones compuestas, división entera con residuo y diseño de un algoritmo con `if / else`. Se realiza en su propia evaluación en Modo Seguro.",
        exampleCode: `// Checklist antes de iniciar el Examen A:
// 1. Revisa los 4 tipos básicos: int, float (con f), string, bool
// 2. Traza cada instrucción en orden de arriba a abajo
// 3. Prueba siempre el caso frontera exacto`,
        commonMistake:
          "Apresurarse a escribir código sin hacer primero la prueba de escritorio ni revisar los casos frontera.",
        keyRule:
          "Resuelve el Examen A directamente desde la sección Evaluaciones → Examen A · Decisiones.",
        practice:
          "Completa el Examen A en la sección Evaluaciones (45 min, modo seguro).",
        question: "¿Qué caso de prueba usarías para verificar tu respuesta más difícil?",
        teacherKey:
          "Aplica la clave A (5 apartados de 20 pts). Conserva el primer intento en la plataforma.",
        inputType: "text",
        isDedicatedEval: true,
        fields: [],
      },
    ],
    extension: "Inventa una regla incorrecta (con > o || mal puestos) y escribe un caso que la pase y otro que la delate.",
    extensionFields: [
      {
        id: "ext-regla",
        label: "Regla incorrecta",
        kind: "short_text",
        placeholder: "Ej. edad > 18 cuando debía ser >= 18",
      },
      {
        id: "ext-casos",
        label: "Caso que la pasa vs. contraejemplo que la delata",
        kind: "short_text",
        placeholder: "Pasa con ..., falla con ...",
      },
    ],
    evidenceNote: "Aula virtual · Completa las Clases 10 y 11 aquí; el Examen A se realiza en su evaluación dedicada.",
    hasExam: "A",
  },
  {
    week: 5,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 05 · Bucles y terminación",
    summary:
      "Un bucle repite instrucciones mientras una condición sea verdadera. Antes de ejecutar, identifica el valor inicial, la condición de continuación y el cambio en cada vuelta.",
    concept:
      "Comprobamos predicciones en C# de consola usando `while` y `for`, distinguiendo contadores de acumuladores y asegurando que todo bucle termine.",
    objectives: [
      "Trazar bucles `while` e identificar cuándo se ejecutan cero veces o no terminan",
      "Usar `for` con acumuladores y comprobar salidas en consola",
      "Combinar contador de vueltas y acumulador de cantidad en un bucle `while`",
    ],
    classes: [
      {
        num: "13",
        title: "Repetir con while",
        concept: "`while` comprueba la condición antes de entrar; puede ejecutar el cuerpo cero veces.",
        explanation:
          "Un bucle `while` repite su bloque mientras la condición siga siendo `true`. Para que un `while` no quede atrapado para siempre (bucle infinito), alguna variable usada en la condición debe avanzar hacia el punto de parada dentro del cuerpo del bucle.",
        exampleCode: `int carga = 14;
while (carga >= 4)
{
    carga -= 4; // acerca carga al punto de parada
}
// Al salir, carga vale 2`,
        commonMistake:
          "Olvidar actualizar la variable dentro del `while` o actualizarla en sentido contrario (`+=` en lugar de `-=`), provocando un bucle infinito.",
        keyRule:
          "Todo `while` necesita tres piezas: estado inicial, condición de entrada y avance hacia la salida.",
        practice:
          "Traza `int carga = 14; while (carga >= 4) { carga -= 4; }` Registra cada valor y repite con `carga = 3`.",
        question: "¿Qué ocurre si eliminas la resta `carga -= 4;`?",
        teacherKey:
          "14, 10, 6, 2 (3 vueltas). Con 3, cero vueltas. Sin la resta y con 14, la condición siempre sigue siendo verdadera (bucle infinito).",
        inputType: "text",
        fields: [
          {
            id: "traza-carga",
            label: "Seguimiento con carga = 14",
            kind: "table",
            columns: ["Momento", "Valor de carga", "¿carga >= 4? (V/F)"],
            rowLabels: ["Inicio", "Vuelta 1", "Vuelta 2", "Vuelta 3"],
          },
          {
            id: "vueltas-3",
            label: "¿Cuántas vueltas ejecuta si carga empieza en 3?",
            kind: "number",
            placeholder: "Número entero",
          },
          {
            id: "sin-resta",
            label: "Reflexión: ¿Qué ocurre si eliminas la resta con carga = 14?",
            kind: "short_text",
            placeholder: "Explica qué pasa con el bucle...",
          },
        ],
      },
      {
        num: "14",
        title: "Contar con for",
        concept: "`for` reúne inicio, condición y actualización en una sola línea. Un acumulador guarda un total parcial.",
        explanation:
          "Cuando sabes de antemano cuántas veces o desde qué número hasta qué número vas a repetir, `for` es más claro y seguro que `while` porque mantiene el inicio, la condición y el incremento juntos. El acumulador (`total`) siempre se inicializa antes del bucle.",
        exampleCode: `int total = 0;
for (int i = 1; i <= 5; i++)
{
    total += i;
}
Console.WriteLine(total); // 15`,
        commonMistake:
          "Declarar `int total = 0;` dentro del bucle (se reinicia en cada vuelta) o usar `<` en lugar de `<=` y dejar fuera el último número.",
        keyRule:
          "El acumulador se crea antes del bucle y se actualiza en cada iteración.",
        practice:
          "Escribe un `for` que sume los enteros del 1 al 5, registra los totales parciales y comprueba con `Console.WriteLine(total);`.",
        question: "¿Qué cambia si usas `i < 5`?",
        teacherKey:
          "int total = 0; for (int i = 1; i <= 5; i++) total += i; Totales 1, 3, 6, 10, 15. Con < termina en 10.",
        inputType: "code",
        fields: [
          {
            id: "codigo-for",
            label: "Código del bucle for en C#",
            kind: "code",
            placeholder: "int total = 0;\nfor (...)\n{\n  ...\n}\nConsole.WriteLine(total);",
          },
          {
            id: "tabla-acumulador",
            label: "Totales parciales en cada vuelta",
            kind: "table",
            columns: ["Valor de i", "total después de sumar i"],
            rowLabels: ["i = 1", "i = 2", "i = 3", "i = 4", "i = 5"],
          },
          {
            id: "cambio-menor",
            label: "Reflexión: ¿Qué total obtendrías si usaras i < 5 y por qué?",
            kind: "short_text",
            placeholder: "Indica el valor y el motivo...",
          },
        ],
      },
      {
        num: "15",
        title: "Meta de ahorro",
        concept:
          "Un contador mide vueltas (`dias++`) y un acumulador mide cantidades (`saldo += 7`). Pueden crecer a ritmos distintos.",
        explanation:
          "Cuando no sabes cuántas vueltas tomará alcanzar una meta, `while (saldo < meta)` es ideal. Observa que usamos `<` y nunca `!=`: si ahorras de 7 en 7 para llegar a 30, el saldo salta de 28 a 35 y nunca toca exactamente 30.",
        exampleCode: `int saldo = 0;
int dias = 0;
int meta = 30;
while (saldo < meta)
{
    saldo += 7;
    dias++;
}`,
        commonMistake:
          "Escribir `while (saldo != meta)`: como 30 no es múltiplo de 7, `saldo` pasa de 28 a 35 y el bucle no termina nunca.",
        keyRule:
          "Para detener un acumulador en una meta, usa siempre `<` o `<=`, nunca `!=`.",
        practice:
          "Ahorras 7 por día desde cero. Usa `while` para saber cuántos días tardas en llegar a 30 y cuánto reúnes. Prueba también metas 28 y 0.",
        question: "¿Por qué sería arriesgado esperar la igualdad exacta (`saldo == meta`)?",
        teacherKey:
          "Mientras saldo < meta, suma 7 e incrementa días. Resultados (5,35), (4,28), (0,0). El saldo salta de 28 a 35.",
        inputType: "code",
        fields: [
          {
            id: "codigo-ahorro",
            label: "Bucle while de ahorro en C#",
            kind: "code",
            placeholder: "int saldo = 0, dias = 0;\nwhile (saldo < meta)\n{\n  ...\n}",
          },
          {
            id: "pruebas-meta",
            label: "Resultados para cada meta (ahorro diario = 7)",
            kind: "table",
            columns: ["Meta", "Días", "Saldo final"],
            rowLabels: ["Meta = 30", "Meta = 28", "Meta = 0"],
          },
          {
            id: "riesgo-igualdad",
            label: "Reflexión: ¿Por qué sería arriesgado esperar igualdad exacta?",
            kind: "short_text",
            placeholder: "Explica qué ocurre entre 28 y 35...",
          },
        ],
      },
    ],
    extension: "Repite el ahorro con 5 monedas diarias y meta 31.",
    extensionFields: [
      {
        id: "ext-dias",
        label: "Días necesarios",
        kind: "number",
        placeholder: "Entero",
      },
      {
        id: "ext-saldo",
        label: "Saldo final reunido",
        kind: "number",
        placeholder: "Entero",
      },
    ],
    evidenceNote: "Aula virtual y C# · Predice primero en la tabla y comprueba después en consola.",
  },
  {
    week: 6,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 06 · Métodos y parámetros",
    summary:
      "Un método agrupa instrucciones con un propósito claro. El parámetro recibe un dato y return devuelve un resultado reutilizable.",
    concept:
      "Encapsulamos lógica reutilizable en métodos `static` de C#, aplicamos retornos tempranos y componemos funciones puras.",
    objectives: [
      "Escribir firmas de métodos con parámetros y `return` en lugar de solo imprimir",
      "Limitar valores con retornos tempranos o `Math.Min`",
      "Componer llamadas de métodos puros sin efectos secundarios",
    ],
    classes: [
      {
        num: "16",
        title: "Del cálculo al método",
        concept:
          "La firma define tipo de retorno, nombre y parámetros. Al llamar al método pasas argumentos concretos.",
        explanation:
          "Un método que **devuelve** un valor con `return` puede usarse dentro de otra operación, guardarse en una variable o probarse fácilmente. En cambio, un método que solo usa `Console.WriteLine` muestra el texto en pantalla pero entrega `void` (nada reutilizable).",
        exampleCode: `static int Triple(int n)
{
    return n * 3;
}

int resultado = Triple(4); // guarda 12 para seguir operando`,
        commonMistake:
          "Declarar el método `void` e imprimir con `Console.WriteLine` en lugar de devolver el cálculo con `return`.",
        keyRule:
          "Devolver (`return`) permite reutilizar el valor; imprimir solo lo muestra en pantalla.",
        practice:
          "Escribe `static int Doble(int n)` y pruébalo con 0, 4 y 9. Guarda `Doble(4)` en una variable.",
        question: "¿Cuál es la diferencia entre devolver e imprimir?",
        teacherKey:
          "static int Doble(int n) { return n * 2; } Da 0, 8, 18. Devolver permite reutilizar el valor; imprimir solo lo muestra.",
        inputType: "code",
        fields: [
          {
            id: "codigo-doble",
            label: "Código de Doble(int n) y llamada guardando Doble(4)",
            kind: "code",
            placeholder: "static int Doble(int n)\n{\n  return ...;\n}\n\nint x = Doble(4);",
          },
          {
            id: "pruebas-doble",
            label: "Resultados devueltos",
            kind: "table",
            columns: ["Llamada", "Valor devuelto"],
            rowLabels: ["Doble(0)", "Doble(4)", "Doble(9)"],
          },
          {
            id: "devolver-vs-imprimir",
            label: "Reflexión: ¿Cuál es la diferencia entre devolver e imprimir?",
            kind: "short_text",
            placeholder: "Explica brevemente...",
          },
        ],
      },
      {
        num: "17",
        title: "Limitar la energía",
        concept:
          "Un retorno temprano resuelve un caso especial antes del cálculo general (o puedes acotar con `Math.Min`).",
        explanation:
          "En videojuegos casi todos los atributos tienen un tope (vida máxima, energía máxima, inventario). Puedes acotar la suma con `if (suma > 100) return 100;` o de forma directa con `Math.Min(100, actual + extra)`.",
        exampleCode: `static int Recargar(int actual, int extra)
{
    int total = actual + extra;
    if (total > 100) return 100; // retorno temprano
    return total;
}`,
        commonMistake:
          "Devolver siempre `100` o modificar `actual` sin hacer `return` del resultado acotado.",
        keyRule:
          "Acota el resultado al máximo permitido para que el estado nunca rompa sus límites.",
        practice:
          "Crea `Recargar(int actual, int extra)` con máximo 100. Prueba `(60,10)`, `(90,10)` y `(90,25)`.",
        question: "¿Qué diferencia hay entre alcanzar y superar el máximo?",
        teacherKey:
          "static int Recargar(int actual, int extra) { return Math.Min(100, actual + extra); } Resultados 70, 100, 100. Solo el último necesita recorte.",
        inputType: "code",
        fields: [
          {
            id: "codigo-recargar",
            label: "Método Recargar(int actual, int extra) en C#",
            kind: "code",
            placeholder: "static int Recargar(int actual, int extra)\n{\n  ...\n}",
          },
          {
            id: "pruebas-recargar",
            label: "Resultados de prueba",
            kind: "table",
            columns: ["Llamada", "Suma sin tope", "Valor devuelto", "¿Se recortó? (Sí/No)"],
            rowLabels: ["Recargar(60, 10)", "Recargar(90, 10)", "Recargar(90, 25)"],
          },
          {
            id: "alcanzar-vs-superar",
            label: "Reflexión: ¿Qué diferencia hay entre alcanzar y superar el máximo?",
            kind: "short_text",
            placeholder: "Compara (90,10) frente a (90,25)...",
          },
        ],
      },
      {
        num: "18",
        title: "Componer métodos",
        concept:
          "Una llamada puede usar el valor devuelto por otra. Una función pura calcula sin modificar variables externas.",
        explanation:
          "Cuando tus métodos devuelven valores en lugar de imprimirlos, puedes componerlos como piezas de Lego: `PuedeComprar(8, Doble(4))` primero evalúa `Doble(4)` (obtiene `8`) y luego llama a `PuedeComprar(8, 8)` (obtiene `true`).",
        exampleCode: `static bool PuedeComprar(int saldo, int precio)
{
    return precio > 0 && saldo >= precio;
}
// Composición de llamadas:
bool ok = PuedeComprar(8, Doble(4)); // PuedeComprar(8, 8) -> true`,
        commonMistake:
          "Olvidar validar `precio > 0` o intentar descontar `saldo` dentro de un método cuyo único propósito es preguntar (`bool`).",
        keyRule:
          "Un método que pregunta (`Puede...`) devuelve `bool` y no modifica el estado.",
        practice:
          "Crea `PuedeComprar(int saldo, int precio)` que exija precio positivo y saldo suficiente. Prueba precios `Doble(4)`, `Doble(5)` y `0` con saldo 8.",
        question: "¿Qué tipo devuelve la comprobación?",
        teacherKey:
          "static bool PuedeComprar(int saldo, int precio) { return precio > 0 && saldo >= precio; } Resultados true, false, false. El saldo permanece en 8.",
        inputType: "code",
        fields: [
          {
            id: "codigo-puede-comprar",
            label: "Método PuedeComprar(int saldo, int precio) en C#",
            kind: "code",
            placeholder: "static bool PuedeComprar(int saldo, int precio)\n{\n  return ...;\n}",
          },
          {
            id: "pruebas-composicion",
            label: "Evaluación con saldo = 8",
            kind: "table",
            columns: ["Llamada", "Precio evaluado", "Resultado (true/false)"],
            rowLabels: [
              "PuedeComprar(8, Doble(4))",
              "PuedeComprar(8, Doble(5))",
              "PuedeComprar(8, 0)",
            ],
          },
          {
            id: "tipo-retorno",
            label: "Reflexión: ¿Qué tipo devuelve la comprobación?",
            kind: "select",
            options: ["bool", "int", "string", "void"],
          },
        ],
      },
    ],
    extension: "Diseña un método `Gastar(int actual, int coste)` que nunca deje la energía por debajo de cero.",
    extensionFields: [
      {
        id: "ext-gastar",
        label: "Método Gastar(int actual, int coste) en C#",
        kind: "code",
        placeholder: "static int Gastar(int actual, int coste)\n{\n  return Math.Max(0, ...);\n}",
      },
    ],
    evidenceNote: "C# en consola · Completa los métodos y comprueba todas sus llamadas.",
  },
];
