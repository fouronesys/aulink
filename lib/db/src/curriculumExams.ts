import type { AssignmentQuestion } from "./schema/assignments";

export const EXAM_A_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "ex-a-1",
    title: "1. Tipos de datos",
    prompt:
      "Declara en C# cuatro variables para una ruta de exploración: nombre de la ruta, precio entero, distancia decimal y disponibilidad.",
    points: 20,
    inputType: "code",
    teacherKey:
      '5 pts por declaración coherente. Ejemplo: string ruta = "Sur"; int precio = 5; float km = 3.2f; bool abierta = true;',
    fields: [
      {
        id: "tipos-tabla",
        label: "Elige el tipo y un valor de ejemplo para cada dato",
        kind: "table",
        columns: ["Dato", "Tipo C# (int/float/string/bool)", "Valor de ejemplo"],
        rowLabels: [
          "Nombre de la ruta",
          "Precio entero",
          "Distancia decimal",
          "Disponibilidad",
        ],
      },
      {
        id: "codigo-declaraciones",
        label: "Escribe las 4 declaraciones completas en C#",
        kind: "code",
        placeholder:
          'string ruta = "Sur";\nint precio = 5;\nfloat distancia = 3.2f;\nbool disponible = true;',
      },
    ],
  },
  {
    id: "ex-a-2",
    title: "2. Traza de estado",
    prompt:
      "Ejecuta paso a paso: `int x = 17; int y = 5; x += y; y = x % 5; x /= 5;` Registra ambos valores al inicio y después de cada instrucción.",
    points: 20,
    inputType: "text",
    teacherKey: "5 pts por pareja correcta: (17,5), (22,5), (22,2), (4,2).",
    fields: [
      {
        id: "traza-xy",
        label: "Tabla de seguimiento (completa x e y en cada paso)",
        kind: "table",
        columns: ["Instrucción", "x", "y"],
        rowLabels: [
          "Inicio (int x = 17; int y = 5;)",
          "x += y;",
          "y = x % 5;",
          "x /= 5;",
        ],
      },
      {
        id: "valor-final",
        label: "Pareja final (x, y)",
        kind: "short_text",
        placeholder: "Ej. (4, 2)",
      },
    ],
  },
  {
    id: "ex-a-3",
    title: "3. Regla de acceso",
    prompt:
      "Para entrar debes tener pase y 12 puntos como mínimo. Escribe la condición booleana en C# y evalúa los tres casos.",
    points: 20,
    inputType: "code",
    teacherKey: "8 pts por pase && puntos >= 12. 4 pts por cada resultado: F, V, F.",
    fields: [
      {
        id: "condicion",
        label: "Expresión booleana en C#",
        kind: "code",
        placeholder: "pase && puntos >= 12",
      },
      {
        id: "casos-prueba",
        label: "Resultado de los tres casos de prueba (V o F)",
        kind: "table",
        columns: ["Caso (pase, puntos)", "¿Puede entrar?"],
        rowLabels: ["(sí, 11)", "(sí, 12)", "(no, 15)"],
        cellOptions: ["V", "F"],
      },
    ],
  },
  {
    id: "ex-a-4",
    title: "4. Bolsas de semillas",
    prompt:
      "Guarda 47 semillas en bolsas de 8. Calcula bolsas completas, semillas sobrantes y cuántas bolsas necesitas en total.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por cada parte: 47 / 8 da 5, 47 % 8 da 7. Requiere 6 bolsas porque sobran semillas.",
    fields: [
      {
        id: "bolsas-completas",
        label: "Bolsas completas (47 / 8)",
        kind: "number",
        placeholder: "Número entero",
      },
      {
        id: "sobrantes",
        label: "Semillas sobrantes (47 % 8)",
        kind: "number",
        placeholder: "Número entero",
      },
      {
        id: "bolsas-totales",
        label: "Total de bolsas necesarias",
        kind: "number",
        placeholder: "Número entero",
      },
      {
        id: "justificacion",
        label: "Justificación breve",
        kind: "long_text",
        placeholder: "Explica por qué se necesita (o no) una bolsa adicional...",
      },
    ],
  },
  {
    id: "ex-a-5",
    title: "5. Algoritmo de compra",
    prompt:
      "Una libreta cuesta 6 monedas. Escribe los pasos (o código `if / else`) para comprar una si alcanza el saldo y conservar el dinero si no alcanza. Prueba con saldo 5 y saldo 6.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por comprobar saldo >= 6, 5 por descontar y entregar solo al comprar, 5 por conservar 5 y 5 por terminar en 0 con 6.",
    fields: [
      {
        id: "algoritmo",
        label: "Algoritmo / código if-else",
        kind: "code",
        placeholder:
          'if (saldo >= 6)\n{\n  ...\n}\nelse\n{\n  ...\n}',
      },
      {
        id: "pruebas-saldo",
        label: "Resultados de prueba",
        kind: "table",
        columns: ["Saldo inicial", "¿Compra?", "Saldo final", "Libretas recibidas"],
        rowLabels: ["Saldo = 5", "Saldo = 6"],
      },
    ],
  },
];

export const EXAM_B_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "ex-b-1",
    title: "1. Traza de bucle for",
    prompt:
      "Analiza: `int s = 1; for (int i = 1; i <= 3; i++) s += i * 2;` Registra los valores de cada vuelta y explica la última.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por cada total: 3, 7, 13. 5 pts por explicar que con i = 3 suma 6 y con 4 sale.",
    fields: [
      {
        id: "traza-for",
        label: "Tabla de seguimiento del bucle for",
        kind: "table",
        columns: ["Vuelta", "Valor de i * 2", "Nuevo valor de s"],
        rowLabels: ["i = 1", "i = 2", "i = 3"],
      },
      {
        id: "ultima-vuelta",
        label: "Explica qué ocurre en la última vuelta y por qué termina el bucle",
        kind: "long_text",
        placeholder: "Explica qué suma con i = 3 y qué pasa cuando i llega a 4...",
      },
    ],
  },
  {
    id: "ex-b-2",
    title: "2. Terminación de while",
    prompt:
      "Traza: `int n = 9; while (n > 0) { n -= 2; }` Anota los cambios de `n`, el número total de vueltas y qué pasaría si quitas `n -= 2;`.",
    points: 20,
    inputType: "text",
    teacherKey:
      "10 pts por 9, 7, 5, 3, 1, −1. 5 pts por cinco vueltas. 5 pts por indicar que sin la resta no termina.",
    fields: [
      {
        id: "traza-while",
        label: "Valores sucesivos de n",
        kind: "table",
        columns: ["Momento", "Valor de n", "¿n > 0? (V/F)"],
        rowLabels: [
          "Inicio",
          "Tras vuelta 1",
          "Tras vuelta 2",
          "Tras vuelta 3",
          "Tras vuelta 4",
          "Tras vuelta 5",
        ],
      },
      {
        id: "vueltas",
        label: "Número total de vueltas ejecutadas",
        kind: "number",
        placeholder: "Ej. 5",
      },
      {
        id: "sin-resta",
        label: "¿Qué ocurriría si eliminaras la instrucción n -= 2;?",
        kind: "long_text",
        placeholder: "Explica el efecto en la condición y en la terminación...",
      },
    ],
  },
  {
    id: "ex-b-3",
    title: "3. Índices y corrección",
    prompt:
      "En `{ 9, 6, 8 }`, alguien recorre desde `i = 0` mientras `i <= datos.Length` y lee `datos[i]`. Localiza el fallo, corrige el bucle y evalúa el arreglo vacío.",
    points: 20,
    inputType: "code",
    teacherKey:
      "5 pts por índice 3, 5 por explicar que el último es 2, 5 por usar < y 5 por cero lecturas en vacío.",
    fields: [
      {
        id: "indice-invalido",
        label: "Primer índice inválido que provoca el error en { 9, 6, 8 }",
        kind: "number",
        placeholder: "Índice numérico",
      },
      {
        id: "ultimo-valido",
        label: "Último índice válido en { 9, 6, 8 }",
        kind: "number",
        placeholder: "Índice numérico",
      },
      {
        id: "operador-correcto",
        label: "Condición correcta del bucle",
        kind: "select",
        options: ["i < datos.Length", "i <= datos.Length", "i < datos.Length - 1"],
      },
      {
        id: "codigo-corregido",
        label: "Bucle for corregido en C#",
        kind: "code",
        placeholder: "for (int i = 0; ...)\n{\n  Console.WriteLine(datos[i]);\n}",
      },
      {
        id: "lecturas-vacio",
        label: "¿Cuántas lecturas realiza el bucle corregido en un arreglo vacío { }?",
        kind: "number",
        placeholder: "Número entero",
      },
    ],
  },
  {
    id: "ex-b-4",
    title: "4. Método ContarPares",
    prompt:
      "Escribe en C# `static int ContarPares(int[] datos)`. Debe devolver cuántos números del arreglo son pares, incluido el cero.",
    points: 20,
    inputType: "code",
    teacherKey:
      "static int ContarPares(int[] datos) { int n = 0; foreach (int x in datos) if (x % 2 == 0) n++; return n; } Valora firma, contador, recorrido con condición y retorno (5 pts c/u).",
    fields: [
      {
        id: "condicion-par",
        label: "Expresión que comprueba si un entero x es par",
        kind: "short_text",
        placeholder: "Ej. x % 2 == 0",
      },
      {
        id: "codigo-metodo",
        label: "Código completo del método ContarPares en C#",
        kind: "code",
        placeholder:
          "static int ContarPares(int[] datos)\n{\n  int n = 0;\n  ...\n  return n;\n}",
      },
    ],
  },
  {
    id: "ex-b-5",
    title: "5. Pruebas de ContarPares",
    prompt:
      "Predice y verifica el valor devuelto por `ContarPares` para los cuatro arreglos indicados.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por cada caso correcto y comprobado: 2, 0, 0, 2. Los repetidos se cuentan por posición.",
    fields: [
      {
        id: "tabla-pruebas",
        label: "Predicción y resultado verificado",
        kind: "table",
        columns: ["Arreglo de entrada", "Predicción", "Resultado verificado", "¿Coincide?"],
        rowLabels: ["{ 1, 2, 0, 7 }", "{ 5 }", "{ }", "{ 8, 8 }"],
      },
      {
        id: "nota-repetidos",
        label: "¿Por qué { 8, 8 } cuenta 2 y no 1?",
        kind: "short_text",
        placeholder: "Respuesta breve...",
      },
    ],
  },
];

export const EXAM_C_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "ex-c-1",
    title: "1. Diseño del problema",
    prompt:
      "Una impresora tiene 15 hojas y recibe pedidos de `{ 4, 7, 5 }`. Solo imprime pedidos completos y se detiene al primer fallo. Define los datos, la condición y la salida.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por saldo, 5 por pedidos ordenados, 5 por comparar saldo >= pedido y 5 por mostrar pedidos completos y hojas restantes.",
    fields: [
      {
        id: "datos-entrada",
        label: "Variables de entrada / estado inicial (nombre y tipo)",
        kind: "short_text",
        placeholder: "Ej. int hojas = 15; int[] pedidos = { 4, 7, 5 };",
      },
      {
        id: "condicion-aceptar",
        label: "Condición para aceptar un pedido",
        kind: "short_text",
        placeholder: "Ej. hojas >= pedido",
      },
      {
        id: "salida-esperada",
        label: "¿Qué datos debe mostrar o devolver al terminar?",
        kind: "long_text",
        placeholder: "Indica qué resultados finales deben informarse...",
      },
    ],
  },
  {
    id: "ex-c-2",
    title: "2. Predicción con 15 y 16 hojas",
    prompt:
      "Traza los tres pedidos `{ 4, 7, 5 }` empezando con 15 hojas y luego con 16 hojas. Registra el saldo tras cada intento y los pedidos completados.",
    points: 20,
    inputType: "text",
    teacherKey:
      "10 pts por cada traza: con 15 quedan 11, 4, 4 y completa 2; con 16 quedan 12, 5, 0 y completa 3.",
    fields: [
      {
        id: "traza-15",
        label: "Traza A · Inicio con 15 hojas",
        kind: "table",
        columns: ["Pedido", "¿Se imprime? (V/F)", "Hojas restantes", "Completados"],
        rowLabels: ["Pedido 1 (4 hojas)", "Pedido 2 (7 hojas)", "Pedido 3 (5 hojas)"],
      },
      {
        id: "traza-16",
        label: "Traza B · Inicio con 16 hojas",
        kind: "table",
        columns: ["Pedido", "¿Se imprime? (V/F)", "Hojas restantes", "Completados"],
        rowLabels: ["Pedido 1 (4 hojas)", "Pedido 2 (7 hojas)", "Pedido 3 (5 hojas)"],
      },
    ],
  },
  {
    id: "ex-c-3",
    title: "3. Programa en C#",
    prompt:
      "Suponiendo pedidos positivos, escribe en C# un método que reciba las hojas disponibles y un arreglo de pedidos, y devuelva cuántos pedidos se completaron.",
    points: 20,
    inputType: "code",
    teacherKey:
      "static int Contar(int h, int[] p) { int n = 0; foreach (int x in p) { if (h < x) break; h -= x; n++; } return n; }",
    fields: [
      {
        id: "codigo-impresora",
        label: "Método completo en C#",
        kind: "code",
        placeholder:
          "static int ContarPedidos(int hojas, int[] pedidos)\n{\n  int completados = 0;\n  ...\n  return completados;\n}",
      },
    ],
  },
  {
    id: "ex-c-4",
    title: "4. Depuración (break vs continue)",
    prompt:
      "Con 5 hojas y pedidos `{ 6, 2 }`, alguien omite el pedido de 6 y procesa el de 2. Explica el fallo, elige la instrucción correcta y muestra el resultado real.",
    points: 20,
    inputType: "text",
    teacherKey:
      "5 pts por reconocer que saltó un fallo, 5 por usar break en lugar de continue, 5 por cero completados y 5 por conservar las 5 hojas.",
    fields: [
      {
        id: "instruccion-correcta",
        label: "¿Qué instrucción corrige el comportamiento al fallar un pedido?",
        kind: "select",
        options: ["break (detener el bucle)", "continue (saltar al siguiente pedido)"],
      },
      {
        id: "completados-final",
        label: "Pedidos completados tras corregir",
        kind: "number",
        placeholder: "Número entero",
      },
      {
        id: "hojas-final",
        label: "Hojas restantes tras corregir",
        kind: "number",
        placeholder: "Número entero",
      },
      {
        id: "explicacion-fallo",
        label: "Explica por qué era incorrecto procesar el pedido de 2",
        kind: "long_text",
        placeholder: "Explica la regla rota y el efecto de usar break...",
      },
    ],
  },
  {
    id: "ex-c-5",
    title: "5. Cambio de regla (reserva de 2 hojas)",
    prompt:
      "Ahora deben quedar al menos 2 hojas de reserva después de imprimir. Escribe la nueva condición y prueba con 6 y 7 hojas ante un pedido de 5.",
    points: 20,
    inputType: "code",
    teacherKey:
      "10 pts por h - x >= 2 o equivalente. 5 pts por rechazo con 6 y 5 pts por éxito con 7 (que deja 2).",
    fields: [
      {
        id: "nueva-condicion",
        label: "Nueva condición en C#",
        kind: "code",
        placeholder: "hojas - pedido >= 2",
      },
      {
        id: "pruebas-reserva",
        label: "Pruebas ante un pedido de 5 hojas",
        kind: "table",
        columns: ["Hojas iniciales", "¿Acepta el pedido?", "Hojas restantes"],
        rowLabels: ["6 hojas (pedido = 5)", "7 hojas (pedido = 5)"],
      },
    ],
  },
];

export const PROJECT_QUESTIONS: AssignmentQuestion[] = [
  {
    id: "proj-table",
    title: "1. Tabla de predicciones vs. resultado observado",
    prompt:
      "Completa tu predicción, el resultado real observado al ejecutar *El faro de las islas* y confirma si coinciden.",
    points: 5,
    inputType: "text",
    teacherKey:
      "Con 8 pierde tras dos etapas (quedan 2). Con 9 gana con 0. Con 10 gana con 1. Clic tras ganar no cambia estado. Reiniciar restaura energia=10, indice=0, terminado=false.",
    fields: [
      {
        id: "tabla-faro",
        label: "Tabla de verificación del proyecto",
        kind: "table",
        columns: ["Escenario", "Predicción", "Observado", "¿Coincide?"],
        rowLabels: [
          "Inicio con 8",
          "Inicio con 9",
          "Inicio con 10",
          "Clic tras ganar",
          "Reiniciar",
          "Ruta propia",
        ],
      },
    ],
  },
  {
    id: "proj-code",
    title: "2. Código de Viaje.cs (Unity o consola)",
    prompt:
      "Pega tu código final de `Viaje.cs` (o adjunta el archivo `.cs` / `.zip` abajo) y confirma los componentes implementados.",
    points: 15,
    inputType: "code",
    teacherKey:
      "Verifica PuedeAvanzar(coste > 0 && energia >= coste), uso de costes.Length, bandera terminado y Reiniciar() completo.",
    fields: [
      {
        id: "viaje-cs",
        label: "Código fuente Viaje.cs",
        kind: "code",
        placeholder:
          "using UnityEngine;\n\npublic class Viaje : MonoBehaviour\n{\n  ...\n}",
      },
    ],
  },
  {
    id: "proj-defense",
    title: "3. Fallo corregido, mejora futura y prueba",
    prompt:
      "Documenta un fallo real que detectaste durante las pruebas, cómo lo corregiste y qué mejora propondrías para la próxima versión.",
    points: 5,
    inputType: "text",
    teacherKey:
      "Rúbrica del proyecto (25 pts): 5 criterios de 0 a 5 (reglas, organización, final/reinicio, pruebas con evidencias, explicación y adaptación en directo).",
    fields: [
      {
        id: "fallo-detectado",
        label: "Fallo que encontraste y cómo lo corregiste",
        kind: "long_text",
        placeholder: "Describe qué fallaba, cómo lo reprodujiste y el cambio exacto...",
      },
      {
        id: "mejora-propuesta",
        label: "Mejora para la próxima versión y caso de prueba concreto",
        kind: "long_text",
        placeholder: "Qué añadirías y qué entrada usarías para comprobarlo...",
      },
    ],
  },
];
