import { Link } from "wouter";
import {
  ArrowUpRight,
  Terminal,
  FileCode2,
  FileCheck2,
  GraduationCap,
  GitBranch,
  PenLine,
  CalendarClock,
  Inbox,
} from "lucide-react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PageHeader,
  Ring,
  Stagger,
  ErrorState,
  SubjectTag,
  EmptyState,
} from "@/components/kit";
import { useRole, dueLabel, fmtAgo, fmtDate, TYPE_LABEL } from "@/lib/app";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const KIND_ICON = {
  topic: Terminal,
  assignment: FileCode2,
  submission: PenLine,
  grade: GraduationCap,
  study_plan: GitBranch,
};

export default function Dashboard() {
  const { data, isLoading, isError, refetch } = useGetDashboardSummary();
  const { isTeacher } = useRole();
  const today = format(new Date(), "EEEE d 'de' MMMM", { locale: es });

  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (isLoading || !data)
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-2/3 rounded-md" />
        <Skeleton className="h-52 rounded-md" />
        <div className="grid gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-md" />
          ))}
        </div>
      </div>
    );

  const topicPct = data.totalTopics
    ? (data.completedTopics / data.totalTopics) * 100
    : 0;
  const stats = [
    {
      code: "01",
      label: "Temas completados",
      value: `${data.completedTopics}`,
      sub: `de ${data.totalTopics} en temario`,
      pct: topicPct,
    },
    {
      code: "02",
      label: "Pendientes",
      value: `${data.pendingAssignments}`,
      sub: "por entregar",
    },
    {
      code: "03",
      label: "Entregadas",
      value: `${data.submittedAssignments}`,
      sub: "en revisión",
    },
    {
      code: "04",
      label: "Calificadas",
      value: `${data.gradedAssignments}`,
      sub: `de ${data.totalAssignments} totales`,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={`Aulink · ${today}`}
        title={isTeacher ? "Estado del curso" : "Tu progreso en Aulink"}
        lead={
          isTeacher
            ? "Seguimiento técnico del plan de estudio, entregas por revisar y actividad reciente."
            : "Avance del temario, próximas prácticas de código y retroalimentación recibida."
        }
      />

      <Stagger>
        <section className="swiss-hero-grid relative overflow-hidden rounded-md border border-[#23262A] bg-[#111315] p-5 text-white sm:p-6 md:p-8">
          <div className="relative grid items-center justify-items-center gap-6 text-center md:grid-cols-[auto_1fr_auto] md:justify-items-start md:gap-8 md:text-left">
            <Ring value={data.studyPlanProgress} size={136} label="del plan" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                Ruta de estudio · Programación
              </p>
              <p className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight md:text-3xl">
                {data.completedPlanItems} de {data.totalPlanItems} hitos completados
              </p>
              <Link
                href="/plan"
                data-testid="link-dashboard-plan"
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent transition hover:underline"
              >
                Abrir plan de estudio <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="rounded-md border border-white/15 bg-white/[0.03] px-6 py-4 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                Promedio
              </p>
              <p
                data-testid="text-average-score"
                className="mt-1 font-mono text-4xl font-semibold tabular-nums text-white"
              >
                {data.averageScore != null ? data.averageScore.toFixed(1) : "—"}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-white/50">
                {data.averageScore != null ? "sobre 100 pts" : "sin calificar"}
              </p>
            </div>
          </div>
        </section>
      </Stagger>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s, i) => (
          <Stagger key={s.label} i={i + 1}>
            <div className="h-full rounded-md border border-border bg-card p-4 transition hover:border-foreground/40">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {s.label}
                </p>
                <span className="font-mono text-[10px] text-muted-foreground/60">
                  {s.code}
                </span>
              </div>
              <p
                className="mt-2 font-mono text-3xl font-semibold tabular-nums"
                data-testid={`stat-${i}`}
              >
                {s.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{s.sub}</p>
              {s.pct != null && (
                <div className="mt-3 h-1 overflow-hidden bg-muted">
                  <div className="h-full bg-accent" style={{ width: `${s.pct}%` }} />
                </div>
              )}
            </div>
          </Stagger>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-8">
          <section className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-2.5">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <CalendarClock className="h-4 w-4 shrink-0 text-accent" /> Próximas entregas
              </h2>
              <Link
                href="/evaluaciones"
                className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
              >
                Ver todas
              </Link>
            </div>
            {data.upcomingAssignments.length === 0 ? (
              <EmptyState
                title="Sin entregas pendientes"
                text="No hay evaluaciones activas por entregar en este momento."
              />
            ) : (
              <ul className="space-y-2">
                {data.upcomingAssignments.map((a, i) => (
                  <Stagger key={a.id} i={i}>
                    <Link
                      href={`/evaluaciones/${a.id}`}
                      data-testid={`link-upcoming-${a.id}`}
                      className="group flex min-w-0 items-start gap-3 rounded-md border border-border bg-card p-3.5 transition hover:border-foreground sm:items-center sm:gap-4"
                    >
                      <div className="w-12 shrink-0 rounded-sm border border-border bg-secondary/70 py-1.5 text-center">
                        <div className="font-mono text-base font-semibold leading-none">
                          {a.dueDate ? fmtDate(a.dueDate, "d") : "—"}
                        </div>
                        <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                          {a.dueDate ? fmtDate(a.dueDate, "MMM") : ""}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold leading-snug group-hover:text-accent sm:truncate">
                          {a.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {TYPE_LABEL[a.assignmentType]} · {dueLabel(a.dueDate)}
                        </p>
                        <div className="mt-1.5 sm:hidden">
                          <SubjectTag subject={a.subject} />
                        </div>
                      </div>
                      <div className="hidden shrink-0 sm:block">
                        <SubjectTag subject={a.subject} />
                      </div>
                    </Link>
                  </Stagger>
                ))}
              </ul>
            )}
          </section>

          {isTeacher && (
            <section>
              <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Inbox className="h-4 w-4 text-accent" /> Entregas por evaluar
                </h2>
                <Link
                  href="/revision"
                  data-testid="link-go-review"
                  className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-accent hover:underline"
                >
                  Bandeja <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {data.pendingReviewSubmissions.length === 0 ? (
                <EmptyState
                  icon={<FileCheck2 className="h-5 w-5 text-[#168053]" />}
                  title="Bandeja al día"
                  text="Todas las entregas recibidas ya han sido evaluadas."
                />
              ) : (
                <ul className="space-y-2">
                  {data.pendingReviewSubmissions.map((s, i) => (
                    <Stagger key={s.id} i={i}>
                      <Link
                        href={`/evaluaciones/${s.assignmentId}`}
                        data-testid={`link-review-${s.id}`}
                        className="flex items-center justify-between gap-3 rounded-md border border-accent/40 bg-accent/[0.04] p-3.5 transition hover:border-accent"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {s.assignmentTitle}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            {s.studentName} · {fmtAgo(s.submittedAt)}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-sm bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                          / {s.assignmentMaxScore}
                        </span>
                      </Link>
                    </Stagger>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <section className="min-w-0">
          <div className="mb-4 border-b border-border pb-2.5">
            <h2 className="text-lg font-bold">Registro de actividad</h2>
          </div>
          {data.recentActivity.length === 0 ? (
            <EmptyState
              title="Sin actividad registrada"
              text="Aquí aparecerán los temas publicados, entregas y calificaciones."
            />
          ) : (
            <ol className="relative ml-2.5 space-y-1 border-l border-border pl-5">
              {data.recentActivity.map((a, i) => {
                const Icon = KIND_ICON[a.kind] ?? Terminal;
                return (
                  <Stagger key={a.id} i={i}>
                    <li className="relative min-w-0">
                      <span className="absolute -left-[30px] top-3 grid h-5 w-5 place-items-center rounded-sm border border-border bg-card text-foreground">
                        <Icon className="h-3 w-3 text-accent" />
                      </span>
                      <Link
                        href={a.linkPath}
                        data-testid={`link-activity-${a.id}`}
                        className="block min-w-0 rounded-md p-2.5 transition hover:bg-card"
                      >
                        <p className="break-words text-sm font-medium leading-snug">{a.title}</p>
                        <p className="mt-0.5 break-words font-mono text-[11px] text-muted-foreground">
                          {a.subtitle} · {fmtAgo(a.timestamp)}
                        </p>
                      </Link>
                    </li>
                  </Stagger>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
