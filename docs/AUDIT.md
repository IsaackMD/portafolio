# Auditoría Técnica del Portafolio (`docs/AUDIT.md`)

**Proyecto:** Portafolio profesional de Kevin Isaac Sánchez Benítez (`IsaacKMD`)  
**URL de producción:** `https://isaackmd.github.io/portafolio/`  
**Repositorio:** `portafolio` (`React 19` + `Vite 7` + `Tailwind CSS 4`, desplegado en GitHub Pages)

---

## 1. Estado inicial del repositorio y línea base medida

Antes de la remediación técnica por bloques, el sitio operaba como una Single Page Application (SPA) pura renderizada en cliente (*Client-Side Rendering*) sin puerta de verificación automatizada ni optimización de activos estáticos. Las mediciones iniciales registradas fueron las siguientes:

- **HTML inicial sin contenido semántico:** `dist/index.html` pesaba `1,296 B` con un `<div id="root"></div>` completamente vacío en la respuesta inicial del servidor.
- **Recurso Open Graph roto (`404`):** `index.html` referenciaba `og-image.png` sin que el archivo existiera en `public/`, provocando fallas de vista previa en LinkedIn, WhatsApp y X.
- **Desalineación idiomática de SEO:** `<html lang="es-MX">` coexistía con metadatos y esquema JSON-LD parcialmente en inglés, además de un juego incompleto de favicons y manifiesto web.
- **Bloqueo crítico de LCP por pantalla de carga:** `PortfolioLoader` mantenía `.portfolio-content` bajo `inert` con `opacity: 0` durante el arranque, bloqueando el primer pintado útil (*Largest Contentful Paint*) hasta ~`3.1 s`.
- **Activos gráficos sobredimensionados:** `public/imgs/` acumulaba `5,500,698 B` (`5.50 MB`), incluyendo una imagen hero PNG de `1.53 MB`, capturas de proyectos PNG de `1.51 MB` y `1.44 MB`, y un archivo huérfano `project_x.png` de `561 KB` sin referencias activas.
- **Bundle JS monolítico e instanciación masiva de tooltips:** El bundle principal de JavaScript alcanzaba `369.0 KB` e incluía de forma eager la cuadrícula de 365 días de GitHub, montando `365` instancias individuales de `<Tooltip>` en el DOM.
- **Vulnerabilidades en dependencias:** `npm audit` reportaba `7` vulnerabilidades (`1` crítica y `6` altas) en dependencias transitivas (`tar`, `vite`, `rollup`, `postcss`, `picomatch`, `nanoid`, `source-map-js`).
- **Código muerto y paquetes sin uso:** `@fontsource/geist-sans` figuraba en `dependencies` sin ninguna importación en `src/`, junto con componentes UI sin uso (`card.jsx`, `input.jsx`, `textarea.jsx`).
- **Contraste insuficiente en tipografía secundaria:** Tonos grises apagados (`#6f6963`–`#827c75`) sobre fondo carbón `#07090a` ofrecían razones de contraste estimadas de `3.5:1–4.2:1`, por debajo del umbral WCAG AA (`4.5:1`) para texto normal.
- **Errores de análisis estático:** `eslint .` reportaba `2` errores de linting y el flujo de CI/CD otorgaba permisos globales de escritura sin ejecutar auditoría de dependencias ni verificación post-build.

---

## 2. Clasificación de hallazgos por severidad

| ID | Sev. | Hallazgo | Evidencia / Ubicación | Impacto | Remediación implementada | Estado final verificado |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | `P0` | HTML vacío en CSR (`1,296 B`) | `index.html`, `src/main.jsx` | Motores sin ejecución JS o rastreadores rápidos no veían contenido ni enlaces. | Plugin `prerenderPortfolio` en `vite.config.js` + `src/entry-server.jsx` (`renderToString`) e hidratación en `src/main.jsx` (`hydrateRoot`). | **Cerrado** (`24/24` aserciones SEO/HTML y landmarks en `#root`). |
| **AUD-02** | `P0` | `og-image.png` ausente (`404`) y suite SEO incompleta | `index.html`, `public/` | Vista previa social rota al compartir URL; falta de iconos estándar y manifiesto. | Generación determinista vía `scripts/generate-seo-assets.ps1` (`og-image.png` `1200x630`, favicons `16/32/48/180/192/512`, `favicon.svg`, `site.webmanifest`, `sitemap.xml`). | **Cerrado** (`14/14` activos públicos/SEO presentes y `> 0 B`). |
| **AUD-03** | `P0` | Bloqueo de LCP (~`3.1 s`) por `PortfolioLoader` + `opacity: 0` | `src/pages/portfolio.jsx`, `src/components/loading/portfolio-loader.jsx` | El héroe y el `<h1>` quedaban ocultos hasta terminar el loader inicial. | Eliminación del ocultamiento opaco bloqueante sobre `.portfolio-content`, recorte del loader (`1550 ms` + `180 ms` en primera visita) y omisión en `navigator.webdriver` / `prefers-reduced-motion`. | **Cerrado** (`<h1>` e imagen hero disponibles desde el SSR inicial). |
| **AUD-04** | `P0` | Vulnerabilidades `critical` y `high` en árbol npm (`7` totales) | `package.json`, `package-lock.json` | Exposición en cadena de herramientas de build (`tar`, `vite`, `rollup`, `postcss`, `picomatch`, `nanoid`, `source-map-js`). | Actualización vía `npm audit fix`, eliminación de `@fontsource/geist-sans` y pin explícito `"overrides": { "tar": "^8.0.2" }`. | **Cerrado** (`0` vulnerabilidades en `178` paquetes auditados). |
| **AUD-05** | `P1` | `public/imgs/` de `5.50 MB` (`5,500,698 B`) y PNG huérfano | `public/imgs/` (`1.53 MB` hero, `1.51 MB`/`1.44 MB` capturas, `561 KB` `project_x.png`) | Sobrecarga severa de transferencia en red móvil y LCP degradado. | Optimización y conversión a JPEG progresivo responsivo (`scripts/optimize-images.ps1`), eliminación de `project_x.png`, `srcset` `960w`/`1891w` + `<link rel="preload" fetchpriority="high">`. | **Cerrado** (`0.81 MB` totales en imágenes, `-85.3%`; máx. `178.87 KB` <= `320 KB`). |
| **AUD-06** | `P1` | Bundle JS monolítico (`369.0 KB`) con `365` `<Tooltip>` en calendario | `src/components/github-activity.jsx`, `src/components/github-calendar-grid.jsx` | Mayor tiempo de parseo/hidratación y árbol de hooks redundante (`365` nodos). | `React.lazy` + `Suspense` para `GithubCalendarGrid` (`21.33 KB` diferido), `IntersectionObserver` y un único tooltip portal delegado para los 365 días. | **Cerrado** (Bundle principal `341.92 KB` <= `400 KB`; chunk calendario `21.33 KB`). |
| **AUD-07** | `P1` | Inflación del HTML SSR (~`133 KB`) por arte ASCII decorativo antes de `<main>` | `src/components/animated-background.jsx`, `src/pages/portfolio.jsx` | ~`59 KB` de `<span class="ascii-background__line">` decorativos precedían al `<main>` en el HTML estático. | Reubicación de `<AnimatedBackground />` después de `.portfolio-content` y montaje diferido post-hidratación (`mounted` en `useEffect`) de `.ambient-background__figures`. | **Cerrado** (`dist/index.html` reducido a `72.56 KB` en `/` y `73.06 KB` en `/portafolio/`). |
| **AUD-08** | `P1` | Desalineación de idioma `es-MX` en metadatos y JSON-LD | `index.html` | Señales mixtas de idioma para indexación regional en español de México. | Unificación de `lang="es-MX"`, `og:locale="es_MX"`, `hreflang`, `<title>`, `<meta name="description">`, Twitter Cards y `@graph` Schema.org en español con palabras clave técnicas. | **Cerrado** (`24/24` aserciones verificadas en `dist/index.html`). |
| **AUD-09** | `P2` | Contraste insuficiente (`3.5:1–4.2:1`) en textos apagados | `src/styles/globals.css`, `src/styles/stack-architecture.css` | Dificultad de lectura en monitores de bajo brillo y fallo parcial de WCAG AA. | Ajuste de variables `--ink-soft` (`#a9a39b`), textos auxiliares (`#98928a`, `#99938b`, `#c3beb7`) y superficies oscuras. | **Cerrado** (Contraste corregido en tokens de diseño). |
| **AUD-10** | `P2` | Permisos amplios en GitHub Actions y ausencia de puertas de calidad | `.github/workflows/deploy.yml`, `scripts/verify-build.mjs` | El job `build` heredaba `pages: write` / `id-token: write` y no bloqueaba regresiones SEO, enlaces rotos ni presupuestos. | `permissions: contents: read` global, privilegios `pages/id-token` aislados en `deploy`, pasos `npm audit --omit=dev --audit-level=high`, `npm run lint` y `npm run verify`. | **Cerrado** (Workflow endurecido y puerta de verificación `7/7` activa). |
| **AUD-11** | `P3` | `2` errores ESLint, dependencia `@fontsource/geist-sans` y archivos UI muertos | `package.json`, `src/components/ui/` | Ruido de mantenimiento, falsos positivos en auditoría de paquetes y fallos de lint. | Eliminación de `@fontsource/geist-sans` y de `card.jsx`, `input.jsx`, `textarea.jsx`; corrección de reglas ESLint. | **Cerrado** (`npm run lint` termina con `0` errores y `0` warnings). |

---

## 3. Conclusión de auditoría

Todos los hallazgos críticos (`P0`) y altos (`P1`) identificados en la línea base quedaron mitigados en código, activos y flujo CI/CD. El repositorio cuenta ahora con compilación SSG reproducible, `0` vulnerabilidades conocidas en dependencias, presupuesto automatizado en `scripts/verify-build.mjs` y validación consistente tanto para raíz (`/`) como para el subpath de GitHub Pages (`/portafolio/`).
