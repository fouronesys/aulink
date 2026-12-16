import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { format, formatDistanceToNow, differenceInCalendarDays, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  getGetDashboardSummaryQueryKey,
  getListTopicsQueryKey,
  getListStudyPlanModulesQueryKey,
  getListAssignmentsQueryKey,
  getListSubmissionsQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";

export type Role = "profesor" | "estudiante";

const RoleCtx = createContext<{ role: Role; setRole: (r: Role) => void; isTeacher: boolean }>({
  role: "estudiante",
  setRole: () => {},
  isTeacher: false,
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const { isTeacherAccount } = useAuth();
  const [previewRole, setPreviewRole] = useState<Role>(() => {
    const v = typeof window !== "undefined" ? localStorage.getItem("aula-role") : null;
    return v === "estudiante" ? "estudiante" : "profesor";
  });

  useEffect(() => {
    if (isTeacherAccount) {
      localStorage.setItem("aula-role", previewRole);
    }
  }, [previewRole, isTeacherAccount]);

  const role: Role = isTeacherAccount ? previewRole : "estudiante";
  const setRole = (next: Role) => {
    if (isTeacherAccount) {
      setPreviewRole(next);
    }
  };

  return (
    <RoleCtx.Provider value={{ role, setRole, isTeacher: role === "profesor" }}>
      {children}
    </RoleCtx.Provider>
  );
}

export const useRole = () => useContext(RoleCtx);

/** Invalidate every domain query (including detail routes like /api/topics/:id and /api/assignments/:id). */
export function useInvalidateAll() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
    qc.invalidateQueries({ queryKey: getListTopicsQueryKey() });
    qc.invalidateQueries({ queryKey: getListStudyPlanModulesQueryKey() });
    qc.invalidateQueries({ queryKey: getListAssignmentsQueryKey() });
    qc.invalidateQueries({ queryKey: getListSubmissionsQueryKey() });
    qc.invalidateQueries({
      predicate: (query) => {
        const first = query.queryKey[0];
        return (
          typeof first === "string" &&
          (first.startsWith("/api/topics") ||
            first.startsWith("/api/assignments") ||
            first.startsWith("/api/study-plan") ||
            first.startsWith("/api/submissions") ||
            first.startsWith("/api/dashboard"))
        );
      },
    });
  };
}

const d = (s: string) => (s.length <= 10 ? parseISO(s) : new Date(s));
export const fmtDate = (s?: string | null, f = "d 'de' MMMM") => (s ? format(d(s), f, { locale: es }) : "Sin fecha");
export const fmtShort = (s?: string | null) => (s ? format(d(s), "d MMM", { locale: es }) : "—");
export const fmtAgo = (s: string) => formatDistanceToNow(new Date(s), { locale: es, addSuffix: true });
export function dueLabel(s?: string | null) {
  if (!s) return "Sin fecha límite";
  const n = differenceInCalendarDays(d(s), new Date());
  if (n < 0) return `Venció hace ${-n} ${-n === 1 ? "día" : "días"}`;
  if (n === 0) return "Vence hoy";
  if (n === 1) return "Vence mañana";
  return `Vence en ${n} días`;
}
export const toInputDate = (s?: string | null) => (s ? s.slice(0, 10) : "");
export const fileHref = (p?: string | null) => (p ? (p.startsWith("http") ? p : `/api/storage${p}`) : "#");

/** Current local calendar date as YYYY-MM-DD. */
export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Whether a unit, class, topic, or evaluation is unlocked for the student right now. */
export function getAccessStatus({
  isEnabled,
  availableFrom,
  parentEnabled = true,
}: {
  isEnabled: boolean;
  availableFrom?: string | null;
  parentEnabled?: boolean;
}): {
  unlocked: boolean;
  reason: "ok" | "disabled" | "future_date";
  label: string;
} {
  if (!parentEnabled || !isEnabled) {
    return {
      unlocked: false,
      reason: "disabled",
      label: "Pendiente de habilitar por el profesor",
    };
  }
  if (availableFrom && todayIso() < availableFrom) {
    return {
      unlocked: false,
      reason: "future_date",
      label: `Disponible el ${fmtDate(availableFrom)}`,
    };
  }
  return { unlocked: true, reason: "ok", label: "Disponible" };
}

export const TYPE_LABEL: Record<string, string> = {
  tarea: "Tarea",
  examen: "Examen",
  practica: "Práctica",
  proyecto: "Proyecto",
};
export const STATUS_LABEL: Record<string, string> = {
  pendiente: "Pendiente",
  entregada: "Entregada",
  calificada: "Calificada",
};
export const ITEM_LABEL: Record<string, string> = {
  topic: "Tema",
  assignment: "Evaluación",
  reading: "Lectura",
  practice: "Práctica",
};

const HUES = [206, 38, 158, 6, 268, 186, 24];
export function subjectHue(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return HUES[h % HUES.length];
}
