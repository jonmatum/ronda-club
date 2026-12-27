# Estándares Ronda Club

## Producto y diseño
- Una pantalla y una familia; nombres locales, sin cuenta ni anuncios. El juego de póker se mantiene como proyecto independiente.
- Sistema visual: fondo #14152B, panel #212443, acento #FFCF71, éxito #65E4B0, aviso #FFAFB9, detalles #9C8BFF. Tipografía del sistema y números tabulares.
- Solo iconos vectoriales (Lucide), nunca emojis como controles. Texto con significado, foco visible, áreas táctiles mínimo 44px, alto contraste y soporte de reducción de movimiento.
- Diseño mobile-first, portrait y landscape, áreas seguras y cartas legibles. Acciones primarias claras; temporizador visible, feedback textual y sonoro opcional.
- No dependencias de fuentes o sonidos externos; las grabaciones son originales del proyecto Charadas.

## Arquitectura y DRY
- Cada juego tiene carpeta propia, reglas puras, contenido original, UI y pruebas. Las reglas no dependen de React.
- Compartir primitivas visuales, equipo/puntuación, temporizador monotónico, barajado, formato de tiempo, almacenamiento y audio en `src/components` y `src/lib`.
- Composición antes que duplicación. No extraer abstracciones especulativas; el anfitrión del juego cambia pero el contrato de módulos es `GameProps`.
- TypeScript estricto, entradas validadas, estados deterministas, desempates explícitos y pruebas de bordes. Mantener secretos fuera de Git.
- PWA sin backend: manifiesto, recursos locales y service worker por contenido con scope propio. Nunca borrar cachés ajenas o interceptar otras rutas.
- No pedir permisos de sensores ni micrófono en estos juegos. Audio inicia mediante interacción, mute persistente. Pausar temporizadores al perder visibilidad.

## Flujo de calidad
1. Issue para cada intención; commits convencionales atómicos.
2. `npm ci` → `npm run check` → `npm run build`; QA real en vista de teléfono y escenarios de juego. Revisar navegador físico antes de declarar compatibilidad.
3. PR para revisión y changelog legible; probar artefacto exacto antes de publicar. No mezclar el código de póker con la colección familiar.
4. Documentar límites: navegador físico, offline, permisos y tests ejecutadas con precisión.
