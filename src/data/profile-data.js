import { assetUrl } from "../lib/asset-url"

export const profile = {
  name: "Kevin Isaac Sánchez Benítez",
  shortName: "Kevin Sánchez",
  role: "Full Stack Developer",
  location: "Pachuca de Soto, Hidalgo",
  email: "sanchezbisaack@gmail.com",
  phone: "+527791254656",
  github: "https://github.com/IsaackMD",
  linkedin: "https://linkedin.com/in/kisb03",
  website: "https://acabeck.com",
  cv: assetUrl("/cv/CV_Kevin_Sanchez_FullStack_NET_React.pdf"),
}

export const navigationItems = [
  { id: "hero", label: "Inicio" },
  { id: "about", label: "Perfil" },
  { id: "projects", label: "Proyectos" },
  { id: "experience", label: "Experiencia" },
  { id: "skills", label: "Stack" },
  { id: "contact", label: "Contacto" },
]

export const professionalSummary =
  "Desarrollador Full Stack con experiencia construyendo, manteniendo y modernizando aplicaciones web en producción con React, TypeScript, C#/.NET, Node.js y Express."

export const capabilities = [
  {
    eyebrow: "Producto",
    title: "Entrega end-to-end",
    description:
      "Convierto requerimientos y reglas de negocio en flujos, modelos de datos, APIs e interfaces listas para operar.",
  },
  {
    eyebrow: "Ingeniería",
    title: "Modernización de sistemas",
    description:
      "Trabajo sobre sistemas productivos y legacy, preservando la operación mientras modernizo módulos y procesos.",
  },
  {
    eyebrow: "Infraestructura",
    title: "Despliegue con contexto",
    description:
      "Despliego y mantengo aplicaciones en Linux con Docker y Nginx. En FitAdminPro administro la infraestructura en AWS.",
  },
]

export const experiences = [
  {
    role: "Full Stack Developer",
    company: "Gobierno del Estado de Hidalgo",
    kind: "full-stack",
    startMonth: "2025-07",
    endMonth: null,
    summary:
      "Desarrollo y mantengo sistemas institucionales en producción. Levanto requerimientos con usuarios, modelo datos, implemento reglas de negocio en APIs e interfaces administrativas y valido los cambios antes del despliegue.",
    outcomes: [
      "Mantengo un sistema de evaluaciones en Symfony y resuelvo con usuarios incidencias de organigramas, adscripciones y registros de personal.",
      "Automaticé respaldos semanales de PostgreSQL en Linux con Bash y systemd, cifrado GPG, transferencia SFTP con acceso restringido, verificación SHA-256 y avisos SMTP.",
      "Actualicé los runtimes de Node.js y PHP en servidores Linux y migré una API entre servidores con PM2 y Nginx.",
    ],
    technologies: ["React", "TypeScript", "Node.js", ".NET", "PostgreSQL", "Docker"],
  },
  {
    role: "Desarrollador .NET",
    company: "JC&JF Cargo",
    kind: "dotnet",
    startMonth: "2024-09",
    endMonth: "2025-07",
    summary:
      "Estuve a cargo de un módulo operativo de logística y comercio exterior. Validé los cambios con usuarios operativos y especialistas.",
    outcomes: [
      "Evolucioné flujos de revalidación, tránsito, salidas, previos y generación de tickets.",
      "Integré CFDI a facturación, generé reportes PDF y Excel y modernicé componentes de ASP.NET Web Forms.",
    ],
    technologies: ["C#", ".NET 6", "ASP.NET Core MVC", "EF Core", "SQL Server"],
  },
  {
    role: "Estancia profesional",
    company: "Gobierno del Estado de Hidalgo",
    kind: "internship",
    startMonth: "2024-04",
    endMonth: "2024-06",
    summary:
      "Construcción de una plataforma documental que continuó en operación después de la estancia profesional.",
    outcomes: [
      "Implementé el registro y dictamen de solicitudes, con carga, clasificación y descarga masiva de documentos para un volumen aproximado de 150 solicitudes diarias.",
    ],
    technologies: ["PHP", "Symfony", "PostgreSQL", "JavaScript"],
  },
]

export const projects = [
  {
    kind: "Proyecto independiente de AcaBeck · desde abr 2026",
    title: "FitAdminPro",
    description:
      "Construí casi todo el frontend de esta plataforma multi-tenant, con una base de datos por gimnasio. Implementé el onboarding y los flujos de miembros y sucursales conectados a APIs REST. Administro el despliegue en AWS EC2 con Docker Compose y he implementado flujos de CI/CD con GitHub Actions.",
    impact: "Cliente piloto en operación · cerca de 110 miembros administrados",
    technologies: ["React", "TypeScript", ".NET 8", "PostgreSQL", "AWS", "Docker"],
    demo: "https://fitadminpro.acabeck.com/login",
    accent: "cyan",
    images: [
      { src: assetUrl("/imgs/fit-admin-pro/dashboard_fitadmin-1280.jpg"), alt: "Dashboard operativo de FitAdminPro", width: 1280, height: 629 },
      { src: assetUrl("/imgs/fit-admin-pro/configuracion_fitadmin-1280.jpg"), alt: "Configuración de sucursales en FitAdminPro", width: 1280, height: 712 },
    ],
  },
  {
    kind: "Evolución de un sistema en producción",
    title: "Plataforma de servicios clínicos",
    description:
      "Desarrollé los módulos de Psicología y Nutrición sobre una plataforma en producción. Los integré con el servicio médico mediante un expediente compartido y una agenda con horarios administrables, disponibilidad por especialista, bloqueos y reprogramación de citas.",
    detail: "En Nutrición incorporé mediciones antropométricas, históricos por consulta, recuperación de borradores, cálculo de macronutrientes y elaboración de planes alimenticios.",
    inProgress: "Inventario de medicamentos vinculado al consumo registrado en consultas.",
    technologies: ["React", "TypeScript", "Vite", "Express", "Sequelize"],
    accent: "cyan",
  },
  {
    kind: "Caso de producción",
    title: "Gestión de proyectos y tareas",
    description:
      "Desarrollé el sistema Full Stack para centralizar proyectos, tareas y subtareas. Implementé Kanban con arrastre, tableros de avance e historial, actualizaciones por WebSockets, avisos mediante Firebase Cloud Messaging y 2FA/TOTP con enrolamiento por QR.",
    impact: "En producción · aproximadamente 20 usuarios internos",
    technologies: ["React", "Node.js", "Express", "PostgreSQL", "WebSockets", "FCM"],
    accent: "violet",
    images: [
      { src: assetUrl("/imgs/Gestion_Proyectos_Tareas/Gestion_proyectos_tareas-1280.jpg"), alt: "Tablero Kanban del sistema de gestión de proyectos y tareas", width: 1280, height: 720 },
    ],
  },
  {
    kind: "Modernización de datos",
    title: "Inventario tecnológico",
    description:
      "Modernicé el inventario y desarrollé un proceso en Python para limpiar, deduplicar y migrar datos de MongoDB a PostgreSQL por lotes. El modelo relacional usa claves foráneas y la API integra servicios, repositorios y transacciones con Unit of Work.",
    detail: "La aplicación incorpora autenticación JWT en cookies HttpOnly, acceso por roles, tableros y reportes. Los cambios de esquema y datos iniciales se versionan con migraciones y seeders.",
    impact: "Decenas de miles de registros en el modelo resultante",
    technologies: ["Python", "PostgreSQL", "Sequelize", "React", "Express"],
    accent: "amber",
    images: [
      { src: assetUrl("/imgs/SIRIT/SIRIT-1280.jpg"), alt: "Panel de control del sistema de inventario tecnológico SIRIT", width: 1280, height: 720 },
    ],
  },
  {
    kind: "Modernización de software",
    title: "Plataforma de financiamiento educativo",
    description:
      "Participo en la reingeniería de un sistema heredado en Symfony. Analizo procesos con usuarios, reviso reglas de negocio y rediseño el modelo de datos para digitalizar el seguimiento de solicitudes, actualizar expedientes y automatizar comunicaciones por correo.",
    inProgress: "Reingeniería e implementación de los flujos administrativos.",
    technologies: ["Symfony", "React", "Vite", "TypeScript", "Express", "Sequelize"],
    accent: "violet",
  },
]

export const skillGroups = [
  {
    title: "Frontend",
    description: "Interfaces administrativas, formularios complejos, gestión de estado e integración de APIs REST.",
    skills: ["React", "TypeScript", "JavaScript", "Vite", "React Router", "Tailwind CSS"],
  },
  {
    title: "Backend",
    description: "APIs modulares, servicios y repositorios. Autenticación JWT, cookies HttpOnly, roles y 2FA/TOTP.",
    skills: ["C#", ".NET 8", "ASP.NET Core", "Node.js", "Express", "PHP / Symfony"],
  },
  {
    title: "Datos",
    description: "SQL aplicado a modelado relacional, normalización, integridad referencial, migraciones y transacciones.",
    note: "Vistas, procedimientos almacenados, funciones e índices aplicados principalmente durante la formación y la primera etapa profesional.",
    skills: ["SQL", "PostgreSQL", "SQL Server", "MongoDB", "EF Core", "Sequelize", "LINQ", "Python"],
  },
  {
    title: "Infraestructura y nube",
    description: "Despliegues en Linux y AWS EC2, CI/CD con GitHub Actions y automatización de respaldos con Bash y systemd.",
    skills: ["AWS EC2", "Docker", "Docker Compose", "Nginx", "Linux", "PM2", "SSL / TLS", "GitHub Actions"],
  },
]

export const professionalCertification = {
  title: "AWS Certified Cloud Practitioner",
  exam: "CLF-C02",
  issuer: "Amazon Web Services",
  date: "Noviembre de 2026",
  url: "https://www.credly.com/badges/cbbf3165-8c8c-494d-9efc-4088a20b0ec2/linked_in_profile"
}

export const education = {
  period: "Sep 2021 — Dic 2024",
  title: "Ingeniería en Tecnologías de la Información",
  school: "Universidad Politécnica Metropolitana de Hidalgo",
  status: "Título y cédula profesional",
}

export const credentials = [
  {
    title: "AWS Cloud Practitioner Essentials",
    issuer: "AWS Training & Certification",
    year: "2026",
    url: assetUrl("/imgs/Certificado/AWS_Cloud_Practitioner.pdf"),
  },
  {
    title: "AWS Cloud Quest: Cloud Practitioner",
    issuer: "AWS Skill Builder",
    year: "2026",
    url: "https://www.credly.com/badges/7770c19f-6a1f-4164-bf51-9a3f6df354b3/linked_in_profile",
  },
  {
    title: "Cloud Computing Foundations",
    issuer: "Google Cloud",
    year: "2024",
    url: "https://www.credly.com/badges/890402d1-0762-4950-b257-53b380c2efc4/linked_in_profile",
  },
  {
    title: "English B2 Upper Intermediate",
    issuer: "EF SET",
    year: "2024",
    url: "https://cert.efset.org/HAedfP?trk=public_profile_see-credential",
  },
]
