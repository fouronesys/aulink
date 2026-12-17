import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  KeyRound,
  Mail,
  Save,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function Profile() {
  const { user, refresh } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Email change (2-step via Zoho SMTP)
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [pendingTargetEmail, setPendingTargetEmail] = useState<string | null>(null);
  const [emailCode, setEmailCode] = useState("");
  const [requestingEmail, setRequestingEmail] = useState(false);
  const [confirmingEmail, setConfirmingEmail] = useState(false);

  // Change password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName ?? "");
    setLastName(user.lastName ?? "");
    setPhone(user.phone ?? "");
    setBio(user.bio ?? "");
  }, [user]);

  if (!user) return null;

  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email || "Mi cuenta";
  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase() || "AU";

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast({
        title: "Formato no compatible",
        description: "Usa una imagen JPG, PNG, WebP o GIF.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast({
        title: "Imagen demasiado grande",
        description: "El tamaño máximo para la foto de perfil es 5 MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadingAvatar(true);
    try {
      const reqRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
        }),
      });
      if (!reqRes.ok) {
        const err = (await reqRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "No se pudo preparar la subida.");
      }
      const { uploadURL, objectPath } = (await reqRes.json()) as {
        uploadURL: string;
        objectPath: string;
      };

      const putRes = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        credentials: "include",
        body: file,
      });
      if (!putRes.ok) {
        throw new Error("Error al subir la imagen.");
      }

      const profileRes = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ profileImageUrl: `/api/storage${objectPath}` }),
      });
      if (!profileRes.ok) {
        const err = (await profileRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "No se pudo guardar la foto de perfil.");
      }

      await refresh();
      toast({ title: "Foto de perfil actualizada" });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "No se pudo subir la foto",
        variant: "destructive",
      });
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleRemoveAvatar() {
    setUploadingAvatar(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ profileImageUrl: null }),
      });
      if (!res.ok) {
        toast({ title: "No se pudo quitar la foto", variant: "destructive" });
        return;
      }
      await refresh();
      toast({ title: "Foto de perfil eliminada" });
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!firstName.trim()) {
      toast({ title: "El nombre es obligatorio", variant: "destructive" });
      return;
    }
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast({ title: data.error || "No se pudo guardar tu perfil", variant: "destructive" });
        return;
      }
      await refresh();
      toast({ title: "Perfil actualizado" });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleRequestEmailChange(e: FormEvent) {
    e.preventDefault();
    setRequestingEmail(true);
    try {
      const res = await fetch("/api/auth/profile/request-email-change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          newEmail: newEmail.trim(),
          currentPassword: emailPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        targetEmail?: string;
      };
      if (!res.ok) {
        toast({
          title: data.error || "No se pudo enviar el código de verificación",
          variant: "destructive",
        });
        return;
      }
      setPendingTargetEmail(data.targetEmail ?? newEmail.trim().toLowerCase());
      setEmailPassword("");
      toast({
        title: "Código enviado por correo",
        description: `Revisa la bandeja de ${data.targetEmail ?? newEmail.trim()}.`,
      });
    } finally {
      setRequestingEmail(false);
    }
  }

  async function handleConfirmEmailChange(e: FormEvent) {
    e.preventDefault();
    setConfirmingEmail(true);
    try {
      const res = await fetch("/api/auth/profile/confirm-email-change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: emailCode.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast({
          title: data.error || "Código inválido",
          variant: "destructive",
        });
        return;
      }
      setPendingTargetEmail(null);
      setNewEmail("");
      setEmailCode("");
      await refresh();
      toast({ title: "Correo electrónico actualizado" });
    } finally {
      setConfirmingEmail(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({
        title: "Las contraseñas nuevas no coinciden",
        variant: "destructive",
      });
      return;
    }
    setChangingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast({
          title: data.error || "No se pudo actualizar la contraseña",
          variant: "destructive",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({
        title: "Contraseña actualizada",
        description: "También enviamos un aviso de seguridad a tu correo.",
      });
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Cuenta personal"
        title="Mi perfil"
        lead="Personaliza tu foto, nombre, biografía, correo electrónico y contraseña."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          {/* Avatar + Identity */}
          <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                {user.profileImageUrl ? (
                  <img
                    src={user.profileImageUrl}
                    alt={fullName}
                    className="h-20 w-20 rounded-md border border-border object-cover"
                    data-testid="img-profile-avatar"
                  />
                ) : (
                  <div
                    className="grid h-20 w-20 place-items-center rounded-md border border-border bg-foreground font-mono text-2xl font-bold text-background"
                    data-testid="avatar-profile-initials"
                  >
                    {initials}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-xl font-bold">{fullName}</h2>
                  <span
                    className={
                      user.role === "profesor"
                        ? "inline-flex items-center gap-1 rounded-sm border border-accent/30 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent"
                        : "inline-flex items-center gap-1 rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                    }
                  >
                    {user.role === "profesor" ? (
                      <>
                        <ShieldCheck className="h-3 w-3" /> Profesor
                      </>
                    ) : (
                      <>
                        <UserIcon className="h-3 w-3" /> Alumno
                      </>
                    )}
                  </span>
                </div>
                <p className="truncate font-mono text-xs text-muted-foreground">{user.email}</p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={uploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="button-upload-avatar"
                  >
                    <Camera className="mr-1.5 h-3.5 w-3.5" />
                    {uploadingAvatar ? "Subiendo..." : user.profileImageUrl ? "Cambiar foto" : "Subir foto"}
                  </Button>
                  {user.profileImageUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={uploadingAvatar}
                      onClick={() => void handleRemoveAvatar()}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Quitar
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  JPG, PNG o WebP · Máximo 5 MB.
                </p>
              </div>
            </div>
          </section>

          {/* Personal details */}
          <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
            <h2 className="mb-4 font-display text-lg font-bold">Datos personales</h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="profile-first-name" className="text-xs font-medium">
                    Nombre
                  </label>
                  <Input
                    id="profile-first-name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Tu nombre"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-last-name" className="text-xs font-medium">
                    Apellido
                  </label>
                  <Input
                    id="profile-last-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Opcional"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-phone" className="text-xs font-medium">
                  WhatsApp (con código de país)
                </label>
                <Input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ej. +1 809 555 1234"
                />
                <p className="text-[11px] text-muted-foreground">
                  Se usa para avisos de entregas, calificaciones, recordatorios y códigos OTP por WhatsApp.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="profile-bio" className="text-xs font-medium">
                    Sobre mí / Bio
                  </label>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {bio.length}/320
                  </span>
                </div>
                <Textarea
                  id="profile-bio"
                  rows={3}
                  maxLength={320}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Cuéntanos tus metas con C# y Unity o una breve nota de perfil..."
                />
              </div>

              <Button type="submit" disabled={savingProfile} data-testid="button-save-profile">
                <Save className="mr-1.5 h-4 w-4" />
                {savingProfile ? "Guardando..." : "Guardar cambios"}
              </Button>
            </form>
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          {/* Email change via Zoho SMTP */}
          <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Mail className="h-4 w-4 text-accent" />
              <h2 className="font-display text-lg font-bold">Correo electrónico</h2>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
              Correo actual: <span className="font-mono text-foreground">{user.email}</span>. Para
              cambiarlo, enviaremos un código de verificación de 6 dígitos al nuevo correo.
            </p>

            {!pendingTargetEmail ? (
              <form onSubmit={handleRequestEmailChange} className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="new-email" className="text-xs font-medium">
                    Nuevo correo electrónico
                  </label>
                  <Input
                    id="new-email"
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="nuevo-correo@ejemplo.com"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="email-current-password" className="text-xs font-medium">
                    Contraseña actual
                  </label>
                  <Input
                    id="email-current-password"
                    type="password"
                    required
                    value={emailPassword}
                    onChange={(e) => setEmailPassword(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={requestingEmail}
                  className="w-full"
                >
                  {requestingEmail ? "Enviando código..." : "Enviar código de verificación"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleConfirmEmailChange} className="space-y-3">
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800">
                  <p className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Código enviado a {pendingTargetEmail}
                  </p>
                  <p className="mt-1 text-[11px] opacity-90">
                    Revisa tu bandeja de entrada o spam e ingresa el código de 6 dígitos.
                  </p>
                </div>
                <div className="space-y-1">
                  <label htmlFor="email-code" className="text-xs font-medium">
                    Código de verificación
                  </label>
                  <Input
                    id="email-code"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className="font-mono tracking-[0.25em]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button type="submit" disabled={confirmingEmail} className="flex-1">
                    {confirmingEmail ? "Confirmando..." : "Confirmar nuevo correo"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setPendingTargetEmail(null);
                      setEmailCode("");
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            )}
          </section>

          {/* Password change */}
          <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-accent" />
              <h2 className="font-display text-lg font-bold">Cambiar contraseña</h2>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="pw-current" className="text-xs font-medium">
                  Contraseña actual
                </label>
                <Input
                  id="pw-current"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pw-new" className="text-xs font-medium">
                  Nueva contraseña
                </label>
                <Input
                  id="pw-new"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pw-confirm" className="text-xs font-medium">
                  Confirmar nueva contraseña
                </label>
                <Input
                  id="pw-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                disabled={changingPassword}
                className="w-full"
              >
                {changingPassword ? "Actualizando..." : "Actualizar contraseña"}
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
