import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="tech-grid mx-auto max-w-xl rounded-md border border-border bg-card px-8 py-14 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        Error 404
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold text-foreground">
        Ruta no encontrada
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        El recurso que buscas no existe en Aulink o fue eliminado del temario.
      </p>
      <Link
        href="/"
        data-testid="link-404-home"
        className="mt-7 inline-block rounded-md bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-primary-foreground transition hover:bg-primary/90"
      >
        Volver al resumen
      </Link>
    </div>
  );
}
