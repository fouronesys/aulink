import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  BookOpen,
  CalendarClock,
  Award,
  ShieldCheck,
  Clock,
  Lock,
  Unlock,
  KeyRound,
  ChevronDown,
  Download,
} from "lucide-react";
import {
  useGetAssignment,
  getGetAssignmentQueryKey,
  useUpdateAssignment,
  useDeleteAssignment,
  type Assignment,
  type AssignmentQuestion,
  type Submission,
} from "@workspace/api-client-react";
import { exportAssignmentBlankPdf, exportSubmissionPdf } from "@/lib/pdf-export";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ErrorState, FileLink, StatusPill, SubjectTag, Stagger } from "@/components/kit";
import { AssignmentFormDialog, GradeForm } from "@/components/forms";
import { Confirm } from "@/components/confirm";
import {
  InteractiveSubmissionArea,
  IntegrityReport,
  StructuredAnswersView,
} from "@/components/secure-exam";
import { useRole, useInvalidateAll, fmtDate, fmtAgo, dueLabel, getAccessStatus, TYPE_LABEL } from "@/lib/app";
import { cn } from "@/lib/utils";
import NotFound from "@/pages/not-found";

function SubmissionCard({
  s,
  assignment,
  maxScore,
  canGrade,
  questions,
}: {
  s: Submission;
  assignment: Assignment;
  maxScore: number;
  canGrade: boolean;
  questions: AssignmentQuestion[];
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="space-y-4 rounded-md border border-border bg-card p-5" data-testid={`card-submission-${s.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{s.studentName}</p>
          <p className="text-xs text-muted-foreground">
            Entregada {fmtAgo(s.submittedAt)} · {fmtDate(s.submittedAt, "d MMM yyyy, HH:mm")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid={`button-export-submission-${s.id}`}
            onClick={() => exportSubmissionPdf(assignment, s, { isTeacher: canGrade })}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> PDF
          </Button>
          <StatusPill status={s.status} />
        </div>
      </div>

      {canGrade && <IntegrityReport submission={s} />}

      <StructuredAnswersView
        questions={questions}
        answers={s.answers}
        answerText={s.answerText}
        isTeacher={canGrade}
      />

      {s.fileUrl && (
        <div>
          <FileLink url={s.fileUrl} name={s.fileName} testId={`link-submission-file-${s.id}`} />
        </div>
      )}

      {s.status === "calificada" && s.score != null && !editing && (
        <div className="flex gap-4 rounded-md border-l-4 border-[hsl(158_40%_34%)] bg-[hsl(158_40%_34%/.07)] p-4">
          <div className="text-center">
            <p className="font-mono text-3xl font-bold leading-none tabular-nums" data-testid={`text-score-${s.id}`}>
              {s.score}
            </p>
            <p className="font-mono text-xs text-muted-foreground">/ {maxScore}</p>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Retroalimentación</p>
            <p className="mt-1 whitespace-pre-line text-sm">{s.feedback || "Sin comentarios."}</p>
            {canGrade && (
              <button
                data-testid={`button-regrade-${s.id}`}
                className="mt-2 text-xs text-primary hover:underline"
                onClick={() => setEditing(true)}
              >
                Modificar calificación
              </button>
            )}
          </div>
        </div>
      )}

      {canGrade && (s.status !== "calificada" || editing) && (
        <GradeForm
          submissionId={s.id}
          maxScore={maxScore}
          initialScore={s.score}
          initialFeedback={s.feedback}
          onDone={() => setEditing(false)}
        />
      )}
    </div>
  );
}

export default function AssignmentDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const { isTeacher, setRole } = useRole();
  const { toast } = useToast();
  const inv = useInvalidateAll();
  const [showKey, setShowKey] = useState(false);

  const { data, isLoading, isError, error, refetch } = useGetAssignment(id, {
    query: { enabled: !!id, queryKey: getGetAssignmentQueryKey(id) },
  });
  const updateAssignment = useUpdateAssignment();
  const del = useDeleteAssignment();

  if (!id) return <NotFound />;
  if (isError) {
    if ((error as { status?: number } | null)?.status === 404) return <NotFound />;
    return <ErrorState onRetry={() => refetch()} />;
  }
  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-16 w-2/3" />
        <Skeleton className="h-72 rounded-md" />
      </div>
    );
  }

  const a = data.assignment;
  const subs = [...data.submissions].sort((x, y) => +new Date(y.submittedAt) - +new Date(x.submittedAt));
  const hasTeacherKey =
    Boolean(a.teacherNotes) || (a.questions ?? []).some((q) => Boolean(q.teacherKey));
  const access = getAccessStatus({
    isEnabled: a.isEnabled,
    availableFrom: a.availableFrom,
  });

  if (!isTeacher && !access.unlocked) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <Link
            href="/evaluaciones"
            data-testid="link-back-assignments"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Evaluaciones
          </Link>
        </div>
        <div className="rounded-md border border-border bg-card p-8 text-center" data-testid="panel-assignment-locked">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-md bg-secondary text-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-accent">Evaluación bloqueada</p>
          <h1 className="mt-1 font-display text-2xl font-bold">{a.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {access.label}. Los ejercicios y el envío se abrirán únicamente en su fecha correspondiente una vez habilitada por el profesor.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/evaluaciones"
          data-testid="link-back-assignments"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Evaluaciones
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="button-export-assignment-blank"
            onClick={() => exportAssignmentBlankPdf(a, { includeTeacherKey: false })}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> PDF para llenar
          </Button>
          {isTeacher && hasTeacherKey && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="button-export-assignment-key"
              onClick={() => exportAssignmentBlankPdf(a, { includeTeacherKey: true })}
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> PDF con clave
            </Button>
          )}
          {isTeacher && (
            <>
              <Button
                type="button"
                size="sm"
                variant={a.isEnabled ? "outline" : "default"}
                data-testid="button-enable-assignment"
                disabled={updateAssignment.isPending}
                onClick={() =>
                  updateAssignment.mutate(
                  { id, data: { isEnabled: !a.isEnabled } },
                  {
                    onSuccess: () => {
                      inv();
                      toast({
                        title: !a.isEnabled ? "Evaluación habilitada" : "Evaluación bloqueada",
                      });
                    },
                  },
                )
              }
            >
              {a.isEnabled ? (
                <>
                  <Lock className="mr-1.5 h-3.5 w-3.5" /> Bloquear
                </>
              ) : (
                <>
                  <Unlock className="mr-1.5 h-3.5 w-3.5" /> Habilitar
                </>
              )}
            </Button>
            <AssignmentFormDialog
              assignment={a}
              trigger={
                <Button data-testid="button-edit-assignment" variant="outline" size="sm">
                  <Pencil className="mr-2 h-3.5 w-3.5" /> Editar
                </Button>
              }
            />
            <Confirm
              title="¿Eliminar esta evaluación?"
              text="Se eliminarán también todas sus entregas y calificaciones."
              onConfirm={() =>
                del.mutate(
                  { id },
                  {
                    onSuccess: () => {
                      inv();
                      toast({ title: "Evaluación eliminada" });
                      navigate("/evaluaciones");
                    },
                  },
                )
              }
              trigger={
                <Button data-testid="button-delete-assignment" variant="ghost" size="sm" className="text-destructive">
                  <Trash2 className="mr-2 h-3.5 w-3.5" /> Eliminar
                </Button>
              }
            />
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0 space-y-6">
          <Stagger>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary/70">
                {TYPE_LABEL[a.assignmentType]}
              </span>
              <SubjectTag subject={a.subject} />
              <StatusPill status={a.status} />
              {a.isSecureExam && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  <ShieldCheck className="h-3 w-3" /> Modo seguro
                </span>
              )}
            </div>
            <h1 className="mt-3 break-words text-3xl font-bold leading-[1.08] sm:text-4xl md:text-5xl" data-testid="text-assignment-title">
              {a.title}
            </h1>
          </Stagger>

          <Stagger i={1}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-border bg-card p-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <CalendarClock className="h-3.5 w-3.5" /> Fecha límite
                </p>
                <p className="mt-1.5 font-display text-lg font-bold">
                  {a.dueDate ? fmtDate(a.dueDate) : "Sin fecha"}
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-medium text-accent">
                  {dueLabel(a.dueDate)}
                </p>
              </div>
              <div className="rounded-md border border-border bg-card p-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <Award className="h-3.5 w-3.5" /> Puntuación máxima
                </p>
                <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums">{a.maxScore} pts</p>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {(a.questions?.length ?? 0) > 0
                    ? `${a.questions.length} ejercicios`
                    : "Entrega libre"}
                </p>
              </div>
              {a.isSecureExam && (
                <div className="col-span-2 rounded-md border border-accent/40 bg-accent/5 p-4 sm:col-span-1">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                    <Clock className="h-3.5 w-3.5" /> Reglas de examen
                  </p>
                  <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums">
                    {a.timeLimitMinutes ? `${a.timeLimitMinutes} min` : "Sin reloj"}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                    <Lock className="h-3 w-3" /> {a.maxAttempts === 1 ? "Intento único" : "Varios intentos"}
                  </p>
                </div>
              )}
            </div>
          </Stagger>

          <Stagger i={2}>
            <section>
              <h2 className="mb-3 text-xl font-bold">Instrucciones</h2>
              <div className="whitespace-pre-line rounded-md border border-border bg-card p-5 text-sm leading-7">
                {a.description || "Sin instrucciones adicionales."}
              </div>
            </section>
          </Stagger>

          {isTeacher && (a.questions?.length ?? 0) > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xl font-bold">Vista previa de ejercicios ({a.questions.length})</h2>
              <div className="space-y-2">
                {a.questions.map((q, idx) => (
                  <div key={q.id} className="rounded-md border border-border bg-card p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{q.title || `Ejercicio ${idx + 1}`}</p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {q.inputType === "code" ? "Código C#" : "Texto"} · {q.points} pts
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                      {q.prompt}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {isTeacher && hasTeacherKey && (
            <section className="overflow-hidden rounded-md border border-border bg-card">
              <button
                type="button"
                data-testid="button-toggle-teacher-key"
                onClick={() => setShowKey((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-secondary/40"
              >
                <span className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  <KeyRound className="h-4 w-4" /> Clave docente / solucionario (solo profesor)
                </span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", showKey && "rotate-180")} />
              </button>
              {showKey && (
                <div className="space-y-3 border-t border-border bg-secondary/20 p-4 text-xs">
                  {a.teacherNotes && (
                    <pre className="whitespace-pre-wrap font-mono leading-relaxed text-foreground">
                      {a.teacherNotes}
                    </pre>
                  )}
                  {(a.questions ?? [])
                    .filter((q) => q.teacherKey)
                    .map((q) => (
                      <div key={q.id} className="rounded-sm border border-border bg-card p-3">
                        <p className="font-semibold text-foreground">{q.title}</p>
                        <p className="mt-1 whitespace-pre-line font-mono text-muted-foreground">{q.teacherKey}</p>
                      </div>
                    ))}
                </div>
              )}
            </section>
          )}

          {(data.topicTitle || a.attachmentUrl) && (
            <div className="flex flex-wrap gap-3">
              {data.topicTitle && a.topicId && (
                <Link
                  href={`/temas/${a.topicId}`}
                  data-testid="link-linked-topic"
                  className="inline-flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3 transition hover:border-primary/40"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-sm bg-accent text-accent-foreground">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Tema vinculado
                    </span>
                    <span className="text-sm font-medium">{data.topicTitle}</span>
                  </span>
                </Link>
              )}
              {a.attachmentUrl && (
                <FileLink url={a.attachmentUrl} name={a.attachmentName} testId="link-assignment-attachment" />
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {!isTeacher ? (
            <InteractiveSubmissionArea
              assignment={a}
              existingSubmissionsCount={subs.length}
            />
          ) : (
            <div className="rounded-md border border-dashed border-border bg-secondary/20 p-4 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">Vista de Profesor activa</p>
              <p className="mt-1">
                Para probar cómo el alumno responde los ejercicios o inicia el examen seguro, cambia a la perspectiva Alumno.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setRole("estudiante")}
              >
                Probar como Alumno
              </Button>
            </div>
          )}

          <section>
            <h2 className="mb-3 text-2xl font-bold">
              {isTeacher ? "Entregas recibidas" : "Historial de entregas"}
            </h2>
            {subs.length === 0 ? (
              <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                {isTeacher ? "El estudiante aún no ha entregado." : "Todavía no has enviado nada."}
              </p>
            ) : (
              <div className="space-y-3">
                {subs.map((s, i) => (
                  <Stagger key={s.id} i={i}>
                    <SubmissionCard
                      s={s}
                      assignment={a}
                      maxScore={a.maxScore}
                      canGrade={isTeacher}
                      questions={a.questions ?? []}
                    />
                  </Stagger>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
