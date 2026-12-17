import type { QuestionField } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Draft map per question: keys are field ids or `${field.id}__r${r}_c${c}` for table cells. */
export type FieldValues = Record<string, string>;

export function tableCellKey(fieldId: string, rowIdx: number, colIdx: number): string {
  return `${fieldId}__r${rowIdx}_c${colIdx}`;
}

export function hasAnyFieldValue(fields: QuestionField[], values: FieldValues): boolean {
  for (const field of fields) {
    if (field.kind === "table") {
      const rows = field.rowLabels ?? [];
      const cols = field.columns ?? [];
      for (let r = 0; r < rows.length; r++) {
        for (let c = 1; c < cols.length; c++) {
          if ((values[tableCellKey(field.id, r, c)] ?? "").trim()) return true;
        }
      }
    } else if ((values[field.id] ?? "").trim()) {
      return true;
    }
  }
  return false;
}

/** Converts structured field answers into clean Markdown for storage, grading view, and PDF export. */
export function serializeQuestionFields(
  fields: QuestionField[],
  values: FieldValues,
): string {
  const parts: string[] = [];

  for (const field of fields) {
    if (field.kind === "table") {
      const cols = field.columns ?? [];
      const rows = field.rowLabels ?? [];
      if (cols.length === 0 || rows.length === 0) continue;
      const clean = (v: string) => v.replace(/\|/g, "/").replace(/\n/g, " ").trim();
      let hasData = false;
      const bodyLines = rows.map((rowLabel, rIdx) => {
        const cells = cols.map((_, cIdx) => {
          if (cIdx === 0) return clean(rowLabel);
          const v = clean(values[tableCellKey(field.id, rIdx, cIdx)] ?? "");
          if (v) hasData = true;
          return v || "—";
        });
        return `| ${cells.join(" | ")} |`;
      });
      if (!hasData) continue;
      const headerLine = `| ${cols.map(clean).join(" | ")} |`;
      const sepLine = `| ${cols.map(() => "---").join(" | ")} |`;
      parts.push(`**${field.label}**\n\n${[headerLine, sepLine, ...bodyLines].join("\n")}`);
      continue;
    }

    const val = (values[field.id] ?? "").trim();
    if (!val) continue;

    if (field.kind === "code") {
      parts.push(`**${field.label}**\n\n\`\`\`csharp\n${val}\n\`\`\``);
    } else if (field.kind === "long_text") {
      parts.push(`**${field.label}**\n${val}`);
    } else {
      parts.push(`**${field.label}:** ${val}`);
    }
  }

  return parts.join("\n\n");
}

export function QuestionFormFields({
  questionId,
  fields,
  values,
  onChange,
}: {
  questionId: string;
  fields: QuestionField[];
  values: FieldValues;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <div className="space-y-3.5 pt-1">
      {fields.map((field) => {
        const inputId = `q-${questionId}-${field.id}`;

        if (field.kind === "table") {
          const cols = field.columns ?? [];
          const rows = field.rowLabels ?? [];
          const cellOpts = field.cellOptions ?? [];

          return (
            <div key={field.id} className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">{field.label}</Label>
              <div className="overflow-x-auto rounded-md border border-border bg-card">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-secondary/60 font-mono text-[11px]">
                      {cols.map((col, cIdx) => (
                        <th
                          key={cIdx}
                          className="whitespace-nowrap px-2.5 py-2 font-semibold text-foreground"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {rows.map((rowLabel, rIdx) => (
                      <tr key={rIdx}>
                        <td className="whitespace-nowrap bg-secondary/25 px-2.5 py-2 font-mono text-[11px] font-medium text-foreground">
                          {rowLabel}
                        </td>
                        {cols.slice(1).map((_, offset) => {
                          const cIdx = offset + 1;
                          const cellKey = tableCellKey(field.id, rIdx, cIdx);
                          const cellVal = values[cellKey] ?? "";

                          if (cellOpts.length > 0 && cellOpts.length <= 3) {
                            return (
                              <td key={cIdx} className="px-2 py-1.5">
                                <div className="inline-flex rounded-sm border border-border bg-secondary/40 p-0.5">
                                  {cellOpts.map((opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => onChange(cellKey, opt)}
                                      className={cn(
                                        "rounded-sm px-2.5 py-1 font-mono text-[11px] font-medium transition",
                                        cellVal === opt
                                          ? "bg-foreground text-background shadow-xs"
                                          : "text-muted-foreground hover:text-foreground",
                                      )}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              </td>
                            );
                          }

                          return (
                            <td key={cIdx} className="px-1.5 py-1.5">
                              <Input
                                value={cellVal}
                                onChange={(e) => onChange(cellKey, e.target.value)}
                                className="h-8 min-w-[84px] bg-background px-2 font-mono text-xs"
                                placeholder="—"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        if (field.kind === "select") {
          const opts = field.options ?? [];
          const val = values[field.id] ?? "";
          const useButtons = opts.length > 0 && opts.length <= 4 && opts.every((o) => o.length <= 28);

          return (
            <div key={field.id} className="space-y-1.5">
              <Label htmlFor={inputId} className="text-xs font-medium text-foreground">
                {field.label}
              </Label>
              {useButtons ? (
                <div className="flex flex-wrap gap-1.5">
                  {opts.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChange(field.id, opt)}
                      className={cn(
                        "rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition",
                        val === opt
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card text-foreground hover:border-foreground/50",
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <Select value={val || undefined} onValueChange={(v) => onChange(field.id, v)}>
                  <SelectTrigger id={inputId} className="bg-card text-xs">
                    <SelectValue placeholder="Selecciona una opción..." />
                  </SelectTrigger>
                  <SelectContent>
                    {opts.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          );
        }

        if (field.kind === "code") {
          const val = values[field.id] ?? "";
          return (
            <div key={field.id} className="space-y-1.5">
              <Label htmlFor={inputId} className="text-xs font-medium text-foreground">
                {field.label}
              </Label>
              <Textarea
                id={inputId}
                rows={5}
                spellCheck={false}
                value={val}
                onKeyDown={(e) => {
                  if (e.key === "Tab") {
                    e.preventDefault();
                    const el = e.currentTarget;
                    const start = el.selectionStart;
                    const end = el.selectionEnd;
                    const next = `${val.slice(0, start)}  ${val.slice(end)}`;
                    onChange(field.id, next);
                    requestAnimationFrame(() => {
                      el.selectionStart = el.selectionEnd = start + 2;
                    });
                  }
                }}
                onChange={(e) => onChange(field.id, e.target.value)}
                className="bg-card font-mono text-xs leading-relaxed"
                placeholder={field.placeholder || "// Escribe tu código C# (Tab inserta sangría)..."}
              />
            </div>
          );
        }

        if (field.kind === "long_text") {
          return (
            <div key={field.id} className="space-y-1.5">
              <Label htmlFor={inputId} className="text-xs font-medium text-foreground">
                {field.label}
              </Label>
              <Textarea
                id={inputId}
                rows={3}
                value={values[field.id] ?? ""}
                onChange={(e) => onChange(field.id, e.target.value)}
                className="bg-card text-xs leading-relaxed"
                placeholder={field.placeholder || "Escribe una respuesta breve..."}
              />
            </div>
          );
        }

        return (
          <div key={field.id} className="space-y-1.5">
            <Label htmlFor={inputId} className="text-xs font-medium text-foreground">
              {field.label}
            </Label>
            <Input
              id={inputId}
              type={field.kind === "number" ? "number" : "text"}
              value={values[field.id] ?? ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className="bg-card text-sm"
              placeholder={field.placeholder || ""}
            />
          </div>
        );
      })}
    </div>
  );
}
