import { useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Paperclip,
  Upload,
  LogIn,
  AlertTriangle,
  RotateCw,
  X,
  Terminal,
} from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useUpload } from "@workspace/object-storage-web";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, fileHref, subjectHue } from "@/lib/app";

export function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="inline-block h-1.5 w-1.5 bg-accent" />
          {eyebrow}
        </p>
        <h1 className="text-3xl font-bold leading-[1.08] tracking-tight md:text-4xl">
          {title}
        </h1>
        {lead && <p className="mt-2.5 max-w-xl text-sm text-muted-foreground">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SubjectTag({ subject }: { subject: string }) {
  const h = subjectHue(subject);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-secondary/60 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: `hsl(${h} 72% 46%)` }} />
      {subject}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const cls =
    status === "calificada"
      ? "border-[#168053]/30 bg-[#168053]/10 text-[#0F5D3B]"
      : status === "entregada"
        ? "border-accent/35 bg-accent/10 text-accent"
        : "border-border bg-secondary text-muted-foreground";
  return (
    <span
      data-testid={`status-${status}`}
      className={cn(
        "rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]",
        cls,
      )}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function CheckBox({
  checked,
  onClick,
  disabled,
  testId,
  size = "md",
}: {
  checked: boolean;
  onClick: () => void;
  disabled?: boolean;
  testId?: string;
  size?: "md" | "lg";
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={checked}
      className={cn(
        "grid shrink-0 place-items-center rounded-[4px] border transition-all duration-150 disabled:opacity-60",
        size === "lg" ? "h-8 w-8" : "h-5 w-5 mt-0.5",
        checked
          ? "border-[#168053] bg-[#168053] text-white"
          : "border-input bg-card hover:border-foreground",
      )}
    >
      {checked && (
        <Check
          key="on"
          className={cn("pop-check", size === "lg" ? "h-4 w-4" : "h-3 w-3")}
          strokeWidth={3}
        />
      )}
    </button>
  );
}

export function Stagger({
  children,
  i = 0,
  className,
}: {
  children: ReactNode;
  i?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(i, 10) * 0.035,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function EmptyState({
  title,
  text,
  action,
  icon,
}: {
  title: string;
  text: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="tech-grid relative overflow-hidden rounded-md border border-dashed border-input bg-card/80 px-6 py-12 text-center">
      <div className="mx-auto mb-4 grid h-11 w-11 place-items-center rounded-md border border-border bg-background text-foreground">
        {icon ?? <Terminal className="h-5 w-5 text-accent" />}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  onRetry,
  text = "No pudimos cargar esta sección.",
}: {
  onRetry: () => void;
  text?: string;
}) {
  return (
    <div className="rounded-md border border-destructive/35 bg-destructive/5 p-8 text-center">
      <AlertTriangle className="mx-auto mb-3 h-6 w-6 text-destructive" />
      <h3 className="text-lg font-semibold">Error al cargar</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      <Button
        data-testid="button-retry"
        variant="outline"
        className="mt-5"
        onClick={onRetry}
      >
        <RotateCw className="mr-2 h-4 w-4" /> Reintentar
      </Button>
    </div>
  );
}

export function FileLink({
  url,
  name,
  testId,
}: {
  url: string;
  name?: string | null;
  testId?: string;
}) {
  return (
    <a
      data-testid={testId}
      href={fileHref(url)}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex max-w-full items-center gap-3 rounded-md border border-border bg-card px-3.5 py-2.5 transition hover:border-foreground"
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground">
        <Paperclip className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-mono text-xs font-medium">
          {name || "Archivo adjunto"}
        </span>
        <span className="block text-[11px] text-muted-foreground group-hover:text-accent">
          Abrir o descargar
        </span>
      </span>
    </a>
  );
}

export type UploadedFile = { url: string; name: string; type?: string } | null;

export function FileUploadField({
  value,
  onChange,
  label = "Archivo adjunto",
}: {
  value: UploadedFile;
  onChange: (f: UploadedFile) => void;
  label?: string;
}) {
  const { isAuthenticated, login } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const pending = useRef<File | null>(null);
  const { uploadFile, isUploading, progress, error } = useUpload({
    onSuccess: (r) => {
      const f = pending.current;
      onChange({
        url: r.objectPath,
        name: f?.name ?? r.metadata?.name ?? "archivo",
        type: f?.type,
      });
    },
  });

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {value ? (
        <div className="flex items-center gap-2">
          <FileLink url={value.url} name={value.name} testId="link-uploaded-file" />
          <Button
            data-testid="button-remove-file"
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => onChange(null)}
            aria-label="Quitar archivo"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : !isAuthenticated ? (
        <div className="flex flex-col gap-3 rounded-md border border-dashed border-border bg-secondary/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Inicia sesión para subir archivos de código, comprimidos o PDF.
          </p>
          <Button data-testid="button-login-upload" type="button" size="sm" onClick={login}>
            <LogIn className="mr-2 h-3.5 w-3.5" /> Iniciar sesión para subir archivos
          </Button>
        </div>
      ) : (
        <div>
          <input
            ref={inputRef}
            data-testid="input-file"
            type="file"
            className="hidden"
            accept=".zip,.js,.ts,.tsx,.jsx,.py,.html,.css,.json,.md,.sql,.txt,.pdf,.doc,.docx,image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                pending.current = f;
                uploadFile(f);
              }
              e.target.value = "";
            }}
          />
          <button
            type="button"
            data-testid="button-select-file"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="relative w-full overflow-hidden rounded-md border border-dashed border-input bg-card px-4 py-4 text-left transition hover:border-foreground"
          >
            <span className="relative z-10 flex items-center gap-2.5 text-xs font-medium">
              <Upload className="h-4 w-4 text-accent" />
              {isUploading
                ? `Subiendo… ${Math.round(progress)}%`
                : "Seleccionar archivo (.zip, código, PDF o captura)"}
            </span>
            {isUploading && (
              <span
                className="absolute inset-y-0 left-0 bg-accent/15 transition-all"
                style={{ width: `${progress}%` }}
              />
            )}
          </button>
          {error && (
            <p className="mt-1 text-xs text-destructive">
              No se pudo subir el archivo. Inténtalo de nuevo.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function Ring({
  value,
  size = 132,
  label,
}: {
  value: number;
  size?: number;
  label?: string;
}) {
  const r = size / 2 - 7;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={6}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="hsl(var(--accent))"
          strokeWidth={6}
          strokeLinecap="butt"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (v / 100) * c }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-mono text-2xl font-semibold tabular-nums leading-none">
            {Math.round(v)}%
          </div>
          {label && (
            <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] opacity-60">
              {label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
