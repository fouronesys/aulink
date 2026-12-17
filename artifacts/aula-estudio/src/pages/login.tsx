import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, LogIn, Mail } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Login() {
  const { login } = useAuth();
  const [mode, setMode] = useState<"login" | "forgot" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Password reset via Zoho SMTP
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    const res = await login(email.trim(), password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Credenciales inválidas.");
    }
  }

  async function handleForgotSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "No se pudo enviar el código.");
        return;
      }
      setInfo(data.message || "Código enviado. Revisa tu bandeja de entrada.");
      setMode("reset");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: resetEmail.trim(),
          code: resetCode.trim(),
          newPassword: resetNewPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No se pudo restablecer la contraseña.");
        return;
      }
      setEmail(resetEmail.trim());
      setPassword("");
      setResetCode("");
      setResetNewPassword("");
      setMode("login");
      setInfo("Contraseña restablecida correctamente. Ya puedes iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-background md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="hidden flex-col justify-between border-r border-sidebar-border bg-sidebar p-10 text-sidebar-foreground md:flex">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="h-9 w-9 shrink-0">
            <rect width="36" height="36" rx="4" fill="#1C2024" stroke="#2D3238" strokeWidth="1" />
            <path
              d="M8.5 26L14.5 10H18L24 26"
              stroke="#F5F5F3"
              strokeWidth="2.6"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <path d="M11.5 20.5H21" stroke="#E63B2E" strokeWidth="2.6" strokeLinecap="square" />
            <rect x="25.5" y="22.5" width="4" height="4" fill="#E63B2E" />
          </svg>
          <div>
            <p className="font-display text-lg font-bold leading-none tracking-tight text-white">
              Aulink
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/50">
              Programación · C# y Unity
            </p>
          </div>
        </div>

        <div className="max-w-md space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sidebar-primary">
            Bloque 01 · 12 semanas
          </p>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
            Tu espacio de estudio, práctica y evaluación.
          </h1>
          <p className="text-sm leading-relaxed text-sidebar-foreground/70">
            Inicia sesión con tu cuenta local de Profesor o Alumno para acceder al plan de clases,
            lecciones por día, fichas prácticas y exámenes supervisados.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-sidebar-border pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/45">
          <span>Acceso local privado</span>
          <span>Mié · Jue · Sáb</span>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-6 md:py-12">
        <div className="w-full max-w-sm space-y-7">
          <div className="flex items-center gap-3 md:hidden">
            <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="h-9 w-9 shrink-0">
              <rect width="36" height="36" rx="4" fill="#1C2024" stroke="#2D3238" strokeWidth="1" />
              <path
                d="M8.5 26L14.5 10H18L24 26"
                stroke="#F5F5F3"
                strokeWidth="2.6"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
              <path d="M11.5 20.5H21" stroke="#E63B2E" strokeWidth="2.6" strokeLinecap="square" />
              <rect x="25.5" y="22.5" width="4" height="4" fill="#E63B2E" />
            </svg>
            <div>
              <p className="font-display text-lg font-bold leading-none tracking-tight text-foreground">
                Aulink
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Programación · C# y Unity
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              {mode === "login" ? "Acceso al aula" : "Recuperación de acceso"}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
              {mode === "login"
                ? "Iniciar sesión"
                : mode === "forgot"
                  ? "Recuperar contraseña"
                  : "Ingresa tu código"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {mode === "login"
                ? "Ingresa el correo y la contraseña asignados para tu cuenta."
                : mode === "forgot"
                  ? "Te enviaremos un código de 6 dígitos por correo para restablecer tu clave."
                  : `Ingresa el código enviado a ${resetEmail} y define tu nueva contraseña.`}
            </p>
          </div>

          {info && (
            <div className="flex items-start gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {mode === "login" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-medium text-foreground">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-email"
                    data-testid="input-login-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu-correo@aulink.local"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="text-xs font-medium text-foreground">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setResetEmail(email);
                      setError(null);
                      setInfo(null);
                    }}
                    className="text-xs text-muted-foreground hover:text-accent hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-password"
                    data-testid="input-login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  data-testid="text-login-error"
                  className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                data-testid="button-login-submit"
                disabled={submitting}
                className="w-full"
              >
                <LogIn className="mr-2 h-4 w-4" />
                {submitting ? "Verificando..." : "Entrar al aula"}
              </Button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="forgot-email" className="text-xs font-medium text-foreground">
                  Correo registrado
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="forgot-email"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    className="pl-9"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={submitting} className="w-full">
                <KeyRound className="mr-2 h-4 w-4" />
                {submitting ? "Enviando código..." : "Enviar código por correo"}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setInfo(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Volver a iniciar sesión
              </button>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reset-code" className="text-xs font-medium text-foreground">
                  Código de 6 dígitos
                </label>
                <Input
                  id="reset-code"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="font-mono tracking-[0.25em]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reset-new-password" className="text-xs font-medium text-foreground">
                  Nueva contraseña
                </label>
                <Input
                  id="reset-new-password"
                  type="password"
                  required
                  minLength={6}
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>

              {error && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={submitting} className="w-full">
                <KeyRound className="mr-2 h-4 w-4" />
                {submitting ? "Guardando..." : "Restablecer contraseña"}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Volver a iniciar sesión
              </button>
            </form>
          )}

          <p className="border-t border-border pt-4 text-xs text-muted-foreground">
            ¿No tienes cuenta todavía? Solicita acceso directamente al profesor.
          </p>
        </div>
      </div>
    </div>
  );
}
