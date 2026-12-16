import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Plus, ClipboardList, Paperclip, ShieldCheck, Clock, Lock } from "lucide-react";
import { useListAssignments, type ListAssignmentsParams, type ListAssignmentsStatus, type ListAssignmentsAssignmentType } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Stagger, ErrorState, EmptyState, SubjectTag, StatusPill } from "@/components/kit";
import { AssignmentFormDialog } from "@/components/forms";
import { useRole, dueLabel, fmtDate, fmtShort, getAccessStatus, TYPE_LABEL, STATUS_LABEL } from "@/lib/app";
import { cn } from "@/lib/utils";

export default function Assignments() {
  const { isTeacher } = useRole();
  const [status, setStatus] = useState("all");
  const [subject, setSubject] = useState("all");
  const [type, setType] = useState("all");
  const all = useListAssignments();
  const params: ListAssignmentsParams = {
    ...(status !== "all" ? { status: status as ListAssignmentsStatus } : {}),
    ...(subject !== "all" ? { subject } : {}),
    ...(type !== "all" ? { assignmentType: type as ListAssignmentsAssignmentType } : {}),
  };
  const { data, isLoading, isError, refetch } = useListAssignments(params);
  const subjects = useMemo(() => Array.from(new Set((all.data ?? []).map((a) => a.subject))).sort(), [all.data]);
  const filtered = status !== "all" || subject !== "all" || type !== "all";

  return (
    <div>
      <PageHeader
        eyebrow="Trabajo y notas"
        title="Evaluaciones"
        lead="Tareas, exámenes, prácticas y proyectos con su fecha, su estado y su nota."
        actions={isTeacher && <AssignmentFormDialog trigger={<Button data-testid="button-new-assignment"><Plus className="mr-2 h-4 w-4" /> Nueva evaluación</Button>} />}
      />
      <div className="mb-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="grid grid-cols-2 gap-1 rounded-xl border bg-card p-1 sm:inline-flex">
          {["all", "pendiente", "entregada", "calificada"].map((s) => (
            <button key={s} data-testid={`filter-status-${s}`} onClick={() => setStatus(s)}
              className={cn("rounded-lg px-3 py-1.5 text-sm transition", status === s ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
              {s === "all" ? "Todas" : STATUS_LABEL[s]}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:flex sm:items-center">
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger data-testid="select-filter-subject" className="w-full bg-card sm:w-44"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Todas las materias</SelectItem>{subjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger data-testid="select-filter-type" className="w-full bg-card sm:w-40"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Todos los tipos</SelectItem>{Object.entries(TYPE_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : !data?.length ? (
        <EmptyState icon={<ClipboardList className="h-6 w-6" />} title={filtered ? "Nada con esos filtros" : "Sin evaluaciones todavía"}
          text={filtered ? "Ajusta los filtros para ver más resultados." : isTeacher ? "Publica la primera tarea o examen." : "Cuando tu profesor publique una evaluación, la verás aquí."}
          action={isTeacher && !filtered ? <AssignmentFormDialog trigger={<Button data-testid="button-empty-new-assignment">Publicar evaluación</Button>} /> : undefined} />
      ) : (
        <ul className="space-y-3">
          {data.map((a, i) => {
            const access = getAccessStatus({
              isEnabled: a.isEnabled,
              availableFrom: a.availableFrom,
            });
            return (
              <Stagger key={a.id} i={i}>
                <Link
                  href={`/evaluaciones/${a.id}`}
                  data-testid={`card-assignment-${a.id}`}
                  className={cn(
                    "group grid items-center gap-4 rounded-md border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md md:grid-cols-[90px_1fr_auto]",
                    !isTeacher && !access.unlocked && "opacity-75",
                  )}
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary/70">{TYPE_LABEL[a.assignmentType]}</div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-bold group-hover:text-primary">{a.title}</h3>
                      {a.isSecureExam && (
                        <span className="inline-flex items-center gap-1 rounded-sm border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                          <ShieldCheck className="h-3 w-3" />
                          {a.timeLimitMinutes ? `${a.timeLimitMinutes} min` : "Seguro"}
                        </span>
                      )}
                      {!access.unlocked && (
                        <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          <Lock className="h-3 w-3" />
                          {access.reason === "future_date"
                            ? `Abre ${fmtShort(a.availableFrom)}`
                            : "Bloqueada"}
                        </span>
                      )}
                      {a.attachmentUrl && <Paperclip className="h-4 w-4 text-muted-foreground" />}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <SubjectTag subject={a.subject} />
                      <span>{a.dueDate ? `${fmtDate(a.dueDate)} · ${dueLabel(a.dueDate)}` : "Sin fecha límite"}</span>
                      {(a.questions?.length ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <Clock className="h-3 w-3" /> {a.questions.length} ejercicios
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 md:justify-end">
                    {a.latestSubmission?.score != null && (
                      <span className="font-mono text-2xl font-bold tabular-nums">{a.latestSubmission.score}<span className="text-sm text-muted-foreground">/{a.maxScore}</span></span>
                    )}
                    <StatusPill status={a.status} />
                  </div>
                </Link>
              </Stagger>
            );
          })}
        </ul>
      )}
    </div>
  );
}
