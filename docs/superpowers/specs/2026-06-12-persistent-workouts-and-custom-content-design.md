# Entrenamientos persistentes y contenido personalizado

## Objetivo

Permitir crear ejercicios y rutinas en la aplicacion, y mantener un entrenamiento activo aunque el usuario cambie de pagina, recargue, cierre el navegador o abra la aplicacion en otro dispositivo.

## Diseno

- D1 es la fuente de verdad para ejercicios, rutinas y entrenamientos.
- Solo puede existir un entrenamiento activo a la vez.
- Iniciar una rutina crea inmediatamente una sesion con `started_at`; si ya existe una, se recupera en lugar de duplicarla.
- Cada cambio de peso, repeticiones, unidad, RIR, ejercicio alternativo o estado de serie se guarda automaticamente.
- La pantalla reconstruye el borrador desde D1. `localStorage` queda como respaldo inmediato del mismo dispositivo.
- El contador usa `started_at`, por lo que continua tras cerrar o recargar.
- Las pantallas de rutinas e inicio muestran una accion para continuar la sesion activa.
- Los ejercicios personalizados incluyen nombre, musculo, equipo, imagen opcional e instrucciones.
- Las rutinas personalizadas incluyen nombre, descripcion y una lista ordenada de ejercicios con series y notas.

## Errores y seguridad

- Todos los endpoints siguen protegidos por la clave Bearer existente.
- Zod valida longitudes, URLs, series y referencias de ejercicios.
- Las operaciones de creacion usan lotes D1 para evitar rutinas incompletas.
- Finalizar una sesion conserva permanentemente todos los datos y libera el estado activo.

## Verificacion

- Pruebas unitarias de validacion, contador y reconstruccion del borrador.
- Build y lint.
- Prueba real en Cloudflare: crear ejercicio, crear rutina, iniciar, guardar, recargar, comprobar contador y finalizar.
