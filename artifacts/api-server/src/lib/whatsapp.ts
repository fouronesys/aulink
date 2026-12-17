import { logger } from "./logger";

const DEFAULT_CPAAS_URL = "https://cpaas.zoho.com/v1.1/whatsapp";
const DEFAULT_WHATSAPP_FROM = "+15559468062";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function normalizePhoneNumber(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/[^\d]/g, "");
}

function toE164(raw: string | null | undefined): string {
  const digits = normalizePhoneNumber(raw);
  return digits ? `+${digits}` : "";
}

function getWhatsAppConfig() {
  const url = process.env.ZOHO_CPAAS_URL?.trim() || DEFAULT_CPAAS_URL;
  const rawKey = process.env.ZOHO_WHATSAPP_API_KEY?.trim() || "";
  const authHeader = rawKey
    ? rawKey.startsWith("Zoho-enczapikey ")
      ? rawKey
      : `Zoho-enczapikey ${rawKey}`
    : "";
  const from = toE164(process.env.ZOHO_WHATSAPP_FROM || DEFAULT_WHATSAPP_FROM);

  const templates = {
    otp: process.env.WHATSAPP_TEMPLATE_OTP?.trim() || "aulinkotp",
    graded: process.env.WHATSAPP_TEMPLATE_GRADED?.trim() || "aulinkcalificada",
    submitted: process.env.WHATSAPP_TEMPLATE_SUBMITTED?.trim() || "aulinkentrega",
    reminder: process.env.WHATSAPP_TEMPLATE_REMINDER?.trim() || "aulinkrecordatorio",
  };

  return { url, authHeader, from, templates };
}

export function isWhatsAppConfigured(): boolean {
  const cfg = getWhatsAppConfig();
  return Boolean(cfg.authHeader && cfg.from);
}

export function getWhatsAppStatus() {
  const cfg = getWhatsAppConfig();
  return {
    configured: Boolean(cfg.authHeader && cfg.from),
    from: cfg.from || null,
    templates: cfg.templates,
  };
}

export async function sendWhatsAppTemplate({
  to,
  template,
  mergeInfo,
}: {
  to: string;
  template: string;
  mergeInfo: Record<string, string>;
}): Promise<{ messageId?: string; requestId?: string }> {
  const cfg = getWhatsAppConfig();
  if (!cfg.authHeader || !cfg.from) {
    throw new Error(
      "WhatsApp (Zoho CPaaS) no está configurado. Agrega ZOHO_WHATSAPP_API_KEY y ZOHO_WHATSAPP_FROM.",
    );
  }

  const normalizedTo = normalizePhoneNumber(to);
  if (normalizedTo.length < 8 || normalizedTo.length > 20) {
    throw new Error(
      "Número de WhatsApp inválido. Incluye el código de país sin espacios extra (ej. +18095551234).",
    );
  }

  const body: Record<string, unknown> = {
    from: cfg.from,
    to: `+${normalizedTo}`,
    merge_info: mergeInfo,
  };

  if (UUID_RE.test(template)) {
    body.template_key = template;
  } else {
    body.template_alias = template;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: cfg.authHeader,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const payload = (await res.json().catch(() => ({}))) as {
      status?: string;
      data?: { message_id?: string; request_id?: string; message?: string };
      error?: {
        code?: string;
        message?: string;
        details?: Array<{ code?: string; message?: string; target?: string }>;
      };
    };

    if (!res.ok || payload.error) {
      const detailMsg = payload.error?.details?.[0]?.message;
      const reason =
        detailMsg ||
        payload.error?.message ||
        `HTTP ${res.status} al enviar mensaje por Zoho CPaaS`;
      throw new Error(reason);
    }

    return {
      messageId: payload.data?.message_id,
      requestId: payload.data?.request_id,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function sendWhatsAppOtp({
  to,
  name,
  code,
}: {
  to: string;
  name: string;
  code: string;
}): Promise<{ messageId?: string }> {
  const { templates } = getWhatsAppConfig();
  return sendWhatsAppTemplate({
    to,
    template: templates.otp,
    mergeInfo: {
      name,
      code,
    },
  });
}

export async function sendWhatsAppGraded({
  to,
  studentName,
  assignmentTitle,
  score,
  maxScore,
}: {
  to: string;
  studentName: string;
  assignmentTitle: string;
  score: number;
  maxScore: number;
}): Promise<void> {
  if (!isWhatsAppConfigured() || !normalizePhoneNumber(to)) return;
  const { templates } = getWhatsAppConfig();
  try {
    await sendWhatsAppTemplate({
      to,
      template: templates.graded,
      mergeInfo: {
        student_name: studentName,
        assignment_title: assignmentTitle,
        score: String(score),
        max_score: String(maxScore),
      },
    });
  } catch (err) {
    logger.warn({ err, to }, "Failed to send WhatsApp graded notification");
  }
}

export async function sendWhatsAppNewSubmission({
  to,
  teacherName,
  studentName,
  assignmentTitle,
}: {
  to: string;
  teacherName: string;
  studentName: string;
  assignmentTitle: string;
}): Promise<void> {
  if (!isWhatsAppConfigured() || !normalizePhoneNumber(to)) return;
  const { templates } = getWhatsAppConfig();
  try {
    await sendWhatsAppTemplate({
      to,
      template: templates.submitted,
      mergeInfo: {
        teacher_name: teacherName,
        student_name: studentName,
        assignment_title: assignmentTitle,
      },
    });
  } catch (err) {
    logger.warn({ err, to }, "Failed to send WhatsApp new-submission notification");
  }
}

export async function sendWhatsAppReminder({
  to,
  studentName,
  title,
  dateLabel,
}: {
  to: string;
  studentName: string;
  title: string;
  dateLabel: string;
}): Promise<{ messageId?: string }> {
  const { templates } = getWhatsAppConfig();
  return sendWhatsAppTemplate({
    to,
    template: templates.reminder,
    mergeInfo: {
      student_name: studentName,
      title,
      date_label: dateLabel,
    },
  });
}
