# Seguridad y Endurecimiento (`docs/SECURITY.md`)

**Alcance:** Aplicación estática pre-renderizada (`React 19` + `Vite 7`), cadena de dependencias npm y flujo CI/CD de despliegue en GitHub Pages.

---

## 1. Evaluación de riesgos (alineada a OWASP para sitios estáticos)

Al tratarse de un portafolio estático sin backend propio, base de datos ni sesiones de usuario, la superficie de ataque se concentra en:

1. **Cadena de suministro (OWASP A06 — Vulnerable and Outdated Components):** Vulnerabilidades en dependencias de desarrollo/compilación o paquetes transitivos.
2. **Integridad de integraciones externas y XSS doméstico (OWASP A03 / A08):** Consumo de APIs públicas de terceros (`api.github.com`, `github-contributions-api.jogruber.de`) y manejo de enlaces externos.
3. **Permisos de CI/CD y publicación de artefactos:** Tokens excesivos en GitHub Actions que amplían el radio de impacto ante un compromiso de flujo o dependencia.
4. **Cabeceras de seguridad HTTP en alojamiento estático:** Límites inherentes a GitHub Pages respecto a políticas `CSP` y de aislamiento.

---

## 2. Auditoría de dependencias: Antes vs. Después

| Indicador | Estado inicial | Estado actual verificado |
| :--- | :--- | :--- |
| **Vulnerabilidades totales (`npm audit`)** | `7` (`1 critical`, `6 high`) | **`0` vulnerabilidades** (`178` paquetes auditados) |
| **Paquetes afectados en línea base** | `tar` (`critical`), `vite`, `rollup`, `postcss`, `picomatch`, `nanoid`, `source-map-js` (`high`) | Resueltos mediante actualización de dependencias (`npm audit fix`) |
| **Control explícito sobre `tar` transitivo** | Resolución vulnerable bajo `@tailwindcss/oxide` | `"overrides": { "tar": "^8.0.2" }` en [package.json](../package.json) |
| **Dependencias huérfanas** | `@fontsource/geist-sans` instalado sin uso | Eliminado de [package.json](../package.json) |

El pipeline de integración continua ejecuta además `npm audit --omit=dev --audit-level=high` antes de compilar para fallar de inmediato si aparece una vulnerabilidad `high` o `critical` en producción.

---

## 3. Verificación de seguridad en código fuente

- **Cero secretos o credenciales en el repositorio:** No existen llaves privadas, tokens de API ni variables `.env` sensibles en el código ni en los bundles compilados de `dist/`.
- **Ausencia de inyección HTML cruda:** No se utiliza `dangerouslySetInnerHTML`, `eval` ni construcción dinámica de markup no escapado en `src/`.
- **Protección en enlaces externos (`Tabnabbing`):** Todos los enlaces `target="_blank"` incluyen `rel="noopener noreferrer"`.
- **Peticiones defensivas en `GithubActivity` ([src/components/github-activity.jsx](../src/components/github-activity.jsx)):**
  - `credentials: "omit"` para no adjuntar cookies de terceros.
  - `referrerPolicy: "no-referrer"` para minimizar fuga de origen en cabeceras `Referer`.
  - `AbortController` con `timeout` de `8000 ms` para evitar conexiones colgadas.
  - Validación estricta de tipos (`Number.isFinite(repositories) && Number.isFinite(followers)`) y normalización de contribuciones (`normalizeContributions`) con respaldo en el snapshot local [src/data/github-contributions.snapshot.json](../src/data/github-contributions.snapshot.json).

---

## 4. Endurecimiento del pipeline CI/CD (`.github/workflows/deploy.yml`)

En [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) se aplicó el **Principio de Mínimo Privilegio**:

- **Nivel raíz del workflow:** únicamente `permissions: contents: read` (el job `build` no recibe permisos de escritura ni de despliegue).
- **Nivel job `deploy`:** permisos aislados únicamente al paso que publica en GitHub Pages:
  ```yaml
  permissions:
    pages: write
    id-token: write
  ```
- **Puertas previas al empaquetado en `build`:**
  1. `npm ci` (instalación determinista desde `package-lock.json`).
  2. `npm audit --omit=dev --audit-level=high`.
  3. `npm run lint`.
  4. `npm run build -- --base="${{ steps.pages.outputs.base_path }}/"`.
  5. `npm run verify -- --base="${{ steps.pages.outputs.base_path }}/"`.

---

## 5. Limitaciones de cabeceras HTTP y CSP en GitHub Pages

GitHub Pages sirve contenido estático directamente desde su infraestructura sin archivo configurable `_headers` ni reglas personalizadas de servidor:

- **Cabeceras provistas por plataforma:** GitHub Pages fuerza HTTPS y emite `Strict-Transport-Security` (`HSTS`).
- **Cabeceras que NO pueden configurarse por `<meta>` según la especificación W3C CSP:**
  - `Content-Security-Policy` con directiva `frame-ancestors` (es ignorada por los navegadores dentro de `<meta http-equiv="Content-Security-Policy">`).
  - `X-Frame-Options` (`DENY` / `SAMEORIGIN`).
  - `Permissions-Policy`, `X-Content-Type-Options: nosniff` y `Referrer-Policy` a nivel de respuesta HTTP.

### Opciones documentadas

1. **Mantener GitHub Pages con `<meta http-equiv="Content-Security-Policy">` opcional:** Útil únicamente para restringir `default-src`, `script-src`, `style-src`, `img-src` y `connect-src` (`https://api.github.com` y `https://github-contributions-api.jogruber.de`), teniendo presente que `frame-ancestors` y scripts inline existentes (`document.documentElement.classList.add("js")` y `window.__PORTFOLIO_BUILD_DATE__`) requerirían hashes SHA-256 o refactorización a archivos externos para evitar `unsafe-inline`.
2. **Migrar a Cloudflare Pages o proxying delante del origen:** Si en el futuro se exige cumplimiento estricto de cabeceras HTTP (`Content-Security-Policy` con `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`), la vía recomendada es desplegar el mismo artefacto `./dist` en **Cloudflare Pages** con un archivo `public/_headers` o delante de un Worker.
