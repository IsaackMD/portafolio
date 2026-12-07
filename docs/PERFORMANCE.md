# Rendimiento y Core Web Vitals (`docs/PERFORMANCE.md`)

**Objetivo técnico:** Minimizar el tiempo hasta el primer contenido útil y la estabilidad visual del portafolio (`https://isaackmd.github.io/portafolio/`) manteniendo intacta la estética nocturna y las animaciones de consola.

---

## 1. Comparativa Antes vs. Después

> Nota sobre unidades: `verify-build.mjs` reporta tamaños en KiB (`1024 B`, mostrados como `KB` en la tabla de verificación), mientras que `vite build` imprime unidades decimales (`kB` = `1000 B`). Se indican las cifras medidas en la columna correspondiente.

| Métrica / Recurso | Línea base inicial | Estado intermedio (SSG sin podar fondo) | Estado final medido | Cambio neto |
| :--- | :--- | :--- | :--- | :--- |
| **HTML inicial (`dist/index.html`)** | `1,296 B` (`1.30 KB` CSR vacío) | `~133 KB`–`201.3 KB` SSG con arte ASCII | `74,299 B` (`72.56 KB` en `/`) · `74,816 B` (`73.06 KB` en `/portafolio/`) | HTML semántico completo sin ~`59 KB` de arte ASCII |
| **Imágenes en `public/imgs/`** | `5,500,698 B` (`5.50 MB`, incl. PNGs de `1.53 MB`, `1.51 MB`, `1.44 MB` y huérfano `561 KB`) | — | `~0.81 MB` (`7` imágenes en `dist/imgs/`, máx. `183,158 B` / `178.87 KB`) | **`-85.3%`** en transferencia de imágenes |
| **Imagen hero (`LCP` candidate)** | `1.53 MB` PNG único | — | `57,086 B` (`960w`) / `174,709 B` (`1891w`) JPEG progresivo | Hasta **`-96.3%`** en viewport `960w` |
| **Bundle JS principal** | `369.0 KB` monolítico | — | `350,128 B` (`341.92 KB` · `110.21 kB` gzip) + chunk diferido `21.33 kB` (`3.90 kB` gzip) | Calendario separado bajo demanda |
| **Bundle CSS principal** | `82.4 KB` | — | `81,522 B` (`79.61 KB` · `17.37 kB` gzip) | Dentro de presupuesto (`<= 100 KB`) |
| **Instancias `<Tooltip>` en calendario** | `365` nodos individuales | — | `1` portal tooltip delegado (`GithubCalendarGrid`) | **`-364` árboles de hooks** |
| **Errores ESLint (`npm run lint`)** | `2` errores | — | `0` errores, `0` warnings | **`-100%`** |

---

## 2. Ingeniería de Core Web Vitals

### Largest Contentful Paint (LCP — objetivo `<= 2.5 s`)

1. **Pre-renderizado SSR de `<h1>` y escena hero:** En [vite.config.js](../vite.config.js) (`prerenderPortfolio`) y [src/entry-server.jsx](../src/entry-server.jsx), el encabezado principal y la imagen hero existen desde el primer byte HTML sin esperar hidratación de React.
2. **Imágenes responsivas y prioridad de red:**
   - [index.html](../index.html) declara `<link rel="preload" as="image" href="%BASE_URL%imgs/dev-workspace-night-1920.jpg" imagesrcset="...960.jpg 960w, ...1920.jpg 1891w" imagesizes="100vw" fetchpriority="high" />`.
   - [src/components/home-section.jsx](../src/components/home-section.jsx) entrega `srcSet` (`960w`, `1891w`), `fetchPriority="high"` y `decoding="async"` tanto para la escena de escritorio (`1891x831`) como para el retrato (`yo-480.jpg`, `31,309 B`).
   - [scripts/optimize-images.ps1](../scripts/optimize-images.ps1) convirtió los PNG originales a JPEG optimizados por debajo de `180 KB` cada uno.
3. **Desbloqueo del contenido principal:** Se eliminó el ocultamiento opaco (`.portfolio-content[inert] { opacity: 0 }`) que bloqueaba el pintado hasta ~`3.1 s`. En [src/components/loading/portfolio-loader.jsx](../src/components/loading/portfolio-loader.jsx), la intro de primera visita se acortó (`1550 ms` + `180 ms` = `1.73 s`; `700 ms` + `80 ms` con `prefers-reduced-motion`) y se omite automáticamente en `navigator.webdriver` o `prefers-reduced-motion: reduce` ([src/pages/portfolio.jsx](../src/pages/portfolio.jsx)).
4. **Prioridad de flujo HTML:** `<AnimatedBackground />` se ubicó al final de `.portfolio-shell` (después de `.portfolio-content`) y sus figuras ASCII se montan solo en cliente tras hidratación, reduciendo el tamaño de `dist/index.html` de ~`133 KB` a `72.56 KB` (`base=/`).

### Interaction to Next Paint (INP — objetivo `<= 200 ms`)

1. **Code-splitting del calendario de GitHub:** [src/components/github-activity.jsx](../src/components/github-activity.jsx) carga [src/components/github-calendar-grid.jsx](../src/components/github-calendar-grid.jsx) con `React.lazy` + `Suspense` (`21.33 kB` / `3.90 kB` gzip) y dispara la consulta de API únicamente cuando la sección entra en el radio de `350px` del viewport (`IntersectionObserver`).
2. **Tooltip único delegado:** En lugar de montar `365` componentes `<Tooltip>` con sus propios listeners y efectos, `GithubCalendarGrid` administra un único portal posicionado en `requestAnimationFrame`.
3. **Listeners pasivos acotados al viewport:** El efecto de revelado del panel de GitHub registra el listener `scroll` con `{ passive: true }` solo mientras el elemento intersecta un margen de `200px` del viewport, desconectándolo al salir.
4. **Pausa en pestañas ocultas:** [src/pages/portfolio.jsx](../src/pages/portfolio.jsx) sincroniza `visibilitychange` mediante el atributo `data-page-hidden` en `<html>` para suspender animaciones cuando la pestaña no es visible.
5. **Transiciones locales sin bloqueos globales:** En el diagrama de arquitectura (`#skills`), los cambios de selección usan animación CSS local (`stack-status-in` en [src/styles/stack-architecture.css](../src/styles/stack-architecture.css)) en lugar de `document.startViewTransition`, evitando capturas de pantalla completa en cada clic.

### Cumulative Layout Shift (CLS — objetivo `<= 0.1`)

1. **Dimensiones intrínsecas explícitas:** Todas las etiquetas `<img>` declaran `width` y `height` reales (por ejemplo `1891x831` en el hero y `480x480` en el retrato).
2. **Carga de fuentes con `font-display: swap`:** Tipografías autohospedadas (`@fontsource/manrope` y `@fontsource/azeret-mono`) servidas en `.woff2`/`.woff` locales sin latencia de terceros.
3. **Reserva de espacio en componentes dinámicos:**
   - `.typewriter--phrases` utiliza CSS Grid (`grid-area: 1 / 1`) superponiendo `.typewriter__space` invisible ([src/styles/globals.css](../src/styles/globals.css)) para reservar el ancho y alto máximos de todas las frases rotativas.
   - `.stack-header__status-slot` reserva altura fija para la píldora de estado del diagrama de arquitectura.

---

## 3. Datos de laboratorio vs. datos de campo (CrUX)

Las mediciones documentadas aquí corresponden a **tamaños de compilación verificados en disco** y **comportamiento observado en navegador headless / DevTools** durante el desarrollo. Los datos reales de campo (*Chrome User Experience Report — CrUX*) requieren tráfico orgánico suficiente sobre `https://isaackmd.github.io/portafolio/` en una ventana móvil de 28 días para acumular percentiles P75 reales en Search Console y PageSpeed Insights.

---

## 4. Presupuestos automatizados vigentes (`scripts/verify-build.mjs`)

Cada compilación en CI/CD y en local debe cumplir estrictamente los siguientes umbrales en [scripts/verify-build.mjs](../scripts/verify-build.mjs):

| Activo / Categoría | Presupuesto máximo | Valor actual (`base=/`) | Valor actual (`base=/portafolio/`) |
| :--- | :--- | :--- | :--- |
| `dist/index.html` | `<= 90.00 KB` (`92,160 B`) | `72.56 KB` (`74,299 B`) | `73.06 KB` (`74,816 B`) |
| Bundle `.js` más grande (`dist/assets/`) | `<= 400.00 KB` (`409,600 B`) | `341.92 KB` (`350,128 B`) | `341.96 KB` (`350,172 B`) |
| Bundle `.css` más grande (`dist/assets/`) | `<= 100.00 KB` (`102,400 B`) | `79.61 KB` (`81,522 B`) | `79.71 KB` (`81,625 B`) |
| Cada imagen en `dist/imgs/` | `<= 320.00 KB` (`327,680 B`) | Máx. `178.87 KB` (`183,158 B`) | Máx. `178.87 KB` (`183,158 B`) |
