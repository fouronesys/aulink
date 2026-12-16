import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, Map, BookOpen, ClipboardList, Inbox, LogIn, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useRole } from "@/lib/app";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Panel principal", icon: LayoutGrid },
  { href: "/plan", label: "Plan de estudio", icon: Map },
  { href: "/temas", label: "Temas y lecciones", icon: BookOpen },
  { href: "/evaluaciones", label: "Evaluaciones", icon: ClipboardList },
  { href: "/revision", label: "Evaluar entregas", icon: Inbox, teacher: true },
];

function RoleSwitch() {
  const { role, setRole } = useRole();
  return (
    <div className="relative grid grid-cols-2 rounded-xl bg-sidebar-accent p-1 text-xs font-semibold">
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className="absolute inset-y-1 w-[calc(50%-4px)] rounded-lg bg-sidebar-primary"
        style={{ left: role === "estudiante" ? 4 : "50%" }}
      />
      {(["estudiante", "profesor"] as const).map((r) => (
        <button
          key={r}
          data-testid={`button-role-${r}`}
          onClick={() => setRole(r)}
          className={cn("relative z-10 rounded-lg py-2 transition-colors", role === r ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/70 hover:text-sidebar-foreground")}
        >
          {r === "estudiante" ? "Estudiante" : "Profesor"}
        </button>
      ))}
    </div>
  );
}

function AuthBlock() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();
  if (isLoading) return <div className="h-11 animate-pulse rounded-xl bg-sidebar-accent" />;
  if (!isAuthenticated)
    return (
      <button data-testid="button-login" onClick={login} className="flex w-full items-center justify-center gap-2 rounded-xl border border-sidebar-border py-2.5 text-sm transition hover:bg-sidebar-accent">
        <LogIn className="h-4 w-4" /> Iniciar sesión
      </button>
    );
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || "Tu cuenta";
  return (
    <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent p-2">
      {user?.profileImageUrl ? (
        <img src={user.profileImageUrl} alt="" className="h-8 w-8 rounded-lg object-cover" />
      ) : (
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">{name.slice(0, 2).toUpperCase()}</span>
      )}
      <span className="min-w-0 flex-1 truncate text-sm" data-testid="text-username">{name}</span>
      <button data-testid="button-logout" onClick={logout} title="Cerrar sesión" className="rounded-lg p-2 hover:bg-sidebar/60">
        <LogOut className="h-4 w-4" />
        <span className="sr-only">Cerrar sesión</span>
      </button>
    </div>
  );
}

function SidebarBody({ onNav }: { onNav?: () => void }) {
  const [loc] = useLocation();
  const { isTeacher } = useRole();
  return (
    <div className="flex h-full flex-col gap-8 p-5">
      <Link href="/" onClick={onNav} className="flex items-center gap-3" data-testid="link-home-logo">
        <span className="grid h-10 w-10 rotate-[-6deg] place-items-center rounded-xl bg-sidebar-primary font-display text-xl font-semibold text-sidebar-primary-foreground">A</span>
        <span>
          <span className="block font-display text-xl leading-none">Aula Estudio</span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-sidebar-foreground/60">cuaderno vivo</span>
        </span>
      </Link>
      <RoleSwitch />
      <nav className="flex flex-col gap-1">
        {NAV.filter((n) => !n.teacher || isTeacher).map((n) => {
          const active = n.href === "/" ? loc === "/" : loc.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onNav}
              data-testid={`link-nav-${n.href.replace("/", "") || "panel"}`}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              {active && <motion.span layoutId="nav-mark" className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-sidebar-primary" />}
              <n.icon className="h-4 w-4 transition-transform group-hover:-rotate-6" />
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-3">
        <p className="text-xs leading-relaxed text-sidebar-foreground/55">
          Viendo como <span className="text-sidebar-primary">{isTeacher ? "profesor" : "estudiante"}</span>. Cambia de perspectiva cuando quieras.
        </p>
        <AuthBlock />
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-[100dvh] md:pl-72">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 bg-sidebar text-sidebar-foreground md:block">
        <SidebarBody />
      </aside>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 text-sidebar-foreground md:hidden">
        <span className="font-display text-lg">Aula Estudio</span>
        <button data-testid="button-menu" onClick={() => setOpen(true)} aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/40 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 bg-sidebar text-sidebar-foreground md:hidden"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
            >
              <button className="absolute right-4 top-5" onClick={() => setOpen(false)} aria-label="Cerrar menú" data-testid="button-close-menu">
                <X className="h-5 w-5" />
              </button>
              <SidebarBody onNav={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <main className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">
        <AnimatePresence mode="wait">
          <motion.div key={loc} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
