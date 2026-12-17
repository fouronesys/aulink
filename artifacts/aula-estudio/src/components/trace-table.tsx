import { useState } from "react";
import { Plus, Table2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TraceTableData {
  headers: string[];
  rows: string[][];
}

function serializeMarkdownTable(data: TraceTableData): string {
  const clean = (v: string) => v.replace(/\|/g, "/").replace(/\n/g, " ").trim();
  const h = data.headers.map((x) => clean(x) || "Col");
  const sep = h.map(() => "---");
  const lines = [
    `| ${h.join(" | ")} |`,
    `| ${sep.join(" | ")} |`,
    ...data.rows.map(
      (r) => `| ${h.map((_, idx) => clean(r[idx] ?? "")).join(" | ")} |`,
    ),
  ];
  return lines.join("\n");
}

function isMarkdownTableBlock(block: string): boolean {
  const lines = block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return false;
  return lines[0].includes("|") && /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[1]);
}

function parseMarkdownTableBlock(block: string): TraceTableData {
  const lines = block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const splitRow = (line: string) =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
  const headers = splitRow(lines[0]);
  const rows = lines.slice(2).map(splitRow);
  return { headers, rows };
}

function splitAnswerBlocks(text: string): string[] {
  const lines = text.split("\n");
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

function renderBoldInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, idx) =>
    p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
      <strong key={idx} className="font-semibold text-foreground">
        {p.slice(2, -2)}
      </strong>
    ) : (
      p
    ),
  );
}

/** Renders student text answers cleanly, turning Markdown tables, bold labels, and code blocks into crisp views. */
export function AnswerContentView({
  text,
  isCode = false,
}: {
  text: string;
  isCode?: boolean;
}) {
  const trimmed = text.trim();
  if (!trimmed) {
    return <p className="text-xs italic text-muted-foreground">(Sin respuesta)</p>;
  }

  const hasStructuredSyntax =
    trimmed.includes("```") || trimmed.includes("**") || trimmed.includes("| ---");

  if (isCode && !hasStructuredSyntax) {
    return (
      <pre className="whitespace-pre-wrap break-words rounded-sm bg-card p-2.5 font-mono text-xs leading-relaxed text-foreground">
        {trimmed}
      </pre>
    );
  }

  const blocks = splitAnswerBlocks(trimmed);
  return (
    <div className="space-y-2.5">
      {blocks.map((block, i) => {
        if (block.startsWith("```")) {
          const lines = block.split("\n");
          const codeBody = lines
            .slice(1, lines[lines.length - 1]?.trim() === "```" ? -1 : undefined)
            .join("\n");
          return (
            <pre
              key={i}
              className="overflow-x-auto whitespace-pre-wrap break-words rounded-sm border border-border bg-card p-2.5 font-mono text-xs leading-relaxed text-foreground"
            >
              {codeBody}
            </pre>
          );
        }
        if (isMarkdownTableBlock(block)) {
          const table = parseMarkdownTableBlock(block);
          return (
            <div key={i} className="overflow-x-auto rounded-sm border border-border bg-card">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-secondary/60 font-mono text-[11px]">
                    {table.headers.map((h, hIdx) => (
                      <th key={hIdx} className="px-2.5 py-1.5 font-semibold text-foreground">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {table.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {table.headers.map((_, cIdx) => (
                        <td key={cIdx} className="px-2.5 py-1.5 font-mono text-foreground">
                          {row[cIdx] ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <p
            key={i}
            className="whitespace-pre-wrap break-words rounded-sm bg-card p-2.5 text-sm leading-relaxed text-foreground"
          >
            {renderBoldInline(block)}
          </p>
        );
      })}
    </div>
  );
}

/** Interactive digital trace-table builder (prueba de escritorio) so students never need paper. */
export function TraceTableBuilder({
  onInsert,
}: {
  onInsert: (markdownTable: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [headers, setHeaders] = useState<string[]>(["Paso", "Variable A", "Variable B", "Salida"]);
  const [rows, setRows] = useState<string[][]>([
    ["Inicio", "", "", ""],
    ["1", "", "", ""],
    ["2", "", "", ""],
  ]);

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-7 gap-1.5 text-xs"
      >
        <Table2 className="h-3.5 w-3.5 text-accent" /> Tabla de seguimiento digital
      </Button>
    );
  }

  function addColumn() {
    setHeaders((h) => [...h, `Var ${h.length}`]);
    setRows((r) => r.map((row) => [...row, ""]));
  }

  function removeColumn(colIdx: number) {
    if (headers.length <= 2) return;
    setHeaders((h) => h.filter((_, i) => i !== colIdx));
    setRows((r) => r.map((row) => row.filter((_, i) => i !== colIdx)));
  }

  function addRow() {
    setRows((r) => [
      ...r,
      headers.map((_, i) => (i === 0 ? String(r.length) : "")),
    ]);
  }

  function removeRow(rowIdx: number) {
    if (rows.length <= 1) return;
    setRows((r) => r.filter((_, i) => i !== rowIdx));
  }

  function handleInsert() {
    onInsert(serializeMarkdownTable({ headers, rows }));
    setOpen(false);
  }

  return (
    <div className="space-y-2.5 rounded-md border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
          Prueba de escritorio digital
        </p>
        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-[11px]" onClick={addColumn}>
            <Plus className="mr-1 h-3 w-3" /> Columna
          </Button>
          <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-[11px]" onClick={addRow}>
            <Plus className="mr-1 h-3 w-3" /> Fila
          </Button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-sm p-1 text-muted-foreground hover:text-foreground"
            aria-label="Cerrar tabla"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {headers.map((h, cIdx) => (
                <th key={cIdx} className="p-1">
                  <div className="flex items-center gap-1">
                    <Input
                      value={h}
                      onChange={(e) =>
                        setHeaders((prev) =>
                          prev.map((x, i) => (i === cIdx ? e.target.value : x)),
                        )
                      }
                      className="h-7 min-w-[76px] bg-secondary/50 px-2 font-mono text-[11px] font-semibold"
                    />
                    {headers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeColumn(cIdx)}
                        className="text-muted-foreground hover:text-destructive"
                        title="Quitar columna"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-6" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {headers.map((_, cIdx) => (
                  <td key={cIdx} className="p-1">
                    <Input
                      value={row[cIdx] ?? ""}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r, ri) =>
                            ri === rIdx
                              ? r.map((cell, ci) =>
                                  ci === cIdx ? e.target.value : cell,
                                )
                              : r,
                          ),
                        )
                      }
                      className="h-7 min-w-[76px] px-2 font-mono text-[11px]"
                      placeholder="—"
                    />
                  </td>
                ))}
                <td className="p-1 text-center">
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(rIdx)}
                      className="text-muted-foreground hover:text-destructive"
                      title="Quitar fila"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
        <Button type="button" size="sm" className="h-7 text-xs" onClick={handleInsert}>
          Insertar en mi respuesta
        </Button>
      </div>
    </div>
  );
}
