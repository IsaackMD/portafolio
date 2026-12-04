// @ts-check

/**
 * @typedef {"dotnet" | "node" | "php"} RuntimeId
 *
 * @typedef {Object} TechnologyItem
 * @property {string} id
 * @property {string} name
 * @property {string} category
 * @property {string} iconKey
 * @property {string} purpose
 * @property {string} architectureRole
 * @property {string} evidence
 * @property {string} [subtitle]
 *
 * @typedef {Object} RuntimeEcosystem
 * @property {RuntimeId} id
 * @property {string} label
 * @property {string[]} stackLines
 * @property {string} iconKey
 * @property {string} category
 * @property {string} purpose
 * @property {string} evidence
 * @property {string[]} relatedIds
 */

/** @type {TechnologyItem[]} */
export const frontendTechnologies = [
  {
    id: "react",
    name: "React",
    category: "Frontend UI",
    iconKey: "react",
    purpose: "Construcción de interfaces modulares, tableros administrativos y flujos complejos de usuario.",
    architectureRole: "Capa cliente SPA conectada a APIs REST y WebSockets.",
    evidence: "Aplicado en producción en FitAdminPro, servicios clínicos, gestión de proyectos e inventario.",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "Lenguaje Frontend",
    iconKey: "typescript",
    purpose: "Tipado estático para contratos de API, formularios complejos y mantenibilidad a escala.",
    architectureRole: "Modelado seguro de datos entre cliente web y servicios backend.",
    evidence: "Base principal en FitAdminPro, plataforma clínica y modernización financiera.",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "Lenguaje Web",
    iconKey: "javascript",
    purpose: "Lógica interactiva en navegador, manipulación asíncrona e integración en plataformas web.",
    architectureRole: "Ejecución en cliente e interoperabilidad transversal del ecosistema web.",
    evidence: "Utilizado en sistemas productivos, módulos heredados y aplicaciones SPA.",
  },
  {
    id: "vite",
    name: "Vite",
    category: "Build Tool",
    iconKey: "vite",
    purpose: "Empaquetado rápido, carga optimizada de módulos ES y compilación para producción.",
    architectureRole: "Pipeline de construcción de activos estáticos del cliente web.",
    evidence: "Empleado en este portafolio, servicios clínicos y plataforma de financiamiento educativo.",
  },
  {
    id: "react-router",
    name: "React Router",
    category: "Enrutamiento SPA",
    iconKey: "react-router",
    purpose: "Navegación declarativa en cliente, rutas protegidas por rol y flujos multi-etapa.",
    architectureRole: "Control de vistas, onboarding y acceso según sesión en el frontend.",
    evidence: "Gestión de vistas administrativas y flujos autenticados en aplicaciones React.",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "Sistema de Estilos",
    iconKey: "tailwind",
    purpose: "Estilizado consistente basado en tokens de diseño, layouts adaptables y bajo peso CSS.",
    architectureRole: "Capa de diseño responsive de la interfaz de usuario.",
    evidence: "Implementado en paneles administrativos multi-tenant e interfaces productivas.",
  },
  {
    id: "aspnet-webforms",
    name: "ASP.NET Web Forms",
    category: "Frontend / Vistas .NET",
    iconKey: "aspnet-webforms",
    purpose: "Mantenimiento y modernización de vistas web empresariales basadas en formularios de servidor.",
    architectureRole: "Capa de presentación server-side integrada con lógica y controles en C#/.NET.",
    evidence: "Modernización de componentes y flujos operativos en ASP.NET Web Forms en JC&JF Cargo.",
  },
  {
    id: "twig",
    name: "Twig",
    category: "Frontend / Vistas Symfony",
    iconKey: "twig",
    purpose: "Motor de plantillas rápido y seguro para renderizar interfaces HTML dinámicas en Symfony.",
    architectureRole: "Capa de vistas server-side con herencia de plantillas y componentes reutilizables.",
    evidence: "Desarrollo y mantenimiento de vistas administrativas y documentales en sistemas Symfony.",
  },
]

/** @type {TechnologyItem} */
export const securityTransitNode = {
  id: "security-flow",
  name: "HTTPS (SSL/TLS) · REST API · JWT · HttpOnly · 2FA/TOTP",
  category: "Comunicación y Seguridad",
  iconKey: "lock",
  purpose: "Transporte cifrado e identidad de sesión entre el cliente web y los servicios de backend.",
  architectureRole: " Contratos REST sobre HTTPS con autenticación JWT, cookies HttpOnly, control por roles y segundo factor TOTP.",
  evidence: "2FA/TOTP con QR en gestión de proyectos; JWT en cookies HttpOnly en inventario tecnológico; APIs REST en FitAdminPro.",
}

/** @type {TechnologyItem[]} */
export const edgeTechnologies = [
  {
    id: "nginx",
    name: "Nginx",
    category: "Edge / Reverse Proxy",
    iconKey: "nginx",
    purpose: "Servidor web y reverse proxy para enrutar tráfico entrante hacia contenedores y servicios locales.",
    architectureRole: "Punto de entrada en Linux/EC2, entrega de estáticos y proxy inverso hacia los runtimes.",
    evidence: "Configuración en despliegues Linux, migración de APIs con PM2 y operación de FitAdminPro.",
  },
  {
    id: "ssl-tls",
    name: "SSL / TLS",
    category: "Seguridad de Transporte",
    iconKey: "ssl-tls",
    purpose: "Terminación criptográfica y certificados para proteger el tráfico en tránsito.",
    architectureRole: "Cifrado extremo a extremo en el borde del servidor antes de delegar a la capa de aplicación.",
    evidence: "Administración de certificados SSL/TLS en despliegues sobre Linux y AWS EC2.",
  },
]

/** @type {RuntimeEcosystem[]} */
export const runtimeEcosystems = [
  {
    id: "dotnet",
    label: "Ecosistema .NET",
    stackLines: [".NET 8 · C# /", "ASP.NET Core /", "ASP.NET Web Forms"],
    iconKey: "dotnet",
    category: "Runtime Backend",
    purpose: "Construcción de APIs REST empresariales, arquitectura multi-tenant y modernización de módulos web empresariales.",
    evidence: "Backend multi-tenant en FitAdminPro (.NET 8 + PostgreSQL en AWS EC2) y logística/CFDI en JC&JF Cargo (C#, ASP.NET Core, modernización de ASP.NET Web Forms, EF Core y SQL Server).",
    relatedIds: [
      "react",
      "typescript",
      "aspnet-webforms",
      "security-flow",
      "nginx",
      "ssl-tls",
      "dotnet",
      "ef-core",
      "linq",
      "sql",
      "postgresql",
      "sql-server",
      "github-actions",
    ],
  },
  {
    id: "node",
    label: "Ecosistema Node.js",
    stackLines: ["Node.js /", "Express /", "PM2"],
    iconKey: "node",
    category: "Runtime Backend",
    purpose: "APIs modulares con servicios/repositorios, comunicación en tiempo real y ejecución gestionada en Linux.",
    evidence: "Sistemas en producción con Express, Sequelize, PostgreSQL, WebSockets y migración/operación de procesos con PM2 y Nginx.",
    relatedIds: [
      "react",
      "typescript",
      "javascript",
      "vite",
      "react-router",
      "tailwind",
      "security-flow",
      "nginx",
      "ssl-tls",
      "node",
      "sequelize",
      "sql",
      "postgresql",
      "mongodb",
      "bash",
      "systemd",
      "python",
    ],
  },
  {
    id: "php",
    label: "Ecosistema PHP",
    stackLines: ["PHP /", "Symfony /", "Twig"],
    iconKey: "php",
    category: "Runtime Backend",
    purpose: "Mantenimiento evolutivo y reingeniería de plataformas institucionales con vistas en Twig y arquitectura MVC.",
    evidence: "Sistemas institucionales en Symfony y Twig con Doctrine/PostgreSQL, plataforma documental (~150 solicitudes/día) y reingeniería administrativa.",
    relatedIds: [
      "javascript",
      "twig",
      "security-flow",
      "nginx",
      "ssl-tls",
      "php",
      "doctrine",
      "sql",
      "postgresql",
      "bash",
      "systemd",
    ],
  },
]

/** @type {TechnologyItem[]} */
export const ormQueryTechnologies = [
  {
    id: "ef-core",
    name: "EF Core",
    category: "ORM (.NET)",
    iconKey: "ef-core",
    purpose: "Mapeo objeto-relacional, migraciones de esquema y seguimiento de entidades en el ecosistema .NET.",
    architectureRole: "Acceso tipado a datos relacionales desde servicios ASP.NET Core.",
    evidence: "Utilizado en módulos operativos y comerciales con C#, ASP.NET Core y SQL Server / PostgreSQL.",
  },
  {
    id: "linq",
    name: "LINQ",
    category: "Consultas Tipadas",
    iconKey: "linq",
    purpose: "Composición declarativa de consultas, filtros, proyecciones y agregaciones en C#.",
    architectureRole: "Traducción expresiva y segura de reglas de consulta hacia motores relacionales.",
    evidence: "Aplicado junto a EF Core en reportes, validaciones operativas y consultas de negocio.",
  },
  {
    id: "sequelize",
    name: "Sequelize",
    category: "ORM (Node.js)",
    iconKey: "sequelize",
    purpose: "Modelado relacional en Node.js con migraciones versionadas, seeders y transacciones.",
    architectureRole: "Capa de repositorios y Unit of Work para APIs en Express.",
    evidence: "Implementado en inventario tecnológico, servicios clínicos y modernización de financiamiento educativo.",
  },
  {
    id: "doctrine",
    name: "Doctrine",
    category: "ORM (Symfony / PHP)",
    iconKey: "doctrine",
    purpose: "Mapeo objeto-relacional, repositorios de entidades y migraciones de esquema en el ecosistema Symfony.",
    architectureRole: "Capa de persistencia relacional y abstracción DBAL para aplicaciones PHP / Symfony.",
    evidence: "Gestión de entidades, consultas relacionales y persistencia sobre PostgreSQL en sistemas institucionales con Symfony.",
  },
  {
    id: "sql",
    name: "SQL",
    category: "Lenguaje Relacional",
    iconKey: "sql",
    purpose: "Modelado relacional, normalización, claves foráneas, índices, vistas y transacciones.",
    architectureRole: "Base transversal para integridad referencial y optimización de consultas.",
    evidence: "Aplicado en diseño de esquemas productivos, migraciones de datos y consultas complejas.",
  },
]

/** @type {TechnologyItem[]} */
export const dbEngineTechnologies = [
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "Motor Relacional",
    iconKey: "postgresql",
    purpose: "Persistencia relacional principal con integridad transaccional y esquemas multi-tenant.",
    architectureRole: "Motor primario en producción para plataformas nuevas y migraciones de datos.",
    evidence: "Base por gimnasio en FitAdminPro, respaldos automatizados en Linux y destino de migración por lotes.",
  },
  {
    id: "sql-server",
    name: "SQL Server",
    category: "Motor Relacional",
    iconKey: "sql-server",
    purpose: "Almacenamiento transaccional corporativo integrado con aplicaciones .NET.",
    architectureRole: "Persistencia relacional para operaciones logísticas, facturación CFDI y reportes.",
    evidence: "Operado en producción en JC&JF Cargo junto con C#, ASP.NET Core y EF Core.",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "Motor Documental (NoSQL)",
    iconKey: "mongodb",
    purpose: "Gestión de colecciones orientadas a documentos y análisis de estructuras heterogéneas.",
    architectureRole: "Persistencia documental NoSQL e integración en procesos de extracción y transformación.",
    evidence: "Analizado y migrado por lotes hacia PostgreSQL con limpieza y deduplicación en Python.",
  },
]

/** @type {TechnologyItem[]} */
export const operationsTechnologies = [
  {
    id: "github-actions",
    name: "GitHub Actions",
    subtitle: "CI / CD",
    category: "Automatización CI/CD",
    iconKey: "github-actions",
    purpose: "Pipelines automatizados de compilación, validación e integración para despliegues continuos.",
    architectureRole: "Automatiza el ciclo de build y entrega hacia entornos productivos y estáticos.",
    evidence: "Flujos de CI/CD implementados en FitAdminPro y despliegue automatizado de este portafolio.",
  },
  {
    id: "bash",
    name: "Bash",
    subtitle: "Scripting / Deploy",
    category: "Automatización Linux",
    iconKey: "bash",
    purpose: "Scripts operativos para respaldos cifrados, verificación de integridad y tareas de servidor.",
    architectureRole: "Ejecución automatizada en Linux con cifrado GPG, SFTP, SHA-256 y notificaciones.",
    evidence: "Automatización de respaldos semanales de PostgreSQL en servidores institucionales Linux.",
  },
  {
    id: "systemd",
    name: "systemd",
    subtitle: "Tareas y servicios",
    category: "Operación en Linux",
    iconKey: "systemd",
    purpose: "Programación mediante timers, supervisión de unidades y ejecución confiable en segundo plano.",
    architectureRole: "Orquestación nativa de servicios y tareas programadas en el sistema operativo.",
    evidence: "Timers y servicios configurados en Linux para respaldos desatendidos y mantenimiento.",
  },
  {
    id: "python",
    name: "Python",
    subtitle: "Scripting / Automatización",
    category: "Ingeniería de Datos y Scripts",
    iconKey: "python",
    purpose: "Procesamiento por lotes, limpieza, deduplicación y migración estructurada de datos.",
    architectureRole: "Herramienta transversal de ETL, scripting técnico y automatización operativa.",
    evidence: "Proceso por lotes para limpiar y migrar decenas de miles de registros de MongoDB a PostgreSQL.",
  },
]

export const infrastructureMeta = {
  ec2: {
    title: "AWS EC2",
    secondary: "Linux",
    tooltip: {
      id: "aws-ec2-linux",
      name: "AWS EC2 · Linux",
      category: "Infraestructura Cloud y Servidor",
      purpose: "Entorno de cómputo en la nube y administración de servidores Linux para cargas en producción.",
      architectureRole: "Aloja el proxy inverso, contenedores de aplicación, automatizaciones y servicios de datos.",
      evidence: "Infraestructura administrada en AWS EC2 para FitAdminPro y servidores Linux institucionales; AWS Certified Cloud Practitioner (CLF-C02).",
    },
  },
  docker: {
    title: "Application Tier",
    secondary: "Docker & Docker Compose",
    description: "Ejecución y orquestación de aplicaciones en contenedores.",
    tooltip: {
      id: "docker-compose",
      name: "Docker & Docker Compose",
      category: "Contenedores",
      purpose: "Empaquetado reproducible de servicios backend, redes internas y variables de entorno.",
      architectureRole: "Aísla y coordina la ejecución de APIs y dependencias sobre AWS EC2 y Linux.",
      evidence: "Despliegue multi-servicio de FitAdminPro en AWS EC2 con Docker Compose y entornos Linux.",
    },
  },
  ops: {
    title: "CI/CD & Ops",
    description: "Automatización, despliegue y operación del sistema.",
    connectorLabelLines: ["Despliegue /", "Automatización"],
  },
}

/**
 * Computes highlight/dim states for any node given the active backend runtime.
 * @param {RuntimeId | null} activeRuntime
 */
export function getHighlightState(activeRuntime) {
  if (!activeRuntime) {
    return {
      hasSelection: false,
      activeEcosystem: null,
      isHighlighted: () => false,
      isDimmed: () => false,
      isOpsActive: false,
    }
  }

  const ecosystem = runtimeEcosystems.find((item) => item.id === activeRuntime) ?? null
  const related = new Set(ecosystem?.relatedIds ?? [])

  return {
    hasSelection: true,
    activeEcosystem: ecosystem,
    /** @param {string} id */
    isHighlighted: (id) => related.has(id),
    /** @param {string} id */
    isDimmed: (id) => !related.has(id),
    isOpsActive: operationsTechnologies.some((item) => related.has(item.id)),
  }
}
