import { useEffect, useState, type ReactNode } from "react";
import {
  useCreateTopic,
  useUpdateTopic,
  useCreateAssignment,
  useUpdateAssignment,
  useGradeSubmission,
  useListTopics,
  type Topic,
  type Assignment,
  type AssignmentAssignmentType,
} from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { FileUploadField, type UploadedFile } from "@/components/kit";
import { useInvalidateAll, toInputDate, TYPE_LABEL } from "@/lib/app";

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function TopicFormDialog({ topic, trigger, onSaved }: { topic?: Topic; trigger: ReactNode; onSaved?: (t: Topic) => void }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", subject: "", summary: "", content: "", objectives: "", readingTimeMinutes: "10" });
  const [file, setFile] = useState<UploadedFile>(null);
  const create = useCreateTopic();
  const update = useUpdateTopic();
  const inv = useInvalidateAll();
  const { toast } = useToast();

  useEffect(() => {
    if (!open) return;
    setF({
      title: topic?.title ?? "",
      subject: topic?.subject ?? "",
      summary: topic?.summary ?? "",
      content: topic?.content ?? "",
      objectives: topic?.objectives.join("\n") ?? "",
      readingTimeMinutes: String(topic?.readingTimeMinutes ?? 10),
    });
    setFile(topic?.attachmentUrl ? { url: topic.attachmentUrl, name: topic.attachmentName ?? "Adjunto" } : null);
  }, [open, topic]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.subject.trim()) return void toast({ title: "Falta información", description: "El título y la materia son obligatorios." });
    const data = {
      title: f.title.trim(),
      subject: f.subject.trim(),
      summary: f.summary,
      content: f.content,
      objectives: f.objectives.split("\n").map((s) => s.trim()).filter(Boolean),
      readingTimeMinutes: Math.max(1, Number(f.readingTimeMinutes) || 1),
      attachmentUrl: file?.url ?? null,
      attachmentName: file?.name ?? null,
    };
    const done = {
      onSuccess: (t: Topic) => {
        inv();
        setOpen(false);
        toast({ title: topic ? "Tema actualizado" : "Tema publicado", description: t.title });
        onSaved?.(t);
      },
      onError: () => toast({ title: "No se pudo guardar", description: "Revisa los datos e inténtalo otra vez.", variant: "destructive" }),
    };
    if (topic) update.mutate({ id: topic.id, data }, done);
    else create.mutate({ data }, done);
  };
  const busy = create.isPending || update.isPending;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto bg-card sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">{topic ? "Editar tema" : "Nuevo tema"}</DialogTitle>
          <DialogDescription>Redacta la lección técnica con explicaciones claras y ejemplos de código.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <Field label="Título"><Input data-testid="input-topic-title" value={f.title} onChange={set("title")} placeholder="Ej. Promesas y async/await en JavaScript" /></Field>
            <Field label="Área / Módulo"><Input data-testid="input-topic-subject" value={f.subject} onChange={set("subject")} placeholder="JavaScript" /></Field>
          </div>
          <Field label="Resumen"><Textarea data-testid="input-topic-summary" rows={2} value={f.summary} onChange={set("summary")} placeholder="Qué aprenderá el alumno y por qué importa en proyectos reales" /></Field>
          <Field label="Objetivos técnicos" hint="Uno por línea.">
            <Textarea data-testid="input-topic-objectives" rows={3} value={f.objectives} onChange={set("objectives")} placeholder={"Implementar…\nDepurar…"} />
          </Field>
          <Field label="Contenido de la lección">
            <Textarea data-testid="input-topic-content" rows={10} className="font-mono text-[13px] leading-relaxed" value={f.content} onChange={set("content")} placeholder="Desarrolla aquí la explicación, conceptos clave y ejemplos de código." />
          </Field>
          <Field label="Tiempo de lectura (minutos)">
            <Input data-testid="input-topic-reading" type="number" min={1} className="w-32" value={f.readingTimeMinutes} onChange={set("readingTimeMinutes")} />
          </Field>
          <FileUploadField value={file} onChange={setFile} label="Material adjunto (opcional)" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button data-testid="button-save-topic" type="submit" disabled={busy}>{busy ? "Guardando…" : topic ? "Guardar cambios" : "Publicar tema"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AssignmentFormDialog({ assignment, trigger, onSaved }: { assignment?: Assignment; trigger: ReactNode; onSaved?: (a: Assignment) => void }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", subject: "", description: "", assignmentType: "tarea" as AssignmentAssignmentType, topicId: "none", dueDate: "", maxScore: "100" });
  const [file, setFile] = useState<UploadedFile>(null);
  const { data: topics } = useListTopics();
  const create = useCreateAssignment();
  const update = useUpdateAssignment();
  const inv = useInvalidateAll();
  const { toast } = useToast();

  useEffect(() => {
    if (!open) return;
    const a = assignment;
    setF({
      title: a?.title ?? "",
      subject: a?.subject ?? "",
      description: a?.description ?? "",
      assignmentType: a?.assignmentType ?? "tarea",
      topicId: a?.topicId ? String(a.topicId) : "none",
      dueDate: toInputDate(a?.dueDate),
      maxScore: String(a?.maxScore ?? 100),
    });
    setFile(a?.attachmentUrl ? { url: a.attachmentUrl, name: a.attachmentName ?? "Adjunto" } : null);
  }, [open, assignment]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.subject.trim()) return void toast({ title: "Falta información", description: "El título y la materia son obligatorios." });
    const data = {
      title: f.title.trim(),
      subject: f.subject.trim(),
      description: f.description,
      assignmentType: f.assignmentType,
      topicId: f.topicId === "none" ? null : Number(f.topicId),
      dueDate: f.dueDate || null,
      maxScore: Math.max(1, Number(f.maxScore) || 10),
      attachmentUrl: file?.url ?? null,
      attachmentName: file?.name ?? null,
    };
    const done = {
      onSuccess: (a: Assignment) => {
        inv();
        setOpen(false);
        toast({ title: assignment ? "Evaluación actualizada" : "Evaluación publicada", description: a.title });
        onSaved?.(a);
      },
      onError: () => toast({ title: "No se pudo guardar", variant: "destructive" }),
    };
    if (assignment) update.mutate({ id: assignment.id, data }, done);
    else create.mutate({ data }, done);
  };
  const busy = create.isPending || update.isPending;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto bg-card sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">{assignment ? "Editar evaluación" : "Nueva evaluación"}</DialogTitle>
          <DialogDescription>Define los requisitos técnicos, criterios de evaluación y fecha límite.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <Field label="Título"><Input data-testid="input-assignment-title" value={f.title} onChange={set("title")} placeholder="Ej. API REST de tareas con validación" /></Field>
            <Field label="Área / Módulo"><Input data-testid="input-assignment-subject" value={f.subject} onChange={set("subject")} placeholder="Backend" /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Tipo">
              <Select value={f.assignmentType} onValueChange={(v) => setF({ ...f, assignmentType: v as AssignmentAssignmentType })}>
                <SelectTrigger data-testid="select-assignment-type"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(TYPE_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Fecha límite"><Input data-testid="input-assignment-due" type="date" value={f.dueDate} onChange={set("dueDate")} /></Field>
            <Field label="Puntuación máxima"><Input data-testid="input-assignment-max" type="number" min={1} value={f.maxScore} onChange={set("maxScore")} /></Field>
          </div>
          <Field label="Tema vinculado">
            <Select value={f.topicId} onValueChange={(v) => setF({ ...f, topicId: v })}>
              <SelectTrigger data-testid="select-assignment-topic"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin tema vinculado</SelectItem>
                {topics?.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Instrucciones">
            <Textarea data-testid="input-assignment-description" rows={7} value={f.description} onChange={set("description")} placeholder="Qué debe hacer el estudiante, cómo se evaluará y qué debe entregar." />
          </Field>
          <FileUploadField value={file} onChange={setFile} label="Documento de la evaluación (opcional)" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button data-testid="button-save-assignment" type="submit" disabled={busy}>{busy ? "Guardando…" : assignment ? "Guardar cambios" : "Publicar evaluación"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function GradeForm({ submissionId, maxScore, initialScore, initialFeedback, onDone }: { submissionId: number; maxScore: number; initialScore?: number | null; initialFeedback?: string | null; onDone?: () => void }) {
  const [score, setScore] = useState(initialScore != null ? String(initialScore) : "");
  const [feedback, setFeedback] = useState(initialFeedback ?? "");
  const grade = useGradeSubmission();
  const inv = useInvalidateAll();
  const { toast } = useToast();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(score);
    if (score === "" || isNaN(n) || !Number.isInteger(n) || n < 0 || n > maxScore) {
      return void toast({
        title: "Puntuación no válida",
        description: `Usa un número entero entre 0 y ${maxScore}.`,
      });
    }
    grade.mutate(
      { id: submissionId, data: { score: n, feedback: feedback.trim() || null } },
      {
        onSuccess: () => {
          inv();
          toast({ title: "Calificación guardada", description: `${n} / ${maxScore}` });
          onDone?.();
        },
        onError: () => toast({ title: "No se pudo calificar", variant: "destructive" }),
      },
    );
  };
  return (
    <form onSubmit={submit} className="space-y-3 rounded-md border border-border bg-secondary/40 p-4">
      <div className="flex items-end gap-3">
        <div className="space-y-1.5">
          <Label>Puntuación</Label>
          <div className="flex items-center gap-2">
            <Input data-testid={`input-score-${submissionId}`} type="number" step="1" min={0} max={maxScore} value={score} onChange={(e) => setScore(e.target.value)} className="w-24 bg-card font-mono text-lg" />
            <span className="font-mono text-muted-foreground">/ {maxScore}</span>
          </div>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Retroalimentación</Label>
        <Textarea data-testid={`input-feedback-${submissionId}`} rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Qué hizo bien, qué puede mejorar y cuál es el siguiente paso." />
      </div>
      <div className="flex justify-end">
        <Button data-testid={`button-grade-${submissionId}`} type="submit" disabled={grade.isPending}>{grade.isPending ? "Guardando…" : initialScore != null ? "Actualizar calificación" : "Guardar calificación"}</Button>
      </div>
    </form>
  );
}
