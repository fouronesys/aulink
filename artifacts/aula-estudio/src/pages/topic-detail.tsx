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
        <div className="lesson-body mt-10 font-serif text-[1.15rem] leading-[1.85] text-foreground/90" data-testid="text-topic-content">
          {paragraphs.length ? paragraphs.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>) : <p className="text-muted-foreground italic">Esta lección aún no tiene contenido escrito.</p>}
        </div>
      </Stagger>

      {t.attachmentUrl && (
        <div className="mt-8">
          <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Material complementario</p>
          <FileLink url={t.attachmentUrl} name={t.attachmentName} testId="link-topic-attachment" />
        </div>
      )}

      <div className="mt-14 flex items-center gap-4 rounded-2xl border bg-card p-6">
        <CheckBox
          size="lg"
          testId="button-toggle-topic"
          checked={t.isCompletedByStudent}
          disabled={toggle.isPending || isTeacher}
          onClick={() =>
            toggle.mutate({ id }, {
              onSuccess: (r) => { inv(); toast({ title: r.isCompletedByStudent ? "Tema dominado" : "Marcado como pendiente" }); },
            })
          }
        />
        <div>
          <p className="font-display text-xl">{t.isCompletedByStudent ? "Lección completada" : "¿Terminaste la lectura?"}</p>
          <p className="text-sm text-muted-foreground">
            {isTeacher ? (t.isCompletedByStudent ? "Tu estudiante ya marcó este tema como completado." : "Tu estudiante aún no ha completado este tema.") : "Márcala para que cuente en tu progreso."}
          </p>
        </div>
      </div>
    </article>
  );
}
