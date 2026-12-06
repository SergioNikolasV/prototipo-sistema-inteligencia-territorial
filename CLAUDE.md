@AGENTS.md

# Guía del proyecto

- Arquitectura: sigue la skill `nextjs-clean-architecture` (`.claude/skills/nextjs-clean-architecture/SKILL.md`). Antes de mover o crear archivos, ubica la capa y verifica la matriz de dependencias (sección 5).
- Planes de trabajo: `docs/plan-clean-architecture.md` (arquitectura) y `docs/plan-full-project.md` (producto completo, basado en `docs/Hito 1.docx`). Ante un conflicto de requisitos manda el Hito 1.
- Reportes de avance: un reporte por fase en `docs/reportes/`.
- Verificación: `pnpm check` (tipos, lint, pruebas y build) debe pasar al cerrar cada fase.
- Privacidad: el sistema solo procesa información agregada; ningún dato personal de víctimas se almacena, registra ni se usa como dato de prueba.
