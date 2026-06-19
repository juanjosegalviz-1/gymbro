# Editor interactivo de rutinas

## Objetivo

Permitir editar Push, Pull, Legs y rutinas personalizadas desde la pantalla de rutinas, sin recrearlas y sin eliminar el historial de entrenamiento.

## Experiencia

- Cada tarjeta incluye un boton `Editar rutina` junto al boton de entrenar.
- El editor reutiliza el constructor de rutinas existente.
- El usuario puede agregar ejercicios desde la biblioteca, quitar ejercicios, cambiar series y notas, y reordenar con botones subir/bajar.
- Guardar vuelve a la lista de rutinas y refresca todos los datos visibles.
- Si la rutina esta activa, los cambios solo modifican la plantilla futura. La sesion activa conserva sus bloques, ejercicios, series y contador actuales.

## Persistencia

- `PUT /api/routines/:routineId` valida todos los ejercicios antes de escribir.
- La plantilla conserva su mismo ID, nombre, descripcion y posicion.
- Los bloques y opciones de la plantilla se reemplazan en un lote D1.
- Las sesiones completadas conservan sus referencias e historial; los bloques usados por sesiones se mantienen como registros inactivos cuando sea necesario para no romper claves foraneas.

## Verificacion

- Pruebas de validacion y conversion de rutina a estado editable.
- Prueba remota sobre una rutina temporal: agregar, quitar, reordenar y cambiar series.
- Validacion visual en escritorio y movil.
