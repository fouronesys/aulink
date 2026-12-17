import type {
  Assignment,
  AssignmentQuestion,
  Submission,
  SubmissionAnswer,
  Topic,
} from "@workspace/api-client-react";
import { fmtDate, TYPE_LABEL } from "@/lib/app";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInline(text: string): string {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts
    .map((part) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return `<code class="inline-code">${escapeHtml(part.slice(1, -1))}</code>`;
      }
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return `<strong>${escapeHtml(part.slice(2, -2))}</strong>`;
      }
      return escapeHtml(part);
    })
    .join("");
}

function splitMarkdownBlocks(content: string): string[] {
  const lines = content.split("\n");
  const blocks: string[] = [];
  let cur: string[] = [];
  let inCode = false;
  const flush = () => {
    const joined = cur.join("\n").trim();
    if (joined) blocks.push(joined);
    cur = [];
  };
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      if (!inCode) {
        flush();
        inCode = true;
        cur.push(line);
      } else {
        cur.push(line);
        flush();
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      cur.push(line);
      continue;
    }
    if (line.trim() === "") flush();
    else cur.push(line);
  }
  flush();
  return blocks;
}

function isMarkdownTable(block: string): boolean {
  const lines = block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return false;
  return (
    lines[0].includes("|") &&
    /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[1])
  );
}

function renderMarkdownTableHtml(block: string): string {
  const lines = block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const parseRow = (line: string) =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const headers = parseRow(lines[0]);
  const bodyRows = lines.slice(2).map(parseRow);

  return `
    <table class="data-table">
      <thead>
        <tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr>
      </thead>
      <tbody>
        ${bodyRows
          .map(
            (row) =>
              `<tr>${headers
                .map((_, idx) => `<td>${formatInline(row[idx] ?? "")}</td>`)
                .join("")}</tr>`,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderRichTextHtml(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return `<p class="muted">(Sin respuesta)</p>`;

  const blocks = splitMarkdownBlocks(trimmed);
  return blocks
    .map((block) => {
      if (block.startsWith("```")) {
        const lines = block.split("\n");
        const code = lines
          .slice(1, lines[lines.length - 1]?.trim() === "```" ? -1 : undefined)
          .join("\n");
        return `<pre class="answer-code" style="margin:6pt 0;padding:7pt 9pt;border:0.6pt solid #d4d4d0;background:#ffffff">${escapeHtml(code)}</pre>`;
      }
      if (isMarkdownTable(block)) {
        return renderMarkdownTableHtml(block);
      }
      return `<p class="prose-p">${formatInline(block).replace(/\n/g, "<br/>")}</p>`;
    })
    .join("\n");
}

function renderTopicContentHtml(
  content: string,
  lockedClassNums?: Set<string>,
): string {
  const blocks = splitMarkdownBlocks(content);
  const out: string[] = [];
  let skipLocked = false;

  for (const rawBlock of blocks) {
    const block = rawBlock.trim();
    const nl = block.indexOf("\n");
    const firstLine = nl === -1 ? block : block.slice(0, nl);
    const rest = nl === -1 ? "" : block.slice(nl + 1).trim();

    if (firstLine.startsWith("## ")) {
      skipLocked = false;
      out.push(
        `<h2 class="sec-h2">${formatInline(firstLine.slice(3))}</h2>`,
      );
      if (rest) {
        out.push(
          `<p class="prose-p">${formatInline(rest).replace(/\n/g, "<br/>")}</p>`,
        );
      }
      continue;
    }

    if (firstLine.startsWith("### ")) {
      const heading = firstLine.slice(4);
      const match = heading.match(/Clase\s+(\d{2})/);
      if (match && lockedClassNums?.has(match[1])) {
        skipLocked = true;
        continue;
      }
      skipLocked = false;
      out.push(`<div class="class-block">`);
      out.push(`<h3 class="sec-h3">${formatInline(heading)}</h3>`);
      if (rest) {
        out.push(
          `<p class="prose-p">${formatInline(rest).replace(/\n/g, "<br/>")}</p>`,
        );
      }
      out.push(`</div>`);
      continue;
    }

    if (skipLocked) continue;

    if (block.startsWith("```")) {
      const lines = block.split("\n");
      const code = lines
        .slice(1, lines[lines.length - 1]?.trim() === "```" ? -1 : undefined)
        .join("\n");
      out.push(
        `<pre class="answer-code" style="margin:6pt 0 8pt 0;padding:8pt 10pt;border:0.75pt solid #d4d4d0;background:#fafaf8">${escapeHtml(code)}</pre>`,
      );
    } else if (block.startsWith("> ")) {
      const quoteBody = block
        .split("\n")
        .map((l) => l.replace(/^>\s?/, ""))
        .join("\n");
      out.push(
        `<div class="teacher-key-box" style="margin:6pt 0 8pt 0">${formatInline(quoteBody).replace(/\n/g, "<br/>")}</div>`,
      );
    } else if (isMarkdownTable(block)) {
      out.push(renderMarkdownTableHtml(block));
    } else {
      out.push(
        `<p class="prose-p">${formatInline(block).replace(/\n/g, "<br/>")}</p>`,
      );
    }
  }

  return out.join("\n");
}

function buildDocumentShell({
  docTitle,
  runningLabel,
  bodyHtml,
}: {
  docTitle: string;
  runningLabel: string;
  bodyHtml: string;
}): string {
  const today = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(docTitle)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: letter;
      margin: 18mm 16mm 18mm 16mm;
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #111315;
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
      font-size: 10.2pt;
      line-height: 1.55;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .running-bar {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1.5pt solid #111315;
      padding-bottom: 6pt;
      margin-bottom: 14pt;
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #4b525a;
    }

    .running-brand {
      color: #111315;
      font-weight: 600;
    }

    .running-brand span {
      color: #c83226;
    }

    .doc-kicker {
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #c83226;
      margin: 0 0 4pt 0;
    }

    .doc-title {
      font-family: "Space Grotesk", "Inter", sans-serif;
      font-size: 21pt;
      font-weight: 700;
      line-height: 1.12;
      letter-spacing: -0.02em;
      margin: 0 0 6pt 0;
      color: #111315;
    }

    .doc-lead {
      font-size: 10.5pt;
      color: #3f454d;
      margin: 0 0 12pt 0;
      line-height: 1.5;
    }

    .meta-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 14pt;
      padding: 7pt 0;
      border-top: 0.75pt solid #d4d4d0;
      border-bottom: 0.75pt solid #d4d4d0;
      margin-bottom: 16pt;
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      color: #4b525a;
    }

    .meta-strip strong {
      color: #111315;
      font-weight: 600;
    }

    .fill-header {
      display: grid;
      grid-template-columns: 1.7fr 1fr 0.9fr;
      gap: 14pt;
      border: 0.75pt solid #111315;
      padding: 10pt 12pt;
      margin-bottom: 16pt;
      background: #fafaf8;
    }

    .fill-field-label {
      display: block;
      font-family: "JetBrains Mono", monospace;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #525860;
      margin-bottom: 12pt;
    }

    .fill-field-line {
      border-bottom: 0.75pt solid #111315;
      height: 1pt;
    }

    .fill-field-score {
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      gap: 4pt;
      font-family: "JetBrains Mono", monospace;
      font-size: 9pt;
      color: #4b525a;
    }

    .fill-field-score .blank {
      display: inline-block;
      width: 34pt;
      border-bottom: 0.75pt solid #111315;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8pt;
      border: 0.75pt solid #d4d4d0;
      background: #fafaf8;
      padding: 10pt 12pt;
      margin-bottom: 16pt;
    }

    .summary-cell .label {
      display: block;
      font-family: "JetBrains Mono", monospace;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #525860;
    }

    .summary-cell .val {
      display: block;
      margin-top: 3pt;
      font-weight: 600;
      font-size: 10pt;
      color: #111315;
    }

    .summary-cell .val.score {
      font-family: "JetBrains Mono", monospace;
      font-size: 12pt;
      color: #111315;
    }

    .objectives-box {
      border-left: 2.5pt solid #c83226;
      background: #fafaf8;
      padding: 10pt 14pt;
      margin-bottom: 16pt;
      break-inside: avoid;
    }

    .objectives-title {
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #111315;
      margin: 0 0 6pt 0;
    }

    .objectives-list {
      margin: 0;
      padding-left: 16pt;
    }

    .objectives-list li {
      margin-bottom: 3pt;
      font-size: 9.8pt;
    }

    .instructions-box {
      border: 0.75pt solid #d4d4d0;
      padding: 9pt 12pt;
      margin-bottom: 16pt;
      background: #ffffff;
      break-inside: avoid;
    }

    .instructions-box .label {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #525860;
      margin: 0 0 4pt 0;
    }

    .sec-h2 {
      font-family: "Space Grotesk", "Inter", sans-serif;
      font-size: 13.5pt;
      font-weight: 700;
      border-bottom: 0.75pt solid #d4d4d0;
      padding-bottom: 3pt;
      margin: 18pt 0 8pt 0;
      break-after: avoid;
    }

    .sec-h3 {
      font-family: "Space Grotesk", "Inter", sans-serif;
      font-size: 11pt;
      font-weight: 700;
      color: #111315;
      margin: 13pt 0 4pt 0;
      break-after: avoid;
    }

    .class-block {
      break-inside: avoid;
    }

    .prose-p {
      margin: 0 0 7pt 0;
      color: #1f2328;
    }

    .muted {
      color: #6b7280;
      font-style: italic;
      margin: 0;
    }

    .inline-code {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.8pt;
      background: #f3f3f0;
      border: 0.5pt solid #deded9;
      padding: 0.5pt 3pt;
      border-radius: 2pt;
      color: #111315;
    }

    .question-card {
      border-top: 1pt solid #111315;
      padding: 10pt 0 12pt 0;
      margin-bottom: 8pt;
      break-inside: avoid;
    }

    .question-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10pt;
      margin-bottom: 4pt;
    }

    .question-title {
      font-family: "Space Grotesk", "Inter", sans-serif;
      font-size: 11pt;
      font-weight: 700;
      margin: 0;
    }

    .question-num {
      font-family: "JetBrains Mono", monospace;
      color: #c83226;
      margin-right: 6pt;
    }

    .question-pts {
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      color: #4b525a;
      white-space: nowrap;
    }

    .question-prompt {
      font-size: 9.8pt;
      color: #272c33;
      margin: 0 0 8pt 0;
    }

    .writing-lines {
      margin-top: 6pt;
    }

    .writing-line {
      height: 22pt;
      border-bottom: 0.6pt solid #c9c9c4;
    }

    .code-box {
      border: 0.75pt solid #b8b8b2;
      background: #fafaf8;
      padding: 6pt 8pt;
      margin-top: 6pt;
    }

    .code-line {
      display: flex;
      align-items: center;
      height: 18pt;
      border-bottom: 0.4pt dashed #e2e2dc;
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      color: #9ca3af;
    }

    .code-line:last-child {
      border-bottom: none;
    }

    .answer-box {
      border: 0.75pt solid #d4d4d0;
      background: #fafaf8;
      padding: 8pt 10pt;
      margin-top: 4pt;
    }

    .answer-code {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.8pt;
      line-height: 1.48;
      white-space: pre-wrap;
      word-break: break-word;
      margin: 0;
      color: #111315;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      margin: 6pt 0;
      font-size: 9pt;
    }

    .data-table thead tr {
      border-top: 1.2pt solid #111315;
      border-bottom: 0.75pt solid #111315;
    }

    .data-table th {
      text-align: left;
      padding: 4pt 6pt;
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      font-weight: 600;
      background: #f4f4f0;
    }

    .data-table td {
      padding: 4pt 6pt;
      border-bottom: 0.5pt solid #deded9;
      vertical-align: top;
    }

    .data-table tbody tr:last-child td {
      border-bottom: 1pt solid #111315;
    }

    .teacher-key-box {
      margin-top: 8pt;
      border-left: 2pt solid #c83226;
      background: #fdf6f5;
      padding: 6pt 10pt;
      font-size: 9pt;
      color: #2b2f35;
    }

    .teacher-key-label {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #c83226;
      display: block;
      margin-bottom: 2pt;
    }

    .feedback-box {
      margin-top: 14pt;
      border: 0.75pt solid #111315;
      border-left: 3pt solid #111315;
      padding: 10pt 12pt;
      background: #fafaf8;
      break-inside: avoid;
    }

    .feedback-box .label {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #111315;
      margin: 0 0 4pt 0;
    }

    .page-break {
      page-break-before: always;
      break-before: page;
    }

    .doc-footer {
      margin-top: 22pt;
      padding-top: 6pt;
      border-top: 0.5pt solid #d4d4d0;
      display: flex;
      justify-content: space-between;
      font-family: "JetBrains Mono", monospace;
      font-size: 7.2pt;
      color: #6b7280;
    }
  </style>
</head>
<body>
  <header class="running-bar">
    <span class="running-brand">AULINK <span>/</span> PROGRAMACIÓN C# &amp; UNITY</span>
    <span>${escapeHtml(runningLabel)}</span>
  </header>

  ${bodyHtml}

  <footer class="doc-footer">
    <span>Aulink · Bloque 01 (12 semanas)</span>
    <span>Generado el ${escapeHtml(today)}</span>
  </footer>
</body>
</html>`;
}

/** Triggers native vector PDF / print dialog through a hidden iframe (never blocked by popup blockers). */
function printHtmlDocument(html: string) {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  };

  // Wait briefly for Google Fonts / layout to settle before opening the PDF dialog
  if (doc.fonts && typeof doc.fonts.ready?.then === "function") {
    Promise.race([
      doc.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 900)),
    ]).then(() => setTimeout(triggerPrint, 80));
  } else {
    setTimeout(triggerPrint, 350);
  }
}

export function exportTopicPdf(
  topic: Topic,
  options: { includeTeacherKey?: boolean; lockedClassNums?: Set<string> } = {},
) {
  const objectivesHtml =
    topic.objectives.length > 0
      ? `
      <section class="objectives-box">
        <p class="objectives-title">Objetivos de aprendizaje</p>
        <ol class="objectives-list">
          ${topic.objectives.map((o) => `<li>${formatInline(o)}</li>`).join("")}
        </ol>
      </section>
    `
      : "";

  const teacherSection =
    options.includeTeacherKey && topic.teacherKey
      ? `
      <section class="page-break">
        <p class="doc-kicker">Guía Docente · Uso exclusivo del profesor</p>
        <h2 class="sec-h2">Claves y criterios de corrección</h2>
        ${renderRichTextHtml(topic.teacherKey)}
      </section>
    `
      : "";

  const bodyHtml = `
    <p class="doc-kicker">${escapeHtml(topic.subject)}${options.includeTeacherKey ? " · Guía Docente" : ""}</p>
    <h1 class="doc-title">${escapeHtml(topic.title)}</h1>
    ${topic.summary ? `<p class="doc-lead">${formatInline(topic.summary)}</p>` : ""}
    <div class="meta-strip">
      <span><strong>Lectura estimada:</strong> ${topic.readingTimeMinutes} min</span>
      ${topic.availableFrom ? `<span><strong>Fecha programada:</strong> ${escapeHtml(fmtDate(topic.availableFrom))}</span>` : ""}
      <span><strong>Objetivos:</strong> ${topic.objectives.length}</span>
    </div>
    ${objectivesHtml}
    <main>
      ${renderTopicContentHtml(topic.content, options.lockedClassNums)}
    </main>
    ${teacherSection}
  `;

  const html = buildDocumentShell({
    docTitle: `${topic.title}${options.includeTeacherKey ? " (Guía Docente)" : ""}`,
    runningLabel: options.includeTeacherKey
      ? "GUÍA DOCENTE · MATERIAL DE ESTUDIO"
      : "MATERIAL DE ESTUDIO",
    bodyHtml,
  });

  printHtmlDocument(html);
}

export function exportAssignmentBlankPdf(
  assignment: Assignment,
  options: { includeTeacherKey?: boolean } = {},
) {
  const questions = assignment.questions ?? [];
  const kindLabel = (TYPE_LABEL[assignment.assignmentType] || "Evaluación").toUpperCase();

  const questionsHtml =
    questions.length > 0
      ? questions
          .map((q, idx) => {
            const num = String(idx + 1).padStart(2, "0");
            const workspace =
              q.fields && q.fields.length > 0
                ? q.fields
                    .map((f) => {
                      const lbl = `<p class="prose-p" style="margin:8pt 0 4pt 0;font-weight:600;font-size:9.2pt">${formatInline(f.label)}</p>`;
                      if (f.kind === "table" && f.columns?.length && f.rowLabels?.length) {
                        const ths = f.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
                        const trs = f.rowLabels
                          .map(
                            (r) =>
                              `<tr><td style="font-weight:600;background:#fafaf8">${escapeHtml(r)}</td>${f.columns!
                                .slice(1)
                                .map(() => `<td style="height:20pt"></td>`)
                                .join("")}</tr>`,
                          )
                          .join("");
                        return `${lbl}<table class="data-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
                      }
                      if (f.kind === "select" && f.options?.length) {
                        const opts = f.options
                          .map((o) => `<span style="margin-right:12pt;font-family:'JetBrains Mono',monospace;font-size:8.5pt">&#9744; ${escapeHtml(o)}</span>`)
                          .join("");
                        return `${lbl}<div style="margin:4pt 0 6pt 0">${opts}</div>`;
                      }
                      if (f.kind === "code") {
                        return `${lbl}<div class="code-box">${Array.from({ length: 7 }, (_, line) => `<div class="code-line">${String(line + 1).padStart(2, "0")}</div>`).join("")}</div>`;
                      }
                      const lineCount = f.kind === "long_text" ? 4 : 1;
                      return `${lbl}<div class="writing-lines">${Array.from({ length: lineCount }, () => `<div class="writing-line"></div>`).join("")}</div>`;
                    })
                    .join("\n")
                : q.inputType === "code"
                  ? `<div class="code-box">${Array.from({ length: 10 }, (_, line) => `<div class="code-line">${String(line + 1).padStart(2, "0")}</div>`).join("")}</div>`
                  : `<div class="writing-lines">${Array.from({ length: 7 }, () => `<div class="writing-line"></div>`).join("")}</div>`;

            const keyHtml =
              options.includeTeacherKey && q.teacherKey
                ? `<div class="teacher-key-box"><span class="teacher-key-label">Clave docente</span>${formatInline(q.teacherKey).replace(/\n/g, "<br/>")}</div>`
                : "";

            return `
              <section class="question-card">
                <div class="question-head">
                  <h3 class="question-title"><span class="question-num">${num}</span>${escapeHtml(q.title || `Ejercicio ${idx + 1}`)}</h3>
                  ${q.points > 0 ? `<span class="question-pts">${q.points} pts · ${q.inputType === "code" ? "Código C#" : "Desarrollo"}</span>` : ""}
                </div>
                <p class="question-prompt">${formatInline(q.prompt).replace(/\n/g, "<br/>")}</p>
                ${workspace}
                ${keyHtml}
              </section>
            `;
          })
          .join("\n")
      : `
        <section class="question-card">
          <h3 class="question-title"><span class="question-num">01</span>Desarrollo</h3>
          <div class="writing-lines">${Array.from({ length: 14 }, () => `<div class="writing-line"></div>`).join("")}</div>
        </section>
      `;

  const teacherNotesHtml =
    options.includeTeacherKey && assignment.teacherNotes
      ? `
      <div class="teacher-key-box">
        <span class="teacher-key-label">Notas de evaluación para el profesor</span>
        ${formatInline(assignment.teacherNotes).replace(/\n/g, "<br/>")}
      </div>
    `
      : "";

  const bodyHtml = `
    <p class="doc-kicker">${escapeHtml(kindLabel)} · ${escapeHtml(assignment.subject)}${options.includeTeacherKey ? " · CON CLAVE DOCENTE" : ""}</p>
    <h1 class="doc-title">${escapeHtml(assignment.title)}</h1>

    <div class="fill-header">
      <div>
        <span class="fill-field-label">Nombre del alumno</span>
        <div class="fill-field-line"></div>
      </div>
      <div>
        <span class="fill-field-label">Fecha</span>
        <div class="fill-field-line"></div>
      </div>
      <div>
        <span class="fill-field-label">Calificación</span>
        <div class="fill-field-score"><span class="blank"></span><span>/ ${assignment.maxScore} pts</span></div>
      </div>
    </div>

    <div class="meta-strip">
      <span><strong>Puntuación máxima:</strong> ${assignment.maxScore} pts</span>
      ${assignment.dueDate ? `<span><strong>Fecha límite:</strong> ${escapeHtml(fmtDate(assignment.dueDate))}</span>` : ""}
      ${assignment.timeLimitMinutes ? `<span><strong>Duración:</strong> ${assignment.timeLimitMinutes} min</span>` : ""}
      <span><strong>Ejercicios:</strong> ${questions.length || 1}</span>
    </div>

    ${
      assignment.description
        ? `<div class="instructions-box"><p class="label">Instrucciones</p><p class="prose-p" style="margin:0">${formatInline(assignment.description).replace(/\n/g, "<br/>")}</p></div>`
        : ""
    }

    ${teacherNotesHtml}

    <main>${questionsHtml}</main>
  `;

  const html = buildDocumentShell({
    docTitle: `${assignment.title}${options.includeTeacherKey ? " (Clave Docente)" : " (Para llenar)"}`,
    runningLabel: options.includeTeacherKey
      ? `${kindLabel} · CLAVE DOCENTE`
      : `${kindLabel} · HOJA DE TRABAJO`,
    bodyHtml,
  });

  printHtmlDocument(html);
}

export function exportSubmissionPdf(
  assignment: Pick<
    Assignment,
    "title" | "subject" | "assignmentType" | "maxScore" | "isSecureExam"
  > & { questions?: AssignmentQuestion[] },
  submission: Submission,
  options: { isTeacher?: boolean } = {},
) {
  const questions = assignment.questions ?? [];
  const answers = submission.answers ?? [];
  const qMap = new Map(questions.map((q) => [q.id, q]));
  const kindLabel = (TYPE_LABEL[assignment.assignmentType] || "Evaluación").toUpperCase();

  let answersHtml = "";
  if (answers.length > 0) {
    answersHtml = answers
      .map((item: SubmissionAnswer, idx: number) => {
        const q = qMap.get(item.questionId);
        const num = String(idx + 1).padStart(2, "0");
        const hasStructuredSyntax =
          item.answer.includes("```") ||
          item.answer.includes("**") ||
          item.answer.includes("| ---");
        const isCode = q?.inputType === "code" && !hasStructuredSyntax;
        const body = isCode
          ? `<pre class="answer-code">${escapeHtml(item.answer.trim() || "(Sin respuesta)")}</pre>`
          : renderRichTextHtml(item.answer);

        return `
          <section class="question-card">
            <div class="question-head">
              <h3 class="question-title"><span class="question-num">${num}</span>${escapeHtml(q?.title || `Ejercicio ${idx + 1}`)}</h3>
              ${q && q.points > 0 ? `<span class="question-pts">${q.points} pts</span>` : ""}
            </div>
            ${q?.prompt ? `<p class="question-prompt">${formatInline(q.prompt).replace(/\n/g, "<br/>")}</p>` : ""}
            <div class="answer-box">${body}</div>
          </section>
        `;
      })
      .join("\n");
  } else {
    answersHtml = `
      <section class="question-card">
        <h3 class="question-title"><span class="question-num">01</span>Respuesta entregada</h3>
        <div class="answer-box">${renderRichTextHtml(submission.answerText)}</div>
      </section>
    `;
  }

  const extraNotesHtml =
    answers.length > 0 && submission.answerText.trim()
      ? `
      <div class="instructions-box">
        <p class="label">Notas adicionales del alumno</p>
        ${renderRichTextHtml(submission.answerText)}
      </div>
    `
      : "";

  const feedbackHtml =
    submission.status === "calificada"
      ? `
      <section class="feedback-box">
        <p class="label">Retroalimentación del profesor</p>
        <p class="prose-p" style="margin:0">${formatInline(submission.feedback || "Sin comentarios adicionales.").replace(/\n/g, "<br/>")}</p>
      </section>
    `
      : "";

  const integrityHtml =
    options.isTeacher && assignment.isSecureExam
      ? `
      <div class="meta-strip" style="margin-top:12pt">
        <span><strong>Registro de examen:</strong></span>
        <span>Cambios de pestaña: <strong>${submission.tabSwitchCount ?? 0}</strong></span>
        <span>Salidas pantalla completa: <strong>${submission.fullscreenExitCount ?? 0}</strong></span>
        <span>Intentos copiar/pegar: <strong>${submission.copyAttemptCount ?? 0}</strong></span>
      </div>
    `
      : "";

  const scoreText =
    submission.score != null
      ? `${submission.score} / ${assignment.maxScore} pts`
      : "Pendiente";

  const bodyHtml = `
    <p class="doc-kicker">ENTREGA COMPLETADA · ${escapeHtml(kindLabel)} · ${escapeHtml(assignment.subject)}</p>
    <h1 class="doc-title">${escapeHtml(assignment.title)}</h1>

    <div class="summary-grid">
      <div class="summary-cell">
        <span class="label">Estudiante</span>
        <span class="val">${escapeHtml(submission.studentName)}</span>
      </div>
      <div class="summary-cell">
        <span class="label">Fecha de entrega</span>
        <span class="val">${escapeHtml(fmtDate(submission.submittedAt, "d MMM yyyy, HH:mm"))}</span>
      </div>
      <div class="summary-cell">
        <span class="label">Estado</span>
        <span class="val">${submission.status === "calificada" ? "Calificada" : "Entregada"}</span>
      </div>
      <div class="summary-cell">
        <span class="label">Calificación</span>
        <span class="val score">${escapeHtml(scoreText)}</span>
      </div>
    </div>

    ${submission.fileName ? `<div class="meta-strip"><span><strong>Archivo adjunto:</strong> ${escapeHtml(submission.fileName)}</span></div>` : ""}

    <main>${answersHtml}</main>
    ${extraNotesHtml}
    ${feedbackHtml}
    ${integrityHtml}
  `;

  const html = buildDocumentShell({
    docTitle: `${assignment.title} — ${submission.studentName}`,
    runningLabel: `ENTREGA · ${submission.studentName.toUpperCase()}`,
    bodyHtml,
  });

  printHtmlDocument(html);
}
