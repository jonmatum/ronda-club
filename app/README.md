# Ronda Club

Tres juegos familiares en una PWA independiente, sin cuentas ni servidor: El infiltrado, Cinco segundos y Palabras prohibidas.

- [Jugar](https://jonmatum.github.io/ronda-club/)
- [Estándares del proyecto](app/docs/STANDARDS.md)

## Desarrollo
```sh
cd app
npm ci
npm run check
npm run build
```

El código fuente reside en `app/`; la raíz contiene únicamente la versión estática publicada por GitHub Pages y documentación. Copiar el contenido de `app/dist/` a la raíz al publicar, retirando bundles antiguos. En iOS, abrir en Safari y utilizar Compartir → Añadir a pantalla de inicio; en navegadores compatibles se ofrece instalación nativa. No se necesita conexión tras la primera carga completa.
