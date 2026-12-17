# Aulink

Plataforma privada de mentoría y aula virtual para **Programación (C# y Unity · Bloque 01, 12 semanas)** con inicio de sesión local, base de datos SQLite embebida, ejercicios digitales sin papel, exportación editorial a PDF y despliegue en un solo contenedor para CapRover.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — ejecuta el servidor de API Express
- `pnpm --filter @workspace/aula-estudio run dev` — ejecuta la app web Vite
- `pnpm run typecheck` — verificación de tipos en todo el monorepo
- `pnpm --filter @workspace/api-spec run codegen` — regenera hooks React y esquemas Zod desde OpenAPI
- `pnpm --filter @workspace/scripts run seed -- --reset` — reinicia y recarga el currículo completo de 12 semanas

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + React Query + Wouter
- Backend: Express 5 + SQLite embebido (`better-sqlite3` en modo WAL) + Drizzle ORM
- Autenticación: sesiones locales en SQLite + contraseñas cifradas con `scrypt` (`node:crypto`)
- Almacenamiento: disco local en `DATA_DIR/uploads/`
- Despliegue: `Dockerfile` multi-stage + `captain-definition` (ver `DEPLOY_CAPROVER.md`)

## Where things live

- `artifacts/aula-estudio` — interfaz web (login, resumen, plan de estudio, temario con teoría ampliada y ejemplos C#, formularios interactivos rellenables en ejercicios y exámenes, examen seguro, exportación PDF y gestión de cuentas)
- `artifacts/api-server` — servidor Express, rutas API, autenticación local, bootstrap SQLite y servicio de archivos estáticos en producción
- `lib/db` — esquema Drizzle SQLite, auto-bootstrap de tablas y currículo completo (`curriculumWeeks1to6.ts`, `curriculumWeeks7to12.ts`, `curriculumExams.ts`, `seedCurriculum.ts`)
- `lib/api-spec` — especificación OpenAPI y generador Orval
- `DEPLOY_CAPROVER.md` — guía paso a paso para desplegar en CapRover con volumen persistente `/app/data`
