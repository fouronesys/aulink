import type { WeekSeed } from "./curriculumWeeks1to6";

export const WEEKS_7_TO_12: WeekSeed[] = [
  {
    week: 7,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 07 · Arreglos y recorridos",
    summary:
      "Un arreglo guarda varios elementos del mismo tipo con longitud fija. Los índices comienzan en 0 y Length indica cuántos elementos contiene.",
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
        title: "Índices válidos",
        concept: "En un arreglo de tamaño `n`, el último índice válido es `n − 1` si hay elementos.",
        explanation:
          "Un arreglo almacena elementos numerados desde el índice `0`. Si `puntos` tiene 4 elementos (`Length == 4`), sus posiciones válidas son `0, 1, 2, 3`. Intentar acceder a `puntos[4]` apunta a una quinta casilla inexistente y detiene el programa con `IndexOutOfRangeException`.",
        exampleCode: `int[] puntos = { 4, 7, 2, 7 };
// Índices:      0  1  2  3
puntos[1] = 9; // cambia el segundo elemento (índice 1)
int ultimo = puntos[puntos.Length - 1]; // índice 3 -> valor 7`,
        commonMistake:
          "Usar `puntos[1]` creyendo que es el primero o `puntos[puntos.Length]` creyendo que es el último.",
        keyRule:
          "Primer índice: `0`. Último índice válido: `Length - 1`.",
        practice:
          "Usa `int[] puntos = { 4, 7, 2, 7 };` Completa índices y valores, cambia el segundo elemento a 9 y muestra el último.",
        question: "¿Por qué falla `puntos[4]`?",
        teacherKey:
          "Índices 0 a 3. puntos[1] = 9; El último es puntos[3], valor 7. El índice 4 exigiría un quinto elemento.",
        inputType: "code",
        fields: [
          {
            id: "tabla-indices",
            label: "Estado de `puntos` antes y después de cambiar el segundo elemento a 9",
            kind: "table",
            columns: ["Índice", "Valor inicial", "Valor después del cambio"],
            rowLabels: ["0", "1", "2", "3"],
          },
          {
            id: "codigo-indices",
            label: "Instrucciones C# para cambiar el segundo elemento y mostrar el último",
            kind: "code",
            placeholder: "puntos[...] = 9;\nConsole.WriteLine(puntos[...]);",
          },
          {
            id: "porque-falla-4",
            label: "Reflexión: ¿Por qué falla puntos[4]?",
            kind: "short_text",
            placeholder: "Explica qué posición pide y cuántas existen...",
          },
        ],
      },
      {
        num: "20",
        title: "Contar coincidencias",
        concept: "`foreach` visita cada elemento uno a uno. Un contador solo aumenta cuando se cumple la condición.",
        explanation:
          "Cuando no necesitas el número de índice sino solo revisar cada valor del arreglo, `foreach (int p in puntos)` es más limpio y evita errores de índice. Además, si el arreglo está vacío (`{ }`), el bucle simplemente da cero vueltas y devuelve `0` sin fallar.",
        exampleCode: `int n = 0;
foreach (int p in puntos)
{
    if (p >= 7) n++;
}`,
        commonMistake:
          "Reiniciar `n = 0;` dentro del bucle o usar `>` en vez de `>=` cuando el enunciado dice «7 o más».",
        keyRule:
          "Un contador siempre nace en `0` antes del recorrido y solo se incrementa si se cumple la condición.",
        practice:
          "Cuenta valores de 7 o más en `{ 4, 7, 2, 7 }`. Prueba también `{ }` y `{ 7 }`.",
        question: "¿Qué pasaría si reinicias el contador en cada vuelta?",
        teacherKey:
          "int n = 0; foreach (int p in puntos) if (p >= 7) n++; Da 2, 0 y 1. Reiniciar dentro del bucle pierde el historial.",
        inputType: "code",
        fields: [
          {
            id: "codigo-contar",
            label: "Recorrido foreach en C#",
            kind: "code",
            placeholder: "int n = 0;\nforeach (int p in puntos)\n{\n  ...\n}",
          },
          {
            id: "pruebas-contar",
            label: "Resultados para los tres arreglos",
            kind: "table",
            columns: ["Arreglo", "Cantidad (>= 7)"],
            rowLabels: ["{ 4, 7, 2, 7 }", "{ }", "{ 7 }"],
          },
          {
            id: "reiniciar-contador",
            label: "Reflexión: ¿Qué pasaría si reinicias el contador dentro del bucle?",
            kind: "short_text",
            placeholder: "Explica qué valor perderías...",
          },
        ],
      },
      {
        num: "21",
        title: "Buscar la primera posición",
        concept: "Una búsqueda lineal compara por orden y devuelve `-1` cuando no encuentra el objetivo.",
        explanation:
          "Como necesitamos devolver el **índice** donde aparece el dato, usamos `for (int i = 0; i < datos.Length; i++)`. En cuanto `datos[i] == objetivo`, hacemos `return i;` inmediatamente para devolver la primera aparición. El `return -1;` solo se coloca **después** de terminar todo el bucle.",
        exampleCode: `static int Buscar(int[] datos, int objetivo)
{
    for (int i = 0; i < datos.Length; i++)
    {
        if (datos[i] == objetivo) return i;
    }
    return -1; // solo si recorrió todo sin éxito
}`,
        commonMistake:
          "Poner `else return -1;` dentro del `for`: eso devuelve `-1` apenas falla el primer elemento (`i = 0`) sin mirar el resto del arreglo.",
        keyRule:
          "Solo puedes declarar ausencia (`return -1`) después de recorrer todo el arreglo.",
        practice:
          "Escribe `Buscar(int[] datos, int objetivo)` que devuelva el primer índice o `−1`. Prueba 7, 4 y 8 en `{ 4, 7, 2, 7 }`.",
        question: "¿Dónde debe ir el retorno de ausencia (`return -1;`)?",
        teacherKey:
          "for (int i = 0; i < datos.Length; i++) if (datos[i] == objetivo) return i; return -1; Da 1, 0 y −1. Solo tras recorrer todo.",
        inputType: "code",
        fields: [
          {
            id: "codigo-buscar",
            label: "Método Buscar(int[] datos, int objetivo) en C#",
            kind: "code",
            placeholder: "static int Buscar(int[] datos, int objetivo)\n{\n  ...\n}",
          },
          {
            id: "pruebas-buscar",
            label: "Resultados en { 4, 7, 2, 7 }",
            kind: "table",
            columns: ["Objetivo", "Índice devuelto"],
            rowLabels: ["7", "4", "8"],
          },
          {
            id: "donde-menos-uno",
            label: "Reflexión: ¿Dónde debe ir `return -1;`?",
            kind: "select",
            options: [
              "Fuera y después del bucle for",
              "Dentro del else del if",
              "Al inicio del método",
            ],
          },
        ],
      },
    ],
    extension: "Modifica la búsqueda para devolver la última aparición de 7 en lugar de la primera.",
    extensionFields: [
      {
        id: "ext-ultima",
        label: "Cómo adaptarías el bucle (recorrer al revés o guardar el último índice)",
        kind: "code",
        placeholder: "int pos = -1;\nfor (int i = 0; i < datos.Length; i++) ...",
      },
    ],
    evidenceNote: "C# en consola · Completa el código y las pruebas incluyendo el arreglo vacío.",
  },
  {
    week: 8,
    phase: "Semanas 5–8 · Comprobar en C#",
    subject: "C# · Consola",
    title: "Semana 08 · Depuración y pruebas",
    summary:
      "Depurar consiste en reproducir un fallo, aislar su causa, corregirlo y repetir las pruebas. Una prueba de regresión asegura que el arreglo no se rompa luego.",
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
        title: "Un paso de más",
        concept:
          "Una excepción interrumpe el programa. Comprueba siempre que el índice sea estrictamente menor que `Length`.",
        explanation:
          "El error «off-by-one» (por uno) es uno de los más comunes al recorrer arreglos. Usar `i <= datos.Length` intenta leer la posición `datos[Length]`, que jamás existe (en `{ 8, 3 }` intenta leer `datos[2]`, y en `{ }` intenta leer `datos[0]`).",
        exampleCode: `// Incorrecto: i <= datos.Length falla en el último paso
// Correcto:
for (int i = 0; i < datos.Length; i++)
{
    Console.WriteLine(datos[i]);
}`,
        commonMistake:
          "Pensar que en un arreglo vacío `i <= 0` no entra al bucle: al empezar en `i = 0`, `0 <= 0` es `true` y falla de inmediato en `datos[0]`.",
        keyRule:
          "Para recorrer de principio a fin, usa siempre `i < datos.Length`.",
        practice:
          "Corrige `for (int i = 0; i <= datos.Length; i++) Console.WriteLine(datos[i]);` usando `{ 8, 3 }` y luego `{ }`.",
        question: "¿Cuál es el primer índice inválido en cada caso?",
        teacherKey:
          "Usa i < datos.Length. Los primeros índices inválidos eran 2 y 0. Tras corregir, muestra 8 y 3, y luego ningún elemento.",
        inputType: "code",
        fields: [
          {
            id: "tabla-invalidos",
            label: "Primer índice inválido antes de corregir y salida tras corregir",
            kind: "table",
            columns: ["Arreglo", "Primer índice inválido con <=", "Salida tras corregir (<)"],
            rowLabels: ["{ 8, 3 }", "{ } (vacío)"],
          },
          {
            id: "codigo-corregido",
            label: "Bucle corregido en C#",
            kind: "code",
            placeholder: "for (int i = 0; i < datos.Length; i++)\n{\n  Console.WriteLine(datos[i]);\n}",
          },
        ],
      },
      {
        num: "23",
        title: "Un promedio extraño",
        concept:
          "Dividir dos `int` produce un entero. Convierte un operando a `double` antes de dividir para conservar la fracción.",
        explanation:
          "En C#, `7 / 2` primero realiza división entera (da `3`), así que aunque guardes el resultado en un `double`, ya perdiste el `.5`. Debes convertir antes: `(double)suma / datos.Length`. Además, siempre verifica `datos.Length > 0` para no dividir entre cero.",
        exampleCode: `if (datos.Length == 0)
{
    Console.WriteLine("Sin datos");
}
else
{
    double promedio = (double)suma / datos.Length;
    Console.WriteLine(promedio); // 3.5 para { 2, 5 }
}`,
        commonMistake:
          "Escribir `(double)(suma / datos.Length)`: los paréntesis hacen la división entera primero y luego convierten `3` en `3.0`.",
        keyRule:
          "Convierte al menos un operando a `double` **antes** de dividir, y protege siempre contra `Length == 0`.",
        practice:
          "Calcula el promedio de `{ 2, 5 }`. Compara `7 / 2` con `7.0 / 2` y define qué mostrar con un arreglo vacío.",
        question: "¿Sirve convertir a `double` después de dividir?",
        teacherKey:
          '3 frente a 3.5. Usa (double)suma / datos.Length tras comprobar Length > 0. Si está vacío, indica «Sin datos». Convertir después no recupera la fracción.',
        inputType: "code",
        fields: [
          {
            id: "comparacion-div",
            label: "Compara las dos divisiones",
            kind: "table",
            columns: ["Expresión", "Resultado en C#"],
            rowLabels: ["7 / 2", "7.0 / 2"],
          },
          {
            id: "codigo-promedio",
            label: "Código para calcular promedio protegiendo el arreglo vacío",
            kind: "code",
            placeholder: "if (datos.Length == 0)\n  ...\nelse\n  double promedio = (double)suma / datos.Length;",
          },
          {
            id: "convertir-despues",
            label: "Reflexión: ¿Sirve convertir a double después de dividir?",
            kind: "select",
            options: [
              "No, porque la fracción ya se perdió en la división entera",
              "Sí, recupera automáticamente los decimales",
            ],
          },
        ],
      },
      {
        num: "24",
        title: "Examen B · Métodos y arreglos",
        concept:
          "Combina un recorrido y un método en el Examen B (Evaluaciones, 45 min, modo seguro).",
        explanation:
          "El Examen B evalúa bucles `for` y `while`, terminación, corrección de índices fuera de rango, diseño de un método sobre arreglos (`ContarPares`) y verificación de casos límite incluyendo arreglos vacíos.",
        exampleCode: `// Checklist antes del Examen B:
// 1. Traza for y while anotando cada iteración
// 2. Comprueba siempre i < datos.Length
// 3. Prueba arreglos vacíos { } y con valores repetidos`,
        commonMistake:
          "Olvidar probar el arreglo vacío o inicializar el contador fuera de lugar.",
        keyRule:
          "Realiza el Examen B desde la sección Evaluaciones → Examen B · Métodos y arreglos.",
        practice:
          "Completa el Examen B en Evaluaciones (45 min, modo seguro).",
        question: "¿Qué entrada habría revelado primero un error de índice?",
        teacherKey:
          "Usa la clave B (5 apartados de 20 pts).",
        inputType: "text",
        isDedicatedEval: true,
        fields: [],
      },
    ],
    extension: "Explica cómo comprobarías el promedio de un arreglo con un único dato (por ejemplo `{ 9 }`).",
    extensionFields: [
      {
        id: "ext-uno",
        label: "Entrada, salida esperada y qué comprueba ese caso",
        kind: "short_text",
        placeholder: "Ej. { 9 } -> 9.0, verifica que Length == 1 no falla...",
      },
    ],
    evidenceNote: "Aula virtual y consola · Completa Clases 22 y 23 aquí; el Examen B se realiza en su evaluación dedicada.",
    hasExam: "B",
  },
  {
    week: 9,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 09 · Diseño del proyecto",
    summary:
      "El faro de las islas es un juego de tres etapas. Cada etapa pide energía. La lógica se valida primero en consola antes de conectarla a Unity.",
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
        title: "Reglas y estados",
        concept:
          "El estado inicial define los datos al comenzar; un estado final impide nuevas acciones hasta reiniciar.",
        explanation:
          "Antes de abrir Unity, un buen programador modela el juego como un **sistema de estados**: qué variables describen la partida (`energia`, `indice`, `terminado`), cómo cambian al avanzar una isla y cuándo termina en victoria o derrota.",
        exampleCode: `int energia = 10;
int[] costes = { 2, 4, 3 };
int indice = 0;       // isla actual por intentar (0, 1, 2)
bool terminado = false;`,
        commonMistake:
          "No comprobar si ya se completaron todas las islas (`indice == costes.Length`) antes de leer el siguiente coste.",
        keyRule:
          "Separa siempre el estado del juego de su representación visual.",
        practice:
          "Empieza con 10 de energía y costes `{ 2, 4, 3 }`. Traza el paso por las tres islas hasta encender el faro.",
        question: "¿Con cuánta energía terminas?",
        teacherKey:
          "10, 8, 4, 1. El índice pasa de 0 a 3. Debe comprobarse la victoria antes de intentar acceder al coste siguiente.",
        inputType: "text",
        fields: [
          {
            id: "traza-islas",
            label: "Traza de las tres islas (energía inicial = 10, costes = { 2, 4, 3 })",
            kind: "table",
            columns: ["Momento", "Coste", "Energía restante", "Índice"],
            rowLabels: ["Inicio", "Tras Isla 1", "Tras Isla 2", "Tras Isla 3"],
          },
          {
            id: "energia-final",
            label: "Reflexión: ¿Con cuánta energía terminas al encender el faro?",
            kind: "number",
            placeholder: "Número entero",
          },
        ],
      },
      {
        num: "26",
        title: "Permitir el avance",
        concept:
          "Una precondición es un requisito obligatorio para ejecutar una acción: coste positivo y energía suficiente.",
        explanation:
          "Aislar la regla en `PuedeAvanzar(int energia, int coste)` hace el código legible y fácil de probar. Nota que si tienes `4` de energía y el coste es `4`, sí puedes pagar y quedas con `0`: ganar con `0` de energía restante es totalmente válido.",
        exampleCode: `static bool PuedeAvanzar(int energia, int coste)
{
    return coste > 0 && energia >= coste;
}`,
        commonMistake:
          "Escribir `energia > coste` en lugar de `energia >= coste`, impidiendo ganar cuando llegas con la energía justa.",
        keyRule:
          "Un rechazo de precondición no descuenta energía ni avanza el índice.",
        practice:
          "Crea `PuedeAvanzar(int energia, int coste)`, prueba `(4,4)`, `(3,4)` y `(4,0)` y explica qué ocurre cuando no alcanza.",
        question: "¿Puede ganarse con cero de energía al final?",
        teacherKey:
          "return coste > 0 && energia >= coste; Da V, F, F. Se gana si se pagó la última etapa. Un rechazo no descuenta ni avanza.",
        inputType: "code",
        fields: [
          {
            id: "codigo-puede-avanzar",
            label: "Método PuedeAvanzar en C#",
            kind: "code",
            placeholder: "static bool PuedeAvanzar(int energia, int coste)\n{\n  return ...;\n}",
          },
          {
            id: "pruebas-avanzar",
            label: "Resultados de prueba (V o F)",
            kind: "table",
            columns: ["Llamada", "¿Puede avanzar?"],
            rowLabels: ["PuedeAvanzar(4, 4)", "PuedeAvanzar(3, 4)", "PuedeAvanzar(4, 0)"],
            cellOptions: ["V", "F"],
          },
          {
            id: "ganar-cero",
            label: "Reflexión: ¿Puede ganarse con 0 de energía al final?",
            kind: "select",
            options: [
              "Sí, si alcanzó para pagar la última etapa",
              "No, siempre debe sobrar al menos 1",
            ],
          },
        ],
      },
      {
        num: "27",
        title: "Simulador de viaje",
        concept: "Una simulación reproduce las reglas paso a paso. `break` sale del bucle más cercano al primer fallo.",
        explanation:
          "Recorrer los costes con un bucle y usar `break` si `!PuedeAvanzar(...)` garantiza que el barco se detenga en la primera isla que no puede pagar, en lugar de saltársela y seguir con una más barata.",
        exampleCode: `int energia = 8;
int[] costes = { 2, 4, 3 };
int completadas = 0;
foreach (int coste in costes)
{
    if (!PuedeAvanzar(energia, coste)) break;
    energia -= coste;
    completadas++;
}`,
        commonMistake:
          "Usar `continue` en lugar de `break`, lo cual se saltaría una isla obligatoria para intentar pagar la siguiente.",
        keyRule:
          "Usa `break` cuando un fallo debe interrumpir toda la secuencia.",
        practice:
          "Recorre los tres costes `{ 2, 4, 3 }`, detente al primer fallo y simula con energía inicial 8, 9 y 10.",
        question: "¿Por qué debes detenerte al primer fallo?",
        teacherKey:
          "Con 8 quedan 2 tras dos etapas y pierde. Con 9 gana con 0 y con 10 gana con 1. Continuar podría saltarse una isla obligatoria.",
        inputType: "code",
        fields: [
          {
            id: "codigo-simulador",
            label: "Simulador de viaje en C#",
            kind: "code",
            placeholder: "foreach (int coste in costes)\n{\n  if (!PuedeAvanzar(energia, coste)) break;\n  ...\n}",
          },
          {
            id: "pruebas-simulador",
            label: "Resultados de la simulación con costes { 2, 4, 3 }",
            kind: "table",
            columns: ["Energía inicial", "Etapas completadas", "Energía final", "Resultado (Gana/Pierde)"],
            rowLabels: ["8", "9", "10"],
          },
          {
            id: "porque-detenerse",
            label: "Reflexión: ¿Por qué debes detenerte al primer fallo?",
            kind: "short_text",
            placeholder: "Explica qué error causaría continuar...",
          },
        ],
      },
    ],
    extension: "Diseña una ruta de cuatro etapas (cuatro costes positivos) que consuma exactamente 10 de energía.",
    extensionFields: [
      {
        id: "ext-ruta",
        label: "Arreglo de 4 costes en C#",
        kind: "short_text",
        placeholder: "Ej. int[] costes = { 2, 3, 1, 4 };",
      },
    ],
    evidenceNote: "Aula virtual y C# · Conserva la traza, el simulador y abre el Proyecto Final en Evaluaciones.",
  },
  {
    week: 10,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 10 · De C# a Unity",
    summary:
      "Una escena contiene objetos y los componentes añaden comportamiento. Un script que hereda de MonoBehaviour se conecta a un objeto de Unity.",
    concept:
      "Conectamos `Viaje.cs` en Unity usando `Start`, `Debug.Log`, eventos `On Click` en botones y una bandera `terminado` con reinicio limpio.",
    objectives: [
      "Crear el componente `Viaje.cs` heredando de `MonoBehaviour` e inicializar en `Start`",
      "Conectar el botón Avanzar por evento `On Click` sin ejecutar avances descontrolados en `Update`",
      "Bloquear acciones tras finalizar e implementar el botón Reiniciar restaurando todo el estado",
    ],
    classes: [
      {
        num: "28",
        title: "Preparar la escena",
        concept:
          "`Start` inicializa el componente antes del primer fotograma; `Debug.Log` imprime en la consola de Unity.",
        explanation:
          "En Unity, el nombre del archivo (`Viaje.cs`) debe coincidir exactamente con el nombre de la clase (`public class Viaje : MonoBehaviour`). Al arrastrar el script a un GameObject activo y pulsar Play, Unity llama automáticamente a `Start()` una sola vez.",
        exampleCode: `using UnityEngine;

public class Viaje : MonoBehaviour
{
    public int inicial = 10;
    int energia, indice;
    void Start() { Reiniciar(); }
    public void Reiniciar()
    {
        energia = inicial;
        indice = 0;
        Debug.Log($"Inicio: energía {energia}, etapa {indice}");
    }
}`,
        commonMistake:
          "Nombrar el archivo diferente a la clase, olvidar asignar el script a un objeto de la escena o dejar el objeto desactivado.",
        keyRule:
          "Nombre de archivo == nombre de clase, componente asignado a un objeto activo y sin errores de compilación.",
        practice:
          "Crea `Viaje.cs` con la clase `Viaje`, añádela a un objeto activo y haz que `Start` llame a `Reiniciar` mostrando energía e índice.",
        question: "¿Qué revisarías si no aparece el mensaje en consola?",
        teacherKey:
          "Errores de compilación, coincidencia entre nombre de clase y archivo, componente asignado y activo, y modo Play. Valores iniciales 10 y 0.",
        inputType: "code",
        fields: [
          {
            id: "codigo-start",
            label: "Código de Start() y Reiniciar() en Viaje.cs",
            kind: "code",
            placeholder: "void Start()\n{\n  Reiniciar();\n}\n\npublic void Reiniciar()\n{\n  ...\n}",
          },
          {
            id: "checklist-consola",
            label: "Reflexión: ¿Qué 3 cosas revisarías si no aparece el mensaje en consola?",
            kind: "long_text",
            placeholder: "1. ... 2. ... 3. ...",
          },
        ],
      },
      {
        num: "29",
        title: "Una acción por clic",
        concept:
          "Un evento `On Click` llama a un método `public` sin parámetros. `Update` corre en cada fotograma.",
        explanation:
          "Como nuestro juego avanza paso a paso cuando el jugador pulsa un botón, la acción debe ir en un método `public void Avanzar()` enlazado al evento `On Click` del botón UI, nunca directamente en `Update()`, que se ejecuta decenas de veces por segundo.",
        exampleCode: `public void Avanzar()
{
    if (terminado) return;
    int coste = costes[indice];
    if (!PuedeAvanzar(energia, coste)) { terminado = true; return; }
    energia -= coste;
    indice++;
    terminado = indice == costes.Length;
}`,
        commonMistake:
          "Dejar `Avanzar()` privado (no aparece en el menú de `On Click`), registrar el evento dos veces en el botón o llamarlo dentro de `Update()`.",
        keyRule:
          "Acciones por clic van en métodos `public` enlazados a eventos, no en `Update()`.",
        practice:
          "Crea un botón Avanzar y conecta su evento On Click al método público `Avanzar` del objeto `Viaje`. Un clic debe resolver una sola etapa.",
        question: "¿Qué ocurriría si avanzaras sin condición desde `Update`?",
        teacherKey:
          "El viaje se resolvería en pocos fotogramas. Con clics, el primero deja energía 8 e índice 1.",
        inputType: "code",
        fields: [
          {
            id: "codigo-avanzar",
            label: "Método public void Avanzar() en C#",
            kind: "code",
            placeholder: "public void Avanzar()\n{\n  ...\n}",
          },
          {
            id: "primer-clic",
            label: "Estado tras el primer clic (inicio = 10, costes = { 2, 4, 3 })",
            kind: "table",
            columns: ["Variable", "Valor tras 1er clic"],
            rowLabels: ["energia", "indice"],
          },
          {
            id: "riesgo-update",
            label: "Reflexión: ¿Qué ocurriría si llamaras a Avanzar() sin condición desde Update()?",
            kind: "short_text",
            placeholder: "Explica qué pasaría al pulsar Play...",
          },
        ],
      },
      {
        num: "30",
        title: "Cerrar y reiniciar",
        concept:
          "Una bandera `bool terminado` bloquea acciones tras ganar o perder. `Reiniciar` debe restaurar **todo** el estado.",
        explanation:
          "Cuando ganas (`indice == costes.Length`), un clic adicional en Avanzar intentaría leer `costes[3]` y lanzaría una excepción. La guardia `if (terminado) return;` protege el juego, y `Reiniciar()` debe restablecer `energia`, `indice` **y** `terminado = false`.",
        exampleCode: `public void Reiniciar()
{
    energia = inicial;
    indice = 0;
    terminado = false;
}`,
        commonMistake:
          "Olvidar volver `terminado = false;` dentro de `Reiniciar()`: al pulsar Avanzar en la nueva partida, el botón no hace nada.",
        keyRule:
          "Toda variable de estado que cambia durante la partida debe restablecerse en `Reiniciar()`.",
        practice:
          "Añade el botón Reiniciar, prueba pulsar Avanzar después de ganar, reinicia y vuelve a jugar.",
        question: "¿Qué olvido en `Reiniciar()` impide empezar otra partida?",
        teacherKey:
          "Reiniciar debe dejar energia = 10, indice = 0 y terminado = false. Un clic después de ganar no debe acceder al índice 3.",
        inputType: "code",
        fields: [
          {
            id: "codigo-reiniciar",
            label: "Guardia en Avanzar() y restauración completa en Reiniciar()",
            kind: "code",
            placeholder: "if (terminado) return;\n\npublic void Reiniciar()\n{\n  ...\n}",
          },
          {
            id: "olvido-reiniciar",
            label: "Reflexión: ¿Qué variable olvidada impide empezar otra partida?",
            kind: "select",
            options: ["terminado = false", "inicial = 10", "Debug.Log"],
          },
        ],
      },
    ],
    extension: "Muestra el coste de la etapa siguiente sin consultar jamás un índice inválido cuando `terminado` sea `true`.",
    extensionFields: [
      {
        id: "ext-siguiente",
        label: "Condición segura para mostrar el siguiente coste",
        kind: "code",
        placeholder: "if (!terminado && indice < costes.Length)\n  Debug.Log(costes[indice]);",
      },
    ],
    evidenceNote: "Unity o consola · Registra los métodos de Viaje.cs en la ficha.",
  },
  {
    week: 11,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 11 · Pruebas del proyecto",
    summary:
      "Una especificación indica el comportamiento esperado, una prueba lo compara con lo observado y una incidencia registra diferencias reproducibles.",
    concept:
      "Verificamos casos frontera (`>=` vs `>`), adaptamos el juego a rutas de cualquier longitud con `costes.Length` y realizamos una prueba entre dos.",
    objectives: [
      "Detectar regresiones en casos frontera comparando resultado esperado y real",
      "Eliminar tamaños fijos usando `costes.Length` como única fuente de verdad",
      "Documentar instrucciones claras y corregir una incidencia detectada por otro jugador",
    ],
    classes: [
      {
        num: "31",
        title: "La última unidad",
        concept: "Un caso frontera distingue de inmediato una comparación estricta (`>`) de una inclusiva (`>=`).",
        explanation:
          "Probar un programa mutando a propósito un operador (`>=` por `>`) sirve para verificar si tus casos de prueba son buenos. Con costes `{ 2, 4, 3 }` (suma = 9), iniciar con `9` de energía llega a la última isla con exactamente `3` para pagar `3`.",
        exampleCode: `// Con energia inicial = 9 y costes = { 2, 4, 3 }:
// Etapa 1: 9 - 2 = 7
// Etapa 2: 7 - 4 = 3
// Etapa 3: necesita 3 -> con >= gana (0), con > pierde (error)`,
        commonMistake:
          "Probar únicamente con energía 8 y 10: ambos dan el mismo resultado con `>` y con `>=`, ocultando el bug.",
        keyRule:
          "Una buena batería de pruebas siempre incluye el valor exacto donde el resultado cambia.",
        practice:
          "Con `{ 2, 4, 3 }` prueba energías 8, 9 y 10 con `>=` y luego cambiando temporalmente a `>`.",
        question: "¿Qué prueba detecta la comparación equivocada?",
        teacherKey:
          "Con 9 la última etapa exige exactamente las 3 unidades restantes. El signo > produce una derrota incorrecta. Restaura >=.",
        inputType: "text",
        fields: [
          {
            id: "tabla-mutacion",
            label: "Compara >= frente a > para energías 8, 9 y 10",
            kind: "table",
            columns: ["Energía inicial", "Resultado con >=", "Resultado con >"],
            rowLabels: ["8", "9", "10"],
            cellOptions: ["Gana", "Pierde"],
          },
          {
            id: "prueba-detectora",
            label: "Reflexión: ¿Qué energía inicial detecta el error y por qué?",
            kind: "short_text",
            placeholder: "Indica el valor y qué ocurre en la última etapa...",
          },
        ],
      },
      {
        num: "32",
        title: "Cambiar la ruta",
        concept:
          "Una solución reutilizable usa `costes.Length` en lugar de escribir el número mágico `3` en varios sitios.",
        explanation:
          "Si escribes `indice == 3` en tu código, el juego se romperá apenas alguien pruebe una ruta de 4 islas (`{ 3, 2, 1, 4 }`) o de 1 isla (`{ 11 }`). Usar `costes.Length` hace que tu código funcione con cualquier cantidad de etapas sin tocar la lógica.",
        exampleCode: `// Mal:  terminado = indice == 3;
// Bien:
terminado = indice == costes.Length;`,
        commonMistake:
          "Dejar el número `3` fijo en la comprobación de victoria o en el texto de estado.",
        keyRule:
          "La única fuente fiable del número de etapas es `costes.Length`.",
        practice:
          "Prueba `{ 3, 2, 1, 4 }` y `{ 11 }` con energía 10. Ajusta el final si estaba fijado en 3.",
        question: "¿Cuál es la única fuente fiable del número de etapas?",
        teacherKey:
          "costes.Length. La ruta de cuatro termina en victoria con 0. En { 11 } se pierde con 10 sin avanzar.",
        inputType: "text",
        fields: [
          {
            id: "pruebas-rutas",
            label: "Resultados con energía inicial = 10",
            kind: "table",
            columns: ["Ruta de costes", "Etapas completadas", "Energía final", "Resultado"],
            rowLabels: ["{ 3, 2, 1, 4 }", "{ 11 }"],
          },
          {
            id: "fuente-etapas",
            label: "Reflexión: ¿Cuál es la única fuente fiable del número de etapas?",
            kind: "short_text",
            placeholder: "Propiedad del arreglo en C#...",
          },
        ],
      },
      {
        num: "33",
        title: "Revisión entre dos",
        concept:
          "Una demostración útil permite que otra persona juegue siguiendo únicamente instrucciones escritas.",
        explanation:
          "Cuando tú construyes un programa sabes dónde hacer clic y qué significa cada número, pero un jugador nuevo no. Observar a otra persona probar tu juego sin darle pistas verbales revela qué información falta en pantalla (como la energía actual o el coste de la siguiente isla).",
        exampleCode: `// Ejemplo de mensaje claro para el jugador:
Debug.Log($"Energía: {energia} | Siguiente etapa cuesta: {costes[indice]}");`,
        commonMistake:
          "Explicar de palabra lo que el juego debería mostrar por sí mismo en la interfaz o consola.",
        keyRule:
          "Si un jugador duda antes de pulsar un botón, falta información clara en el estado visible.",
        practice:
          "Escribe instrucciones para iniciar, avanzar, ganar y reiniciar; deja que el profesor pruebe sin explicaciones, anota una dificultad y corrígela.",
        question: "¿Qué dato necesita el jugador antes de avanzar?",
        teacherKey:
          "Energía disponible y coste siguiente. Acepta otras mejoras si identifica la dificultad y demuestra la solución.",
        inputType: "text",
        fields: [
          {
            id: "instrucciones-jugador",
            label: "Instrucciones breves para el jugador (iniciar, avanzar, ganar, reiniciar)",
            kind: "long_text",
            placeholder: "1. Iniciar: ... 2. Avanzar: ... 3. Reiniciar: ...",
          },
          {
            id: "incidencia-mejora",
            label: "Dificultad observada y mejora aplicada",
            kind: "short_text",
            placeholder: "Qué confundió al jugador y cómo lo resolviste...",
          },
          {
            id: "dato-clave",
            label: "Reflexión: ¿Qué dato necesita ver el jugador antes de pulsar Avanzar?",
            kind: "short_text",
            placeholder: "Ej. energía disponible y coste de la próxima etapa...",
          },
        ],
      },
    ],
    extension: "Pide a otra persona que intente romper tu juego y anota qué probó.",
    extensionFields: [
      {
        id: "ext-prueba-externa",
        label: "Acción que intentó la otra persona y cómo respondió tu juego",
        kind: "short_text",
        placeholder: "Describe la prueba y el resultado...",
      },
    ],
    evidenceNote: "Proyecto · Guarda la tabla de pruebas y las mejoras de usabilidad.",
  },
  {
    week: 12,
    phase: "Semanas 9–12 · Construir y explicar",
    subject: "Unity · Proyecto",
    title: "Semana 12 · Cierre y transferencia",
    summary:
      "Transferir una idea consiste en reconocer la misma estructura en otro problema. Consumo de energía y presupuesto de viaje comparten la misma regla.",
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
        title: "Del faro al autobús",
        concept: "Un buen modelo separa los datos que cambian (nombres y cantidades) de las reglas que permanecen.",
        explanation:
          "Si reemplazas «energía» por «presupuesto» y «costes de islas» por «tarifas de trayectos», la lógica central (`PuedePagar(presupuesto, tarifa)` y detenerse al primer fallo con `break`) es exactamente la misma. Reconocer patrones reutilizables es una habilidad clave de ingeniería.",
        exampleCode: `static bool PuedePagar(int presupuesto, int tarifa)
{
    return tarifa > 0 && presupuesto >= tarifa;
}
// Presupuesto 12, tarifas { 3, 5, 4 }: 12 -> 9 -> 4 -> 0 (completa 3)`,
        commonMistake:
          "Reescribir todo desde cero con reglas nuevas cuando basta renombrar los datos y conservar la precondición validada.",
        keyRule:
          "Cuando dos problemas comparten regla y estado, cambia los datos y reutiliza la lógica.",
        practice:
          "Convierte la ruta en un presupuesto de 12 con tarifas `{ 3, 5, 4 }`. Indica qué método conservas y prueba subir la última tarifa a 5.",
        question: "¿Qué sucede si la última tarifa aumenta a 5?",
        teacherKey:
          "Con 4 llega con 0. Con 5 queda con 4 tras dos trayectos y no paga el último. Se conserva saldo >= coste positivo.",
        inputType: "code",
        fields: [
          {
            id: "pruebas-autobus",
            label: "Compara ambas rutas de tarifas (presupuesto inicial = 12)",
            kind: "table",
            columns: ["Tarifas", "Trayectos pagados", "Saldo final", "¿Completa el viaje?"],
            rowLabels: ["{ 3, 5, 4 }", "{ 3, 5, 5 }"],
          },
          {
            id: "metodo-conservado",
            label: "Método reutilizable en C# adaptado al autobús",
            kind: "code",
            placeholder: "static bool PuedePagar(int presupuesto, int tarifa)\n{\n  return ...;\n}",
          },
        ],
      },
      {
        num: "35",
        title: "Examen C · Problemas nuevos",
        concept:
          "Resuelve el Examen C en Evaluaciones (45 min, modo seguro) sin consultar el proyecto.",
        explanation:
          "El Examen C comprueba si eres capaz de transferir todo lo aprendido durante las 12 semanas a un problema nuevo desde cero (gestión de pedidos de impresión con hojas limitadas), incluyendo diseño, traza, código C#, depuración de `break` y cambio de reglas.",
        exampleCode: `// Checklist antes del Examen C:
// 1. Define estado inicial, condición y salida antes de programar
// 2. Traza todos los casos a mano
// 3. Verifica si un fallo requiere break o continue`,
        commonMistake:
          "Escribir código antes de trazar el ejemplo o usar `continue` cuando la regla exige detenerse al primer fallo.",
        keyRule:
          "Realiza el Examen C en la sección Evaluaciones → Examen C · Problemas nuevos.",
        practice:
          "Resuelve el Examen C en Evaluaciones (45 min, modo seguro).",
        question: "¿Cuál fue la decisión más difícil de justificar?",
        teacherKey:
          "Usa la clave C (5 apartados de 20 pts).",
        inputType: "text",
        isDedicatedEval: true,
        fields: [],
      },
      {
        num: "36",
        title: "Defensa del faro",
        concept:
          "Defender una solución implica explicar cómo funciona, demostrar sus límites y adaptarla ante un cambio en directo.",
        explanation:
          "En la defensa final del Proyecto *El faro de las islas* mostrarás una victoria, una derrota, un reinicio limpio y una adaptación en vivo a la ruta `{ 5, 5 }` con energía `10`, prediciendo primero el resultado antes de ejecutar.",
        exampleCode: `// Escenario de adaptación en directo:
// inicial = 10, costes = { 5, 5 }
// Clic 1: energia = 5, indice = 1
// Clic 2: energia = 0, indice = 2 == costes.Length -> ¡Faro encendido!`,
        commonMistake:
          "Ejecutar primero y explicar después: predice siempre el resultado antes de pulsar Play.",
        keyRule:
          "Entrega tu código final, tabla de pruebas y reflexión en Evaluaciones → Proyecto Final.",
        practice:
          "Presenta victoria, derrota, reinicio y adaptación `{ 5, 5 }` con energía 10 en el Proyecto Final.",
        question: "¿Qué mejorarías en la próxima versión y cómo lo probarías?",
        teacherKey:
          "Dos avances y victoria con 0. Evalúa con la rúbrica de 25 pts del Proyecto Final.",
        inputType: "text",
        isDedicatedEval: true,
        fields: [],
      },
    ],
    extension: "Propón otro problema cotidiano que use exactamente la misma lógica de saldo y etapas consecutivas.",
    extensionFields: [
      {
        id: "ext-transferencia",
        label: "Problema cotidiano, recurso inicial y qué representa cada etapa",
        kind: "long_text",
        placeholder: "Ej. Batería de un dron con entregas, tiempo libre con tareas...",
      },
    ],
    evidenceNote: "Examen y defensa · Completa la Clase 34 aquí; el Examen C y el Proyecto Final están en Evaluaciones.",
    hasExam: "C",
  },
];
