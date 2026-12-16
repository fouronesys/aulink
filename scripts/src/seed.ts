import {
  db,
  topicsTable,
  studyPlanModulesTable,
  studyPlanItemsTable,
  assignmentsTable,
  submissionsTable,
  type AssignmentQuestion,
} from "@workspace/db";

interface WeekSeed {
  week: number;
  phase: string;
  subject: string;
  title: string;
  summary: string;
  concept: string;
  objectives: string[];
  classes: {
    num: string;
    day: string;
    title: string;
    concept: string;
    practice: string;
    question: string;
    teacherKey: string;
    inputType: "text" | "code";
  }[];
  extension: string;
  evidenceNote: string;
  hasExam?: "A" | "B" | "C";
}

const WEEKS: WeekSeed[] = [
  {
    week: 1,
    phase: "Semanas 1–4 · Razonar en papel",
    subject: "C# · Papel",
    title: "Semana 01 · Variables y estado",
    summary:
      "El estado reúne los valores actuales. Una asignación calcula primero la expresión de la derecha y guarda el resultado en la variable de la izquierda. Una constante conserva su valor.",
    concept:
      "En esta primera semana aprendemos a representar información con tipos de datos en C#, seguir pruebas de escritorio paso a paso y usar división entera `/` y residuo `%`.",
    objectives: [
      "Elegir tipos adecuados en C# (`int`, `bool`, `string`, `float`) según el dato",
      "Realizar pruebas de escritorio registrando cada cambio de estado",
      "Calcular cociente entero (`/`) y residuo (`%`) en problemas de niveles y saldo",
    ],
    classes: [
      {
        num: "01",
        day: "Miércoles",
        title: "Tipos de datos",
        concept:
          "Usa `int` para cantidades enteras, `bool` para respuestas sí o no, `string` para texto y `float` para decimales como `2.5f`.",
        practice:
          "Elige tipos para nombre, monedas, velocidad de 2.5 y posesión de una llave. Declara los cuatro datos en C#.",
        question: "¿Qué dato usarías para una llave que se puede perder?",
        teacherKey:
          'string nombre = "Sol"; int monedas = 7; float velocidad = 2.5f; bool llave = true; Al perderla, llave pasa a false.',
        inputType: "code",
      },
      {
        num: "02",
        day: "Jueves",
        title: "El orden importa",
        concept:
          "Una prueba de escritorio registra los valores después de cada instrucción. `+=` suma al valor anterior.",
        practice:
          "Parte de `int a = 8; int b = 3;` Ejecuta `a += b; b = a - b; a -= b;` Dibuja una fila por instrucción.",
        question: "¿Qué les pasó a los valores iniciales?",
        teacherKey:
          "Pares (8,3), (11,3), (11,8), (3,8). Se intercambian. Pídele repetir con 5 y 2.",
        inputType: "text",
      },
      {
        num: "03",
        day: "Sábado",
        title: "Experiencia acumulada",
        concept:
          "Entre enteros positivos, `/` da el cociente entero y `%` el residuo. La entrada es el dato recibido y la salida es el resultado del cálculo.",
        practice:
          "Estás en nivel 3 con 85 puntos y ganas 240. Cada nivel cuesta 100. Calcula nivel y saldo usando `/` y `%`.",
        question: "¿Qué cambia si cada nivel cuesta 120?",
        teacherKey:
          "Total 325. Con 100, gana 3 niveles y queda en 6 con 25. Con 120, llega a 5 con 85. Conviene guardar el coste en una constante.",
        inputType: "text",
      },
    ],
    extension: "Repite el último cálculo con 75 puntos por nivel.",
    evidenceNote: "Papel · Guarda una tabla de seguimiento con cada cambio.",
  },
  {
    week: 2,
    phase: "Semanas 1–4 · Razonar en papel",
    subject: "C# · Papel",
    title: "Semana 02 · Decisiones y lógica",
    summary:
      "Una comparación produce true o false. El signo = asigna y == comprueba igualdad. Una tabla de verdad permite revisar combinaciones de condiciones.",
    concept:
      "Distinguimos límites inclusivos (`>=`) de estrictos (`>`), combinamos expresiones booleanas con `&&`, `||` y `!`, y verificamos casos límite.",
    objectives: [
      "Distinguir `>=` de `>` mediante casos límite",
      "Construir tablas de verdad con `&&`, `||` y `!`",
      "Escribir y probar condiciones compuestas con casos de éxito y fallo",
    ],
    classes: [
      {
        num: "04",
        day: "Miércoles",
        title: "El precio exacto",
        concept:
          "`>=` incluye el límite. `>` lo excluye. Un caso límite prueba el valor donde cambia la respuesta.",
        practice:
          "Una entrada cuesta 50. Evalúa `saldo > 50` y `saldo >= 50` para 49, 50 y 51 monedas. Elige la regla justa.",
        question: "¿Qué cliente detecta el error?",
        teacherKey:
          "Con > se obtiene F, F, V. Con >= se obtiene F, V, V. El cliente con 50 debe entrar.",
        inputType: "text",
      },
      {
        num: "05",
        day: "Jueves",
        title: "Dos requisitos",
        concept: "`A && B` exige ambos. `A || B` acepta uno o ambos. `!A` invierte A.",
        practice:
          "Haz una tabla con las cuatro parejas de llave y permiso. Calcula `llave && permiso`, `llave || permiso` y `!llave`.",
        question: "¿Qué pasa si tienes permiso pero no llave?",
        teacherKey:
          "Orden VV, VF, FV, FF. Y da VFFF, O da VVVF y la negación de llave da FFVV. En FV solo falla la conjunción de las tres expresiones.",
        inputType: "text",
      },
      {
        num: "06",
        day: "Sábado",
        title: "La puerta mágica",
        concept:
          "Una condición compuesta puede combinar comparaciones y valores booleanos. Los paréntesis hacen explícita la agrupación.",
        practice:
          "Exige 50 monedas, nivel 3 o superior y llave. Escribe la expresión. Prueba un éxito y tres fallos cambiando un solo dato cada vez.",
        question: "¿Cómo mostrarías todos los requisitos pendientes?",
        teacherKey:
          "monedas >= 50 && nivel >= 3 && llave. Prueba (50,3,V), (49,3,V), (50,2,V), (50,3,F). Usa tres comprobaciones independientes para los avisos.",
        inputType: "code",
      },
    ],
    extension:
      "Diseña una puerta que acepte llave o permiso, pero exija siempre nivel 2.",
    evidenceNote: "Papel · Entrega la regla de la puerta y sus pruebas.",
  },
  {
    week: 3,
    phase: "Semanas 1–4 · Razonar en papel",
    subject: "C# · Papel",
    title: "Semana 03 · Algoritmos y ramas",
    summary:
      "Un algoritmo da pasos precisos para resolver un problema. En un diagrama, un rombo representa una decisión con salidas etiquetadas. El pseudocódigo permite describir la lógica con palabras.",
    concept:
      "Modelamos decisiones con `if`, `else if` y `else`, cuidamos el orden de las ramas y validamos entradas antes de modificar el estado.",
    objectives: [
      "Diseñar algoritmos con ramas `if / else` protegiendo el estado en caso de rechazo",
      "Ordenar correctamente cadenas `if / else if / else` según prioridad",
      "Validar datos negativos o inválidos antes de calcular costes",
    ],
    classes: [
      {
        num: "07",
        day: "Miércoles",
        title: "La tienda",
        concept: "`if` ejecuta un bloque si la condición se cumple. `else` indica la alternativa.",
        practice:
          "Dibuja el proceso de comprar una poción de 12 monedas. Si falta dinero, conserva el saldo y muestra un aviso. Prueba 11, 12 y 20.",
        question: "¿En qué rama debe cambiar el inventario?",
        teacherKey:
          "Solo en éxito. Con 11 conserva 11 y no recibe nada. Con 12 queda 0 y con 20 queda 8. En ambos éxitos recibe una poción.",
        inputType: "text",
      },
      {
        num: "08",
        day: "Jueves",
        title: "Prioridad de reglas",
        concept:
          "En una cadena `if`, `else if`, `else` se ejecuta la primera rama válida. Dos `if` independientes pueden ejecutarse en el mismo turno.",
        practice:
          "Clasifica la energía de 0 a 100. Cero es agotada, de 1 a 20 es baja y el resto normal. Escribe las ramas y prueba 0, 1, 20 y 21.",
        question: "¿Qué falla si compruebas primero `energia <= 20`?",
        teacherKey:
          "Cero quedaría como baja. Primero == 0, después <= 20 y finalmente else. Resultados: agotada, baja, baja, normal.",
        inputType: "code",
      },
      {
        num: "09",
        day: "Sábado",
        title: "Compra segura",
        concept:
          "Validar significa comprobar que los datos son aceptables antes de modificar el estado.",
        practice:
          "Una tienda vende frutas a 4 monedas. Tienes 12. Escribe un algoritmo que rechace cantidades no positivas o compras caras. Prueba −1, 0, 3 y 4.",
        question: "¿Por qué es peligroso restar el coste de una cantidad negativa?",
        teacherKey:
          "Una resta negativa aumentaría el saldo. Rechaza −1, 0 y 4 sin cobrar. Para 3 cobra 12 y entrega tres frutas. Usa cantidad > 0 && cantidad * 4 <= saldo.",
        inputType: "code",
      },
    ],
    extension: "Añade una oferta de dos frutas por 7 monedas.",
    evidenceNote: "Papel · Conserva el diagrama de compra y tres pruebas.",
  },
  {
    week: 4,
    phase: "Semanas 1–4 · Razonar en papel",
    subject: "C# · Papel",
    title: "Semana 04 · Primera evaluación",
    summary:
      "Una prueba útil indica entrada, salida esperada y motivo. Un contraejemplo es una entrada que demuestra que una regla falla.",
    concept:
      "Consolidamos el razonamiento en papel buscando contraejemplos, separando entrada-proceso-salida y cerrando la fase 1 con el Examen A.",
    objectives: [
      "Detectar errores lógicos usando contraejemplos aunque la sintaxis sea válida",
      "Separar entrada, proceso y salida con cociente y residuo",
      "Completar y verificar el Examen A (Decisiones)",
    ],
    classes: [
      {
        num: "10",
        day: "Miércoles",
        title: "Detectar errores",
        concept:
          "Un error lógico puede dar un resultado incorrecto aunque la instrucción tenga una sintaxis válida.",
        practice:
          "Para entrar se necesitan una tarjeta y 10 fichas. Alguien escribió `tarjeta || fichas >= 10`. Encuentra dos casos incorrectos y corrígelo.",
        question: "¿Basta con probar un usuario autorizado?",
        teacherKey:
          "Con tarjeta y 0, o sin tarjeta y 10, la regla deja pasar. Cambia || por &&. Un usuario válido pasaría en ambas versiones.",
        inputType: "text",
      },
      {
        num: "11",
        day: "Jueves",
        title: "Ensayo con otra historia",
        concept:
          "Separar entrada, proceso y salida permite comprobar el algoritmo sin ejecutarlo.",
        practice:
          "Distribuye 38 libros en cajas de 6. Calcula cajas completas, sobrantes y cajas totales necesarias. Haz lo mismo con 36.",
        question: "¿Cuándo se necesita una caja adicional?",
        teacherKey:
          "38 da 6 completas, 2 libros sueltos y 7 cajas. Para 36 son 6, 0 y 6. Suma una caja solo si el residuo es positivo.",
        inputType: "text",
      },
      {
        num: "12",
        day: "Sábado",
        title: "Examen A · Decisiones",
        concept:
          "Resuelve individualmente el Examen A. Escribe el razonamiento incluso si olvidas la sintaxis.",
        practice:
          "Completa el Examen A en la sección de Evaluaciones (45 min, modo seguro). Después señala la decisión que más te costó.",
        question: "¿Qué caso usarías para verificar tu respuesta?",
        teacherKey:
          "Aplica la clave A. Conserva el primer intento y pide una corrección en otro color.",
        inputType: "text",
      },
    ],
    extension: "Inventa un caso que pase una regla incorrecta.",
    evidenceNote: "Papel · El sábado usa el examen A en lugar de un reto adicional.",
    hasExam: "A",
  },
  {
    week: 5,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 05 · Bucles y terminación",
    summary:
      "Un bucle repite instrucciones. Su condición debe poder cambiar. Antes de ejecutar, identifica el valor inicial, la condición de continuación y el cambio en cada vuelta.",
    concept:
      "Pasamos a comprobar predicciones en C# de consola usando `while` y `for`, distinguiendo contadores de acumuladores y asegurando la terminación.",
    objectives: [
      "Trazar bucles `while` e identificar cuándo se ejecutan cero veces o no terminan",
      "Usar `for` con acumuladores y comprobar salidas en consola",
      "Combinar contador de vueltas y acumulador de cantidad en un bucle `while`",
    ],
    classes: [
      {
        num: "13",
        day: "Miércoles",
        title: "Repetir con while",
        concept: "`while` comprueba antes de entrar. Puede ejecutar el cuerpo cero veces.",
        practice:
          "Traza `int carga = 14; while (carga >= 4) { carga -= 4; }` Registra cada valor. Repite con 3.",
        question: "¿Qué ocurre si eliminas la resta?",
        teacherKey:
          "14, 10, 6, 2. Tres vueltas. Con 3, cero vueltas. Sin la resta y con 14, la condición siempre sigue siendo verdadera.",
        inputType: "text",
      },
      {
        num: "14",
        day: "Jueves",
        title: "Contar con for",
        concept: "`for` reúne inicio, condición y actualización. Un acumulador guarda un total parcial.",
        practice:
          "Escribe un `for` que sume los enteros del 1 al 5. Registra los totales. Comprueba en consola con `Console.WriteLine(total);`",
        question: "¿Qué cambia si usas `i < 5`?",
        teacherKey:
          "int total = 0; for (int i = 1; i <= 5; i++) total += i; Totales 1, 3, 6, 10, 15. Con < termina en 10.",
        inputType: "code",
      },
      {
        num: "15",
        day: "Sábado",
        title: "Meta de ahorro",
        concept:
          "Un contador mide vueltas y un acumulador mide cantidades. Pueden crecer a ritmos distintos.",
        practice:
          "Ahorras 7 por día desde cero. Usa `while` para saber cuántos días tardas en llegar a 30 y cuánto reúnes. Cambia la meta a 28 y luego a 0.",
        question: "¿Por qué sería arriesgado esperar la igualdad exacta?",
        teacherKey:
          "Mientras saldo < meta, suma 7 e incrementa días. Resultados (5,35), (4,28), (0,0). El saldo salta de 28 a 35.",
        inputType: "code",
      },
    ],
    extension: "Repite el ahorro con 5 monedas diarias y meta 31.",
    evidenceNote: "Papel y C# · Predice primero y comprueba después en consola.",
  },
  {
    week: 6,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 06 · Métodos y parámetros",
    summary:
      "Un método agrupa instrucciones con un propósito. El parámetro recibe un dato y return devuelve un resultado. Una variable local solo está disponible dentro de su ámbito.",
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
        day: "Miércoles",
        title: "Del cálculo al método",
        concept:
          "La firma identifica el método y sus parámetros. Al llamar al método se proporcionan argumentos concretos.",
        practice:
          "Escribe `static int Doble(int n)` y úsalo con 0, 4 y 9. Guarda `Doble(4)` en una variable.",
        question: "¿Cuál es la diferencia entre devolver e imprimir?",
        teacherKey:
          "static int Doble(int n) { return n * 2; } Da 0, 8, 18. Devolver permite reutilizar el valor en otro cálculo. Imprimir solo lo muestra.",
        inputType: "code",
      },
      {
        num: "17",
        day: "Jueves",
        title: "Limitar la energía",
        concept:
          "Un retorno temprano permite resolver un caso especial antes del cálculo general.",
        practice:
          "Crea `Recargar(int actual, int extra)` con máximo 100. Supón entradas de 0 a 100. Prueba (60,10), (90,10), (90,25).",
        question: "¿Qué diferencia hay entre alcanzar y superar el máximo?",
        teacherKey:
          "static int Recargar(int actual, int extra) { return Math.Min(100, actual + extra); } Resultados 70, 100, 100. Solo el último necesita recorte.",
        inputType: "code",
      },
      {
        num: "18",
        day: "Sábado",
        title: "Componer métodos",
        concept:
          "Una llamada puede usar el valor devuelto por otra. Una función pura calcula sin cambiar datos externos.",
        practice:
          "Crea `PuedeComprar(int saldo, int precio)` que exija precio positivo y saldo suficiente. Úsalo para probar precios `Doble(4)`, `Doble(5)` y `0` con saldo 8.",
        question: "¿Qué tipo devuelve la comprobación?",
        teacherKey:
          "static bool PuedeComprar(int saldo, int precio) { return precio > 0 && saldo >= precio; } Resultados true, false, false. El saldo permanece en 8.",
        inputType: "code",
      },
    ],
    extension: "Diseña un método que impida bajar de cero al gastar energía.",
    evidenceNote: "C# en consola · Entrega dos métodos y al menos tres llamadas por método.",
  },
  {
    week: 7,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 07 · Arreglos y recorridos",
    summary:
      "Un arreglo guarda varios elementos de un mismo tipo. Su longitud es fija y los índices comienzan en cero. Length indica cuántos elementos contiene.",
    concept:
      "Trabajamos con arreglos `int[]`, índices válidos de `0` a `Length - 1`, conteos con `foreach` y búsqueda lineal con retorno `-1`.",
    objectives: [
      "Leer y modificar posiciones válidas de un arreglo usando índices desde 0",
      "Contar coincidencias con `foreach` incluyendo arreglos vacíos",
      "Implementar búsqueda lineal devolviendo el primer índice o `-1`",
    ],
    classes: [
      {
        num: "19",
        day: "Miércoles",
        title: "Índices válidos",
        concept: "En un arreglo de tamaño `n`, el último índice válido es `n − 1` si hay elementos.",
        practice:
          "Usa `int[] puntos = { 4, 7, 2, 7 };` Dibuja índices y valores. Cambia el segundo elemento a 9 y muestra el último.",
        question: "¿Por qué falla `puntos[4]`?",
        teacherKey:
          "Índices 0 a 3. puntos[1] = 9; El último es puntos[3], valor 7. El índice 4 exigiría un quinto elemento.",
        inputType: "code",
      },
      {
        num: "20",
        day: "Jueves",
        title: "Contar coincidencias",
        concept: "`foreach` visita los valores uno a uno. Un contador solo aumenta cuando se cumple la condición.",
        practice:
          "Cuenta valores de 7 o más en `{ 4, 7, 2, 7 }`. Prueba también un arreglo vacío y otro con un solo 7.",
        question: "¿Qué pasaría si reinicias el contador en cada vuelta?",
        teacherKey:
          "int n = 0; foreach (int p in puntos) if (p >= 7) n++; Da 2, 0 y 1. Reiniciar dentro del bucle pierde el historial.",
        inputType: "code",
      },
      {
        num: "21",
        day: "Sábado",
        title: "Buscar la primera posición",
        concept: "Una búsqueda lineal compara por orden. Un resultado especial como `−1` puede indicar ausencia.",
        practice:
          "Escribe `Buscar(int[] datos, int objetivo)`. Devuelve el primer índice o `−1`. Prueba 7, 4 y 8 en `{ 4, 7, 2, 7 }`.",
        question: "¿Dónde debe ir el retorno de ausencia?",
        teacherKey:
          "for (int i = 0; i < datos.Length; i++) if (datos[i] == objetivo) return i; return -1; Da 1, 0 y −1. Solo declara ausencia tras recorrer todo.",
        inputType: "code",
      },
    ],
    extension: "Busca la última aparición de 7 en lugar de la primera.",
    evidenceNote: "C# en consola · Guarda los recorridos y la prueba del arreglo vacío.",
  },
  {
    week: 8,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 08 · Depuración y pruebas",
    summary:
      "Depurar consiste en reproducir un fallo, aislar su causa, corregirlo y repetir las pruebas. Una prueba de regresión comprueba que una corrección sigue funcionando.",
    concept:
      "Corregimos errores clásicos de fuera de rango (`<= datos.Length`) y división entera en promedios, y cerramos la fase 2 con el Examen B.",
    objectives: [
      "Reproducir y corregir errores de índice fuera de rango",
      "Evitar pérdida de decimales convirtiendo a `double` antes de dividir",
      "Completar y comprobar el Examen B (Métodos y arreglos)",
    ],
    classes: [
      {
        num: "22",
        day: "Miércoles",
        title: "Un paso de más",
        concept:
          "Una excepción interrumpe el flujo normal del programa. Comprueba el índice antes de leer una posición.",
        practice:
          "Corrige `for (int i = 0; i <= datos.Length; i++) Console.WriteLine(datos[i]);` Usa `{ 8, 3 }` y después un arreglo vacío.",
        question: "¿Cuál es el primer índice inválido en cada caso?",
        teacherKey:
          "Usa i < datos.Length. Los primeros índices inválidos eran 2 y 0. Tras corregir, muestra 8 y 3, y luego ningún elemento.",
        inputType: "code",
      },
      {
        num: "23",
        day: "Jueves",
        title: "Un promedio extraño",
        concept:
          "Dividir dos `int` produce un entero. Convierte un operando a `double` antes de dividir para conservar la fracción.",
        practice:
          "Calcula el promedio de `{ 2, 5 }`. Compara `7 / 2` con `7.0 / 2`. Define qué mensaje mostrar al recibir un arreglo vacío.",
        question: "¿Sirve convertir después de dividir?",
        teacherKey:
          '3 frente a 3.5. Usa (double)suma / datos.Length tras comprobar Length > 0. Si está vacío, indica «Sin datos». Convertir 3 a double no recupera la fracción.',
        inputType: "code",
      },
      {
        num: "24",
        day: "Sábado",
        title: "Examen B · Métodos y arreglos",
        concept:
          "Combina un recorrido y un método. Comprueba tu primera predicción antes de corregir el programa.",
        practice:
          "Completa el Examen B en Evaluaciones (45 min, modo seguro). Entrega tu traza escrita y el código con pruebas.",
        question: "¿Qué entrada habría revelado primero el error?",
        teacherKey:
          "Usa la clave B. Si no hay equipo, valora la traza y confirma la ejecución al inicio de la próxima sesión.",
        inputType: "text",
      },
    ],
    extension: "Explica cómo comprobarías el promedio de un único dato.",
    evidenceNote: "Papel y consola · El sábado usa el examen B.",
    hasExam: "B",
  },
  {
    week: 9,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 09 · Diseño del proyecto",
    summary:
      "El faro de las islas es un juego de tres etapas. Cada etapa pide una cantidad de energía. La lógica se comprueba en consola antes de conectarla a una escena de Unity.",
    concept:
      "Diseñamos el estado inicial, las precondiciones de avance y el simulador de viaje en consola para *El faro de las islas*.",
    objectives: [
      "Definir estado inicial, transición por etapas y estado final de victoria o derrota",
      "Implementar la precondición `PuedeAvanzar(int energia, int coste)`",
      "Simular el viaje completo con `break` al primer fallo para energías 8, 9 y 10",
    ],
    classes: [
      {
        num: "25",
        day: "Miércoles",
        title: "Reglas y estados",
        concept:
          "El estado inicial define los datos al comenzar. Un estado final impide que se acepten nuevas acciones hasta reiniciar.",
        practice:
          "Empieza con 10 de energía y costes `{ 2, 4, 3 }`. Dibuja tres islas. Resta cada coste si puedes pagarlo. Al completar las tres, enciende el faro.",
        question: "¿Con cuánta energía terminas?",
        teacherKey:
          "10, 8, 4, 1. El índice pasa de 0 a 3. Debe comprobarse la victoria antes de intentar acceder al coste siguiente.",
        inputType: "text",
      },
      {
        num: "26",
        day: "Jueves",
        title: "Permitir el avance",
        concept:
          "Una precondición es un requisito para ejecutar una acción. Aquí el coste debe ser positivo y estar cubierto.",
        practice:
          "Crea `PuedeAvanzar(int energia, int coste)`. Prueba `(4,4)`, `(3,4)` y `(4,0)`. Explica qué debe ocurrir si no alcanza la energía.",
        question: "¿Puede ganarse con cero de energía al final?",
        teacherKey:
          "return coste > 0 && energia >= coste; Da V, F, F. Se gana si se pagó la última etapa. Un rechazo no descuenta ni avanza.",
        inputType: "code",
      },
      {
        num: "27",
        day: "Sábado",
        title: "Simulador de viaje",
        concept: "Una simulación reproduce las reglas paso a paso. `break` sale del bucle más cercano.",
        practice:
          "Recorre los tres costes. Detente si no puedes pagar y muestra el resultado. Simula con energía inicial 8, 9 y 10.",
        question: "¿Por qué debes detenerte al primer fallo?",
        teacherKey:
          "Con 8 quedan 2 tras dos etapas y pierde. Con 9 gana con 0 y con 10 gana con 1. Continuar podría saltarse una isla obligatoria.",
        inputType: "code",
      },
    ],
    extension: "Diseña una ruta con cuatro etapas que consuma exactamente 10.",
    evidenceNote:
      "Papel y C# · Abre la ficha del proyecto. Conserva el boceto, la traza y el programa.",
  },
  {
    week: 10,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 10 · De C# a Unity",
    summary:
      "Una escena contiene objetos. Los componentes añaden comportamiento a cada objeto. Un script que hereda de MonoBehaviour puede conectarse a un objeto de la escena.",
    concept:
      "Conectamos la lógica de `Viaje.cs` en Unity usando `Start`, `Debug.Log`, eventos `On Click` en botones y una bandera `terminado` con reinicio limpio.",
    objectives: [
      "Crear el componente `Viaje.cs` heredando de `MonoBehaviour` e inicializar en `Start`",
      "Conectar el botón Avanzar por evento `On Click` sin ejecutar avances descontrolados en `Update`",
      "Bloquear acciones tras finalizar e implementar el botón Reiniciar restaurando todo el estado",
    ],
    classes: [
      {
        num: "28",
        day: "Miércoles",
        title: "Preparar la escena",
        concept:
          "`Start` inicializa el componente antes de su primera actualización. `Debug.Log` muestra un mensaje en la consola de Unity.",
        practice:
          "Crea `Viaje.cs` con la clase `Viaje`. Añádela a un objeto activo. Haz que `Start` llame a `Reiniciar` y muestre energía e índice.",
        question: "¿Qué revisarías si no aparece el mensaje?",
        teacherKey:
          "Busca errores de compilación, coincidencia entre nombre de clase y archivo, componente asignado y activo, y modo de reproducción. Valores iniciales 10 y 0.",
        inputType: "code",
      },
      {
        num: "29",
        day: "Jueves",
        title: "Una acción por clic",
        concept:
          "Un evento de botón puede llamar a un método público sin parámetros. `Update` se ejecuta por fotograma mientras el componente está activo.",
        practice:
          "Crea un botón Avanzar y conecta su evento On Click al método público `Avanzar` del objeto `Viaje`. Un clic debe resolver una sola etapa.",
        question: "¿Qué ocurriría si avanzaras sin condición desde `Update`?",
        teacherKey:
          "El viaje se resolvería en pocos fotogramas. Con clics, el primero deja energía 8 e índice 1. Revisa que el evento no esté registrado dos veces.",
        inputType: "code",
      },
      {
        num: "30",
        day: "Sábado",
        title: "Cerrar y reiniciar",
        concept:
          "Una bandera booleana puede bloquear acciones al finalizar. `Reiniciar` debe restaurar todos los datos del viaje.",
        practice:
          "Añade un botón Reiniciar. Tras ganar, pulsa Avanzar otra vez. Reinicia y vuelve a probar. Muestra el estado en la consola o en pantalla.",
        question: "¿Qué olvido impide empezar otra partida?",
        teacherKey:
          "Reiniciar debe dejar energia = 10, indice = 0 y terminado = false. Un clic después de ganar no debe acceder al índice 3.",
        inputType: "code",
      },
    ],
    extension: "Muestra el coste siguiente sin consultar un índice inválido.",
    evidenceNote:
      "Unity · Usa una escena 2D vacía con un objeto Viaje y una consola visible. Sin Unity, conserva la versión de consola.",
  },
  {
    week: 11,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 11 · Pruebas del proyecto",
    summary:
      "Una especificación indica el comportamiento esperado. Una prueba compara ese comportamiento con el resultado observado. Una incidencia registra una diferencia reproducible.",
    concept:
      "Verificamos casos frontera (`>=` vs `>`), adaptamos el juego a rutas de cualquier longitud con `costes.Length` y realizamos una prueba de usabilidad entre dos.",
    objectives: [
      "Detectar regresiones en casos frontera comparando resultado esperado y real",
      "Eliminar tamaños fijos usando `costes.Length` como única fuente de verdad",
      "Documentar instrucciones claras y corregir una incidencia detectada por otro jugador",
    ],
    classes: [
      {
        num: "31",
        day: "Miércoles",
        title: "La última unidad",
        concept: "Un caso frontera distingue una condición estricta de una inclusiva.",
        practice:
          "Con los costes originales prueba energías 8, 9 y 10. Registra resultado esperado y real. Repite tras cambiar temporalmente `>=` por `>` en una copia.",
        question: "¿Qué prueba detecta la comparación equivocada?",
        teacherKey:
          "Con 9 la última etapa exige exactamente las 3 unidades restantes. El signo > produce una derrota incorrecta. Restaura >=.",
        inputType: "text",
      },
      {
        num: "32",
        day: "Jueves",
        title: "Cambiar la ruta",
        concept:
          "Una solución reutilizable adapta sus cálculos a la longitud del arreglo. Evita repetir el número de etapas en varios lugares.",
        practice:
          "Prueba costes `{ 3, 2, 1, 4 }` con energía 10. Después usa `{ 11 }`. Vuelve a la ruta original. Ajusta el final si estaba fijado en tres.",
        question: "¿Cuál es la única fuente fiable del número de etapas?",
        teacherKey:
          "costes.Length. La ruta de cuatro termina con 0. En la de 11 se pierde con 10, sin avanzar. Mantén rutas no vacías con costes positivos.",
        inputType: "text",
      },
      {
        num: "33",
        day: "Sábado",
        title: "Revisión entre dos",
        concept:
          "Una demostración útil permite que otra persona pruebe el juego siguiendo instrucciones escritas.",
        practice:
          "Escribe cómo iniciar, avanzar, ganar y reiniciar. Pide al profesor que juegue sin explicaciones. Anota una dificultad, mejora el juego y repite.",
        question: "¿Qué dato necesita el jugador antes de avanzar?",
        teacherKey:
          "Por ejemplo, energía disponible y coste siguiente. Acepta otras mejoras si identifica la dificultad y demuestra que la resolvió.",
        inputType: "text",
      },
    ],
    extension: "Pide a otra persona que intente encontrar un fallo.",
    evidenceNote: "Proyecto · Guarda dos versiones del juego y una tabla de pruebas.",
  },
  {
    week: 12,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 12 · Cierre y transferencia",
    summary:
      "Transferir una idea consiste en reconocer la misma estructura en otro problema. El consumo de energía y un presupuesto de viaje comparten la regla de saldo suficiente.",
    concept:
      "Transferimos el modelo del faro a un presupuesto de autobús, completamos el Examen C (Problemas nuevos) y realizamos la defensa final del proyecto.",
    objectives: [
      "Separar datos cambiantes de reglas reutilizables al transferir un modelo a otro dominio",
      "Resolver problemas nuevos desde cero en el Examen C",
      "Defender el proyecto en directo demostrando victoria, derrota, reinicio y adaptación",
    ],
    classes: [
      {
        num: "34",
        day: "Miércoles",
        title: "Del faro al autobús",
        concept: "Un modelo separa los datos que cambian de las reglas que permanecen.",
        practice:
          "Convierte la ruta en un presupuesto de 12 con tarifas `{ 3, 5, 4 }`. Cambia nombres y mensajes. Indica qué método puedes conservar.",
        question: "¿Qué sucede si la última tarifa aumenta a 5?",
        teacherKey:
          "Con 4 llega con 0. Con 5 queda con 4 tras dos trayectos y no paga el último. Se conserva la lógica de saldo >= coste positivo.",
        inputType: "code",
      },
      {
        num: "35",
        day: "Jueves",
        title: "Examen C · Problemas nuevos",
        concept:
          "Trabaja sin consultar el proyecto. Justifica las decisiones y muestra el resultado incluso en los casos de fallo.",
        practice:
          "Resuelve el Examen C en Evaluaciones (45 min, modo seguro). Presenta el diseño antes de comprobar el código.",
        question: "¿Cuál fue la decisión más difícil de justificar?",
        teacherKey:
          "Usa la clave C. Registra separadamente errores de sintaxis y errores de razonamiento.",
        inputType: "text",
      },
      {
        num: "36",
        day: "Sábado",
        title: "Defensa del faro",
        concept:
          "Defender una solución implica explicar cómo funciona, demostrar sus límites y adaptarla ante una nueva petición.",
        practice:
          "Presenta una victoria y una derrota. Reinicia. Cambia la ruta a `{ 5, 5 }` con energía 10. Predice el resultado y demuestra el cambio.",
        question: "¿Qué mejorarías en la próxima versión y cómo lo probarías?",
        teacherKey:
          "Dos avances y victoria con 0. Evalúa con la rúbrica del proyecto. Pide un ejemplo concreto de prueba para la mejora propuesta.",
        inputType: "text",
      },
    ],
    extension: "Propón otro problema cotidiano que use la misma lógica del faro.",
    evidenceNote: "Examen y defensa · Prepara la versión final, las pruebas y una reflexión.",
    hasExam: "C",
  },
];

function buildTopicContent(w: WeekSeed): string {
  const sections = w.classes
    .map(
      (c) =>
        `### Clase ${c.num} (${c.day}) · ${c.title}\n${c.concept}\n\nPráctica: ${c.practice}\nPregunta clave: ${c.question}`,
    )
    .join("\n\n");

  return `## Idea central de la semana\n${w.concept}\n\n## Sesiones de la semana\n\n${sections}\n\n## Ampliación opcional (10–15 min)\n${w.extension}\n\n## Evidencia recomendada\n${w.evidenceNote}`;
}

function buildTopicTeacherKey(w: WeekSeed): string {
  return w.classes
    .map((c) => `• Clase ${c.num} (${c.title}): ${c.teacherKey}`)
    .join("\n");
}

function buildWeeklyQuestions(w: WeekSeed): AssignmentQuestion[] {
  const qs: AssignmentQuestion[] = w.classes.map((c, idx) => ({
    id: `w${w.week}-c${c.num}`,
    title: `Clase ${c.num} (${c.day}) · ${c.title}`,
    prompt: `${c.practice}\n\nReflexión: ${c.question}`,
    points: idx < 2 ? 3 : 4,
    inputType: c.inputType,
    teacherKey: c.teacherKey,
  }));
  qs.push({
    id: `w${w.week}-ext`,
    title: "Ampliación opcional (10–15 min)",
    prompt: w.extension,
    points: 0,
    inputType: "text",
    teacherKey: "Ejercicio opcional de profundización si domina los retos principales.",
  });
  return qs;
}

const EXAM_A_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "ex-a-1",
    title: "1. Tipos",
    prompt:
      "Declara en C# nombre de una ruta, precio entero, distancia decimal y disponibilidad. Elige valores.",
    points: 20,
    inputType: "code",
    teacherKey:
      '5 pts por declaración coherente. Ejemplo: string ruta = "Sur"; int precio = 5; float km = 3.2f; bool abierta = true;',
  },
  {
    id: "ex-a-2",
    title: "2. Traza",
    prompt:
      "int x = 17; int y = 5; x += y; y = x % 5; x /= 5; Registra ambos valores al inicio y después de cada cambio.",
    points: 20,
    inputType: "text",
    teacherKey: "5 pts por pareja correcta: (17,5), (22,5), (22,2), (4,2).",
  },
  {
    id: "ex-a-3",
    title: "3. Acceso",
    prompt:
      "Para entrar debes tener pase y 12 puntos como mínimo. Escribe la condición y prueba (sí,11), (sí,12) y (no,15).",
    points: 20,
    inputType: "code",
    teacherKey: "8 pts por pase && puntos >= 12. 4 pts por cada resultado: F, V, F.",
  },
  {
    id: "ex-a-4",
    title: "4. Bolsas",
    prompt:
      "Guarda 47 semillas en bolsas de 8. Calcula bolsas completas y sobrantes. ¿Cuántas bolsas necesitas en total? Justifica.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por cada parte: 47 / 8 da 5, 47 % 8 da 7. Requiere 6 bolsas porque sobran semillas.",
  },
  {
    id: "ex-a-5",
    title: "5. Algoritmo",
    prompt:
      "Una libreta cuesta 6. Escribe pasos para comprar una con saldo suficiente y conservar el dinero si no alcanza. Prueba 5 y 6.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por comprobar saldo >= 6, 5 por descontar y entregar solo al comprar, 5 por conservar 5 y 5 por terminar en 0 con 6.",
  },
];

const EXAM_B_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "ex-b-1",
    title: "1. Traza",
    prompt:
      "int s = 1; for (int i = 1; i <= 3; i++) s += i * 2; Escribe los tres totales y explica la última vuelta.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por cada total: 3, 7, 13. 5 pts por explicar que con i = 3 suma 6 y con 4 sale.",
  },
  {
    id: "ex-b-2",
    title: "2. Terminación",
    prompt:
      "int n = 9; while (n > 0) { n -= 2; } Anota los cambios, el número de vueltas y qué pasaría al quitar la resta.",
    points: 20,
    inputType: "text",
    teacherKey:
      "10 pts por 9, 7, 5, 3, 1, −1. 5 pts por cinco vueltas. 5 pts por indicar que sin la resta no termina.",
  },
  {
    id: "ex-b-3",
    title: "3. Índices",
    prompt:
      "En { 9, 6, 8 }, recorro desde i = 0 mientras i <= datos.Length y leo datos[i]. Localiza el fallo, corrige y prueba con un arreglo vacío.",
    points: 20,
    inputType: "code",
    teacherKey:
      "5 pts por índice 3, 5 por explicar que el último es 2, 5 por usar < y 5 por cero lecturas en vacío.",
  },
  {
    id: "ex-b-4",
    title: "4. Método",
    prompt:
      "Escribe en C# ContarPares(int[] datos). Debe devolver cuántos números son pares, incluido el cero.",
    points: 20,
    inputType: "code",
    teacherKey:
      "static int ContarPares(int[] datos) { int n = 0; foreach (int x in datos) if (x % 2 == 0) n++; return n; } Valora firma, contador, recorrido con condición y retorno (5 pts c/u).",
  },
  {
    id: "ex-b-5",
    title: "5. Pruebas",
    prompt:
      "Predice y verifica ContarPares con { 1, 2, 0, 7 }, { 5 }, { } y { 8, 8 }. Registra resultados.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por cada caso correcto y comprobado: 2, 0, 0, 2. Los repetidos se cuentan por posición.",
  },
];

const EXAM_C_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "ex-c-1",
    title: "1. Diseño",
    prompt:
      "Una impresora tiene 15 hojas. Recibe pedidos de 4, 7 y 5. Solo imprime pedidos completos y se detiene al primer fallo. Define datos, condición y salida.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por saldo, 5 por pedidos ordenados, 5 por comparar saldo >= pedido y 5 por mostrar pedidos completos y hojas restantes.",
  },
  {
    id: "ex-c-2",
    title: "2. Predicción",
    prompt:
      "Traza los tres pedidos con 15 hojas. Repite con 16. Registra saldo tras cada intento y cantidad de pedidos completados.",
    points: 20,
    inputType: "text",
    teacherKey:
      "10 pts por cada traza: con 15 quedan 11, 4, 4 y completa 2; con 16 quedan 12, 5, 0 y completa 3.",
  },
  {
    id: "ex-c-3",
    title: "3. Programa",
    prompt:
      "Con pedidos positivos, escribe en C# un método que reciba las hojas y un arreglo de pedidos. Devuelve el número de pedidos completados.",
    points: 20,
    inputType: "code",
    teacherKey:
      "static int Contar(int h, int[] p) { int n = 0; foreach (int x in p) { if (h < x) break; h -= x; n++; } return n; } (5 pts firma/contador, 5 recorrer, 5 detenerse antes del cobro, 5 actualizar y devolver).",
  },
  {
    id: "ex-c-4",
    title: "4. Depuración",
    prompt:
      "Con 5 hojas y pedidos { 6, 2 }, alguien omite el pedido de 6 y procesa el de 2. Explica el fallo, corrige y vuelve a probar.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por reconocer que saltó un fallo, 5 por usar break en lugar de continue, 5 por cero completados y 5 por conservar las 5 hojas.",
  },
  {
    id: "ex-c-5",
    title: "5. Cambio de regla",
    prompt:
      "Ahora deben quedar al menos 2 hojas de reserva. Escribe la nueva condición para aceptar un pedido. Prueba 6 y 7 hojas ante un pedido de 5.",
    points: 20,
    inputType: "code",
    teacherKey:
      "10 pts por h - x >= 2 o equivalente. 5 pts por rechazo con 6 y 5 pts por éxito con 7 (que deja 2).",
  },
];

const PROJECT_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "proj-table",
    title: "1. Tabla de predicciones vs. observado",
    prompt:
      "Completa predicción, resultado observado y si coincide para: Inicio con 8, Inicio con 9, Inicio con 10, Clic tras ganar, Reiniciar y Ruta propia.",
    points: 5,
    inputType: "text",
    teacherKey:
      "Con 8 pierde tras dos etapas (quedan 2). Con 9 gana con 0. Con 10 gana con 1. Clic tras ganar no cambia estado. Reiniciar restaura energia=10, indice=0, terminado=false.",
  },
  {
    id: "proj-code",
    title: "2. Código de Viaje.cs (Unity o consola)",
    prompt:
      "Pega aquí tu código final de Viaje.cs (o adjunta el archivo .cs / .zip en evidencias).",
    points: 15,
    inputType: "code",
    teacherKey:
      "Verifica PuedeAvanzar(coste > 0 && energia >= coste), uso de costes.Length, bandera terminado y Reiniciar() completo.",
  },
  {
    id: "proj-defense",
    title: "3. Fallo corregido y mejora futura",
    prompt:
      "Explica un fallo que encontraste y corregiste durante las pruebas, y qué mejorarías en la próxima versión.",
    points: 5,
    inputType: "text",
    teacherKey:
      "Rúbrica del proyecto (25 pts): 5 criterios de 0 a 5 (reglas, organización, final/reinicio, pruebas con evidencias, explicación y adaptación en directo).",
  },
];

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

  // Today (Wednesday, Dec 16, 2026): Intro & diagnostic evaluation completed.
  // Class 01 starts tomorrow, Thursday Dec 17, 2026 on a strict Wed / Thu / Sat cadence.
  const introDate = "2026-12-16";
  const calendar = generateClassCalendar("2026-12-17", 36);

  // 1. Insert Intro topic (enabled & completed today) + 12 weekly topics (disabled until teacher enables)
  const [introTopic] = await db
    .insert(topicsTable)
    .values({
      title: "Sesión 00 · Introducción y evaluación diagnóstica",
      subject: "C# · Papel",
      summary:
        "Introducción a los conceptos iniciales de programación y evaluación diagnóstica («El aventurero y el tesoro»).",
      content: `## Punto de partida\n\nEn esta sesión introductoria revisamos los conceptos iniciales de programación (variables, seguimiento de estado paso a paso y lógica básica) y realizamos la evaluación diagnóstica.\n\n## Estado registrado\nEl diagnóstico inicial queda registrado como superado, sin sumarlo a la nota del bloque. A partir de mañana jueves comienza la Semana 01 del bloque de 12 semanas (clases los miércoles, jueves y sábados).`,
      objectives: [
        "Comprender cómo funciona el seguimiento de estado en papel",
        "Completar la evaluación diagnóstica inicial sin presión de nota",
        "Preparar el cuaderno y el ritmo de trabajo de 3 clases semanales",
      ],
      readingTimeMinutes: 10,
      teacherKey:
        "Diagnóstico «El aventurero y el tesoro» superado el miércoles 16 de diciembre. Ya sigue cambios de estado en papel; el bloque 01 evalúa si formula reglas y depura código propio.",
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
        const firstClassDate = calendar[wIdx * 3].date;
        return {
          title: w.title,
          subject: w.subject,
          summary: w.summary,
          content: buildTopicContent(w),
          objectives: w.objectives,
          readingTimeMinutes: 15,
          teacherKey: buildTopicTeacherKey(w),
          isEnabled: false,
          availableFrom: firstClassDate,
          isCompletedByStudent: false,
          orderIndex: w.week,
        };
      }),
    )
    .returning();

  const topicByWeek = new Map<number, number>();
  insertedTopics.forEach((t, idx) => topicByWeek.set(WEEKS[idx].week, t.id));

  // 2. Insert 12 weekly practice sheets + 3 secure exams + 1 final project (all disabled until enabled by teacher)
  const weeklyAssignmentRows = WEEKS.map((w, wIdx) => {
    const firstClassDate = calendar[wIdx * 3].date;
    const thirdClassDate = calendar[wIdx * 3 + 2].date;
    return {
      title: `Ficha Semana ${String(w.week).padStart(2, "0")} · ${w.title.split("· ")[1]}`,
      subject: w.subject,
      description: `${w.summary}\n\nCompleta los ejercicios directamente en la plataforma y/o adjunta evidencias (foto de tu cuaderno, captura de consola o archivo .cs).\n\n${w.evidenceNote}`,
      assignmentType: "practica",
      topicId: topicByWeek.get(w.week) ?? null,
      dueDate: thirdClassDate,
      availableFrom: firstClassDate,
      isEnabled: false,
      maxScore: 10,
      questions: buildWeeklyQuestions(w),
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
      subject: "C# · Papel",
      description:
        "Evaluación del cierre de Semanas 1–4. 45 minutos · 20 puntos por pregunta (100 pts en total). Resuelve individualmente y escribe tu razonamiento incluso si dudas de la sintaxis.",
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
        "Evaluación del cierre de Semanas 5–8. 45 minutos · 20 puntos por pregunta (100 pts en total). Combina un recorrido y un método; realiza primero la predicción y luego comprueba tu código en C#.",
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
        "Evaluación de transferencia en Semana 12. 45 minutos · 20 puntos por pregunta (100 pts en total). Trabaja sin consultar el proyecto, justifica tus decisiones y muestra el resultado incluso en casos de fallo.",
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
        "Tu misión es encender el faro completando una ruta de tres etapas con costes { 2, 4, 3 } empezando con 10 unidades de energía. Cada clic intenta recorrer una sola etapa. Entrega tu tabla de predicciones vs. observado, el código Viaje.cs y las evidencias (boceto, capturas o .zip).",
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

  // 3. Insert Module 00 (Intro today, enabled & completed) + 12 weekly modules (disabled until enabled)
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
      title: `Entregar Ficha Semana ${String(w.week).padStart(2, "0")} (ejercicios + evidencias)`,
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

  console.log(
    `Aulink Bloque 01 seed completed: ${insertedTopics.length + 1} temas, ${insertedModules.length + 1} módulos, ${planItemsToInsert.length} hitos, ${insertedAssignments.length} evaluaciones.`,
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
