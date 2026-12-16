import { useState } from "react";
import { Link } from "wouter";
import { Inbox, ArrowUpRight, ChevronDown, Download } from "lucide-react";
import { useListSubmissions, type ListSubmissionsStatus, type SubmissionWithAssignment } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader, Stagger, ErrorState, EmptyState, SubjectTag, StatusPill, FileLink } from "@/components/kit";
import { GradeForm } from "@/components/forms";
import { IntegrityReport, StructuredAnswersView } from "@/components/secure-exam";
import { exportSubmissionPdf } from "@/lib/pdf-export";
import { useRole, fmtAgo } from "@/lib/app";
import { cn } from "@/lib/utils";

function Row({ s }: { s: SubmissionWithAssignment }) {
  const [open, setOpen] = useState(s.status === "entregada");
  return (
    <div className="overflow-hidden rounded-2xl border bg-card" data-testid={`card-review-${s.id}`}>
      <button data-testid={`button-expand-${s.id}`} onClick={() => setOpen(!open)} className="flex w-full flex-wrap items-center gap-3 p-4 text-left transition hover:bg-background/50 sm:flex-nowrap sm:gap-4 sm:p-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><p className="text-base font-medium sm:text-lg">{s.assignmentTitle}</p><SubjectTag subject={s.assignmentSubject} /></div>
          <p className="text-xs text-muted-foreground">{s.studentName} · {fmtAgo(s.submittedAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          {s.score != null && <span className="font-display text-xl sm:text-2xl">{s.score}<span className="text-sm text-muted-foreground">/{s.assignmentMaxScore}</span></span>}
          <StatusPill status={s.status} />
          <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
        </div>
      </button>
      {open && (
        <div className="grid gap-5 border-t p-5 md:grid-cols-2">
          <div className="space-y-3">
            <IntegrityReport submission={s} />
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Respuesta del estudiante</p>
            <StructuredAnswersView answers={s.answers} answerText={s.answerText} isTeacher />
            {s.fileUrl && <FileLink url={s.fileUrl} name={s.fileName} testId={`link-review-file-${s.id}`} />}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  exportSubmissionPdf(
                    {
                      title: s.assignmentTitle,
                      subject: s.assignmentSubject,
                      assignmentType: "tarea",
                      maxScore: s.assignmentMaxScore,
                      isSecureExam: false,
                    },
                    s,
                    { isTeacher: true },
                  )
                }
              >
                <Download className="mr-1.5 h-3.5 w-3.5" /> Exportar entrega PDF
              </Button>
              <Link href={`/evaluaciones/${s.assignmentId}`} data-testid={`link-review-assignment-${s.id}`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">Ver evaluación y clave docente <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <GradeForm submissionId={s.id} maxScore={s.assignmentMaxScore} initialScore={s.score} initialFeedback={s.feedback} />
        </div>
      )}
    </div>
  );
}

export default function Review() {
  const { isTeacher, setRole } = useRole();
  const [status, setStatus] = useState<"all" | ListSubmissionsStatus>("entregada");
  const { data, isLoading, isError, refetch } = useListSubmissions(status === "all" ? undefined : { status });

  if (!isTeacher)
    return (
      <EmptyState icon={<Inbox className="h-6 w-6" />} title="Zona del profesor" text="La bandeja de corrección solo está disponible en modo profesor."
        action={<button data-testid="button-switch-teacher" onClick={() => setRole("profesor")} className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">Cambiar a profesor</button>} />
    );

  return (
    <div>
      <PageHeader eyebrow="Bandeja de corrección" title="Evaluar entregas" lead="Lee, puntúa y deja una devolución que ayude a dar el siguiente paso." />
      <div className="mb-6 flex flex-wrap gap-1 rounded-xl border bg-card p-1 sm:inline-flex">
        {([["entregada", "Pendientes de calificar"], ["calificada", "Calificadas"], ["all", "Todas"]] as const).map(([k, l]) => (
          <button key={k} data-testid={`filter-review-${k}`} onClick={() => setStatus(k)} className={cn("rounded-lg px-3 py-1.5 text-sm transition", status === k ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{l}</button>
        ))}
      </div>
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : !data?.length ? (
        <EmptyState icon={<Inbox className="h-6 w-6" />} title={status === "entregada" ? "Todo corregido" : "Sin entregas"} text={status === "entregada" ? "No queda nada por calificar. Buen trabajo." : "No hay entregas en esta vista."} />
      ) : (
        <div className="space-y-3">{data.map((s, i) => <Stagger key={s.id} i={i}><Row s={s} /></Stagger>)}</div>
      )}
    </div>
  );
}
