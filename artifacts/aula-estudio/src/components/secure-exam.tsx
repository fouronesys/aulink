import { useCallback, useEffect, useRef, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  Maximize2,
  Lock,
  Code2,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Send,
  Eye,
} from "lucide-react";
import {
  useCreateSubmission,
  type Assignment,
  type AssignmentQuestion,
  type SecurityEvent,
  type Submission,
  type SubmissionAnswer,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { FileUploadField, type UploadedFile } from "@/components/kit";
import { AnswerContentView, TraceTableBuilder } from "@/components/trace-table";
import {
  QuestionFormFields,
  hasAnyFieldValue,
  serializeQuestionFields,
  type FieldValues,
} from "@/components/question-form";
import { useInvalidateAll } from "@/lib/app";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

function fmtTimer(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function fmtDuration(sec: number | null | undefined): string {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return m > 0 ? `${m}m ${r}s` : `${r}s`;
}

const EVENT_LABEL: Record<SecurityEvent["type"], string> = {
  tab_switch: "Cambio de pestaña / ventana oculta",
  window_blur: "Pérdida de foco de la ventana",
  fullscreen_exit: "Salida de pantalla completa",
  copy_blocked: "Intento de copiar bloqueado",
  paste_blocked: "Intento de pegar bloqueado",
  context_menu_blocked: "Clic derecho bloqueado",
};

/** Displays structured answers paired with their questions (and optional teacher keys in teacher mode). */
export function StructuredAnswersView({
  questions,
  answers,
  answerText,
  isTeacher = false,
}: {
  questions?: AssignmentQuestion[];
  answers?: SubmissionAnswer[];
  answerText: string;
  isTeacher?: boolean;
}) {
  const hasStructured = (answers?.length ?? 0) > 0;
  if (!hasStructured) {
    return (
      <p className="whitespace-pre-line rounded-md border border-border bg-secondary/40 p-3.5 text-sm leading-relaxed">
        {answerText || "Sin texto adjunto; revisa el archivo de evidencia."}
      </p>
    );
  }

  const qMap = new Map((questions ?? []).map((q) => [q.id, q]));

  return (
    <div className="space-y-2.5">
      {(answers ?? []).map((item, idx) => {
        const q = qMap.get(item.questionId);
        return (
          <div
            key={`${item.questionId}-${idx}`}
            className="rounded-md border border-border bg-secondary/30 p-3.5"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-foreground">
                {q ? q.title : `Ejercicio ${idx + 1}`}
              </p>
              {q && q.points > 0 && (
                <span className="font-mono text-[11px] text-muted-foreground">
                  {q.points} pts
                </span>
              )}
            </div>
            <AnswerContentView
              text={item.answer}
              isCode={q?.inputType === "code"}
            />
            {isTeacher && q?.teacherKey && (
              <p className="mt-2 rounded-sm border-l-2 border-accent bg-accent/5 px-2.5 py-1.5 text-xs text-muted-foreground">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Clave:{" "}
                </span>
                {q.teacherKey}
              </p>
            )}
          </div>
        );
      })}
      {answerText.trim() && (
        <div className="rounded-md border border-border bg-secondary/20 p-3">
          <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Notas adicionales del alumno
          </p>
          <p className="whitespace-pre-line text-sm">{answerText}</p>
        </div>
      )}
    </div>
  );
}

/** Teacher-only security and timing audit panel for a submission. */
export function IntegrityReport({
  submission,
}: {
  submission: Pick<
    Submission,
    | "durationSeconds"
    | "autoSubmitted"
    | "tabSwitchCount"
    | "fullscreenExitCount"
    | "copyAttemptCount"
    | "securityLog"
  >;
}) {
  const [showLog, setShowLog] = useState(false);
  const totalFlags =
    submission.tabSwitchCount +
    submission.fullscreenExitCount +
    submission.copyAttemptCount;
  const hasTelemetry =
    submission.durationSeconds != null ||
    submission.autoSubmitted ||
    totalFlags > 0 ||
    submission.securityLog.length > 0;

  if (!hasTelemetry) return null;

  return (
    <div
      className={cn(
        "rounded-md border p-3.5 text-xs",
        totalFlags > 0
          ? "border-accent/50 bg-accent/5"
          : "border-border bg-secondary/40",
      )}
      data-testid="panel-integrity-report"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider">
          {totalFlags > 0 ? (
            <>
              <ShieldAlert className="h-4 w-4 text-accent" />
              <span className="text-accent">
                Informe de integridad · {totalFlags} incidencia
                {totalFlags === 1 ? "" : "s"}
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <span className="text-emerald-800">
                Informe de integridad · Sin incidencias
              </span>
            </>
          )}
        </div>
        {submission.securityLog.length > 0 && (
          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground underline hover:text-foreground"
          >
            <Eye className="h-3 w-3" />
            {showLog ? "Ocultar registro" : "Ver registro"}
          </button>
        )}
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-sm border border-border bg-card px-2.5 py-1.5">
          <span className="block font-mono text-[10px] uppercase text-muted-foreground">
            Duración
          </span>
          <span className="font-mono font-semibold tabular-nums">
            {fmtDuration(submission.durationSeconds)}
          </span>
        </div>
        <div className="rounded-sm border border-border bg-card px-2.5 py-1.5">
          <span className="block font-mono text-[10px] uppercase text-muted-foreground">
            Cambios pestaña
          </span>
          <span
            className={cn(
              "font-mono font-semibold tabular-nums",
              submission.tabSwitchCount > 0 && "text-accent",
            )}
          >
            {submission.tabSwitchCount}
          </span>
        </div>
        <div className="rounded-sm border border-border bg-card px-2.5 py-1.5">
          <span className="block font-mono text-[10px] uppercase text-muted-foreground">
            Salidas pantalla
          </span>
          <span
            className={cn(
              "font-mono font-semibold tabular-nums",
              submission.fullscreenExitCount > 0 && "text-accent",
            )}
          >
            {submission.fullscreenExitCount}
          </span>
        </div>
        <div className="rounded-sm border border-border bg-card px-2.5 py-1.5">
          <span className="block font-mono text-[10px] uppercase text-muted-foreground">
            Intentos copia
          </span>
          <span
            className={cn(
              "font-mono font-semibold tabular-nums",
              submission.copyAttemptCount > 0 && "text-accent",
            )}
          >
            {submission.copyAttemptCount}
          </span>
        </div>
      </div>

      {submission.autoSubmitted && (
        <p className="mt-2 font-mono text-[11px] text-amber-800">
          Enviado automáticamente al agotarse el tiempo límite.
        </p>
      )}

      {showLog && submission.securityLog.length > 0 && (
        <ul className="mt-2.5 max-h-40 space-y-1 overflow-y-auto border-t border-border pt-2 font-mono text-[11px] text-muted-foreground">
          {submission.securityLog.map((ev, i) => (
            <li key={i} className="flex items-center justify-between gap-2">
              <span>{EVENT_LABEL[ev.type] ?? ev.type}</span>
              <span className="shrink-0">
                {new Date(ev.timestamp).toLocaleTimeString("es-ES")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Interactive exercise & secure exam runner for students. */
export function InteractiveSubmissionArea({
  assignment,
  existingSubmissionsCount,
}: {
  assignment: Assignment;
  existingSubmissionsCount: number;
}) {
  const { user } = useAuth();
  const defaultStudentName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.email ||
    "Estudiante";
  const draftKey = `aulink-draft-${user?.id ?? "anon"}-${assignment.id}`;
  const fieldDraftKey = `aulink-field-draft-${user?.id ?? "anon"}-${assignment.id}`;
  const questions = assignment.questions ?? [];
  const isLocked =
    assignment.maxAttempts != null &&
    existingSubmissionsCount >= assignment.maxAttempts;

  const [studentName, setStudentName] = useState(defaultStudentName);
  const [answerMap, setAnswerMap] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      return saved ? (JSON.parse(saved) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [fieldDraftMap, setFieldDraftMap] = useState<Record<string, FieldValues>>(() => {
    try {
      const saved = localStorage.getItem(fieldDraftKey);
      return saved ? (JSON.parse(saved) as Record<string, FieldValues>) : {};
    } catch {
      return {};
    }
  });
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<UploadedFile>(null);

  // Secure exam session state
  const [examStarted, setExamStarted] = useState(false);
  const [startedAtIso, setStartedAtIso] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    (assignment.timeLimitMinutes ?? 45) * 60,
  );
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [fullscreenExitCount, setFullscreenExitCount] = useState(0);
  const [copyAttemptCount, setCopyAttemptCount] = useState(0);
  const [securityLog, setSecurityLog] = useState<SecurityEvent[]>([]);
  const [warningBanner, setWarningBanner] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const submittedRef = useRef(false);
  const create = useCreateSubmission();
  const inv = useInvalidateAll();
  const { toast } = useToast();

  // Save draft locally for non-exam exercises so student doesn't lose work
  useEffect(() => {
    if (assignment.isSecureExam) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(answerMap));
      localStorage.setItem(fieldDraftKey, JSON.stringify(fieldDraftMap));
    } catch {
      /* ignore storage quota */
    }
  }, [answerMap, fieldDraftMap, assignment.isSecureExam, draftKey, fieldDraftKey]);

  const recordEvent = useCallback(
    (type: SecurityEvent["type"], message: string) => {
      const ev: SecurityEvent = {
        type,
        timestamp: new Date().toISOString(),
        detail: message,
      };
      setSecurityLog((prev) => [...prev, ev]);
      setWarningBanner(message);
    },
    [],
  );

  const doSubmit = useCallback(
    (autoSubmitted: boolean) => {
      if (submittedRef.current) return;
      const structuredAnswers: SubmissionAnswer[] = questions.map((q) => {
        if (q.fields && q.fields.length > 0) {
          return {
            questionId: q.id,
            answer: serializeQuestionFields(q.fields, fieldDraftMap[q.id] ?? {}),
          };
        }
        return {
          questionId: q.id,
          answer: answerMap[q.id] ?? "",
        };
      });
      const hasAnyStructured = questions.some((q, idx) =>
        q.fields && q.fields.length > 0
          ? hasAnyFieldValue(q.fields, fieldDraftMap[q.id] ?? {})
          : (structuredAnswers[idx]?.answer ?? "").trim().length > 0,
      );
      if (!autoSubmitted && !hasAnyStructured && !notes.trim() && !file) {
        toast({
          title: "Entrega vacía",
          description:
            "Responde al menos un ejercicio o adjunta una evidencia antes de enviar.",
        });
        return;
      }

      submittedRef.current = true;
      const durationSeconds = startedAtIso
        ? Math.max(
            1,
            Math.round((Date.now() - new Date(startedAtIso).getTime()) / 1000),
          )
        : null;

      create.mutate(
        {
          id: assignment.id,
          data: {
            studentName: studentName.trim() || "Estudiante",
            answerText: notes.trim(),
            answers: structuredAnswers,
            fileUrl: file?.url ?? null,
            fileName: file?.name ?? null,
            fileContentType: file?.type ?? null,
            startedAt: startedAtIso,
            durationSeconds,
            autoSubmitted,
            tabSwitchCount,
            fullscreenExitCount,
            copyAttemptCount,
            securityLog,
          },
        },
        {
          onSuccess: () => {
            try {
              localStorage.removeItem(draftKey);
              localStorage.removeItem(fieldDraftKey);
            } catch {
              /* ignore */
            }
            if (document.fullscreenElement) {
              document.exitFullscreen?.().catch(() => {});
            }
            setExamStarted(false);
            setFieldDraftMap({});
            setAnswerMap({});
            setNotes("");
            setFile(null);
            inv();
            toast({
              title: autoSubmitted
                ? "Tiempo agotado · Examen enviado"
                : "Entrega registrada",
              description: autoSubmitted
                ? "Tus respuestas se guardaron automáticamente."
                : "Tu profesor ya puede revisar tu trabajo.",
            });
          },
          onError: (err) => {
            submittedRef.current = false;
            toast({
              title: "No se pudo enviar la entrega",
              description:
                err instanceof Error ? err.message : "Intenta nuevamente.",
              variant: "destructive",
            });
          },
        },
      );
    },
    [
      answerMap,
      assignment.id,
      copyAttemptCount,
      create,
      draftKey,
      fieldDraftKey,
      fieldDraftMap,
      file,
      fullscreenExitCount,
      inv,
      notes,
      questions,
      securityLog,
      startedAtIso,
      studentName,
      tabSwitchCount,
      toast,
    ],
  );

  // Countdown timer when secure exam is active
  useEffect(() => {
    if (!examStarted || !assignment.timeLimitMinutes) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          doSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [examStarted, assignment.timeLimitMinutes, doSubmit]);

  // Tab switch, focus loss, fullscreen & anti-copy listeners during secure exam
  useEffect(() => {
    if (!examStarted) return;

    const onVisibility = () => {
      if (document.hidden) {
        setTabSwitchCount((c) => c + 1);
        recordEvent(
          "tab_switch",
          "Se detectó un cambio de pestaña. Esta incidencia quedó registrada para el profesor.",
        );
      }
    };

    const onBlur = () => {
      if (!document.hidden) {
        setTabSwitchCount((c) => c + 1);
        recordEvent(
          "window_blur",
          "Saliste de la ventana del examen. Mantén el foco dentro de Aulink.",
        );
      }
    };

    const onFullscreen = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active && assignment.requireFullscreen && !submittedRef.current) {
        setFullscreenExitCount((c) => c + 1);
        recordEvent(
          "fullscreen_exit",
          "Saliste de pantalla completa. Vuelve a activarla para continuar.",
        );
      }
    };

    const onBlockCopy = (e: ClipboardEvent) => {
      if (!assignment.blockCopyPaste) return;
      e.preventDefault();
      setCopyAttemptCount((c) => c + 1);
      recordEvent(
        e.type === "paste" ? "paste_blocked" : "copy_blocked",
        e.type === "paste"
          ? "Pegar contenido está deshabilitado durante el examen."
          : "Copiar texto está deshabilitado durante el examen.",
      );
    };

    const onContextMenu = (e: MouseEvent) => {
      if (!assignment.blockCopyPaste) return;
      e.preventDefault();
      setCopyAttemptCount((c) => c + 1);
      recordEvent(
        "context_menu_blocked",
        "El menú contextual está deshabilitado durante el examen.",
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!assignment.blockCopyPaste) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (
        (mod && ["c", "v", "x", "p", "u"].includes(key)) ||
        e.key === "F12"
      ) {
        e.preventDefault();
        setCopyAttemptCount((c) => c + 1);
        recordEvent(
          key === "v" ? "paste_blocked" : "copy_blocked",
          "Atajo de copiar/pegar o inspección bloqueado durante el examen.",
        );
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("copy", onBlockCopy);
    document.addEventListener("cut", onBlockCopy);
    document.addEventListener("paste", onBlockCopy);
    document.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("copy", onBlockCopy);
      document.removeEventListener("cut", onBlockCopy);
      document.removeEventListener("paste", onBlockCopy);
      document.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [
    examStarted,
    assignment.blockCopyPaste,
    assignment.requireFullscreen,
    recordEvent,
  ]);

  const startSecureExam = async () => {
    submittedRef.current = false;
    setStartedAtIso(new Date().toISOString());
    setSecondsLeft((assignment.timeLimitMinutes ?? 45) * 60);
    setTabSwitchCount(0);
    setFullscreenExitCount(0);
    setCopyAttemptCount(0);
    setSecurityLog([]);
    setWarningBanner(null);
    if (assignment.requireFullscreen) {
      try {
        await document.documentElement.requestFullscreen?.();
        setIsFullscreen(true);
      } catch {
        setIsFullscreen(false);
      }
    }
    setExamStarted(true);
  };

  if (isLocked) {
    return (
      <div
        className="rounded-md border border-border bg-card p-6 text-center"
        data-testid="panel-exam-locked"
      >
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-md bg-secondary text-foreground">
          <Lock className="h-5 w-5" />
        </div>
        <h3 className="mt-3 font-display text-lg font-bold">
          Intento único completado
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Ya enviaste esta evaluación. Tu profesor revisará tus respuestas y te
          dejará la calificación aquí abajo.
        </p>
      </div>
    );
  }

  // Pre-exam briefing gate for secure exams
  if (assignment.isSecureExam && !examStarted) {
    return (
      <div
        className="space-y-4 rounded-md border-2 border-foreground bg-card p-6"
        data-testid="panel-secure-exam-gate"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
              Modo examen seguro
            </p>
            <h3 className="font-display text-xl font-bold">
              Antes de iniciar {assignment.title}
            </h3>
          </div>
        </div>

        <ul className="space-y-2 rounded-md border border-border bg-secondary/40 p-4 text-sm">
          {assignment.timeLimitMinutes && (
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-accent" />
              <span>
                Tienes{" "}
                <strong>{assignment.timeLimitMinutes} minutos</strong>. Al
                terminar el reloj, tus respuestas se envían automáticamente.
              </span>
            </li>
          )}
          {assignment.requireFullscreen && (
            <li className="flex items-center gap-2">
              <Maximize2 className="h-4 w-4 text-accent" />
              <span>
                Se abrirá en <strong>pantalla completa</strong> y cualquier
                cambio de pestaña quedará registrado para el profesor.
              </span>
            </li>
          )}
          {assignment.blockCopyPaste && (
            <li className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-accent" />
              <span>
                Copiar, pegar y el menú contextual estarán{" "}
                <strong>bloqueados</strong> durante toda la prueba.
              </span>
            </li>
          )}
          {assignment.maxAttempts === 1 && (
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              <span>
                <strong>Un solo intento</strong>: revisa tus respuestas antes de
                enviar.
              </span>
            </li>
          )}
        </ul>

        <div className="space-y-1.5">
          <Label htmlFor="exam-student-name">Tu nombre</Label>
          <Input
            id="exam-student-name"
            data-testid="input-student-name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Nombre del estudiante"
          />
        </div>

        <Button
          type="button"
          data-testid="button-start-secure-exam"
          onClick={startSecureExam}
          className="w-full"
          size="lg"
        >
          <ShieldCheck className="mr-2 h-4 w-4" /> Iniciar examen seguro
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        doSubmit(false);
      }}
      className={cn(
        "space-y-4 rounded-md border bg-card p-5",
        examStarted && "border-2 border-accent select-none",
      )}
      data-testid="form-submission"
    >
      {examStarted && (
        <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 rounded-md border border-foreground bg-foreground px-4 py-3 text-background">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span>Examen seguro en curso</span>
          </div>
          <div className="flex items-center gap-3">
            {assignment.requireFullscreen && !isFullscreen && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  document.documentElement.requestFullscreen?.().catch(() => {})
                }
              >
                <Maximize2 className="mr-1.5 h-3.5 w-3.5" /> Pantalla completa
              </Button>
            )}
            {assignment.timeLimitMinutes && (
              <span
                data-testid="text-exam-timer"
                className={cn(
                  "rounded-sm px-2.5 py-1 font-mono text-sm font-bold tabular-nums",
                  secondsLeft <= 300
                    ? "bg-accent text-accent-foreground"
                    : "bg-background/15 text-background",
                )}
              >
                <Clock className="mr-1.5 inline h-3.5 w-3.5" />
                {fmtTimer(secondsLeft)}
              </span>
            )}
          </div>
        </div>
      )}

      {warningBanner && (
        <div
          className="flex items-start gap-2.5 rounded-md border border-accent bg-accent/10 p-3 text-xs text-foreground"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>{warningBanner}</span>
        </div>
      )}

      {!examStarted && (
        <div>
          <h3 className="font-display text-xl font-bold">
            {questions.length > 0
              ? "Resolver ejercicios en el aula"
              : "Enviar entrega"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {questions.length > 0
              ? "Completa todas tus respuestas y pruebas de escritorio directamente aquí, sin usar papel. Tu avance se guarda automáticamente."
              : "Escribe tu respuesta y/o adjunta un archivo complementario."}
          </p>
        </div>
      )}

      {!examStarted && (
        <div className="space-y-1.5">
          <Label>Tu nombre</Label>
          <Input
            data-testid="input-student-name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />
        </div>
      )}

      {questions.length > 0 && (
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="space-y-2 rounded-md border border-border bg-secondary/25 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label
                  htmlFor={`q-${q.id}`}
                  className="flex items-center gap-2 text-sm font-semibold"
                >
                  {q.inputType === "code" ? (
                    <Code2 className="h-4 w-4 text-accent" />
                  ) : (
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span>{q.title}</span>
                </Label>
                {q.points > 0 && (
                  <span className="font-mono text-[11px] font-medium text-muted-foreground">
                    {q.points} pts
                  </span>
                )}
              </div>
              <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                {q.prompt}
              </p>
              {q.fields && q.fields.length > 0 ? (
                <QuestionFormFields
                  questionId={q.id}
                  fields={q.fields}
                  values={fieldDraftMap[q.id] ?? {}}
                  onChange={(fieldKey, value) =>
                    setFieldDraftMap((prev) => ({
                      ...prev,
                      [q.id]: { ...(prev[q.id] ?? {}), [fieldKey]: value },
                    }))
                  }
                />
              ) : (
                <>
                  {q.inputType !== "code" && (
                    <TraceTableBuilder
                      onInsert={(mdTable) =>
                        setAnswerMap((prev) => {
                          const current = (prev[q.id] ?? "").trim();
                          return {
                            ...prev,
                            [q.id]: current ? `${current}\n\n${mdTable}` : mdTable,
                          };
                        })
                      }
                    />
                  )}
                  <Textarea
                    id={`q-${q.id}`}
                    data-testid={`input-question-${idx}`}
                    rows={q.inputType === "code" ? 6 : 4}
                    spellCheck={q.inputType !== "code"}
                    value={answerMap[q.id] ?? ""}
                    onKeyDown={(e) => {
                      if (q.inputType === "code" && e.key === "Tab") {
                        e.preventDefault();
                        const el = e.currentTarget;
                        const start = el.selectionStart;
                        const end = el.selectionEnd;
                        const val = answerMap[q.id] ?? "";
                        const next = `${val.slice(0, start)}  ${val.slice(end)}`;
                        setAnswerMap((prev) => ({ ...prev, [q.id]: next }));
                        requestAnimationFrame(() => {
                          el.selectionStart = el.selectionEnd = start + 2;
                        });
                      }
                    }}
                    onChange={(e) =>
                      setAnswerMap((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    className={cn(
                      "bg-card",
                      q.inputType === "code" && "font-mono text-xs leading-relaxed",
                    )}
                    placeholder={
                      q.inputType === "code"
                        ? "// Escribe aquí tu código C# (puedes usar Tab para sangría)..."
                        : "Escribe aquí tu respuesta o usa la tabla de seguimiento digital de arriba..."
                    }
                  />
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1.5">
        <Label>
          {questions.length > 0
            ? "Notas adicionales o comentarios (opcional)"
            : "Tu respuesta"}
        </Label>
        <Textarea
          data-testid="input-answer-text"
          rows={questions.length > 0 ? 3 : 5}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            questions.length > 0
              ? "¿Algo que quieras comentar a tu profesor sobre esta entrega?"
              : "Escribe aquí tu desarrollo, respuestas o enlace..."
          }
        />
      </div>

      {!examStarted && (
        <FileUploadField
          label="Adjuntar archivo complementario opcional (captura, .cs, .zip o PDF)"
          value={file}
          onChange={setFile}
        />
      )}

      <Button
        data-testid="button-submit-assignment"
        type="submit"
        disabled={create.isPending}
        className="w-full"
        size="lg"
      >
        <Send className="mr-2 h-4 w-4" />
        {create.isPending
          ? "Enviando…"
          : examStarted
            ? "Finalizar y entregar examen"
            : "Enviar entrega"}
      </Button>
    </form>
  );
}
