import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')

const BUDGETS = {
  htmlMaxBytes: 90 * 1024,
  jsMaxBytes: 400 * 1024,
  cssMaxBytes: 100 * 1024,
  imgMaxBytes: 320 * 1024,
}

const REQUIRED_ASSETS = [
  'index.html',
  'sitemap.xml',
  'site.webmanifest',
  'og-image.png',
  'favicon.svg',
  'favicon.ico',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'yo.jpg',
  'cv/CV_Kevin_Sanchez_FullStack_NET_React.pdf',
  'imgs/Certificado/AWS_Cloud_Practitioner.pdf',
]

function parseBaseArg(argv) {
  let rawBase = '/'
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg.startsWith('--base=')) {
      rawBase = arg.slice('--base='.length)
    } else if (arg === '--base' && argv[i + 1]) {
      rawBase = argv[i + 1]
      i += 1
    }
  }
  const trimmed = rawBase.trim().replace(/^\/+|\/+$/g, '')
  return trimmed ? `/${trimmed}/` : '/'
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(2)} KB (${bytes} B)`
}

async function listFilesRecursive(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await listFilesRecursive(fullPath)))
    } else if (entry.isFile()) {
      files.push(fullPath)
    }
  }
  return files
}

function parseAttributes(attrString) {
  const attrs = {}
  for (const match of attrString.matchAll(/([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? ''
  }
  return attrs
}

function extractTags(html, tagName) {
  const regex = new RegExp(`<${tagName}\\b([^>]*)>`, 'gi')
  return [...html.matchAll(regex)].map((match) => parseAttributes(match[1]))
}

function extractRootContent(html) {
  const startMarker = '<div id="root">'
  const startIdx = html.indexOf(startMarker)
  if (startIdx === -1) return null
  const afterStart = html.slice(startIdx + startMarker.length)
  const endMarkerIdx = afterStart.search(/<\/body>|<script\b[^>]*type=["']module["']/i)
  return endMarkerIdx === -1 ? afterStart : afterStart.slice(0, endMarkerIdx)
}

function shouldSkipUrl(url) {
  const trimmed = url.trim()
  if (!trimmed) return true
  if (trimmed.startsWith('#')) return true
  return /^(?:https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(trimmed)
}

function collectLocalUrls(html) {
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '')
  const urls = new Set()

  for (const match of withoutComments.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const attrs = parseAttributes(match[2])
    if (attrs.href && !shouldSkipUrl(attrs.href)) {
      urls.add(attrs.href.trim())
    }
    if (attrs.src && !shouldSkipUrl(attrs.src)) {
      urls.add(attrs.src.trim())
    }
    for (const srcsetAttr of [attrs.srcset, attrs.imagesrcset]) {
      if (!srcsetAttr) continue
      for (const candidate of srcsetAttr.split(',')) {
        const candidateUrl = candidate.trim().split(/\s+/)[0]
        if (candidateUrl && !shouldSkipUrl(candidateUrl)) {
          urls.add(candidateUrl)
        }
      }
    }
  }

  return [...urls]
}

async function run() {
  const base = parseBaseArg(process.argv.slice(2))
  const failures = []
  const summaryRows = []

  // 1. Critical Public & SEO Assets Check
  let missingAssets = 0
  for (const relPath of REQUIRED_ASSETS) {
    const absPath = path.join(DIST_DIR, relPath)
    try {
      const fileStat = await stat(absPath)
      if (!fileStat.isFile() || fileStat.size <= 0) {
        failures.push(`Asset empty or not a file: dist/${relPath}`)
        missingAssets += 1
      }
    } catch {
      failures.push(`Missing required asset: dist/${relPath}`)
      missingAssets += 1
    }
  }
  summaryRows.push({
    Check: 'Critical Public & SEO Assets',
    Result: `${REQUIRED_ASSETS.length - missingAssets}/${REQUIRED_ASSETS.length} present`,
    Budget: 'All > 0 B',
    Status: missingAssets === 0 ? 'PASS' : 'FAIL',
  })

  // 2. Pre-rendered HTML & Semantic Landmarks Check
  const indexHtmlPath = path.join(DIST_DIR, 'index.html')
  let html = ''
  try {
    html = await readFile(indexHtmlPath, 'utf-8')
  } catch (error) {
    failures.push(`Unable to read dist/index.html: ${error.message}`)
  }

  let semanticChecksPassed = true
  if (html) {
    const htmlChecks = [
      { label: '<html lang="es-MX">', ok: /<html\b[^>]*\blang=["']es-MX["']/i.test(html) },
      { label: '<meta charset="UTF-8">', ok: /<meta\b[^>]*\bcharset=["']UTF-8["']/i.test(html) },
      { label: '<meta name="viewport">', ok: /<meta\b[^>]*\bname=["']viewport["']/i.test(html) },
      {
        label: '<link rel="canonical" href="https://isaackmd.github.io/portafolio/">',
        ok: extractTags(html, 'link').some(
          (attrs) => attrs.rel === 'canonical' && attrs.href === 'https://isaackmd.github.io/portafolio/',
        ),
      },
    ]

    const metaTags = extractTags(html, 'meta')
    const ogTags = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:locale']
    for (const property of ogTags) {
      htmlChecks.push({
        label: `<meta property="${property}">`,
        ok: metaTags.some((attrs) => attrs.property === property && Boolean(attrs.content?.trim())),
      })
    }

    const twitterTags = ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']
    for (const name of twitterTags) {
      htmlChecks.push({
        label: `<meta name="${name}">`,
        ok: metaTags.some((attrs) => attrs.name === name && Boolean(attrs.content?.trim())),
      })
    }

    const ldJsonMatch = html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i)
    if (!ldJsonMatch) {
      htmlChecks.push({ label: 'JSON-LD script tag', ok: false })
    } else {
      try {
        const ldJson = JSON.parse(ldJsonMatch[1])
        const graph = Array.isArray(ldJson['@graph']) ? ldJson['@graph'] : []
        const hasType = (item, target) =>
          Array.isArray(item?.['@type']) ? item['@type'].includes(target) : item?.['@type'] === target
        htmlChecks.push({ label: 'JSON-LD WebSite', ok: graph.some((item) => hasType(item, 'WebSite')) })
        htmlChecks.push({ label: 'JSON-LD ProfilePage', ok: graph.some((item) => hasType(item, 'ProfilePage')) })
        htmlChecks.push({
          label: 'JSON-LD Person (Kevin Isaac Sánchez Benítez)',
          ok: graph.some((item) => hasType(item, 'Person') && item.name === 'Kevin Isaac Sánchez Benítez'),
        })
      } catch (error) {
        htmlChecks.push({ label: `Valid JSON-LD (${error.message})`, ok: false })
      }
    }

    const rootHtml = extractRootContent(html)
    const rootTokens = [
      '<header',
      '<main id="main-content">',
      '<h1',
      '<footer',
      'FitAdminPro',
      'AWS Certified Cloud Practitioner',
      'sanchezbisaack@gmail.com',
    ]
    if (!rootHtml) {
      htmlChecks.push({ label: '<div id="root"> container', ok: false })
    } else {
      for (const token of rootTokens) {
        htmlChecks.push({
          label: `#root contains ${token}`,
          ok: rootHtml.includes(token),
        })
      }
    }

    for (const check of htmlChecks) {
      if (!check.ok) {
        semanticChecksPassed = false
        failures.push(`HTML/SEO check failed: ${check.label}`)
      }
    }

    summaryRows.push({
      Check: 'SEO, JSON-LD & Pre-rendered HTML',
      Result: `${htmlChecks.filter((c) => c.ok).length}/${htmlChecks.length} assertions`,
      Budget: 'All required',
      Status: semanticChecksPassed ? 'PASS' : 'FAIL',
    })
  }

  // 3. Internal Asset & Link Integrity Check
  const localUrls = html ? collectLocalUrls(html) : []
  let brokenLinks = 0
  for (const rawUrl of localUrls) {
    const cleanUrl = decodeURIComponent(rawUrl.split('#')[0].split('?')[0])
    let relPath

    if (cleanUrl.startsWith('/')) {
      if (base !== '/' && !cleanUrl.startsWith(base)) {
        failures.push(`Internal link missing base "${base}": ${rawUrl}`)
        brokenLinks += 1
        continue
      }
      relPath = cleanUrl.slice(base.length)
    } else {
      relPath = cleanUrl
    }

    if (!relPath) relPath = 'index.html'
    const resolved = path.resolve(DIST_DIR, relPath)
    if (!resolved.startsWith(DIST_DIR + path.sep) && resolved !== DIST_DIR) {
      failures.push(`Internal link escapes dist/: ${rawUrl}`)
      brokenLinks += 1
      continue
    }

    try {
      const targetStat = await stat(resolved)
      if (!targetStat.isFile()) {
        failures.push(`Internal target is not a file: ${rawUrl} -> ${path.relative(ROOT_DIR, resolved)}`)
        brokenLinks += 1
      }
    } catch {
      failures.push(`Broken internal asset/link (404): ${rawUrl} (expected ${path.relative(ROOT_DIR, resolved)})`)
      brokenLinks += 1
    }
  }
  summaryRows.push({
    Check: `Internal Links & Assets (base=${base})`,
    Result: `${localUrls.length - brokenLinks}/${localUrls.length} resolved`,
    Budget: '0 missing',
    Status: brokenLinks === 0 ? 'PASS' : 'FAIL',
  })

  // 4. Performance Budgets Check
  const htmlSize = html ? Buffer.byteLength(html, 'utf-8') : 0
  const htmlBudgetOk = htmlSize > 0 && htmlSize <= BUDGETS.htmlMaxBytes
  if (!htmlBudgetOk) {
    failures.push(`dist/index.html (${formatBytes(htmlSize)}) exceeds 90 KB budget (${formatBytes(BUDGETS.htmlMaxBytes)})`)
  }
  summaryRows.push({
    Check: 'dist/index.html Size',
    Result: formatBytes(htmlSize),
    Budget: `<= ${formatBytes(BUDGETS.htmlMaxBytes)}`,
    Status: htmlBudgetOk ? 'PASS' : 'FAIL',
  })

  const assetsDir = path.join(DIST_DIR, 'assets')
  let maxJs = { name: 'none', size: 0 }
  let maxCss = { name: 'none', size: 0 }
  try {
    const assetFiles = await listFilesRecursive(assetsDir)
    for (const filePath of assetFiles) {
      const fileStat = await stat(filePath)
      const rel = path.relative(DIST_DIR, filePath)
      if (filePath.endsWith('.js') && fileStat.size > maxJs.size) {
        maxJs = { name: rel, size: fileStat.size }
      } else if (filePath.endsWith('.css') && fileStat.size > maxCss.size) {
        maxCss = { name: rel, size: fileStat.size }
      }
    }
  } catch (error) {
    failures.push(`Unable to scan dist/assets/: ${error.message}`)
  }

  const jsOk = maxJs.size > 0 && maxJs.size <= BUDGETS.jsMaxBytes
  if (!jsOk) {
    failures.push(`Largest JS bundle ${maxJs.name} (${formatBytes(maxJs.size)}) fails <= ${formatBytes(BUDGETS.jsMaxBytes)}`)
  }
  summaryRows.push({
    Check: `Largest JS (${maxJs.name})`,
    Result: formatBytes(maxJs.size),
    Budget: `<= ${formatBytes(BUDGETS.jsMaxBytes)}`,
    Status: jsOk ? 'PASS' : 'FAIL',
  })

  const cssOk = maxCss.size > 0 && maxCss.size <= BUDGETS.cssMaxBytes
  if (!cssOk) {
    failures.push(`Largest CSS bundle ${maxCss.name} (${formatBytes(maxCss.size)}) fails <= ${formatBytes(BUDGETS.cssMaxBytes)}`)
  }
  summaryRows.push({
    Check: `Largest CSS (${maxCss.name})`,
    Result: formatBytes(maxCss.size),
    Budget: `<= ${formatBytes(BUDGETS.cssMaxBytes)}`,
    Status: cssOk ? 'PASS' : 'FAIL',
  })

  const imgsDir = path.join(DIST_DIR, 'imgs')
  let maxImg = { name: 'none', size: 0 }
  let imgCount = 0
  let oversizedImgs = 0
  try {
    const imgFiles = await listFilesRecursive(imgsDir)
    for (const filePath of imgFiles) {
      if (!/\.(?:jpg|jpeg|png|webp)$/i.test(filePath)) continue
      imgCount += 1
      const fileStat = await stat(filePath)
      const rel = path.relative(DIST_DIR, filePath)
      if (fileStat.size > maxImg.size) {
        maxImg = { name: rel, size: fileStat.size }
      }
      if (fileStat.size > BUDGETS.imgMaxBytes) {
        oversizedImgs += 1
        failures.push(`Image ${rel} (${formatBytes(fileStat.size)}) exceeds ${formatBytes(BUDGETS.imgMaxBytes)}`)
      }
    }
  } catch (error) {
    failures.push(`Unable to scan dist/imgs/: ${error.message}`)
  }

  const imgsOk = imgCount > 0 && oversizedImgs === 0
  summaryRows.push({
    Check: `Images in dist/imgs (${imgCount} files, max: ${maxImg.name})`,
    Result: formatBytes(maxImg.size),
    Budget: `<= ${formatBytes(BUDGETS.imgMaxBytes)}`,
    Status: imgsOk ? 'PASS' : 'FAIL',
  })

  console.log(`\nBuild Verification Summary (base="${base}")`)
  console.table(summaryRows)

  if (failures.length > 0) {
    console.error('\nVerification FAILED:')
    for (const failure of failures) {
      console.error(`  - ${failure}`)
    }
    process.exit(1)
  }

  console.log('✓ All build, SEO, link, and performance budget checks passed.\n')
}

run().catch((error) => {
  console.error('Unexpected error during build verification:', error)
  process.exit(1)
})
