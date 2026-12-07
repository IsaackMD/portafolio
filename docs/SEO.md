# Estrategia de SEO e Indexación (`docs/SEO.md`)

**Propiedad canónica:** `https://isaackmd.github.io/portafolio/`  
**Idioma objetivo:** `es-MX` (Español de México, con terminología técnica estándar en la industria)

---

## 1. Estrategia lingüística y semántica

El documento está declarado con `<html lang="es-MX" class="dark">` en [index.html](../index.html) y mantiene coherencia completa en español a lo largo de:

- `<title>`: `Kevin Isaac Sánchez (IsaacKMD) — Full Stack Developer | .NET, React & AWS`
- `<meta name="description">`: describe el perfil profesional de Kevin Isaac Sánchez Benítez (`IsaacKMD`) integrando de forma natural palabras clave técnicas buscadas por reclutadores y equipos de ingeniería (`Full Stack Developer`, `React`, `TypeScript`, `C#/.NET`, `Node.js`, `PostgreSQL`, `Linux`, `Docker`, `CI/CD`, `AWS`).
- **Metadatos sociales y datos estructurados:** Open Graph, Twitter Cards y JSON-LD alineados en `es-MX` sin mezcla artificial de párrafos en otro idioma.
- **Copia visible pre-renderizada:** encabezados (`<h1>`–`<h4>`), métricas de trayectoria, casos de estudio (`FitAdminPro`, plataforma clínica, gestión de proyectos, inventario tecnológico `SIRIT`, financiamiento educativo) y sección de contacto.

---

## 2. Metadatos, identidad visual y enlaces canónicos

En [index.html](../index.html) se configuran las señales técnicas principales:

- **Directiva de rastreo:** `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`.
- **Canónica y `hreflang`:**
  - `rel="canonical"` -> `https://isaackmd.github.io/portafolio/`
  - `rel="alternate" hreflang="es-MX"`, `hreflang="es"` y `hreflang="x-default"` apuntando a `https://isaackmd.github.io/portafolio/`.
- **Suite completa de favicons y PWA Manifest** (generada por [scripts/generate-seo-assets.ps1](../scripts/generate-seo-assets.ps1)):
  - `favicon.ico` (multiresolución 16/32/48, `2,711 B`)
  - `favicon.svg` (`747 B`)
  - `favicon-16x16.png` (`353 B`), `favicon-32x32.png` (`937 B`)
  - `apple-touch-icon.png` (`180x180`, `4,726 B`)
  - `icon-192.png` (`5,012 B`), `icon-512.png` (`14,759 B`)
  - `site.webmanifest` (`lang: "es-MX"`, `start_url: "./"`, `scope: "./"`, `theme_color: "#07090a"`)
- **Open Graph y Twitter / X Cards:**
  - `og:type="website"`, `og:locale="es_MX"`, `og:url="https://isaackmd.github.io/portafolio/"`
  - `og:image` y `twitter:image` apuntando a `https://isaackmd.github.io/portafolio/og-image.png` (`1200x630`, `image/png`, `280,037 B` / `273.47 KB`), con `twitter:card="summary_large_image"`.

---

## 3. Arquitectura Schema.org (`@graph` JSON-LD)

El bloque `<script type="application/ld+json">` en [index.html](../index.html) define un grafo conectado mediante `@id` persistentes:

1. **`WebSite` (`#website`):** define el sitio del portafolio en `es-MX` y referencia al propietario vía `publisher: { "@id": "...#person" }`.
2. **`ProfilePage` (`#profile`):** vincula la página principal con `#website` (`isPartOf`) y declara como entidad central a `#person` (`mainEntity`).
3. **`Person` (`#person`):** identifica a `Kevin Isaac Sánchez Benítez` (`alternateName`: `["Kevin Sánchez", "IsaacKMD"]`), cargo (`Full Stack Developer`), ubicación (`Pachuca de Soto, Hidalgo, MX`), institución (`Universidad Politécnica Metropolitana de Hidalgo`), perfiles (`sameAs`: GitHub, LinkedIn, AcaBeck), imagen (`yo.jpg`), correo (`mailto:sanchezbisaack@gmail.com`), habilidades (`knowsAbout`) y la credencial **`EducationalOccupationalCredential` (`#aws-ccp`)** para *AWS Certified Cloud Practitioner (CLF-C02)* emitida por Amazon Web Services con enlace verificable a Credly.
4. **`SoftwareApplication` (`#fitadminpro`):** describe la plataforma multi-tenant *FitAdminPro* (`applicationCategory: "BusinessApplication"`, `operatingSystem: "Web"`) vinculada a `#person` como `author`.

La validez sintáctica y la presencia de `WebSite`, `ProfilePage` y `Person` se verifican automáticamente en cada compilación mediante [scripts/verify-build.mjs](../scripts/verify-build.mjs).

---

## 4. Pre-renderizado SSG en tiempo de build

Para garantizar que tanto Googlebot como rastreadores que no ejecutan JavaScript (LinkedIn, WhatsApp, Facebook, Slack, Bing, motores de IA) reciban el contenido completo:

- [vite.config.js](../vite.config.js) ejecuta el plugin `prerenderPortfolio` durante `vite build` (`closeBundle`), cargando [src/entry-server.jsx](../src/entry-server.jsx) con `renderToString(<Portfolio buildDate={buildIsoDate} />)`.
- El HTML resultante inyecta dentro de `<div id="root">` la estructura semántica completa (`<header>`, `<main id="main-content">`, `<h1>`, secciones de perfil, proyectos, experiencia, stack, contacto y `<footer>`), dejando la fecha de compilación en `window.__PORTFOLIO_BUILD_DATE__`.
- En el navegador, [src/main.jsx](../src/main.jsx) detecta el contenido pre-renderizado (`container.firstElementChild`) y ejecuta `hydrateRoot`, preservando interactividad sin re-montar desde cero.
- Adicionalmente, `<AnimatedBackground />` ([src/components/animated-background.jsx](../src/components/animated-background.jsx)) se renderiza después de `.portfolio-content` y difiere sus figuras ASCII decorativas al cliente tras la hidratación, evitando ~`59 KB` de ruido visual antes del `<main>` en el HTML estático.

---

## 5. `sitemap.xml` y análisis de `robots.txt` en subdirectorios de GitHub Pages

### Sitemap

[public/sitemap.xml](../public/sitemap.xml) declara la URL canónica única del portafolio:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://isaackmd.github.io/portafolio/</loc>
    <lastmod>2026-12-04</lastmod>
  </url>
</urlset>
```

### Limitación arquitectónica de `robots.txt` en GitHub Pages por subdirectorio

De acuerdo con **RFC 9309** (*Robots Exclusion Protocol*), los rastreadores web consultan exclusivamente el archivo `robots.txt` ubicado en la **raíz del host** (`https://isaackmd.github.io/robots.txt`), **nunca** en subdirectorios (`https://isaackmd.github.io/portafolio/robots.txt`).

En consecuencia:
- Colocar un `robots.txt` dentro de `public/` en este repositorio (`/portafolio/`) **es ignorado** por Googlebot, Bingbot y demás rastreadores conformes al estándar.
- Mientras no exista un `robots.txt` restrictivo en la raíz del dominio `isaackmd.github.io`, el comportamiento por defecto de los buscadores es permitir el rastreo completo (`Allow: /`) de `/portafolio/`.
- **Si se desea declarar formalmente la directiva `Sitemap:` en `robots.txt`:** debe crearse o actualizarse el archivo `robots.txt` en el repositorio raíz de usuario **`IsaackMD/IsaackMD.github.io`** (servido en `https://isaackmd.github.io/robots.txt`) con el siguiente contenido mínimo:

```txt
User-agent: *
Allow: /

Sitemap: https://isaackmd.github.io/portafolio/sitemap.xml
```

---

## 6. Guía operativa de alta y validación externa

### Google Search Console

1. Ingresar a [Google Search Console](https://search.google.com/search-console) y elegir el tipo de propiedad **Prefijo de la URL** con el valor exacto `https://isaackmd.github.io/portafolio/` (no propiedad de dominio si solo se administra este subdirectorio).
2. Verificar la propiedad mediante el método **Etiqueta HTML** (temporalmente en `<head>`) o **Archivo HTML** colocado en `public/` y desplegado en `main`.
3. En **Sitemaps**, enviar `https://isaackmd.github.io/portafolio/sitemap.xml` y confirmar estado *Correcto* (`1` URL descubierta).
4. Usar **Inspección de URLs** sobre `https://isaackmd.github.io/portafolio/` -> *Probar URL publicada* -> *Solicitar indexación* para validar el renderizado y los datos estructurados detectados.

### Bing Webmaster Tools

1. Acceder a [Bing Webmaster Tools](https://www.bing.com/webmasters) (permite importar directamente la propiedad verificada desde Google Search Console).
2. Enviar `https://isaackmd.github.io/portafolio/sitemap.xml` en el apartado **Sitemaps**.
3. Ejecutar **URL Inspection** para verificar título, meta descripción, canónica y marcado Schema.org.

### Validadores de vistas previas sociales y Schema

- **LinkedIn Post Inspector:** `https://www.linkedin.com/post-inspector/` -> inspeccionar `https://isaackmd.github.io/portafolio/` para refrescar caché de `og:image` (`1200x630`), título y descripción.
- **Meta Sharing Debugger:** `https://developers.facebook.com/tools/debug/` -> confirmar lectura limpia de etiquetas `og:*` y descarga HTTP `200` de `og-image.png`.
- **Rich Results Test / Schema Markup Validator:** validar la URL publicada para confirmar detección sin errores de `WebSite`, `ProfilePage`, `Person` y `SoftwareApplication`.
