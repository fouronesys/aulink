import { Link } from "wouter";
import { ArrowUpRight, BookOpen, ClipboardCheck, FileCheck2, GraduationCap, Map, PenLine, CalendarClock, Inbox } from "lucide-react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader, Ring, Stagger, ErrorState, SubjectTag, EmptyState } from "@/components/kit";
import { useRole, dueLabel, fmtAgo, fmtDate, TYPE_LABEL } from "@/lib/app";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const KIND_ICON = { topic: BookOpen, assignment: ClipboardCheck, submission: PenLine, grade: GraduationCap, study_plan: Map };

export default function Dashboard() {
  const { data, isLoading, isError, refetch } = useGetDashboardSummary();
  const { isTeacher } = useRole();
  const today = format(new Date(), "EEEE d 'de' MMMM", { locale: es });

  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (isLoading || !data)
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-2/3" />
        <Skeleton className="h-64 rounded-3xl" />
        <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
      </div>
    );

  const topicPct = data.totalTopics ? (data.completedTopics / data.totalTopics) * 100 : 0;
  const stats = [
    { label: "Temas leídos", value: `${data.completedTopics}`, sub: `de ${data.totalTopics}`, pct: topicPct },
    { label: "Pendientes", value: `${data.pendingAssignments}`, sub: "por entregar" },
    { label: "Entregadas", value: `${data.submittedAssignments}`, sub: "esperando nota" },
    { label: "Calificadas", value: `${data.gradedAssignments}`, sub: `de ${data.totalAssignments}` },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={today}
        title={isTeacher ? "Así va tu estudiante" : "Tu mesa de estudio"}
        lead={isTeacher ? "Revisa el avance, lo que falta por calificar y lo que viene esta semana." : "Lo que has avanzado, lo que viene y lo que te han devuelto corregido."}
      />

      <Stagger>
        <section className="relative overflow-hidden rounded-3xl bg-primary p-7 text-primary-foreground md:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr_auto]">
            <Ring value={data.studyPlanProgress} size={150} label="del plan" />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary-foreground/60">Plan de estudio</p>
              <p className="mt-2 font-display text-3xl leading-tight md:text-4xl">
                {data.completedPlanItems} de {data.totalPlanItems} pasos completados
              </p>
              <Link href="/plan" data-testid="link-dashboard-plan" className="mt-4 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                Ver hoja de ruta <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 px-6 py-5 text-center">
              <p className="text-[11px] uppercase tracking-[0.2em] text-primary-foreground/60">Nota media</p>
              <p data-testid="text-average-score" className="mt-1 font-display text-5xl">
                {data.averageScore != null ? data.averageScore.toFixed(1) : "—"}
              </p>
              <p className="text-xs text-primary-foreground/60">{data.averageScore != null ? "sobre las calificadas" : "aún sin notas"}</p>
            </div>
          </div>
        </section>
      </Stagger>

      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <Stagger key={s.label} i={i + 1}>
            <div className="h-full rounded-2xl border bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
              <p className="mt-2 font-display text-4xl" data-testid={`stat-${i}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
              {s.pct != null && (
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${s.pct}%` }} />
                </div>
              )}
            </div>
          </Stagger>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-2xl"><CalendarClock className="h-5 w-5 text-accent" /> Próximas entregas</h2>
            {data.upcomingAssignments.length === 0 ? (
              <EmptyState title="Nada en el horizonte" text="No hay evaluaciones con fecha próxima. Buen momento para repasar." />
            ) : (
              <ul className="space-y-2">
                {data.upcomingAssignments.map((a, i) => (
                  <Stagger key={a.id} i={i}>
                    <Link href={`/evaluaciones/${a.id}`} data-testid={`link-upcoming-${a.id}`} className="group flex items-center gap-4 rounded-xl border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm">
                      <div className="w-14 shrink-0 rounded-lg bg-secondary py-1.5 text-center">
                        <div className="font-display text-xl leading-none">{a.dueDate ? fmtDate(a.dueDate, "d") : "—"}</div>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.dueDate ? fmtDate(a.dueDate, "MMM") : ""}</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium group-hover:text-primary">{a.title}</p>
                        <p className="text-xs text-muted-foreground">{TYPE_LABEL[a.assignmentType]} · {dueLabel(a.dueDate)}</p>
                      </div>
                      <SubjectTag subject={a.subject} />
                    </Link>
                  </Stagger>
                ))}
              </ul>
            )}
          </section>

          {isTeacher && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-2xl"><Inbox className="h-5 w-5 text-accent" /> Por calificar</h2>
              {data.pendingReviewSubmissions.length === 0 ? (
                <EmptyState icon={<FileCheck2 className="h-6 w-6" />} title="Bandeja al día" text="No hay entregas esperando tu corrección." />
              ) : (
                <ul className="space-y-2">
                  {data.pendingReviewSubmissions.map((s, i) => (
                    <Stagger key={s.id} i={i}>
                      <Link href={`/evaluaciones/${s.assignmentId}`} data-testid={`link-review-${s.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent/10 p-4 transition hover:bg-accent/20">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{s.assignmentTitle}</p>
                          <p className="text-xs text-muted-foreground">{s.studentName} · entregó {fmtAgo(s.submittedAt)}</p>
                        </div>
                        <span className="shrink-0 font-mono text-xs">/ {s.assignmentMaxScore}</span>
                      </Link>
                    </Stagger>
                  ))}
                  <Link href="/revision" data-testid="link-go-review" className="inline-flex items-center gap-1 pt-1 text-sm text-primary hover:underline">Abrir bandeja de revisión <ArrowUpRight className="h-4 w-4" /></Link>
                </ul>
              )}
            </section>
          )}
        </div>

        <section>
          <h2 className="mb-4 text-2xl">Actividad reciente</h2>
          {data.recentActivity.length === 0 ? (
            <EmptyState title="Cuaderno en blanco" text="Cuando se publiquen temas o entregas, aparecerán aquí." />
          ) : (
            <ol className="relative space-y-1 border-l-2 border-dashed border-border pl-6">
              {data.recentActivity.map((a, i) => {
                const Icon = KIND_ICON[a.kind] ?? BookOpen;
                return (
                  <Stagger key={a.id} i={i}>
                    <li className="relative">
                      <span className="absolute -left-[37px] top-3 grid h-6 w-6 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground">
                        <Icon className="h-3 w-3" />
                      </span>
                      <Link href={a.linkPath} data-testid={`link-activity-${a.id}`} className="block rounded-lg p-2.5 transition hover:bg-card">
                        <p className="text-sm font-medium">{a.title}</p>
                        <p className="text-xs text-muted-foreground">{a.subtitle} · {fmtAgo(a.timestamp)}</p>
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
