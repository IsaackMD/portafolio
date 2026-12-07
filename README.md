# Portafolio — Kevin Isaac Sánchez Benítez (`IsaacKMD`)

Sitio web profesional de Kevin Isaac Sánchez Benítez, Full Stack Developer especializado en `.NET`, `React`, `TypeScript`, `Node.js`, `PostgreSQL`, `Linux`, `Docker` e infraestructura en `AWS`.

🌐 **URL en producción:** https://isaackmd.github.io/portafolio/

---

## Arquitectura y Stack Tecnológico

- **Frontend:** `React 19` + `Vite 7` + `Tailwind CSS 4` (`@tailwindcss/vite`, `tw-animate-css`, `lucide-react`, `@radix-ui/react-slot`).
- **Pre-renderizado SSG en build:** Plugin personalizado `prerenderPortfolio` en [vite.config.js](vite.config.js) que ejecuta `renderToString` sobre [src/entry-server.jsx](src/entry-server.jsx) durante `vite build` e inyecta HTML semántico pre-renderizado y la fecha de compilación en `dist/index.html`, manteniendo hidratación en cliente con `hydrateRoot`.
- **Diagrama interactivo de arquitectura:** Sección `#skills` inspirada en consolas y topologías de AWS ([src/components/skills-section.jsx](src/components/skills-section.jsx) y [src/components/stack/architecture-diagram.jsx](src/components/stack/architecture-diagram.jsx)).
- **Actividad de GitHub:** Calendario de contribuciones cargado de forma diferida (*lazy-loaded* con `IntersectionObserver` y `React.lazy`) usando datos en vivo con respaldo en snapshot local ([src/data/github-contributions.snapshot.json](src/data/github-contributions.snapshot.json)).
- **SEO y metadatos:** Metadatos Open Graph, Twitter Cards, etiquetas canónicas/`hreflang`, `sitemap.xml`, `site.webmanifest` y datos estructurados JSON-LD (`WebSite`, `ProfilePage`, `Person`, `SoftwareApplication`).

---

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite con HMR. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto (`eslint .`). |
| `npm run build` | Compila los bundles de producción y pre-renderiza `dist/index.html`. |
| `npm run verify` | Valida activos públicos/SEO, JSON-LD, enlaces internos y presupuestos de tamaño en `dist/`. |
| `npm run preview` | Sirve localmente el contenido compilado de `dist/`. |

Para probar localmente con el subpath de GitHub Pages:

```bash
npm run build -- --base=/portafolio/
npm run verify -- --base=/portafolio/
```

---

## Mantenimiento de activos y snapshots

- **`scripts/generate-seo-assets.ps1`**: Genera favicons (`favicon.ico`, `favicon.svg`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) e imagen Open Graph (`og-image.png`).
- **`scripts/optimize-images.ps1`**: Optimiza y redimensiona imágenes en `public/imgs/` para cumplir los presupuestos de carga.
- **`scripts/update-github-contributions.mjs`**: Actualiza el snapshot local de contribuciones de GitHub en `src/data/github-contributions.snapshot.json`.
- **`scripts/verify-build.mjs`**: Puerta de verificación automatizada post-build (activos requeridos, etiquetas SEO/JSON-LD, integridad de rutas locales sin 404 y presupuestos de HTML, JS, CSS e imágenes).

---

## CI/CD y despliegue en GitHub Pages

El flujo [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) ejecuta el despliegue automático a GitHub Pages en cada `push` a `main` (o manualmente vía `workflow_dispatch`) bajo el principio de mínimo privilegio (`contents: read` a nivel global y `pages: write` / `id-token: write` únicamente en el job `deploy`):

1. Instalación limpia con `npm ci` (Node.js 22).
2. Auditoría de dependencias de producción (`npm audit --omit=dev --audit-level=high`).
3. Validación estática con `npm run lint`.
4. Compilación y pre-renderizado SSG con el `base_path` asignado por `actions/configure-pages`.
5. Verificación automática de SEO, enlaces y presupuestos con `npm run verify`.
6. Publicación del artefacto `./dist` en `github-pages`.
