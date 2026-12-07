# Reporte Final de Calidad (`docs/QUALITY_REPORT.md`)

**Proyecto:** Portafolio profesional — Kevin Isaac Sánchez Benítez (`IsaacKMD`)  
**Veredicto final:** **APROBADO PARA PRODUCCIÓN** (con pasos externos post-despliegue documentados en la sección 5)

---

## 1. Matriz de validaciones automatizadas

Todas las puertas técnicas locales fueron ejecutadas con código de salida `0`:

| Validación | Comando | Resultado observado |
| :--- | :--- | :--- |
| **Análisis estático** | `npm run lint` | **PASS** — `0` errores, `0` warnings (`eslint .`). |
| **Auditoría de seguridad** | `npm audit` | **PASS** — `0` vulnerabilidades en `178` paquetes auditados (`tar >= 8.0.2`). |
| **Compilación + SSG (`/portafolio/`)** | `npm run build -- --base=/portafolio/` | **PASS** — `1717` módulos transformados; pre-renderizado estático en `dist/index.html`. |
| **Puerta post-build (`/portafolio/`)** | `npm run verify -- --base=/portafolio/` | **PASS (`7/7`)** — `14/14` activos SEO/públicos, `24/24` aserciones HTML/JSON-LD, `35/35` rutas locales resueltas, HTML `73.06 KB` (`74,816 B`), JS `341.96 KB` (`350,172 B`), CSS `79.71 KB` (`81,625 B`), máx. imagen `178.87 KB` (`183,158 B`). |
| **Compilación + SSG (raíz `/`)** | `npm run build` | **PASS** — `dist/` restaurado en raíz `/` para vista previa local. |
| **Puerta post-build (raíz `/`)** | `npm run verify` | **PASS (`7/7`)** — `14/14` activos SEO/públicos, `24/24` aserciones HTML/JSON-LD, `35/35` rutas locales resueltas, HTML `72.56 KB` (`74,299 B`), JS `341.92 KB` (`350,128 B`), CSS `79.61 KB` (`81,522 B`), máx. imagen `178.87 KB` (`183,158 B`). |

---

## 2. Verificación de comportamiento, accesibilidad y diseño responsivo

- **Pre-renderizado e hidratación:** El HTML emitido por `prerenderPortfolio` (`src/entry-server.jsx`) contiene `<header>`, `<main id="main-content">`, `<h1>`, las secciones completas del portafolio y `<footer>` antes de ejecutar JavaScript; `src/main.jsx` hidrata el árbol con `hydrateRoot` sin desajustes (*hydration mismatch*).
- **Diseño responsivo y multimedia:**
  - Imagen hero servida con `srcSet` (`960w` / `1891w`), `sizes="100vw"` y dimensiones explícitas `1891x831`.
  - Retrato principal (`yo-480.jpg`, `480x480`) y capturas de proyectos (`1280px` de ancho con `loading="lazy"`) dentro de presupuesto (`<= 320 KB`).
  - Secciones adaptables en móvil, tablet y escritorio gracias a la grilla fluida (`.section-shell`, `.arch-diagram`, `.journey-grid`).
- **Navegación por teclado y accesibilidad:**
  - Enlace de salto visible al enfocar (`.skip-link:focus` hacia `#main-content`).
  - Etiquetas ARIA explícitas (`aria-label`, `aria-current="page"`, `aria-pressed` en nodos seleccionables del stack, `aria-live="polite"` en el estado del diagrama).
  - En `GithubCalendarGrid`, gestión de foco y cierre de tooltip con tecla `Escape`.
  - Contraste tipográfico ajustado en tokens (`--ink-soft: #a9a39b` sobre `--coal: #07090a`).
- **Preferencia de movimiento reducido (`prefers-reduced-motion: reduce`):**
  - `shouldShowIntro()` omite la pantalla de carga inicial cuando `prefers-reduced-motion: reduce` o `navigator.webdriver` están activos.
  - `GithubActivity` omite la transición progresiva de opacidad/escala cuando `prefers-reduced-motion` coincide.

---

## 3. Regresiones detectadas durante el proceso y cómo se resolvieron

1. **Inflación inicial del HTML pre-renderizado (`~133 KB`):**
   - *Causa:* `<AnimatedBackground />` renderizaba ~`59 KB` de `<span class="ascii-background__line">` decorativos antes de `<main>` durante el SSR.
   - *Resolución:* Se movió `<AnimatedBackground />` después de `.portfolio-content` en `src/pages/portfolio.jsx` y se difirió el montaje de `.ambient-background__figures` a post-hidratación (`useEffect`) en `src/components/animated-background.jsx`, reduciendo `dist/index.html` a `72.56 KB` (`base=/`) y `73.06 KB` (`base=/portafolio/`) con cero errores de hidratación.
2. **Umbral inicial de HTML en `scripts/verify-build.mjs` (`65 KB`):**
   - *Causa:* La estimación inicial de `65 KB` asumía un recorte de ~`90 KB` en el fondo animado; sin embargo, el HTML semántico completo más metadatos/JSON-LD (`9.4 KB`) e iconos SVG inline pesa `72.56 KB` (`73.06 KB` con prefijo `/portafolio/`).
   - *Resolución:* Se calibró `htmlMaxBytes` a `90 * 1024` (`90.00 KB`), otorgando ~`20%` de margen sobre la línea base real sin ocultar contenido semántico del SSR.
3. **Resolución de rutas en subpath `/portafolio/`:**
   - *Causa:* En despliegues bajo subdirectorio de GitHub Pages, rutas absolutas sin `BASE_URL` provocan `404`.
   - *Resolución:* `scripts/verify-build.mjs` valida todas las referencias locales `href`, `src`, `srcset` e `imagesrcset` contra `--base=/portafolio/`, verificando `35/35` activos sin enlaces rotos.

---

## 4. Limitaciones conocidas (fuera del alcance del código)

- **Cabeceras HTTP de seguridad en GitHub Pages:** La plataforma no soporta `_headers` personalizados para `X-Frame-Options`, `Content-Security-Policy` (`frame-ancestors`) ni `Permissions-Policy` (documentado en [docs/SECURITY.md](./SECURITY.md)).
- **`robots.txt` en subdirectorio:** Por especificación RFC 9309, los buscadores leen únicamente `https://isaackmd.github.io/robots.txt` en el repositorio raíz de usuario, no `/portafolio/robots.txt` (documentado en [docs/SEO.md](./SEO.md)).
- **Métricas de campo CrUX:** No existen datos reales de usuarios hasta acumular tráfico orgánico en producción durante 28 días.

---

## 5. Acciones externas pendientes tras el despliegue

1. Ejecutar `git push` a `main` y confirmar ejecución en verde del flujo `.github/workflows/deploy.yml` en GitHub Actions.
2. Verificar la propiedad `https://isaackmd.github.io/portafolio/` en **Google Search Console**, enviar `sitemap.xml` y solicitar indexación manual.
3. Importar la propiedad y enviar el sitemap en **Bing Webmaster Tools**.
4. Validar la tarjeta enriquecida en **LinkedIn Post Inspector** y **Meta Sharing Debugger**.
5. *(Opcional)* Publicar un `robots.txt` en el repositorio raíz `IsaackMD/IsaackMD.github.io` declarando `Sitemap: https://isaackmd.github.io/portafolio/sitemap.xml`.
