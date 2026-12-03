# Plan: Grupo 5

[← Índice del plan](../plan.md)

## Grupo 5 → después de la 1.0.0 (según lo que pidan los usuarios)

Prioridad según lo que pidan los usuarios. Sin orden fijo. Revisado en la G2.P: sigue sin versión (decidido por el usuario el 05/11/2026, opción (a)). **Decidido por el usuario el 23/11/2026** (la G4.P lo dejaba a su decisión): después de la 1.0.0, en versiones menores de la 1.x (ver `docs/plan/version-1.0.md`). Dependencias de la spec 4 (tabla del Grupo 5).

**Diseño:** cada uno, con el sistema de diseño «Mimi» y aprobado por el usuario antes de programarlo (D8, 02/12/2026). Hasta el 02/12/2026 citaban los diseños viejos de Claude Design (`F5 Dashboard y Media` y, la G5.2, `F3 Combobox Fechas Hora`), que se quitaron del repo.

- [ ] G5.1 Sidebar de dashboard.
  - Depende de: G4.2 (Sheet, en móvil), G1.2 (Tooltip, hecha)
- [ ] G5.2 Time Picker.
  - Depende de: G1.1 (Popover, hecha)
- [ ] G5.3 Carousel.
- [ ] G5.4 Image Preview (lightbox con zoom).
  - Depende de: G1.6 (Dialog, hecha)
- [ ] G5.5 Timeline.
- [ ] G5.6 Resizable.
- [ ] G5.7 Hover Card.
  - Depende de: G1.1 (Popover, hecha)
- [ ] G5.8 Rating.
  - Depende de: — (spec 4: `FormValueControl`)
