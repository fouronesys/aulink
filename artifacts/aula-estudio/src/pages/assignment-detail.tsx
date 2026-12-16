import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, Pencil, Trash2, BookOpen, Send, CalendarClock, Award } from "lucide-react";
import { useGetAssignment, getGetAssignmentQueryKey, useDeleteAssignment, useCreateSubmission, type Submission } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ErrorState, FileLink, FileUploadField, StatusPill, SubjectTag, Stagger, type UploadedFile } from "@/components/kit";
import { AssignmentFormDialog, GradeForm } from "@/components/forms";
import { Confirm } from "@/components/confirm";
import { useRole, useInvalidateAll, fmtDate, fmtAgo, dueLabel, TYPE_LABEL } from "@/lib/app";
import NotFound from "@/pages/not-found";

function SubmissionCard({ s, maxScore, canGrade }: { s: Submission; maxScore: number; canGrade: boolean }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="rounded-2xl border bg-card p-5" data-testid={`card-submission-${s.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{s.studentName}</p>
          <p className="text-xs text-muted-foreground">Entregada {fmtAgo(s.submittedAt)} · {fmtDate(s.submittedAt, "d MMM yyyy, HH:mm")}</p>
        </div>
        <StatusPill status={s.status} />
      </div>
      {s.answerText && <p className="mt-4 whitespace-pre-line rounded-md border border-border bg-secondary/40 p-4 font-mono text-xs leading-relaxed">{s.answerText}</p>}
      {s.fileUrl && <div className="mt-3"><FileLink url={s.fileUrl} name={s.fileName} testId={`link-submission-file-${s.id}`} /></div>}
      {s.status === "calificada" && s.score != null && !editing && (
        <div className="mt-4 flex gap-4 rounded-xl border-l-4 border-[hsl(158_40%_34%)] bg-[hsl(158_40%_34%/.07)] p-4">
          <div className="text-center">
            <p className="font-display text-4xl leading-none" data-testid={`text-score-${s.id}`}>{s.score}</p>
            <p className="font-mono text-xs text-muted-foreground">/ {maxScore}</p>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Retroalimentación</p>
            <p className="mt-1 whitespace-pre-line text-sm">{s.feedback || "Sin comentarios."}</p>
            {canGrade && <button data-testid={`button-regrade-${s.id}`} className="mt-2 text-xs text-primary hover:underline" onClick={() => setEditing(true)}>Modificar calificación</button>}
          </div>
        </div>
      )}
      {canGrade && (s.status !== "calificada" || editing) && (
        <div className="mt-4"><GradeForm submissionId={s.id} maxScore={maxScore} initialScore={s.score} initialFeedback={s.feedback} onDone={() => setEditing(false)} /></div>
      )}
    </div>
  );
}

function SubmitForm({ assignmentId }: { assignmentId: number }) {
  const [name, setName] = useState(() => localStorage.getItem("aula-student-name") ?? "");
  const [answer, setAnswer] = useState("");
  const [file, setFile] = useState<UploadedFile>(null);
  const create = useCreateSubmission();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return void toast({ title: "Escribe tu nombre" });
    if (!answer.trim() && !file) return void toast({ title: "Entrega vacía", description: "Escribe una respuesta o adjunta un archivo." });
    localStorage.setItem("aula-student-name", name.trim());
    create.mutate(
      { id: assignmentId, data: { studentName: name.trim(), answerText: answer, fileUrl: file?.url ?? null, fileName: file?.name ?? null, fileContentType: file?.type ?? null } },
      {
        onSuccess: () => { inv(); setAnswer(""); setFile(null); toast({ title: "Entrega enviada", description: "Tu profesor la revisará pronto." }); },
        onError: () => toast({ title: "No se pudo enviar", variant: "destructive" }),
      },
    );
  };
  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border-2 border-primary/20 bg-card p-6">
      <h2 className="flex items-center gap-2 text-2xl"><Send className="h-5 w-5 text-accent" /> Tu entrega</h2>
      <div className="space-y-1.5"><Label>Nombre</Label><Input data-testid="input-student-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre completo" /></div>
      <div className="space-y-1.5"><Label>Respuesta / Código</Label><Textarea data-testid="input-answer" rows={8} className="font-mono text-[13px] leading-relaxed" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Pega tu código, enlace al repositorio o explicación técnica aquí…" /></div>
      <FileUploadField value={file} onChange={setFile} label="Archivo de la entrega (opcional)" />
      <div className="flex justify-end"><Button data-testid="button-submit-assignment" type="submit" disabled={create.isPending}>{create.isPending ? "Enviando…" : "Enviar entrega"}</Button></div>
    </form>
  );
}

export default function AssignmentDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const { isTeacher } = useRole();
  const { toast } = useToast();
  const inv = useInvalidateAll();
  const { data, isLoading, isError, error, refetch } = useGetAssignment(id, { query: { enabled: !!id, queryKey: getGetAssignmentQueryKey(id) } });
  const del = useDeleteAssignment();

  if (!id) return <NotFound />;
  if (isError) {
    if ((error as { status?: number } | null)?.status === 404) return <NotFound />;
    return <ErrorState onRetry={() => refetch()} />;
  }
  if (isLoading || !data)
    return <div className="space-y-4"><Skeleton className="h-6 w-40" /><Skeleton className="h-16 w-2/3" /><Skeleton className="h-72 rounded-2xl" /></div>;

  const a = data.assignment;
  const subs = [...data.submissions].sort((x, y) => +new Date(y.submittedAt) - +new Date(x.submittedAt));

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <Link href="/evaluaciones" data-testid="link-back-assignments" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Evaluaciones</Link>
        {isTeacher && (
          <div className="flex gap-2">
            <AssignmentFormDialog assignment={a} trigger={<Button data-testid="button-edit-assignment" variant="outline" size="sm"><Pencil className="mr-2 h-3.5 w-3.5" /> Editar</Button>} />
            <Confirm title="¿Eliminar esta evaluación?" text="Se eliminarán también todas sus entregas y calificaciones."
              onConfirm={() => del.mutate({ id }, { onSuccess: () => { inv(); toast({ title: "Evaluación eliminada" }); navigate("/evaluaciones"); } })}
              trigger={<Button data-testid="button-delete-assignment" variant="ghost" size="sm" className="text-destructive"><Trash2 className="mr-2 h-3.5 w-3.5" /> Eliminar</Button>} />
          </div>
        )}
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8">
          <Stagger>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary/70">{TYPE_LABEL[a.assignmentType]}</span>
              <SubjectTag subject={a.subject} />
              <StatusPill status={a.status} />
            </div>
            <h1 className="mt-3 text-4xl font-medium leading-[1.08] md:text-5xl" data-testid="text-assignment-title">{a.title}</h1>
          </Stagger>
          <Stagger i={1}>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-border bg-card p-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"><CalendarClock className="h-3.5 w-3.5" /> Fecha límite</p>
                <p className="mt-1.5 font-display text-lg font-bold">{a.dueDate ? fmtDate(a.dueDate) : "Sin fecha"}</p>
                <p className="mt-0.5 font-mono text-[11px] font-medium text-accent">{dueLabel(a.dueDate)}</p>
              </div>
              <div className="rounded-md border border-border bg-card p-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"><Award className="h-3.5 w-3.5" /> Puntuación máxima</p>
                <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums">{a.maxScore} pts</p>
              </div>
            </div>
          </Stagger>
          <Stagger i={2}>
            <section>
              <h2 className="mb-3 text-xl font-bold">Instrucciones</h2>
              <div className="whitespace-pre-line rounded-md border border-border bg-card p-6 text-sm leading-7">{a.description || "Sin instrucciones adicionales."}</div>
            </section>
          </Stagger>
          {(data.topicTitle || a.attachmentUrl) && (
            <div className="flex flex-wrap gap-3">
              {data.topicTitle && a.topicId && (
                <Link href={`/temas/${a.topicId}`} data-testid="link-linked-topic" className="inline-flex items-center gap-3 rounded-xl border bg-card px-4 py-3 transition hover:-translate-y-0.5 hover:border-primary/40">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-accent-foreground"><BookOpen className="h-4 w-4" /></span>
                  <span><span className="block text-xs text-muted-foreground">Tema vinculado</span><span className="text-sm font-medium">{data.topicTitle}</span></span>
                </Link>
              )}
              {a.attachmentUrl && <FileLink url={a.attachmentUrl} name={a.attachmentName} testId="link-assignment-attachment" />}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {!isTeacher && <SubmitForm assignmentId={a.id} />}
          <section>
            <h2 className="mb-3 text-2xl">{isTeacher ? "Entregas recibidas" : "Historial de entregas"}</h2>
            {subs.length === 0 ? (
              <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">{isTeacher ? "El estudiante aún no ha entregado." : "Todavía no has enviado nada."}</p>
            ) : (
              <div className="space-y-3">{subs.map((s, i) => <Stagger key={s.id} i={i}><SubmissionCard s={s} maxScore={a.maxScore} canGrade={isTeacher} /></Stagger>)}</div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
