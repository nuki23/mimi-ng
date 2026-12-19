# Plan: decisiones pendientes

[← Índice del plan](../plan.md)

## Decisiones pendientes

Solo las abiertas. Lo decidido está en el historial: hasta el 02/12/2026, en [`docs/historial/decisiones-plan.md`](../historial/decisiones-plan.md) (texto sin cambiar, con el índice de lo que estuvo «PENDIENTE DE DECIDIR»); las del Grupo 2, en `docs/historial/plan-grupo-2.md`; las anteriores, en `docs/historial/decisiones.md`; las vigentes como regla, en la spec. Las decididas por defecto en modo autónomo, en `docs/auto/decisiones-por-defecto.md`. Las decisiones del usuario sobre versiones y tareas (D1 a D14), en `docs/plan/version-1.0.md`; la D15 (Mimi para IA), en `docs/plan/mimi-ia.md`.

- [ ] Cambios de API que pueda exigir la revisión móvil (5.17, en `docs/historial/grupo-2/5.17.md`; la comprobación en teléfonos sigue en la M.20). **Con D2 (02/12/2026), un cambio de API no cabe en una 0.9.x:** si la revisión móvil lo exige, el agente para y le pregunta al usuario (la alternativa sería una 0.10.0).

### Índice de lo que está «PENDIENTE DE DECIDIR»

Una línea por pregunta, con la tarea donde está escrita completa. Se actualiza cada vez que se decide algo (la línea se borra y la decisión queda en su tarea con la fecha).

**(a) Compartidas:** ninguna abierta.

**(b) Al empezar su tarea.**

- IA.4: ¿cómo se llama el comando que instala lo de IA? `ng g mimi:ai` no puede funcionar con el paquete `@mimi-ng/cli` (recomendación: `ng g mimi-ai`); [`mimi-ia.md`](mimi-ia.md).
- IA.1: ¿dónde vive el manifiesto, si el proyecto del usuario ya tiene un `mimi.json`? (recomendación: en el sitio y dentro de la CLI); [`mimi-ia.md`](mimi-ia.md).

**(c) Se deciden solo si se llega a esa parte.**

- 5.17: ¿qué cambios de API exige la revisión móvil? (solo si los teléfonos los encuentran, en la M.20). Hasta el 07/12/2026 decía «irían en la versión siguiente»; con D2, en una 0.9.x no van: el agente para y pregunta (la alternativa sería una 0.10.0).
