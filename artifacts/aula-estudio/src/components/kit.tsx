import { useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, Paperclip, Upload, LogIn, AlertTriangle, RotateCw, X, FileText } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useUpload } from "@workspace/object-storage-web";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, fileHref, subjectHue } from "@/lib/app";

export function PageHeader({ eyebrow, title, lead, actions }: { eyebrow: string; title: string; lead?: string; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.22em] text-primary/70">{eyebrow}</p>
        <h1 className="text-4xl md:text-5xl font-medium leading-[1.05]">{title}</h1>
        {lead && <p className="mt-3 max-w-xl text-muted-foreground">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SubjectTag({ subject }: { subject: string }) {
  const h = subjectHue(subject);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ background: `hsl(${h} 60% 50% / .13)`, color: `hsl(${h} 60% 28%)` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: `hsl(${h} 65% 45%)` }} />
      {subject}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const cls =
    status === "calificada"
      ? "bg-[hsl(158_40%_36%/.14)] text-[hsl(158_45%_24%)]"
      : status === "entregada"
        ? "bg-accent/25 text-[hsl(30_70%_28%)]"
        : "bg-primary/10 text-primary";
  return (
    <span data-testid={`status-${status}`} className={cn("rounded-md px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider", cls)}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function CheckBox({ checked, onClick, disabled, testId, size = "md" }: { checked: boolean; onClick: () => void; disabled?: boolean; testId?: string; size?: "md" | "lg" }) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={checked}
      className={cn(
        "grid shrink-0 place-items-center rounded-lg border-2 transition-all duration-200 disabled:opacity-60",
        size === "lg" ? "h-9 w-9" : "h-6 w-6",
        checked ? "border-[hsl(158_40%_34%)] bg-[hsl(158_40%_34%)] text-white" : "border-input bg-card hover:border-primary hover:-translate-y-px",
      )}
    >
      {checked && <Check key="on" className={cn("pop-check", size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5")} strokeWidth={3} />}
    </button>
  );
}

export function Stagger({ children, i = 0, className }: { children: ReactNode; i?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(i, 12) * 0.045, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function EmptyState({ title, text, action, icon }: { title: string; text: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="ruled relative overflow-hidden rounded-2xl border border-dashed border-input bg-card/60 px-6 py-14 text-center">
      <div className="mx-auto mb-4 grid h-14 w-14 rotate-[-4deg] place-items-center rounded-xl bg-accent/30 text-primary">
        {icon ?? <FileText className="h-6 w-6" />}
      </div>
      <h3 className="text-2xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry, text = "No pudimos cargar esta sección." }: { onRetry: () => void; text?: string }) {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
      <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-destructive" />
      <h3 className="text-xl">Algo se traspapeló</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      <Button data-testid="button-retry" variant="outline" className="mt-5" onClick={onRetry}>
        <RotateCw className="mr-2 h-4 w-4" /> Reintentar
      </Button>
    </div>
  );
}

export function FileLink({ url, name, testId }: { url: string; name?: string | null; testId?: string }) {
  return (
    <a
      data-testid={testId}
      href={fileHref(url)}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex max-w-full items-center gap-3 rounded-xl border bg-card px-4 py-3 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Paperclip className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{name || "Archivo adjunto"}</span>
        <span className="block text-xs text-muted-foreground group-hover:text-primary">Abrir o descargar</span>
      </span>
    </a>
  );
}

export type UploadedFile = { url: string; name: string; type?: string } | null;

export function FileUploadField({ value, onChange, label = "Archivo adjunto" }: { value: UploadedFile; onChange: (f: UploadedFile) => void; label?: string }) {
  const { isAuthenticated, login } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const pending = useRef<File | null>(null);
  const { uploadFile, isUploading, progress, error } = useUpload({
    onSuccess: (r) => {
      const f = pending.current;
      onChange({ url: r.objectPath, name: f?.name ?? r.metadata?.name ?? "archivo", type: f?.type });
    },
  });

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {value ? (
        <div className="flex items-center gap-2">
          <FileLink url={value.url} name={value.name} testId="link-uploaded-file" />
          <Button data-testid="button-remove-file" type="button" size="icon" variant="ghost" onClick={() => onChange(null)} aria-label="Quitar archivo">
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : !isAuthenticated ? (
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-accent bg-accent/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Para adjuntar archivos necesitas una sesión iniciada.</p>
          <Button data-testid="button-login-upload" type="button" size="sm" onClick={login}>
            <LogIn className="mr-2 h-4 w-4" /> Iniciar sesión para subir archivos
          </Button>
        </div>
      ) : (
        <div>
          <input
            ref={inputRef}
            data-testid="input-file"
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.odt,.txt,.ppt,.pptx,.xls,.xlsx,image/*"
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
            className="relative w-full overflow-hidden rounded-xl border border-dashed border-input bg-card px-4 py-5 text-left transition hover:border-primary"
          >
            <span className="relative z-10 flex items-center gap-3 text-sm">
              <Upload className="h-4 w-4 text-primary" />
              {isUploading ? `Subiendo… ${Math.round(progress)}%` : "Seleccionar archivo (PDF, imagen o documento)"}
            </span>
            {isUploading && (
              <span className="absolute inset-y-0 left-0 bg-accent/30 transition-all" style={{ width: `${progress}%` }} />
            )}
          </button>
          {error && <p className="mt-1 text-xs text-destructive">No se pudo subir el archivo. Inténtalo de nuevo.</p>}
        </div>
      )}
    </div>
  );
}

export function Ring({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth={8} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="hsl(var(--accent))"
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (v / 100) * c }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-3xl leading-none">{Math.round(v)}%</div>
          {label && <div className="mt-1 text-[10px] uppercase tracking-widest opacity-70">{label}</div>}
        </div>
      </div>
    </div>
  );
}
