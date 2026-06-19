# Cancelar entrenamiento activo

## Comportamiento

- El entrenamiento activo muestra una accion roja para cancelarlo.
- La cancelacion exige confirmacion explicita.
- La sesion se conserva en D1 con estado `cancelled` y deja de aparecer como activa.
- El borrador local se elimina y el usuario vuelve a Rutinas.
- Historial, progreso y estadisticas siguen usando exclusivamente sesiones `completed`.

## Seguridad de datos

La operacion solo puede cambiar una sesion cuyo estado actual sea `active`. No elimina rutinas, ejercicios, series ni entrenamientos finalizados.
