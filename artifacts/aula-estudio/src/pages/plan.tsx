import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import {
  Plus,
  Pencil,
  Trash2,
  Terminal,
  FileCode2,
  BookOpen,
  Code2,
  GitBranch,
  ArrowUpRight,
  Lock,
  Unlock,
} from "lucide-react";
import {
  useListStudyPlanModules,
  useCreateStudyPlanModule,
  useUpdateStudyPlanModule,
  useDeleteStudyPlanModule,
  useCreateStudyPlanItem,
  useUpdateStudyPlanItem,
  useDeleteStudyPlanItem,
  useToggleStudyPlanItem,
  useListTopics,
  useListAssignments,
  type StudyPlanModule,
  type StudyPlanItem,
  type StudyPlanItemItemType,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { PageHeader, Stagger, ErrorState, EmptyState, CheckBox } from "@/components/kit";
import { Confirm } from "@/components/confirm";
import { useRole, useInvalidateAll, fmtShort, toInputDate, ITEM_LABEL, getAccessStatus } from "@/lib/app";
import { cn } from "@/lib/utils";

const ITEM_ICON = {
  topic: Terminal,
  assignment: FileCode2,
  reading: BookOpen,
  practice: Code2,
};

function ModuleDialog({
  mod,
  trigger,
  nextIndex,
}: {
  mod?: StudyPlanModule;
  trigger: ReactNode;
  nextIndex?: number;
}) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", description: "", startDate: "", endDate: "" });
  const create = useCreateStudyPlanModule();
  const update = useUpdateStudyPlanModule();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  useEffect(() => {
    if (open)
      setF({
        title: mod?.title ?? "",
        description: mod?.description ?? "",
        startDate: toInputDate(mod?.startDate),
        endDate: toInputDate(mod?.endDate),
      });
  }, [open, mod]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return void toast({ title: "El módulo necesita un título" });
    const data = {
      title: f.title.trim(),
      description: f.description,
      startDate: f.startDate || null,
      endDate: f.endDate || null,
    };
    const done = {
      onSuccess: () => {
        inv();
        setOpen(false);
        toast({ title: mod ? "Módulo actualizado" : "Módulo creado" });
      },
      onError: () => toast({ title: "No se pudo guardar", variant: "destructive" as const }),
    };
    if (mod) update.mutate({ id: mod.id, data }, done);
    else create.mutate({ data: { ...data, orderIndex: nextIndex } }, done);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">
            {mod ? "Editar módulo" : "Nuevo módulo"}
          </DialogTitle>
          <DialogDescription>
            Define un sprint, semana o bloque temático del plan de programación.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input
              data-testid="input-module-title"
              value={f.title}
              onChange={(e) => setF({ ...f, title: e.target.value })}
              placeholder="Sprint 03 · APIs REST y Asincronía"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción</Label>
            <Textarea
              data-testid="input-module-description"
              rows={3}
              value={f.description}
              onChange={(e) => setF({ ...f, description: e.target.value })}
              placeholder="Objetivos técnicos y entregables de este bloque"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Inicio</Label>
              <Input
                data-testid="input-module-start"
                type="date"
                value={f.startDate}
                onChange={(e) => setF({ ...f, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Fin</Label>
              <Input
                data-testid="input-module-end"
                type="date"
                value={f.endDate}
                onChange={(e) => setF({ ...f, endDate: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              data-testid="button-save-module"
              type="submit"
              disabled={create.isPending || update.isPending}
            >
              Guardar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ItemDialog({
  moduleId,
  item,
  trigger,
  nextIndex,
}: {
  moduleId: number;
  item?: StudyPlanItem;
  trigger: ReactNode;
  nextIndex?: number;
}) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    title: "",
    itemType: "topic" as StudyPlanItemItemType,
    topicId: "none",
    assignmentId: "none",
    notes: "",
    targetDate: "",
  });
  const { data: topics } = useListTopics();
  const { data: assignments } = useListAssignments();
  const create = useCreateStudyPlanItem();
  const update = useUpdateStudyPlanItem();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  useEffect(() => {
    if (open)
      setF({
        title: item?.title ?? "",
        itemType: item?.itemType ?? "topic",
        topicId: item?.topicId ? String(item.topicId) : "none",
        assignmentId: item?.assignmentId ? String(item.assignmentId) : "none",
        notes: item?.notes ?? "",
        targetDate: toInputDate(item?.targetDate),
      });
  }, [open, item]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    let title = f.title.trim();
    if (!title && f.topicId !== "none")
      title = topics?.find((t) => String(t.id) === f.topicId)?.title ?? "";
    if (!title && f.assignmentId !== "none")
      title = assignments?.find((a) => String(a.id) === f.assignmentId)?.title ?? "";
    if (!title) return void toast({ title: "Añade un título o vincula un tema" });
    const data = {
      title,
      itemType: f.itemType,
      topicId: f.topicId === "none" ? null : Number(f.topicId),
      assignmentId: f.assignmentId === "none" ? null : Number(f.assignmentId),
      notes: f.notes.trim() || null,
      targetDate: f.targetDate || null,
    };
    const done = {
      onSuccess: () => {
        inv();
        setOpen(false);
        toast({ title: item ? "Hito actualizado" : "Hito añadido" });
      },
      onError: () => toast({ title: "No se pudo guardar", variant: "destructive" as const }),
    };
    if (item) update.mutate({ id: item.id, data }, done);
    else create.mutate({ moduleId, data: { ...data, orderIndex: nextIndex } }, done);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">
            {item ? "Editar hito" : "Nuevo hito"}
          </DialogTitle>
          <DialogDescription>
            Enlaza un tema del temario, una evaluación o una práctica de código.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select
                value={f.itemType}
                onValueChange={(v) => setF({ ...f, itemType: v as StudyPlanItemItemType })}
              >
                <SelectTrigger data-testid="select-item-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ITEM_LABEL).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Fecha objetivo</Label>
              <Input
                data-testid="input-item-date"
                type="date"
                value={f.targetDate}
                onChange={(e) => setF({ ...f, targetDate: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input
              data-testid="input-item-title"
              value={f.title}
              onChange={(e) => setF({ ...f, title: e.target.value })}
              placeholder="Si queda vacío, toma el título del tema o evaluación"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tema vinculado</Label>
            <Select value={f.topicId} onValueChange={(v) => setF({ ...f, topicId: v })}>
              <SelectTrigger data-testid="select-item-topic">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Ninguno</SelectItem>
                {topics?.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Evaluación vinculada</Label>
            <Select
              value={f.assignmentId}
              onValueChange={(v) => setF({ ...f, assignmentId: v })}
            >
              <SelectTrigger data-testid="select-item-assignment">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Ninguna</SelectItem>
                {assignments?.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Notas técnicas</Label>
            <Textarea
              data-testid="input-item-notes"
              rows={2}
              value={f.notes}
              onChange={(e) => setF({ ...f, notes: e.target.value })}
              placeholder="Ejercicios recomendados, documentación o criterios de entrega"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              data-testid="button-save-item"
              type="submit"
              disabled={create.isPending || update.isPending}
            >
              Guardar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ItemRow({ item, moduleEnabled }: { item: StudyPlanItem; moduleEnabled: boolean }) {
  const { isTeacher } = useRole();
  const toggle = useToggleStudyPlanItem();
  const updateItem = useUpdateStudyPlanItem();
  const del = useDeleteStudyPlanItem();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const done = optimistic ?? item.isCompleted;
  const Icon = ITEM_ICON[item.itemType] ?? Terminal;
  const access = getAccessStatus({
    isEnabled: item.isEnabled,
    availableFrom: item.targetDate,
    parentEnabled: moduleEnabled,
  });
  const canStudentAccess = isTeacher || access.unlocked;
  const href =
    canStudentAccess && item.topicId
      ? `/temas/${item.topicId}`
      : canStudentAccess && item.assignmentId
        ? `/evaluaciones/${item.assignmentId}`
        : null;

  return (
    <li
      className={cn(
        "group flex flex-col gap-2.5 px-3 py-3 transition hover:bg-secondary/50 sm:flex-row sm:items-start sm:gap-3",
        done && "opacity-65",
        !canStudentAccess && "opacity-60",
      )}
      data-testid={`row-item-${item.id}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {canStudentAccess ? (
          <CheckBox
            testId={`button-toggle-item-${item.id}`}
            checked={done}
            disabled={toggle.isPending}
            onClick={() => {
              setOptimistic(!done);
              toggle.mutate(
                { id: item.id },
                {
                  onSettled: () => {
                    inv();
                    setOptimistic(null);
                  },
                },
              );
            }}
          />
        ) : (
          <span
            className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-sm border border-border bg-secondary text-muted-foreground"
            title={access.label}
          >
            <Lock className="h-3 w-3" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "text-sm font-medium transition-all",
                done && "line-through decoration-accent decoration-2",
              )}
            >
              {item.title}
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <Icon className="h-2.5 w-2.5" /> {ITEM_LABEL[item.itemType]}
            </span>
            {!access.unlocked && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                <Lock className="h-2.5 w-2.5" />
                {access.reason === "future_date"
                  ? `Abre el ${fmtShort(item.targetDate)}`
                  : "Sin habilitar"}
              </span>
            )}
          </div>
          {canStudentAccess ? (
            item.notes && <p className="mt-1 text-xs text-muted-foreground">{item.notes}</p>
          ) : (
            <p className="mt-1 text-xs italic text-muted-foreground">
              {access.label}. El contenido se mostrará el día correspondiente.
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center justify-end gap-1.5 pl-8 sm:shrink-0 sm:pl-0">
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
          {item.targetDate ? fmtShort(item.targetDate) : ""}
        </span>
        {href && (
          <Link
            href={href}
            data-testid={`link-item-${item.id}`}
            className="shrink-0 rounded-sm p-1.5 text-muted-foreground hover:text-accent"
            title="Abrir"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
        {isTeacher && (
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              data-testid={`button-enable-item-${item.id}`}
              onClick={() =>
                updateItem.mutate(
                  { id: item.id, data: { isEnabled: !item.isEnabled } },
                  {
                    onSuccess: () => {
                      inv();
                      toast({
                        title: !item.isEnabled ? "Clase habilitada" : "Clase bloqueada",
                      });
                    },
                  },
                )
              }
              className={cn(
                "rounded-sm p-1.5 transition",
                item.isEnabled
                  ? "text-emerald-700 hover:bg-emerald-50"
                  : "text-muted-foreground hover:text-foreground",
              )}
              title={item.isEnabled ? "Deshabilitar clase" : "Habilitar clase"}
            >
              {item.isEnabled ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            </button>
            <ItemDialog
              moduleId={item.moduleId}
              item={item}
              trigger={
                <button
                  data-testid={`button-edit-item-${item.id}`}
                  className="rounded-sm p-1.5 text-muted-foreground hover:text-foreground"
                  title="Editar"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              }
            />
            <Confirm
              title="¿Quitar este hito?"
              text="Se eliminará del plan de estudio."
              onConfirm={() => del.mutate({ id: item.id }, { onSuccess: inv })}
              trigger={
                <button
                  data-testid={`button-delete-item-${item.id}`}
                  className="rounded-sm p-1.5 text-muted-foreground hover:text-destructive"
                  title="Eliminar"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              }
            />
          </div>
        )}
      </div>
    </li>
  );
}

export default function Plan() {
  const { isTeacher } = useRole();
  const { data, isLoading, isError, refetch } = useListStudyPlanModules();
  const updateModule = useUpdateStudyPlanModule();
  const delModule = useDeleteStudyPlanModule();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  const modules = [...(data ?? [])].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div>
      <PageHeader
        eyebrow="Roadmap · Programación"
        title="Plan de estudio"
        lead={
          isTeacher
            ? "Estructura el aprendizaje en sprints y bloques técnicos con entregas vinculadas."
            : "Sigue la secuencia del curso y marca cada hito conforme completes los temas y prácticas."
        }
        actions={
          isTeacher && (
            <ModuleDialog
              nextIndex={modules.length}
              trigger={
                <Button data-testid="button-new-module">
                  <Plus className="mr-2 h-4 w-4" /> Nuevo módulo
                </Button>
              }
            />
          )
        }
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-48 rounded-md" />
          ))}
        </div>
      ) : modules.length === 0 ? (
        <EmptyState
          icon={<GitBranch className="h-5 w-5 text-accent" />}
          title="Plan de estudio vacío"
          text={
            isTeacher
              ? "Crea el primer módulo para trazar la ruta técnica de tu alumno."
              : "Tu profesor aún no ha publicado el plan de estudio."
          }
          action={
            isTeacher ? (
              <ModuleDialog
                nextIndex={0}
                trigger={
                  <Button data-testid="button-empty-new-module">
                    Crear primer módulo
                  </Button>
                }
              />
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-5">
          {modules.map((m, i) => {
            const items = [...m.items].sort((a, b) => a.orderIndex - b.orderIndex);
            const done = items.filter((x) => x.isCompleted).length;
            const pct = items.length ? (done / items.length) * 100 : 0;
            return (
              <Stagger key={m.id} i={i}>
                <section
                  className="grid grid-cols-1 gap-4 md:grid-cols-[120px_minmax(0,1fr)]"
                  data-testid={`card-module-${m.id}`}
                >
                  <div className="flex flex-row items-baseline justify-between border-t-2 border-foreground pt-3 md:flex-col md:justify-start">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        Módulo
                      </p>
                      <p className="font-mono text-4xl font-bold leading-none tracking-tight text-foreground md:mt-1 md:text-5xl">
                        {String(m.orderIndex).padStart(2, "0")}
                      </p>
                    </div>
                    {(m.startDate || m.endDate) && (
                      <p className="font-mono text-[11px] text-muted-foreground md:mt-3">
                        {fmtShort(m.startDate)} – {fmtShort(m.endDate)}
                      </p>
                    )}
                  </div>
                  <div className="rounded-md border border-border bg-card p-5 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold">{m.title}</h2>
                          {!m.isEnabled ? (
                            <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                              <Lock className="h-3 w-3" /> Unidad bloqueada
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-800">
                              <Unlock className="h-3 w-3" /> Habilitada
                            </span>
                          )}
                        </div>
                        {m.description && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {m.description}
                          </p>
                        )}
                      </div>
                      {isTeacher && (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant={m.isEnabled ? "outline" : "default"}
                            data-testid={`button-enable-module-${m.id}`}
                            disabled={updateModule.isPending}
                            onClick={() =>
                              updateModule.mutate(
                                { id: m.id, data: { isEnabled: !m.isEnabled } },
                                {
                                  onSuccess: () => {
                                    inv();
                                    toast({
                                      title: !m.isEnabled
                                        ? "Unidad habilitada"
                                        : "Unidad bloqueada",
                                      description: !m.isEnabled
                                        ? "Cada clase se abrirá al alumno en su fecha exacta."
                                        : "El alumno ya no podrá ver ni completar esta unidad.",
                                    });
                                  },
                                },
                              )
                            }
                          >
                            {m.isEnabled ? (
                              <>
                                <Lock className="mr-1.5 h-3.5 w-3.5" /> Bloquear
                              </>
                            ) : (
                              <>
                                <Unlock className="mr-1.5 h-3.5 w-3.5" /> Habilitar unidad
                              </>
                            )}
                          </Button>
                          <ModuleDialog
                            mod={m}
                            trigger={
                              <Button
                                data-testid={`button-edit-module-${m.id}`}
                                size="icon"
                                variant="ghost"
                                aria-label="Editar módulo"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            }
                          />
                          <Confirm
                            title="¿Eliminar este módulo?"
                            text="Se borrarán también todos sus hitos."
                            onConfirm={() =>
                              delModule.mutate(
                                { id: m.id },
                                {
                                  onSuccess: () => {
                                    inv();
                                    toast({ title: "Módulo eliminado" });
                                  },
                                },
                              )
                            }
                            trigger={
                              <Button
                                data-testid={`button-delete-module-${m.id}`}
                                size="icon"
                                variant="ghost"
                                className="text-destructive"
                                aria-label="Eliminar módulo"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            }
                          />
                        </div>
                      )}
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden bg-muted">
                        <div
                          className="h-full bg-accent transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-medium tabular-nums text-muted-foreground">
                        {done}/{items.length}
                      </span>
                    </div>
                    {items.length === 0 ? (
                      <p className="mt-5 rounded-md border border-dashed border-border p-4 text-center font-mono text-xs text-muted-foreground">
                        Este módulo aún no tiene hitos asignados.
                      </p>
                    ) : (
                      <ul className="mt-4 -mx-3 divide-y divide-border/70">
                        {items.map((it) => (
                          <ItemRow key={it.id} item={it} moduleEnabled={m.isEnabled} />
                        ))}
                      </ul>
                    )}
                    {isTeacher && (
                      <ItemDialog
                        moduleId={m.id}
                        nextIndex={items.length}
                        trigger={
                          <Button
                            data-testid={`button-add-item-${m.id}`}
                            variant="outline"
                            size="sm"
                            className="mt-4"
                          >
                            <Plus className="mr-1.5 h-3.5 w-3.5" /> Añadir hito
                          </Button>
                        }
                      />
                    )}
                  </div>
                </section>
              </Stagger>
            );
          })}
        </div>
      )}
    </div>
  );
}
