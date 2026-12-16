import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Plus, Pencil, Trash2, BookOpen, ClipboardList, Library, Dumbbell, Map, ArrowUpRight } from "lucide-react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { PageHeader, Stagger, ErrorState, EmptyState, CheckBox } from "@/components/kit";
import { Confirm } from "@/components/confirm";
import { useRole, useInvalidateAll, fmtShort, toInputDate, ITEM_LABEL } from "@/lib/app";
import { cn } from "@/lib/utils";

const ITEM_ICON = { topic: BookOpen, assignment: ClipboardList, reading: Library, practice: Dumbbell };

function ModuleDialog({ mod, trigger, nextIndex }: { mod?: StudyPlanModule; trigger: ReactNode; nextIndex?: number }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", description: "", startDate: "", endDate: "" });
  const create = useCreateStudyPlanModule();
  const update = useUpdateStudyPlanModule();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  useEffect(() => {
    if (open) setF({ title: mod?.title ?? "", description: mod?.description ?? "", startDate: toInputDate(mod?.startDate), endDate: toInputDate(mod?.endDate) });
  }, [open, mod]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return void toast({ title: "El módulo necesita un título" });
    const data = { title: f.title.trim(), description: f.description, startDate: f.startDate || null, endDate: f.endDate || null };
    const done = { onSuccess: () => { inv(); setOpen(false); toast({ title: mod ? "Módulo actualizado" : "Módulo creado" }); }, onError: () => toast({ title: "No se pudo guardar", variant: "destructive" as const }) };
    if (mod) update.mutate({ id: mod.id, data }, done);
    else create.mutate({ data: { ...data, orderIndex: nextIndex } }, done);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-medium">{mod ? "Editar módulo" : "Nuevo módulo"}</DialogTitle>
          <DialogDescription>Una semana, una unidad o un bloque temático.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label>Título</Label><Input data-testid="input-module-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Semana 3 · Funciones" /></div>
          <div className="space-y-1.5"><Label>Descripción</Label><Textarea data-testid="input-module-description" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Qué se trabajará en este bloque" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Inicio</Label><Input data-testid="input-module-start" type="date" value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Fin</Label><Input data-testid="input-module-end" type="date" value={f.endDate} onChange={(e) => setF({ ...f, endDate: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button data-testid="button-save-module" type="submit" disabled={create.isPending || update.isPending}>Guardar</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ItemDialog({ moduleId, item, trigger, nextIndex }: { moduleId: number; item?: StudyPlanItem; trigger: ReactNode; nextIndex?: number }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", itemType: "topic" as StudyPlanItemItemType, topicId: "none", assignmentId: "none", notes: "", targetDate: "" });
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
    if (!title && f.topicId !== "none") title = topics?.find((t) => String(t.id) === f.topicId)?.title ?? "";
    if (!title && f.assignmentId !== "none") title = assignments?.find((a) => String(a.id) === f.assignmentId)?.title ?? "";
    if (!title) return void toast({ title: "Añade un título o vincula un tema" });
    const data = {
      title,
      itemType: f.itemType,
      topicId: f.topicId === "none" ? null : Number(f.topicId),
      assignmentId: f.assignmentId === "none" ? null : Number(f.assignmentId),
      notes: f.notes.trim() || null,
      targetDate: f.targetDate || null,
    };
    const done = { onSuccess: () => { inv(); setOpen(false); toast({ title: item ? "Paso actualizado" : "Paso añadido" }); }, onError: () => toast({ title: "No se pudo guardar", variant: "destructive" as const }) };
    if (item) update.mutate({ id: item.id, data }, done);
    else create.mutate({ moduleId, data: { ...data, orderIndex: nextIndex } }, done);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-medium">{item ? "Editar paso" : "Nuevo paso"}</DialogTitle>
          <DialogDescription>Enlaza un tema, una evaluación, una lectura o una práctica.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={f.itemType} onValueChange={(v) => setF({ ...f, itemType: v as StudyPlanItemItemType })}>
                <SelectTrigger data-testid="select-item-type"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(ITEM_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Fecha objetivo</Label><Input data-testid="input-item-date" type="date" value={f.targetDate} onChange={(e) => setF({ ...f, targetDate: e.target.value })} /></div>
          </div>
          <div className="space-y-1.5"><Label>Título</Label><Input data-testid="input-item-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Si lo dejas vacío, se usa el del tema vinculado" /></div>
          <div className="space-y-1.5">
            <Label>Tema vinculado</Label>
            <Select value={f.topicId} onValueChange={(v) => setF({ ...f, topicId: v })}>
              <SelectTrigger data-testid="select-item-topic"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="none">Ninguno</SelectItem>{topics?.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Evaluación vinculada</Label>
            <Select value={f.assignmentId} onValueChange={(v) => setF({ ...f, assignmentId: v })}>
              <SelectTrigger data-testid="select-item-assignment"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="none">Ninguna</SelectItem>{assignments?.map((a) => <SelectItem key={a.id} value={String(a.id)}>{a.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Notas</Label><Textarea data-testid="input-item-notes" rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Páginas, ejercicios o indicaciones" /></div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button data-testid="button-save-item" type="submit" disabled={create.isPending || update.isPending}>Guardar</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ItemRow({ item }: { item: StudyPlanItem }) {
  const { isTeacher } = useRole();
  const toggle = useToggleStudyPlanItem();
  const del = useDeleteStudyPlanItem();
  const inv = useInvalidateAll();
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const done = optimistic ?? item.isCompleted;
  const Icon = ITEM_ICON[item.itemType] ?? BookOpen;
  const href = item.topicId ? `/temas/${item.topicId}` : item.assignmentId ? `/evaluaciones/${item.assignmentId}` : null;
  return (
    <li className={cn("group flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-background/70", done && "opacity-70")} data-testid={`row-item-${item.id}`}>
      <CheckBox
        testId={`button-toggle-item-${item.id}`}
        checked={done}
        disabled={toggle.isPending}
        onClick={() => {
          setOptimistic(!done);
          toggle.mutate({ id: item.id }, { onSettled: () => { inv(); setOptimistic(null); } });
        }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("font-medium transition-all", done && "line-through decoration-accent decoration-2")}>{item.title}</span>
          <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] text-secondary-foreground"><Icon className="h-3 w-3" /> {ITEM_LABEL[item.itemType]}</span>
        </div>
        {item.notes && <p className="mt-0.5 text-sm text-muted-foreground">{item.notes}</p>}
      </div>
      <span className="shrink-0 pt-0.5 font-mono text-xs text-muted-foreground">{item.targetDate ? fmtShort(item.targetDate) : ""}</span>
      {href && (
        <Link href={href} data-testid={`link-item-${item.id}`} className="shrink-0 rounded-md p-1 text-muted-foreground hover:text-primary" title="Abrir">
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      )}
      {isTeacher && (
        <div className="flex shrink-0 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
          <ItemDialog moduleId={item.moduleId} item={item} trigger={<button data-testid={`button-edit-item-${item.id}`} className="rounded-md p-1 text-muted-foreground hover:text-primary" title="Editar"><Pencil className="h-4 w-4" /></button>} />
          <Confirm title="¿Quitar este paso?" text="Se eliminará del plan de estudio." onConfirm={() => del.mutate({ id: item.id }, { onSuccess: inv })}
            trigger={<button data-testid={`button-delete-item-${item.id}`} className="rounded-md p-1 text-muted-foreground hover:text-destructive" title="Eliminar"><Trash2 className="h-4 w-4" /></button>} />
        </div>
      )}
    </li>
  );
}

export default function Plan() {
  const { isTeacher } = useRole();
  const { data, isLoading, isError, refetch } = useListStudyPlanModules();
  const delModule = useDeleteStudyPlanModule();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  const modules = [...(data ?? [])].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div>
      <PageHeader
        eyebrow="Hoja de ruta"
        title="Plan de estudio"
        lead={isTeacher ? "Organiza el curso en módulos y pasos concretos." : "Avanza paso a paso. Marca cada punto cuando lo termines."}
        actions={isTeacher && <ModuleDialog nextIndex={modules.length} trigger={<Button data-testid="button-new-module"><Plus className="mr-2 h-4 w-4" /> Nuevo módulo</Button>} />}
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-52 rounded-2xl" />)}</div>
      ) : modules.length === 0 ? (
        <EmptyState icon={<Map className="h-6 w-6" />} title="El mapa está por dibujar" text={isTeacher ? "Crea el primer módulo para empezar a trazar el recorrido." : "Tu profesor aún no ha preparado el plan."}
          action={isTeacher ? <ModuleDialog nextIndex={0} trigger={<Button data-testid="button-empty-new-module">Crear primer módulo</Button>} /> : undefined} />
      ) : (
        <div className="relative space-y-6">
          {modules.map((m, i) => {
            const items = [...m.items].sort((a, b) => a.orderIndex - b.orderIndex);
            const done = items.filter((x) => x.isCompleted).length;
            const pct = items.length ? (done / items.length) * 100 : 0;
            return (
              <Stagger key={m.id} i={i}>
                <section className="grid gap-4 md:grid-cols-[110px_1fr]" data-testid={`card-module-${m.id}`}>
                  <div className="md:pt-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Módulo</p>
                    <p className="font-display text-6xl leading-none text-primary">{String(i + 1).padStart(2, "0")}</p>
                    {(m.startDate || m.endDate) && <p className="mt-2 font-mono text-xs text-muted-foreground">{fmtShort(m.startDate)} – {fmtShort(m.endDate)}</p>}
                  </div>
                  <div className="rounded-2xl border bg-card p-5 md:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-2xl">{m.title}</h2>
                        {m.description && <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>}
                      </div>
                      {isTeacher && (
                        <div className="flex shrink-0 gap-1">
                          <ModuleDialog mod={m} trigger={<Button data-testid={`button-edit-module-${m.id}`} size="icon" variant="ghost" aria-label="Editar módulo"><Pencil className="h-4 w-4" /></Button>} />
                          <Confirm title="¿Eliminar este módulo?" text="Se borrarán también todos sus pasos." onConfirm={() => delModule.mutate({ id: m.id }, { onSuccess: () => { inv(); toast({ title: "Módulo eliminado" }); } })}
                            trigger={<Button data-testid={`button-delete-module-${m.id}`} size="icon" variant="ghost" className="text-destructive" aria-label="Eliminar módulo"><Trash2 className="h-4 w-4" /></Button>} />
                        </div>
                      )}
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{done}/{items.length}</span>
                    </div>
                    {items.length === 0 ? (
                      <p className="mt-5 rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">Este módulo aún no tiene pasos.</p>
                    ) : (
                      <ul className="mt-3 -mx-3 divide-y divide-border/60">{items.map((it) => <ItemRow key={it.id} item={it} />)}</ul>
                    )}
                    {isTeacher && (
                      <ItemDialog moduleId={m.id} nextIndex={items.length} trigger={<Button data-testid={`button-add-item-${m.id}`} variant="outline" size="sm" className="mt-4"><Plus className="mr-1.5 h-4 w-4" /> Añadir paso</Button>} />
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
