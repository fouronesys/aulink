import nodemailer from "nodemailer";
import { logger } from "./logger";

const DEFAULT_SMTP_HOST = "smtp.zeptomail.com";
const DEFAULT_SMTP_USER = "emailapikey";
const DEFAULT_SENDER_EMAIL = "admin@fourone.com.do";

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || DEFAULT_SMTP_HOST;
  const rawPort = process.env.SMTP_PORT?.trim();
  const port = Number(rawPort || "465");
  const user = process.env.SMTP_USER?.trim() || DEFAULT_SMTP_USER;
  const pass = process.env.SMTP_PASS?.trim() || "";
  const fallbackSender = user.includes("@") ? user : DEFAULT_SENDER_EMAIL;
  const rawFrom = process.env.SMTP_FROM?.trim();
  const from = rawFrom
    ? rawFrom.includes("@")
      ? rawFrom
      : `${rawFrom} <${fallbackSender}>`
    : `Aulink <${fallbackSender}>`;

  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 465,
    portExplicit: Boolean(rawPort),
    secure: port === 465,
    user,
    pass,
    from,
  };
}

export function isMailerConfigured(): boolean {
  const cfg = getSmtpConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass);
}

export function getMailerStatus() {
  const cfg = getSmtpConfig();
  return {
    configured: Boolean(cfg.host && cfg.user && cfg.pass),
    host: cfg.host || null,
    port: cfg.port,
    from: cfg.from || null,
  };
}

function createTransport(overridePort?: number) {
  const cfg = getSmtpConfig();
  if (!cfg.user || !cfg.pass) {
    throw new Error(
      "El servidor de correo SMTP de Zoho no está configurado. Agrega la variable de entorno SMTP_PASS.",
    );
  }
  const port = overridePort ?? cfg.port;
  return {
    cfg,
    from: cfg.from || cfg.user,
    transporter: nodemailer.createTransport({
      host: cfg.host,
      port,
      secure: port === 465,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    }),
  };
}

function renderEmailShell({
  eyebrow,
  title,
  bodyHtml,
  footerNote,
}: {
  eyebrow: string;
  title: string;
  bodyHtml: string;
  footerNote?: string;
}): string {
  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f5f5f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111315;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e2dd;border-radius:8px;overflow:hidden;">
      <div style="background:#111315;padding:18px 24px;color:#f5f5f3;">
        <span style="display:inline-block;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#e63b2e;font-weight:700;">AULINK</span>
        <span style="display:inline-block;margin-left:8px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#9ea4ab;">Programación · C# y Unity</span>
      </div>
      <div style="padding:28px 24px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#e63b2e;font-weight:600;">${eyebrow}</p>
        <h1 style="margin:0 0 16px;font-size:22px;line-height:1.25;color:#111315;">${title}</h1>
        <div style="font-size:14px;line-height:1.65;color:#2c3137;">${bodyHtml}</div>
      </div>
      <div style="padding:14px 24px;background:#fafaf8;border-top:1px solid #ecece7;font-size:12px;color:#6c737c;">
        ${footerNote || "Si no solicitaste esta acción en Aulink, puedes ignorar este mensaje."}
      </div>
    </div>
  </body>
</html>`;
}

export async function sendMail({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const { cfg, transporter, from } = createTransport();
  try {
    await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
  } catch (err) {
    const code = (err as { code?: string } | null)?.code ?? "";
    const isConnError = ["ECONNECTION", "ECONNREFUSED", "ETIMEDOUT", "ESOCKET"].includes(code);
    if (isConnError && !cfg.portExplicit && cfg.port === 465) {
      logger.warn({ err, host: cfg.host }, "SMTP port 465 connection failed; retrying on port 587");
      const fallback = createTransport(587);
      await fallback.transporter.sendMail({
        from: fallback.from,
        to,
        subject,
        text,
        html,
      });
      return;
    }
    throw err;
  }
}

export async function sendEmailChangeCode({
  to,
  name,
  code,
}: {
  to: string;
  name: string;
  code: string;
}): Promise<void> {
  const subject = `Tu código de verificación de correo en Aulink: ${code}`;
  const text = `Hola ${name},\n\nUsa este código de 6 dígitos para confirmar tu nuevo correo en Aulink:\n\n${code}\n\nEste código vence en 15 minutos.`;
  const html = renderEmailShell({
    eyebrow: "Cambio de correo",
    title: "Confirma tu nuevo correo electrónico",
    bodyHtml: `
      <p style="margin:0 0 14px;">Hola <strong>${name}</strong>,</p>
      <p style="margin:0 0 18px;">Ingresa este código de 6 dígitos en tu perfil de Aulink para completar el cambio de correo:</p>
      <div style="margin:0 0 18px;padding:16px;text-align:center;background:#f5f5f3;border:1px solid #e2e2dd;border-radius:6px;font-family:monospace;font-size:28px;font-weight:700;letter-spacing:0.28em;color:#111315;">
        ${code}
      </div>
      <p style="margin:0;font-size:13px;color:#6c737c;">El código caduca automáticamente en 15 minutos.</p>
    `,
  });
  await sendMail({ to, subject, text, html });
}

export async function sendPasswordResetCode({
  to,
  name,
  code,
}: {
  to: string;
  name: string;
  code: string;
}): Promise<void> {
  const subject = `Código para restablecer tu contraseña en Aulink: ${code}`;
  const text = `Hola ${name},\n\nRecibimos una solicitud para restablecer tu contraseña en Aulink.\n\nCódigo de verificación: ${code}\n\nEste código vence en 15 minutos.`;
  const html = renderEmailShell({
    eyebrow: "Recuperación de acceso",
    title: "Restablece tu contraseña",
    bodyHtml: `
      <p style="margin:0 0 14px;">Hola <strong>${name}</strong>,</p>
      <p style="margin:0 0 18px;">Usa este código en la pantalla de inicio de sesión de Aulink para definir una nueva contraseña:</p>
      <div style="margin:0 0 18px;padding:16px;text-align:center;background:#f5f5f3;border:1px solid #e2e2dd;border-radius:6px;font-family:monospace;font-size:28px;font-weight:700;letter-spacing:0.28em;color:#111315;">
        ${code}
      </div>
      <p style="margin:0;font-size:13px;color:#6c737c;">El código caduca automáticamente en 15 minutos.</p>
    `,
  });
  await sendMail({ to, subject, text, html });
}

export async function sendPasswordChangedNotice({
  to,
  name,
}: {
  to: string;
  name: string;
}): Promise<void> {
  if (!isMailerConfigured()) return;
  try {
    const subject = "Tu contraseña de Aulink fue actualizada";
    const text = `Hola ${name},\n\nTe confirmamos que la contraseña de tu cuenta en Aulink acaba de cambiar. Si no fuiste tú, avisa de inmediato al profesor.`;
    const html = renderEmailShell({
      eyebrow: "Seguridad de la cuenta",
      title: "Contraseña actualizada",
      bodyHtml: `
        <p style="margin:0 0 14px;">Hola <strong>${name}</strong>,</p>
        <p style="margin:0;">Te confirmamos que la contraseña de tu cuenta en Aulink acaba de actualizarse correctamente.</p>
      `,
      footerNote:
        "Si no realizaste este cambio, comunícate de inmediato con el profesor para restablecer tu acceso.",
    });
    await sendMail({ to, subject, text, html });
  } catch (err) {
    logger.warn({ err, to }, "Failed to send password changed notice via SMTP");
  }
}

export async function sendTestEmail({
  to,
  name,
}: {
  to: string;
  name: string;
}): Promise<void> {
  const subject = "Prueba de conexión SMTP Zoho · Aulink";
  const text = `Hola ${name},\n\nLa conexión con Zoho SMTP está funcionando correctamente en Aulink.`;
  const html = renderEmailShell({
    eyebrow: "Prueba de correo",
    title: "Zoho SMTP conectado correctamente",
    bodyHtml: `
      <p style="margin:0 0 12px;">Hola <strong>${name}</strong>,</p>
      <p style="margin:0;">Este es un mensaje de prueba enviado desde Aulink a través de tu cuenta SMTP de Zoho. Los códigos de cambio de correo y recuperación de contraseña ya están activos.</p>
    `,
  });
  await sendMail({ to, subject, text, html });
}
