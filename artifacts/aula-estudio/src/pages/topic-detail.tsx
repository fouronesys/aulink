import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, ArrowUpRight, Clock, Download, FileCode2, Pencil, Trash2, Target, Lock, Unlock } from "lucide-react";
import {
  useGetTopic,
  getGetTopicQueryKey,
  useToggleTopicComplete,
  useUpdateTopic,
  useDeleteTopic,
  useListStudyPlanModules,
  useListAssignments,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { CheckBox, ErrorState, FileLink, SubjectTag, Stagger } from "@/components/kit";
import { TopicFormDialog } from "@/components/forms";
import { Confirm } from "@/components/confirm";
import { useRole, useInvalidateAll, fmtDate, getAccessStatus } from "@/lib/app";
import { exportTopicPdf } from "@/lib/pdf-export";
import NotFound from "@/pages/not-found";

function renderInlineFormatted(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-[0.88em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function splitLessonChunks(content: string): string[] {
  const lines = content.split("\n");
  const chunks: string[] = [];
  let current: string[] = [];
  let inCodeFence = false;

  const flush = () => {
    const joined = current.join("\n").trim();
    if (joined) chunks.push(joined);
    current = [];
  };

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      if (!inCodeFence) {
        flush();
        inCodeFence = true;
        current.push(line);
      } else {
        current.push(line);
        flush();
        inCodeFence = false;
      }
      continue;
    }
    if (inCodeFence) {
      current.push(line);
      continue;
    }
    if (line.trim() === "") {
      flush();
    } else {
      current.push(line);
    }
  }
  flush();
  return chunks;
}

function renderLessonBlocks(
  content: string,
  classAccessByNum?: Map<string, { unlocked: boolean; label: string }>,
) {
  const blocks = splitLessonChunks(content);
  const out: React.ReactNode[] = [];
  let skipLockedClassBody = false;

  blocks.forEach((block, i) => {
    const trimmed = block.trim();
    const nl = trimmed.indexOf("\n");
    const firstLine = nl === -1 ? trimmed : trimmed.slice(0, nl);
    const rest = nl === -1 ? "" : trimmed.slice(nl + 1).trim();

    if (firstLine.startsWith("## ")) {
      skipLockedClassBody = false;
      out.push(
        <div key={i}>
          <h2 className="mt-8 mb-3 border-b border-border pb-2 font-display text-2xl font-bold text-foreground">
            {renderInlineFormatted(firstLine.slice(3))}
          </h2>
          {rest && <p className="whitespace-pre-line">{renderInlineFormatted(rest)}</p>}
        </div>,
      );
      return;
    }

    if (firstLine.startsWith("### ")) {
      const headingText = firstLine.slice(4);
      const match = headingText.match(/Clase\s+(\d{2})/);
      const classAccess = match && classAccessByNum ? classAccessByNum.get(match[1]) : undefined;
      if (classAccess && !classAccess.unlocked) {
        skipLockedClassBody = true;
        out.push(
          <div
            key={i}
            className="mt-5 flex items-center gap-3 rounded-md border border-dashed border-border bg-secondary/40 p-4 text-xs text-muted-foreground"
          >
            <Lock className="h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold text-foreground">{headingText}</p>
              <p className="mt-0.5">{classAccess.label}. El contenido se abrirá en ese día.</p>
            </div>
          </div>,
        );
        return;
      }
      skipLockedClassBody = false;
      out.push(
        <div key={i}>
          <h3 className="mt-8 mb-2.5 border-l-2 border-accent pl-3 font-display text-lg font-bold text-foreground">
            {renderInlineFormatted(headingText)}
          </h3>
          {rest && <p className="whitespace-pre-line">{renderInlineFormatted(rest)}</p>}
        </div>,
      );
      return;
    }

    if (skipLockedClassBody) return;

    if (trimmed.startsWith("```")) {
      const codeLines = trimmed.split("\n");
      const lang = codeLines[0].replace(/^```/, "").trim();
      const body = codeLines
        .slice(1, codeLines[codeLines.length - 1]?.trim() === "```" ? -1 : undefined)
        .join("\n");
      out.push(
        <div key={i} className="my-3 overflow-hidden rounded-md border border-border bg-[#121417] text-[#f4f4f0]">
          {lang && (
            <div className="border-b border-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/60">
              Ejemplo · {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed">
            <code>{body}</code>
          </pre>
        </div>,
      );
      return;
    }

    if (trimmed.startsWith("> ")) {
      const quoteBody = trimmed
        .split("\n")
        .map((l) => l.replace(/^>\s?/, ""))
        .join("\n");
      const isWarning = quoteBody.startsWith("**Error frecuente") || quoteBody.startsWith("Error frecuente");
      out.push(
        <div
          key={i}
          className={
            isWarning
              ? "my-3 rounded-md border border-accent/35 bg-accent/[0.06] px-4 py-3 text-sm leading-relaxed text-foreground"
              : "my-3 rounded-md border border-border bg-secondary/50 px-4 py-3 text-sm leading-relaxed text-foreground"
          }
        >
          <p className="whitespace-pre-line">{renderInlineFormatted(quoteBody)}</p>
        </div>,
      );
      return;
    }

    out.push(
      <p key={i} className="my-2.5 whitespace-pre-line">
        {renderInlineFormatted(trimmed)}
      </p>,
    );
  });

  return out;
}

export default function TopicDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const { isTeacher } = useRole();
  const { toast } = useToast();
  const inv = useInvalidateAll();
  const { data: t, isLoading, isError, error, refetch } = useGetTopic(id, { query: { enabled: !!id, queryKey: getGetTopicQueryKey(id) } });
  const { data: planModules } = useListStudyPlanModules();
  const { data: allAssignments } = useListAssignments();
  const toggle = useToggleTopicComplete();
  const updateTopic = useUpdateTopic();
  const del = useDeleteTopic();
  const [optimisticDone, setOptimisticDone] = useState<boolean | null>(null);

  if (!id) return <NotFound />;
  if (isError) {
    if ((error as { status?: number } | null)?.status === 404) return <NotFound />;
    return <ErrorState onRetry={() => refetch()} />;
  }
  if (isLoading || !t)
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );

  const paragraphs = t.content.split(/\n\s*\n/).filter(Boolean);
  const access = getAccessStatus({
    isEnabled: t.isEnabled,
    availableFrom: t.availableFrom,
  });

  // Build per-class access map (Clase 01..36) from the Study Plan so future days stay hidden to the student
  const classAccessByNum = new Map<string, { unlocked: boolean; label: string }>();
  if (!isTeacher && planModules) {
    for (const mod of planModules) {
      for (const item of mod.items) {
        const m = item.title.match(/Clase\s+(\d{2})/);
        if (m) {
          classAccessByNum.set(
            m[1],
            getAccessStatus({
              isEnabled: item.isEnabled,
              availableFrom: item.targetDate,
              parentEnabled: mod.isEnabled,
            }),
          );
        }
      }
    }
  }

  const lockedClassNums = new Set<string>();
  if (!isTeacher) {
    classAccessByNum.forEach((v, k) => {
      if (!v.unlocked) lockedClassNums.add(k);
    });
  }

  const linkedAssignments = (allAssignments ?? []).filter(
    (a) =>
      a.topicId === t.id &&
      (isTeacher ||
        getAccessStatus({
          isEnabled: a.isEnabled,
          availableFrom: a.availableFrom,
        }).unlocked),
  );

  if (!isTeacher && !access.unlocked) {
    return (
      <article className="mx-auto max-w-3xl">
        <div className="mb-8">
          <Link href="/temas" data-testid="link-back-topics" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Todos los temas
          </Link>
        </div>
        <div className="rounded-md border border-border bg-card p-8 text-center" data-testid="panel-topic-locked">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-md bg-secondary text-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-accent">Contenido bloqueado</p>
          <h1 className="mt-1 font-display text-2xl font-bold">{t.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {access.label}. Solo podrás ver y completar este contenido el día asignado una vez que el profesor lo habilite.
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link href="/temas" data-testid="link-back-topics" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Todos los temas
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="button-export-topic-pdf"
            onClick={() =>
              exportTopicPdf(t, {
                includeTeacherKey: false,
                lockedClassNums: isTeacher ? undefined : lockedClassNums,
              })
            }
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> {isTeacher ? "PDF Alumno" : "Exportar PDF"}
          </Button>
          {isTeacher && t.teacherKey && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="button-export-topic-guide"
              onClick={() => exportTopicPdf(t, { includeTeacherKey: true })}
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> PDF Guía Docente
            </Button>
          )}
          {isTeacher && (
            <>
              <Button
                type="button"
                size="sm"
                variant={t.isEnabled ? "outline" : "default"}
                data-testid="button-enable-topic"
                disabled={updateTopic.isPending}
                onClick={() =>
                  updateTopic.mutate(
                    { id, data: { isEnabled: !t.isEnabled } },
                    {
                      onSuccess: () => {
                        inv();
                        toast({
                          title: !t.isEnabled ? "Tema habilitado" : "Tema bloqueado",
                        });
                      },
                    },
                  )
                }
              >
                {t.isEnabled ? (
                  <>
                    <Lock className="mr-1.5 h-3.5 w-3.5" /> Bloquear
                  </>
                ) : (
                  <>
                    <Unlock className="mr-1.5 h-3.5 w-3.5" /> Habilitar tema
                  </>
                )}
              </Button>
              <TopicFormDialog topic={t} trigger={<Button data-testid="button-edit-topic" variant="outline" size="sm"><Pencil className="mr-2 h-3.5 w-3.5" /> Editar</Button>} />
              <Confirm
                title="¿Eliminar este tema?"
                text="La lección y su material dejarán de estar disponibles. Esta acción no se puede deshacer."
                onConfirm={() =>
                  del.mutate({ id }, { onSuccess: () => { inv(); toast({ title: "Tema eliminado" }); navigate("/temas"); } })
                }
                trigger={<Button data-testid="button-delete-topic" variant="ghost" size="sm" className="text-destructive"><Trash2 className="mr-2 h-3.5 w-3.5" /> Eliminar</Button>}
              />
            </>
          )}
        </div>
      </div>

      <Stagger>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <SubjectTag subject={t.subject} />
          <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {t.readingTimeMinutes} min de lectura</span>
          <span>Actualizado el {fmtDate(t.updatedAt)}</span>
        </div>
        <h1 className="mt-4 break-words text-3xl font-medium leading-[1.08] sm:text-4xl md:text-6xl" data-testid="text-topic-title">{t.title}</h1>
        {t.summary && <p className="mt-5 font-display text-xl italic leading-relaxed text-muted-foreground">{t.summary}</p>}
      </Stagger>

      {t.objectives.length > 0 && (
        <Stagger i={1}>
          <section className="mt-10 rounded-2xl border-l-4 border-accent bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 text-xl"><Target className="h-5 w-5 text-accent" /> Al terminar podrás</h2>
            <ol className="space-y-3">
              {t.objectives.map((o, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span>{o}</span>
                </li>
              ))}
            </ol>
          </section>
        </Stagger>
      )}

      <Stagger i={2}>
        <div className="lesson-body mt-8 text-[15px] leading-[1.8] text-foreground/90" data-testid="text-topic-content">
          {paragraphs.length
            ? renderLessonBlocks(t.content, isTeacher ? undefined : classAccessByNum)
            : <p className="text-muted-foreground italic">Esta lección aún no tiene contenido escrito.</p>}
        </div>
      </Stagger>

      {isTeacher && t.teacherKey && (
        <section className="mt-8 rounded-md border border-accent/40 bg-accent/5 p-5" data-testid="panel-topic-teacher-key">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
            Clave docente (visible solo en modo Profesor)
          </p>
          <pre className="mt-2 whitespace-pre-wrap font-mono text-xs leading-relaxed text-foreground">
            {t.teacherKey}
          </pre>
        </section>
      )}

      {t.attachmentUrl && (
        <div className="mt-8">
          <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Material complementario</p>
          <FileLink url={t.attachmentUrl} name={t.attachmentName} testId="link-topic-attachment" />
        </div>
      )}

      {linkedAssignments.length > 0 && (
        <section className="mt-10 space-y-3 rounded-md border border-border bg-card p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
            Práctica digital en el aula (sin papel)
          </p>
          <div className="space-y-2.5">
            {linkedAssignments.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-secondary/30 p-3.5">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <FileCode2 className="h-4 w-4 shrink-0 text-accent" />
                    <span className="truncate">{a.title}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {(a.questions?.length ?? 0) > 0
                      ? `${a.questions.length} ejercicios interactivos · ${a.maxScore} pts`
                      : `${a.maxScore} pts`}
                  </p>
                </div>
                <Link href={`/evaluaciones/${a.id}`}>
                  <Button size="sm" data-testid={`button-open-topic-assignment-${a.id}`}>
                    Resolver ejercicios <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-12 flex items-center gap-4 rounded-md border border-border bg-card p-5">
        <CheckBox
          size="lg"
          testId="button-toggle-topic"
          checked={optimisticDone ?? t.isCompletedByStudent}
          disabled={toggle.isPending}
          onClick={() => {
            const next = !(optimisticDone ?? t.isCompletedByStudent);
            setOptimisticDone(next);
            toggle.mutate(
              { id },
              {
                onSuccess: (r) => {
                  inv();
                  toast({
                    title: r.isCompletedByStudent ? "Tema completado" : "Marcado como pendiente",
                  });
                },
                onError: () => {
                  setOptimisticDone(null);
                  toast({ title: "No se pudo actualizar el estado", variant: "destructive" });
                },
                onSettled: () => setOptimisticDone(null),
              },
            );
          }}
        />
        <div>
          <p className="font-display text-lg font-bold">
            {(optimisticDone ?? t.isCompletedByStudent) ? "Lección completada" : "¿Terminaste este tema?"}
          </p>
          <p className="text-sm text-muted-foreground">
            {isTeacher
              ? (optimisticDone ?? t.isCompletedByStudent)
                ? "Completado. Puedes desmarcarlo manualmente si necesitas repetirlo."
                : "Aún pendiente. Puedes marcarlo manualmente o esperar a que tu alumno lo complete."
              : "Marca la casilla para registrar este tema en tu progreso."}
          </p>
        </div>
      </div>
    </article>
  );
}
