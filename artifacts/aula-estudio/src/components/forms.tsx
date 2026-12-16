import { useEffect, useState, type ReactNode } from "react";
import { Plus, Trash2, ShieldCheck } from "lucide-react";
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
  type AssignmentQuestion,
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
  const [f, setF] = useState({ title: "", subject: "", summary: "", content: "", objectives: "", readingTimeMinutes: "10", teacherKey: "", availableFrom: "", isEnabled: false });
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
      teacherKey: topic?.teacherKey ?? "",
      availableFrom: toInputDate(topic?.availableFrom),
      isEnabled: topic?.isEnabled ?? false,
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
      teacherKey: f.teacherKey.trim() || null,
      availableFrom: f.availableFrom || null,
      isEnabled: f.isEnabled,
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
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Tiempo de lectura (min)">
              <Input data-testid="input-topic-reading" type="number" min={1} value={f.readingTimeMinutes} onChange={set("readingTimeMinutes")} />
            </Field>
            <Field label="Disponible desde">
              <Input type="date" value={f.availableFrom} onChange={set("availableFrom")} />
            </Field>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={f.isEnabled}
                  onChange={(e) => setF({ ...f, isEnabled: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Habilitado para el alumno
              </label>
            </div>
          </div>
          <Field label="Clave docente (opcional · oculta al estudiante)">
            <Textarea data-testid="input-topic-teacher-key" rows={3} value={f.teacherKey} onChange={set("teacherKey")} placeholder="Solucionario o notas rápidas para el profesor." />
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
  const [f, setF] = useState({
    title: "",
    subject: "",
    description: "",
    assignmentType: "tarea" as AssignmentAssignmentType,
    topicId: "none",
    dueDate: "",
    maxScore: "100",
    timeLimitMinutes: "",
    isSecureExam: false,
    blockCopyPaste: false,
    requireFullscreen: false,
    singleAttempt: false,
    teacherNotes: "",
    availableFrom: "",
    isEnabled: false,
  });
  const [questions, setQuestions] = useState<AssignmentQuestion[]>([]);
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
      timeLimitMinutes: a?.timeLimitMinutes != null ? String(a.timeLimitMinutes) : "",
      isSecureExam: a?.isSecureExam ?? false,
      blockCopyPaste: a?.blockCopyPaste ?? false,
      requireFullscreen: a?.requireFullscreen ?? false,
      singleAttempt: a?.maxAttempts === 1,
      teacherNotes: a?.teacherNotes ?? "",
      availableFrom: toInputDate(a?.availableFrom),
      isEnabled: a?.isEnabled ?? false,
    });
    setQuestions(a?.questions ?? []);
    setFile(a?.attachmentUrl ? { url: a.attachmentUrl, name: a.attachmentName ?? "Adjunto" } : null);
  }, [open, assignment]);

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${prev.length + 1}`,
        title: `Ejercicio ${prev.length + 1}`,
        prompt: "",
        points: 20,
        inputType: "text",
        teacherKey: "",
      },
    ]);
  };

  const updateQuestion = (idx: number, patch: Partial<AssignmentQuestion>) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  };

  const removeQuestion = (idx: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.subject.trim()) return void toast({ title: "Falta información", description: "El título y la materia son obligatorios." });
    const cleanQuestions = questions
      .filter((q) => q.title.trim() || q.prompt.trim())
      .map((q, i) => ({
        ...q,
        title: q.title.trim() || `Ejercicio ${i + 1}`,
        prompt: q.prompt.trim(),
        points: Math.max(0, Number(q.points) || 0),
        teacherKey: q.teacherKey?.trim() || null,
      }));
    const timeLimit = f.timeLimitMinutes.trim() ? Math.max(1, Number(f.timeLimitMinutes) || 45) : null;
    const data = {
      title: f.title.trim(),
      subject: f.subject.trim(),
      description: f.description,
      assignmentType: f.assignmentType,
      topicId: f.topicId === "none" ? null : Number(f.topicId),
      dueDate: f.dueDate || null,
      maxScore: Math.max(1, Number(f.maxScore) || 100),
      attachmentUrl: file?.url ?? null,
      attachmentName: file?.name ?? null,
      questions: cleanQuestions,
      timeLimitMinutes: f.isSecureExam ? (timeLimit ?? 45) : timeLimit,
      isSecureExam: f.isSecureExam,
      blockCopyPaste: f.isSecureExam ? f.blockCopyPaste : false,
      requireFullscreen: f.isSecureExam ? f.requireFullscreen : false,
      maxAttempts: f.singleAttempt ? 1 : null,
      teacherNotes: f.teacherNotes.trim() || null,
      availableFrom: f.availableFrom || null,
      isEnabled: f.isEnabled,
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
      <DialogContent className="max-h-[92dvh] overflow-y-auto bg-card sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">{assignment ? "Editar evaluación" : "Nueva evaluación / examen"}</DialogTitle>
          <DialogDescription>Define ejercicios interactivos, criterios, adjuntos y medidas de seguridad para exámenes.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <Field label="Título"><Input data-testid="input-assignment-title" value={f.title} onChange={set("title")} placeholder="Ej. Examen D · Clases y listas en C#" /></Field>
            <Field label="Área / Módulo"><Input data-testid="input-assignment-subject" value={f.subject} onChange={set("subject")} placeholder="C# · Consola" /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Tipo">
              <Select
                value={f.assignmentType}
                onValueChange={(v) => {
                  const nextType = v as AssignmentAssignmentType;
                  setF((prev) => ({
                    ...prev,
                    assignmentType: nextType,
                    ...(nextType === "examen" && !assignment
                      ? {
                          isSecureExam: true,
                          blockCopyPaste: true,
                          requireFullscreen: true,
                          singleAttempt: true,
                          timeLimitMinutes: prev.timeLimitMinutes || "45",
                        }
                      : {}),
                  }));
                }}
              >
                <SelectTrigger data-testid="select-assignment-type"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(TYPE_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Fecha límite"><Input data-testid="input-assignment-due" type="date" value={f.dueDate} onChange={set("dueDate")} /></Field>
            <Field label="Puntuación máxima"><Input data-testid="input-assignment-max" type="number" min={1} value={f.maxScore} onChange={set("maxScore")} /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Disponible para el alumno desde">
              <Input type="date" value={f.availableFrom} onChange={set("availableFrom")} />
            </Field>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={f.isEnabled}
                  onChange={(e) => setF({ ...f, isEnabled: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Habilitada para el alumno
              </label>
            </div>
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
          <Field label="Instrucciones generales">
            <Textarea data-testid="input-assignment-description" rows={4} value={f.description} onChange={set("description")} placeholder="Qué debe hacer el estudiante, cómo se evaluará y qué evidencias puede subir." />
          </Field>

          <div className="space-y-3 rounded-md border border-border bg-secondary/30 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span className="font-display text-sm font-bold">Seguridad de examen</span>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  data-testid="checkbox-secure-exam"
                  checked={f.isSecureExam}
                  onChange={(e) => setF({ ...f, isSecureExam: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Activar modo examen seguro
              </label>
            </div>
            {f.isSecureExam && (
              <div className="grid gap-3 pt-1 sm:grid-cols-2">
                <Field label="Tiempo límite (minutos)">
                  <Input
                    data-testid="input-exam-time-limit"
                    type="number"
                    min={1}
                    value={f.timeLimitMinutes}
                    onChange={set("timeLimitMinutes")}
                    placeholder="45"
                    className="bg-card"
                  />
                </Field>
                <div className="flex flex-col justify-end gap-2 text-xs">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={f.blockCopyPaste}
                      onChange={(e) => setF({ ...f, blockCopyPaste: e.target.checked })}
                      className="h-3.5 w-3.5 accent-accent"
                    />
                    Bloquear copiar, pegar y clic derecho
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={f.requireFullscreen}
                      onChange={(e) => setF({ ...f, requireFullscreen: e.target.checked })}
                      className="h-3.5 w-3.5 accent-accent"
                    />
                    Pantalla completa y registro de cambio de pestaña
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={f.singleAttempt}
                      onChange={(e) => setF({ ...f, singleAttempt: e.target.checked })}
                      className="h-3.5 w-3.5 accent-accent"
                    />
                    Limitar a un solo intento
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-md border border-border bg-secondary/20 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-sm font-bold">Ejercicios / preguntas interactivas ({questions.length})</p>
                <p className="text-xs text-muted-foreground">El estudiante podrá responder cada uno directamente en la plataforma.</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addQuestion} data-testid="button-add-question">
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Agregar ejercicio
              </Button>
            </div>
            {questions.map((q, idx) => (
              <div key={q.id} className="space-y-2.5 rounded-md border border-border bg-card p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={q.title}
                    onChange={(e) => updateQuestion(idx, { title: e.target.value })}
                    placeholder={`Título del ejercicio ${idx + 1}`}
                    className="flex-1"
                  />
                  <Select
                    value={q.inputType}
                    onValueChange={(v) => updateQuestion(idx, { inputType: v as "text" | "code" })}
                  >
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Texto / Traza</SelectItem>
                      <SelectItem value="code">Código C#</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min={0}
                    value={String(q.points)}
                    onChange={(e) => updateQuestion(idx, { points: Number(e.target.value) || 0 })}
                    className="w-20 font-mono"
                    title="Puntos"
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeQuestion(idx)} className="text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  rows={2}
                  value={q.prompt}
                  onChange={(e) => updateQuestion(idx, { prompt: e.target.value })}
                  placeholder="Enunciado del ejercicio o pregunta..."
                />
                <Input
                  value={q.teacherKey ?? ""}
                  onChange={(e) => updateQuestion(idx, { teacherKey: e.target.value })}
                  placeholder="Clave docente opcional (solo visible para el profesor)"
                  className="text-xs"
                />
              </div>
            ))}
          </div>

          <Field label="Notas / solucionario docente (opcional · oculto al estudiante)">
            <Textarea rows={3} value={f.teacherNotes} onChange={set("teacherNotes")} placeholder="Rúbrica o criterios de corrección visibles solo en perspectiva Profesor." />
          </Field>

          <FileUploadField value={file} onChange={setFile} label="Documento o hoja adjunta (PDF, imagen, código — opcional)" />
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
