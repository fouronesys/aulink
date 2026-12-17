import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutGrid,
  GitBranch,
  Terminal,
  FileCode2,
  Inbox,
  LogOut,
  Menu,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useRole } from "@/lib/app";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Resumen", code: "01", icon: LayoutGrid },
  { href: "/plan", label: "Plan de estudio", code: "02", icon: GitBranch },
  { href: "/temas", label: "Temario", code: "03", icon: Terminal },
  { href: "/evaluaciones", label: "Evaluaciones", code: "04", icon: FileCode2 },
  { href: "/revision", label: "Evaluar entregas", code: "05", icon: Inbox, teacher: true },
  { href: "/cuentas", label: "Cuentas", code: "06", icon: Users, teacher: true },
  { href: "/perfil", label: "Mi perfil", code: "07", icon: UserCircle2 },
];

function AulinkMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("h-9 w-9 shrink-0", className)}
    >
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
  );
}

function RoleSwitch() {
  const { role, setRole } = useRole();
  return (
    <div className="space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/45">
        Perspectiva
      </p>
      <div className="relative grid grid-cols-2 rounded-md border border-sidebar-border bg-[#0A0B0D] p-0.5 text-xs font-medium">
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 460, damping: 36 }}
          className="absolute inset-y-0.5 w-[calc(50%-2px)] rounded-[4px] bg-sidebar-primary"
          style={{ left: role === "estudiante" ? 2 : "50%" }}
        />
        {(["estudiante", "profesor"] as const).map((r) => (
          <button
            key={r}
            data-testid={`button-role-${r}`}
            onClick={() => setRole(r)}
            className={cn(
              "relative z-10 rounded-[4px] py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
              role === r
                ? "text-sidebar-primary-foreground font-semibold"
                : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
            )}
          >
            {r === "estudiante" ? "Alumno" : "Profesor"}
          </button>
        ))}
      </div>
    </div>
  );
}

function AuthBlock() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  if (isLoading) return <div className="h-10 animate-pulse rounded-md bg-sidebar-accent" />;
  if (!isAuthenticated || !user) return null;
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email || "Cuenta";
  return (
    <div className="flex items-center gap-2 rounded-md border border-sidebar-border bg-sidebar-accent/60 p-2">
      <Link
        href="/perfil"
        title="Abrir mi perfil"
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-sm transition hover:opacity-85"
      >
        {user.profileImageUrl ? (
          <img
            src={user.profileImageUrl}
            alt={name}
            className="h-7 w-7 shrink-0 rounded-sm object-cover"
          />
        ) : (
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-sm bg-sidebar-primary font-mono text-[11px] font-semibold text-sidebar-primary-foreground">
            {name.slice(0, 2).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <span className="block truncate text-xs font-medium" data-testid="text-username">
            {name}
          </span>
          <span className="block truncate font-mono text-[10px] text-sidebar-foreground/50">
            {user.email}
          </span>
        </div>
      </Link>
      <button
        data-testid="button-logout"
        onClick={() => void logout()}
        title="Cerrar sesión"
        className="rounded-sm p-1.5 text-sidebar-foreground/60 transition hover:bg-sidebar hover:text-sidebar-foreground"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span className="sr-only">Cerrar sesión</span>
      </button>
    </div>
  );
}

function SidebarBody({ onNav }: { onNav?: () => void }) {
  const [loc] = useLocation();
  const { isTeacher } = useRole();
  const { isTeacherAccount } = useAuth();
  return (
    <div className="flex h-full flex-col border-r border-sidebar-border">
      <div className="border-b border-sidebar-border px-5 py-5">
        <Link
          href="/"
          onClick={onNav}
          className="flex items-center gap-3"
          data-testid="link-home-logo"
        >
          <AulinkMark />
          <span className="min-w-0">
            <span className="block font-display text-lg font-bold leading-none tracking-tight text-white">
              Aulink
            </span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/50">
              Programación
            </span>
          </span>
        </Link>
      </div>

      {isTeacherAccount && (
        <div className="border-b border-sidebar-border px-5 py-4">
          <RoleSwitch />
        </div>
      )}

      <nav className="flex flex-col gap-0.5 px-3 py-4">
        <p className="mb-2 px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/40">
          Índice
        </p>
        {NAV.filter((n) => !n.teacher || isTeacher).map((n) => {
          const active = n.href === "/" ? loc === "/" : loc.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onNav}
              data-testid={`link-nav-${n.href.replace("/", "") || "panel"}`}
              className={cn(
                "group relative flex items-center gap-3 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-white"
                  : "text-sidebar-foreground/65 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-mark"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-sidebar-primary"
                />
              )}
              <n.icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  active ? "text-sidebar-primary" : "text-sidebar-foreground/45 group-hover:text-sidebar-foreground/80",
                )}
              />
              <span className="flex-1 truncate">{n.label}</span>
              <span className="font-mono text-[10px] text-sidebar-foreground/35">{n.code}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 border-t border-sidebar-border px-5 py-4">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/50">
          <span>Sesión activa</span>
          <span className="flex items-center gap-1.5 text-sidebar-foreground/80">
            <span className="h-1.5 w-1.5 rounded-full bg-sidebar-primary" />
            {isTeacher ? "Profesor" : "Alumno"}
          </span>
        </div>
        <AuthBlock />
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-[100dvh] overflow-x-clip md:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-sidebar text-sidebar-foreground md:block">
        <SidebarBody />
      </aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-2.5 text-sidebar-foreground md:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <AulinkMark className="h-7 w-7" />
          <span className="font-display text-base font-bold tracking-tight text-white">Aulink</span>
        </Link>
        <button
          data-testid="button-menu"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          className="grid h-10 w-10 place-items-center rounded-md text-sidebar-foreground/85 hover:bg-sidebar-accent"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground md:hidden"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 420, damping: 38 }}
            >
              <button
                className="absolute right-4 top-5 text-sidebar-foreground/70 hover:text-white"
                onClick={() => setOpen(false)}
                aria-label="Cerrar menú"
                data-testid="button-close-menu"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarBody onNav={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-5 sm:py-8 md:px-10 md:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={loc}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
