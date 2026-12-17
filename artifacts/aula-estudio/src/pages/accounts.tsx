import { useEffect, useState, type FormEvent } from "react";
import {
  Bell,
  KeyRound,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useAuth, type AuthUser } from "@/lib/auth";
import { PageHeader } from "@/components/kit";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface SmtpStatus {
  configured: boolean;
  host: string | null;
  port: number;
  from: string | null;
}

interface WhatsAppStatus {
  configured: boolean;
  from: string | null;
  templates: {
    otp: string;
    graded: string;
    submitted: string;
    reminder: string;
  };
}

export default function Accounts() {
  const { user: currentUser, isTeacherAccount, refresh } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [smtpStatus, setSmtpStatus] = useState<SmtpStatus | null>(null);
  const [testEmailTo, setTestEmailTo] = useState("");
  const [sendingTest, setSendingTest] = useState(false);

  // WhatsApp (Zoho CPaaS) state
  const [waStatus, setWaStatus] = useState<WhatsAppStatus | null>(null);
  const [testWaTo, setTestWaTo] = useState("");
  const [sendingWaTest, setSendingWaTest] = useState(false);
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const [sendingReminder, setSendingReminder] = useState(false);

  // Create user form
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"estudiante" | "profesor">("estudiante");
  const [creating, setCreating] = useState(false);

  // Edit user name & phone state
  const [editId, setEditId] = useState<string | null>(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [savingName, setSavingName] = useState(false);

  // Reset password state
  const [resetId, setResetId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");

  // Change own password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingOwn, setChangingOwn] = useState(false);

  async function loadUsers() {
    setLoading(true);
    try {
      const [usersRes, smtpRes, waRes] = await Promise.all([
        fetch("/api/auth/users", { credentials: "include" }),
        fetch("/api/auth/smtp-status", { credentials: "include" }),
        fetch("/api/auth/whatsapp-status", { credentials: "include" }),
      ]);
      if (usersRes.ok) {
        setUsers((await usersRes.json()) as AuthUser[]);
      }
      if (smtpRes.ok) {
        setSmtpStatus((await smtpRes.json()) as SmtpStatus);
      }
      if (waRes.ok) {
        setWaStatus((await waRes.json()) as WhatsAppStatus);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSendWaTest(e: FormEvent) {
    e.preventDefault();
    setSendingWaTest(true);
    try {
      const res = await fetch("/api/auth/whatsapp-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(testWaTo.trim() ? { to: testWaTo.trim() } : {}),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; to?: string };
      if (!res.ok) {
        toast({
          title: data.error || "No se pudo enviar la prueba por WhatsApp",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Mensaje de prueba enviado por WhatsApp",
        description: `Enviado a ${data.to ?? currentUser?.phone}.`,
      });
    } finally {
      setSendingWaTest(false);
    }
  }

  async function handleSendReminder(e: FormEvent) {
    e.preventDefault();
    setSendingReminder(true);
    try {
      const res = await fetch("/api/auth/whatsapp-reminder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: reminderTitle.trim(),
          dateLabel: reminderDate.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; sentCount?: number };
      if (!res.ok) {
        toast({
          title: data.error || "No se pudo enviar el recordatorio",
          variant: "destructive",
        });
        return;
      }
      setReminderTitle("");
      setReminderDate("");
      toast({
        title: "Recordatorio enviado por WhatsApp",
        description: `Notificado a ${data.sentCount ?? 1} alumno(s).`,
      });
    } finally {
      setSendingReminder(false);
    }
  }

  async function handleSendTestEmail(e: FormEvent) {
    e.preventDefault();
    setSendingTest(true);
    try {
      const res = await fetch("/api/auth/smtp-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(testEmailTo.trim() ? { to: testEmailTo.trim() } : {}),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; to?: string };
      if (!res.ok) {
        toast({
          title: data.error || "No se pudo enviar el correo de prueba",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Correo de prueba enviado",
        description: `Revisa la bandeja de ${data.to ?? currentUser?.email}.`,
      });
    } finally {
      setSendingTest(false);
    }
  }

  useEffect(() => {
    if (isTeacherAccount) void loadUsers();
  }, [isTeacherAccount]);

  if (!isTeacherAccount) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Solo el profesor puede administrar las cuentas locales.
        </p>
      </div>
    );
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/auth/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ firstName, lastName, email, password, role }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast({ title: data.error || "No se pudo crear la cuenta", variant: "destructive" });
        return;
      }
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setRole("estudiante");
      toast({ title: "Cuenta creada correctamente" });
      await loadUsers();
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveName(id: string, isSelf: boolean) {
    const trimmedFirst = editFirstName.trim();
    if (!trimmedFirst) {
      toast({ title: "El nombre no puede quedar vacío", variant: "destructive" });
      return;
    }
    setSavingName(true);
    try {
      const res = await fetch(`/api/auth/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          firstName: trimmedFirst,
          lastName: editLastName.trim(),
          phone: editPhone.trim(),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        toast({ title: data.error || "No se pudo actualizar los datos", variant: "destructive" });
        return;
      }
      setEditId(null);
      setEditFirstName("");
      setEditLastName("");
      setEditPhone("");
      toast({ title: "Datos actualizados" });
      await loadUsers();
      if (isSelf) {
        await refresh();
      }
    } finally {
      setSavingName(false);
    }
  }

  async function handleResetPassword(id: string) {
    if (resetPassword.length < 6) {
      toast({ title: "La contraseña debe tener al menos 6 caracteres", variant: "destructive" });
      return;
    }
    const res = await fetch(`/api/auth/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password: resetPassword }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      toast({ title: data.error || "Error al actualizar la contraseña", variant: "destructive" });
      return;
    }
    setResetId(null);
    setResetPassword("");
    toast({ title: "Contraseña actualizada" });
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/auth/users/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      toast({ title: data.error || "No se pudo eliminar", variant: "destructive" });
      return;
    }
    toast({ title: "Cuenta eliminada" });
    await loadUsers();
  }

  async function handleChangeOwn(e: FormEvent) {
    e.preventDefault();
    setChangingOwn(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast({ title: data.error || "No se pudo cambiar la contraseña", variant: "destructive" });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast({ title: "Tu contraseña ha sido actualizada" });
    } finally {
      setChangingOwn(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Administración local"
        title="Cuentas y contraseñas"
        lead="Crea cuentas de alumnos o docentes y restablece contraseñas sin servicios externos."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-lg border border-border bg-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Usuarios registrados</h2>
            <span className="font-mono text-xs text-muted-foreground">{users.length} cuentas</span>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground">Cargando cuentas...</p>
          ) : (
            <ul className="divide-y divide-border">
              {users.map((u) => {
                const name =
                  [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email || "Usuario";
                const isSelf = currentUser?.id === u.id;
                return (
                  <li key={u.id} className="space-y-3 py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {u.profileImageUrl ? (
                          <img
                            src={u.profileImageUrl}
                            alt={name}
                            className="h-9 w-9 shrink-0 rounded-sm border border-border object-cover"
                          />
                        ) : (
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-secondary font-mono text-xs font-semibold text-foreground">
                            {name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">{name}</span>
                            <span
                              className={
                                u.role === "profesor"
                                  ? "inline-flex items-center gap-1 rounded-sm border border-accent/30 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent"
                                  : "inline-flex items-center gap-1 rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                              }
                            >
                              {u.role === "profesor" ? (
                                <>
                                  <ShieldCheck className="h-3 w-3" /> Profesor
                                </>
                              ) : (
                                <>
                                  <UserIcon className="h-3 w-3" /> Alumno
                                </>
                              )}
                            </span>
                            {isSelf && (
                              <span className="inline-flex items-center rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-700">
                                Tú
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                            {u.email}
                            {u.phone ? ` · ${u.phone}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          data-testid={`button-edit-name-${u.id}`}
                          onClick={() => {
                            if (editId === u.id) {
                              setEditId(null);
                            } else {
                              setEditId(u.id);
                              setEditFirstName(u.firstName ?? "");
                              setEditLastName(u.lastName ?? "");
                              setEditPhone(u.phone ?? "");
                              setResetId(null);
                            }
                          }}
                        >
                          <Pencil className="mr-1.5 h-3.5 w-3.5" /> Editar datos
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setResetId(resetId === u.id ? null : u.id);
                            setResetPassword("");
                            setEditId(null);
                          }}
                        >
                          <KeyRound className="mr-1.5 h-3.5 w-3.5" /> Nueva clave
                        </Button>
                        {!isSelf && (
                          <Confirm
                            title={`¿Eliminar la cuenta ${u.email}?`}
                            text="Esta persona perderá acceso inmediatamente."
                            onConfirm={() => void handleDelete(u.id)}
                            trigger={
                              <button
                                type="button"
                                aria-label="Eliminar cuenta"
                                className="rounded-sm p-2 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            }
                          />
                        )}
                      </div>
                    </div>

                    {editId === u.id && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleSaveName(u.id, isSelf);
                        }}
                        className="flex flex-col gap-2 rounded-md border border-border bg-secondary/40 p-3 sm:flex-row sm:items-end"
                      >
                        <div className="flex-1 space-y-1">
                          <label className="text-[11px] font-medium text-muted-foreground">Nombre</label>
                          <Input
                            required
                            value={editFirstName}
                            onChange={(e) => setEditFirstName(e.target.value)}
                            placeholder="Nombre"
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <label className="text-[11px] font-medium text-muted-foreground">Apellido</label>
                          <Input
                            value={editLastName}
                            onChange={(e) => setEditLastName(e.target.value)}
                            placeholder="Apellido (opcional)"
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <label className="text-[11px] font-medium text-muted-foreground">WhatsApp</label>
                          <Input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            placeholder="+1 809 555 1234"
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Button type="submit" size="sm" disabled={savingName}>
                            {savingName ? "Guardando..." : "Guardar"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditId(null)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </form>
                    )}

                    {resetId === u.id && (
                      <div className="flex flex-col gap-2 rounded-md border border-border bg-secondary/40 p-3 sm:flex-row sm:items-center">
                        <Input
                          type="password"
                          value={resetPassword}
                          onChange={(e) => setResetPassword(e.target.value)}
                          placeholder="Nueva contraseña (mín. 6 caracteres)"
                          className="h-8 w-full text-xs sm:max-w-xs"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleResetPassword(u.id)}
                        >
                          Guardar
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-lg border border-border bg-card p-6">
            <h2 className="mb-4 font-display text-lg font-bold">Crear nueva cuenta</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Nombre</label>
                  <Input
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ej. Lucas"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Apellido</label>
                  <Input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Opcional"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Correo electrónico</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alumno@aulink.local"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Contraseña inicial</label>
                <Input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Rol</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as "estudiante" | "profesor")}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  <option value="estudiante">Alumno</option>
                  <option value="profesor">Profesor</option>
                </select>
              </div>
              <Button type="submit" disabled={creating} className="w-full">
                <Plus className="mr-1.5 h-4 w-4" />
                {creating ? "Creando..." : "Crear cuenta"}
              </Button>
            </form>
          </section>

          <section className="rounded-lg border border-border bg-card p-6">
            <h2 className="mb-4 font-display text-lg font-bold">Cambiar mi contraseña</h2>
            <form onSubmit={handleChangeOwn} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Contraseña actual</label>
                <Input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Nueva contraseña</label>
                <Input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <Button type="submit" variant="outline" disabled={changingOwn} className="w-full">
                {changingOwn ? "Actualizando..." : "Actualizar contraseña"}
              </Button>
            </form>
          </section>

          <section className="rounded-lg border border-border bg-card p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent" />
                <h2 className="font-display text-lg font-bold">Correo Zoho SMTP</h2>
              </div>
              <span
                className={
                  smtpStatus?.configured
                    ? "rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-700"
                    : "rounded-sm border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                }
              >
                {smtpStatus?.configured ? "Activo" : "Sin configurar"}
              </span>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">
              {smtpStatus?.configured
                ? `Servidor ${smtpStatus.host}:${smtpStatus.port} · Remitente ${smtpStatus.from ?? "Zoho"}`
                : "Agrega la variable de entorno SMTP_PASS para activar los correos por Zoho SMTP."}
            </p>
            {smtpStatus?.configured && (
              <form onSubmit={handleSendTestEmail} className="space-y-2.5">
                <Input
                  type="email"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  placeholder={`Destino (por defecto ${currentUser?.email ?? ""})`}
                  className="h-8 text-xs"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={sendingTest}
                  className="w-full"
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  {sendingTest ? "Enviando prueba..." : "Enviar correo de prueba"}
                </Button>
              </form>
            )}
          </section>

          <section className="rounded-lg border border-border bg-card p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-accent" />
                <h2 className="font-display text-lg font-bold">WhatsApp (Zoho CPaaS)</h2>
              </div>
              <span
                className={
                  waStatus?.configured
                    ? "rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-700"
                    : "rounded-sm border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                }
              >
                {waStatus?.configured ? "Activo" : "Sin configurar"}
              </span>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">
              {waStatus?.configured
                ? `Remitente +${waStatus.from} · Plantillas: ${waStatus.templates.otp}, ${waStatus.templates.graded}, ${waStatus.templates.submitted}, ${waStatus.templates.reminder}`
                : "Agrega ZOHO_WHATSAPP_API_KEY y ZOHO_WHATSAPP_FROM para activar avisos por WhatsApp."}
            </p>
            {waStatus?.configured && (
              <div className="space-y-4">
                <form onSubmit={handleSendWaTest} className="space-y-2">
                  <Input
                    type="tel"
                    value={testWaTo}
                    onChange={(e) => setTestWaTo(e.target.value)}
                    placeholder={`Número prueba (por defecto ${currentUser?.phone || "+1809..."})`}
                    className="h-8 text-xs"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    disabled={sendingWaTest}
                    className="w-full"
                  >
                    <Send className="mr-1.5 h-3.5 w-3.5" />
                    {sendingWaTest ? "Enviando..." : "Enviar prueba por WhatsApp"}
                  </Button>
                </form>

                <form
                  onSubmit={handleSendReminder}
                  className="space-y-2 border-t border-border pt-3"
                >
                  <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Bell className="h-3.5 w-3.5 text-accent" /> Enviar recordatorio al alumno
                  </p>
                  <Input
                    required
                    value={reminderTitle}
                    onChange={(e) => setReminderTitle(e.target.value)}
                    placeholder="Ej. Clase 02: Variables y tipos en C#"
                    className="h-8 text-xs"
                  />
                  <Input
                    required
                    value={reminderDate}
                    onChange={(e) => setReminderDate(e.target.value)}
                    placeholder="Ej. Sábado 19 dic · 10:00 AM"
                    className="h-8 text-xs"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={sendingReminder}
                    className="w-full"
                  >
                    {sendingReminder ? "Enviando recordatorio..." : "Enviar recordatorio por WhatsApp"}
                  </Button>
                </form>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
