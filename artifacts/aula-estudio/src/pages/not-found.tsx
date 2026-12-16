import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="ruled mx-auto max-w-xl rounded-3xl border bg-card px-8 py-16 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Página 404</p>
      <h1 className="mt-4 font-display text-7xl text-primary">Hoja en blanco</h1>
      <p className="mt-4 text-muted-foreground">Esta página no está en el cuaderno. Quizá se movió o nunca se escribió.</p>
      <Link href="/" data-testid="link-404-home" className="mt-8 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm text-primary-foreground transition hover:-translate-y-0.5">Volver al panel</Link>
    </div>
  );
}
