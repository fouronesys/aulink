import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Search, Plus, Clock, BookOpen, Paperclip, Check, Lock } from "lucide-react";
import { useListTopics } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader, Stagger, ErrorState, EmptyState, SubjectTag } from "@/components/kit";
import { TopicFormDialog } from "@/components/forms";
import { useRole, getAccessStatus, fmtShort } from "@/lib/app";
import { cn } from "@/lib/utils";

export default function Topics() {
  const { isTeacher } = useRole();
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState<string | null>(null);
  const all = useListTopics();
  const params = { ...(search.trim() ? { search: search.trim() } : {}), ...(subject ? { subject } : {}) };
  const { data, isLoading, isError, refetch } = useListTopics(params);
  const subjects = useMemo(() => Array.from(new Set((all.data ?? []).map((t) => t.subject))).sort(), [all.data]);

  return (
    <div>
      <PageHeader
        eyebrow="Biblioteca"
        title="Temas y lecciones"
        lead="Cada tema es una lección escrita para leer con calma, volver y marcar como dominada."
        actions={isTeacher && <TopicFormDialog trigger={<Button data-testid="button-new-topic"><Plus className="mr-2 h-4 w-4" /> Nuevo tema</Button>} />}
      />
      <div className="mb-6 flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input data-testid="input-search-topics" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por título o contenido…" className="bg-card pl-9" />
        </div>
        <div className="flex flex-wrap gap-2">
          {[null, ...subjects].map((s) => (
            <button
              key={s ?? "all"}
              data-testid={`filter-subject-${s ?? "todas"}`}
              onClick={() => setSubject(s)}
              className={cn("rounded-full border px-3.5 py-1.5 text-sm transition", subject === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40")}
            >
              {s ?? "Todas las materias"}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}</div>
      ) : !data?.length ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title={search || subject ? "Sin coincidencias" : "La biblioteca está vacía"}
          text={search || subject ? "Prueba con otra palabra o quita el filtro de materia." : isTeacher ? "Escribe la primera lección para tu estudiante." : "Tu profesor aún no ha publicado temas."}
          action={isTeacher && !search && !subject ? <TopicFormDialog trigger={<Button data-testid="button-empty-new-topic">Escribir primer tema</Button>} /> : undefined}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((t, i) => {
            const access = getAccessStatus({
              isEnabled: t.isEnabled,
              availableFrom: t.availableFrom,
            });
            const lockedForStudent = !isTeacher && !access.unlocked;
            return (
              <Stagger key={t.id} i={i}>
                <Link
                  href={`/temas/${t.id}`}
                  data-testid={`card-topic-${t.id}`}
                  className={cn(
                    "group relative flex h-full flex-col rounded-md border bg-card p-6 transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
                    lockedForStudent && "opacity-75",
                  )}
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <SubjectTag subject={t.subject} />
                    <div className="flex items-center gap-1.5">
                      {!access.unlocked && (
                        <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          <Lock className="h-3 w-3" />
                          {access.reason === "future_date"
                            ? `Abre ${fmtShort(t.availableFrom)}`
                            : "Bloqueado"}
                        </span>
                      )}
                      {t.isCompletedByStudent && (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-[hsl(158_40%_34%)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white">
                          <Check className="h-3 w-3" /> Leído
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold leading-snug group-hover:text-primary">{t.title}</h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">
                    {lockedForStudent
                      ? `${access.label}. El contenido se desbloqueará el día correspondiente.`
                      : t.summary || "Sin resumen."}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t pt-4 font-mono text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {t.readingTimeMinutes} min</span>
                    <span>{t.objectives.length} objetivos</span>
                    {t.availableFrom && <span>Desde {fmtShort(t.availableFrom)}</span>}
                    {t.attachmentUrl && <span className="flex items-center gap-1"><Paperclip className="h-3.5 w-3.5" /> Adjunto</span>}
                  </div>
                </Link>
              </Stagger>
            );
          })}
        </div>
      )}
    </div>
  );
}
