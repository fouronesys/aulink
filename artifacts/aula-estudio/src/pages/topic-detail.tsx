import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, Clock, Pencil, Trash2, Target } from "lucide-react";
import { useGetTopic, getGetTopicQueryKey, useToggleTopicComplete, useDeleteTopic } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { CheckBox, ErrorState, FileLink, SubjectTag, Stagger } from "@/components/kit";
import { TopicFormDialog } from "@/components/forms";
import { Confirm } from "@/components/confirm";
import { useRole, useInvalidateAll, fmtDate } from "@/lib/app";
import NotFound from "@/pages/not-found";

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code
        key={idx}
        className="rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-[0.88em] text-foreground"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

function renderLessonBlocks(content: string) {
  const blocks = content.split(/\n\s*\n/).filter(Boolean);
  return blocks.map((block, i) => {
    const trimmed = block.trim();
    const nl = trimmed.indexOf("\n");
    const firstLine = nl === -1 ? trimmed : trimmed.slice(0, nl);
    const rest = nl === -1 ? "" : trimmed.slice(nl + 1).trim();

    if (firstLine.startsWith("### ")) {
      return (
        <div key={i}>
          <h3 className="mt-6 mb-2 font-display text-lg font-bold text-foreground">
            {renderInlineCode(firstLine.slice(4))}
          </h3>
          {rest && <p className="whitespace-pre-line">{renderInlineCode(rest)}</p>}
        </div>
      );
    }
    if (firstLine.startsWith("## ")) {
      return (
        <div key={i}>
          <h2 className="mt-8 mb-3 border-b border-border pb-2 font-display text-2xl font-bold text-foreground">
            {renderInlineCode(firstLine.slice(3))}
          </h2>
          {rest && <p className="whitespace-pre-line">{renderInlineCode(rest)}</p>}
        </div>
      );
    }
    return (
      <p key={i} className="whitespace-pre-line">
        {renderInlineCode(trimmed)}
      </p>
    );
  });
}

export default function TopicDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const { isTeacher } = useRole();
  const { toast } = useToast();
  const inv = useInvalidateAll();
  const { data: t, isLoading, isError, error, refetch } = useGetTopic(id, { query: { enabled: !!id, queryKey: getGetTopicQueryKey(id) } });
  const toggle = useToggleTopicComplete();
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

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/temas" data-testid="link-back-topics" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Todos los temas
        </Link>
        {isTeacher && (
          <div className="flex gap-2">
            <TopicFormDialog topic={t} trigger={<Button data-testid="button-edit-topic" variant="outline" size="sm"><Pencil className="mr-2 h-3.5 w-3.5" /> Editar</Button>} />
            <Confirm
              title="¿Eliminar este tema?"
              text="La lección y su material dejarán de estar disponibles. Esta acción no se puede deshacer."
              onConfirm={() =>
                del.mutate({ id }, { onSuccess: () => { inv(); toast({ title: "Tema eliminado" }); navigate("/temas"); } })
              }
              trigger={<Button data-testid="button-delete-topic" variant="ghost" size="sm" className="text-destructive"><Trash2 className="mr-2 h-3.5 w-3.5" /> Eliminar</Button>}
            />
          </div>
        )}
      </div>

      <Stagger>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <SubjectTag subject={t.subject} />
          <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {t.readingTimeMinutes} min de lectura</span>
          <span>Actualizado el {fmtDate(t.updatedAt)}</span>
        </div>
        <h1 className="mt-4 text-4xl font-medium leading-[1.08] md:text-6xl" data-testid="text-topic-title">{t.title}</h1>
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
          {paragraphs.length ? renderLessonBlocks(t.content) : <p className="text-muted-foreground italic">Esta lección aún no tiene contenido escrito.</p>}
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
