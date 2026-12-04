// @ts-check
import { Database, Lock, Monitor, Server, Settings } from "lucide-react"
import { assetUrl } from "../../lib/asset-url"

/** @type {Record<string, string>} */
const IMAGE_ICON_PATHS = {
  react: "/icons/react.webp",
  typescript: "/icons/ts.webp",
  javascript: "/icons/javascript.webp",
  vite: "/icons/vite.svg",
  "react-router": "/icons/react-router.svg",
  tailwind: "/icons/tailwind.png",
  nginx: "/icons/nginx.svg",
  "ssl-tls": "/icons/ssl-tls.svg",
  dotnet: "/icons/net_framework.webp",
  "ef-core": "/icons/net_framework.webp",
  node: "/icons/node.webp",
  php: "/icons/php.webp",
  sequelize: "/icons/sequelize.png",
  postgresql: "/icons/postgre.webp",
  "sql-server": "/icons/sqlserver.png",
  mongodb: "/icons/mongodb.svg",
  "docker-badge": "/icons/docker.svg",
  doctrine: "/icons/doctrine.svg",
  twig: "/icons/twig.svg",
}

/**
 * Renders official brand imagery or crisp geometric vector icons for architecture nodes and headers.
 * @param {{ iconKey: string, className?: string, size?: number }} props
 */
export function ArchitectureIcon({ iconKey, className = "", size = 36 }) {
  const imagePath = IMAGE_ICON_PATHS[iconKey]
  if (imagePath) {
    return (
      <img
        src={assetUrl(imagePath)}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className={`arch-icon-img ${className}`.trim()}
      />
    )
  }

  switch (iconKey) {
    case "header-frontend":
      return <Monitor aria-hidden="true" className={className} />
    case "lock":
      return <Lock aria-hidden="true" className={className} />
    case "header-edge":
      return <Server aria-hidden="true" className={className} />
    case "header-persistence":
      return <Database aria-hidden="true" className={className} />
    case "header-ops":
      return <Settings aria-hidden="true" className={className} />
    case "header-ec2":
      return (
        <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={className}>
          <path
            d="M14 2.4 24.5 8.4v11.2L14 25.6 3.5 19.6V8.4L14 2.4Z"
            fill="#ff7a2f"
            fillOpacity="0.2"
            stroke="#ff7a2f"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M14 2.4 24.5 8.4 14 14.3 3.5 8.4 14 2.4Z"
            fill="#ff8a42"
            fillOpacity="0.45"
          />
          <path
            d="M3.5 8.4 14 14.3v11.3M24.5 8.4 14 14.3"
            stroke="#ff7a2f"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      )
    case "header-docker":
      return (
        <svg aria-hidden="true" viewBox="0 0 28 24" fill="none" className={className}>
          <path
            d="M3 13.2h17.8c1.5 0 2.7-.5 3.6-1.5-.9-.6-2-.7-3-.3-.2-1.4-1.1-2.5-2.4-3.1-.7.8-1 1.9-.7 3H3c-.3 4.4 2.6 8.2 8.2 8.2 5.3 0 9.1-2.5 11-7"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="5.2" y="9.2" width="2.8" height="2.6" rx="0.4" stroke="currentColor" strokeWidth="1.4" />
          <rect x="9.1" y="9.2" width="2.8" height="2.6" rx="0.4" stroke="currentColor" strokeWidth="1.4" />
          <rect x="13" y="9.2" width="2.8" height="2.6" rx="0.4" stroke="currentColor" strokeWidth="1.4" />
          <rect x="9.1" y="5.6" width="2.8" height="2.6" rx="0.4" stroke="currentColor" strokeWidth="1.4" />
          <rect x="13" y="5.6" width="2.8" height="2.6" rx="0.4" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      )
    case "aspnet-webforms":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className={className}>
          <rect x="5" y="6" width="30" height="28" rx="6" fill="#512bd4" />
          <path d="M5 13.5h30" stroke="#c4b5fd" strokeOpacity="0.45" strokeWidth="1.5" />
          <path
            d="m14 20-4 4 4 4M26 20l4 4-4 4M21.5 18.5l-3 11"
            stroke="#ffffff"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case "twig":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className={className}>
          <path
            d="M29.5 8.5C19 9 11.5 16.2 10.8 27.2c5.4.4 10.6-1.2 14.2-4.8 3.7-3.7 5-8.7 4.5-13.9Z"
            fill="#89c43b"
          />
          <path
            d="M10.8 31.5c1.8-6.4 6.1-11.8 12.7-16.2"
            stroke="#e8f7cc"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M14.5 23.2c-2.5-.8-4.5-2.6-5.5-5.2 2.9-.3 5.4.6 7.2 2.5"
            fill="#6aa52a"
          />
        </svg>
      )
    case "linq":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className={className}>
          <path
            d="M13 10.5h4.2c1.4 0 2.5.8 3.1 2.1l8.7 17.9M19.8 19.6 12.2 30.5"
            stroke="#9b6bff"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case "doctrine":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className={className}>
          <path
            d="M20 4.5 33.5 12.2v15.6L20 35.5 6.5 27.8V12.2L20 4.5Z"
            fill="#f05523"
          />
          <path
            d="m14.5 13.5 9.5 6.5-9.5 6.5V22l4.6-2-4.6-2v-4.5Z"
            fill="#ffffff"
          />
          <circle cx="14.5" cy="20" r="1.9" fill="#ffd2bf" />
        </svg>
      )
    case "sql":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className={className}>
          <ellipse cx="20" cy="10.5" rx="10.5" ry="4.2" fill="#d9d5ce" fillOpacity="0.16" stroke="#d9d5ce" strokeWidth="2.1" />
          <path d="M9.5 10.5v19c0 2.3 4.7 4.2 10.5 4.2s10.5-1.9 10.5-4.2v-19" stroke="#d9d5ce" strokeWidth="2.1" />
          <path d="M9.5 19.8c0 2.3 4.7 4.2 10.5 4.2s10.5-1.9 10.5-4.2" stroke="#d9d5ce" strokeWidth="2.1" />
        </svg>
      )
    case "github-actions":
      return (
        <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" className={className}>
          <path
            fill="#f1eee8"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M18 3C9.716 3 3 9.88 3 18.374c0 6.794 4.298 12.556 10.26 14.59.75.142 1.025-.334 1.025-.74 0-.366-.014-1.576-.021-2.86-4.174.93-5.055-1.814-5.055-1.814-.682-1.776-1.666-2.25-1.666-2.25-1.362-.954.103-.935.103-.935 1.506.108 2.3 1.584 2.3 1.584 1.339 2.35 3.511 1.671 4.367 1.278.135-.994.523-1.672.952-2.056-3.332-.389-6.836-1.708-6.836-7.6 0-1.679.585-3.051 1.546-4.128-.156-.388-.67-1.95.146-4.068 0 0 1.26-.413 4.128 1.576A14.07 14.07 0 0 1 18 10.43c1.275.006 2.56.177 3.758.518 2.865-1.99 4.123-1.576 4.123-1.576.818 2.118.304 3.68.149 4.068.963 1.077 1.544 2.45 1.544 4.128 0 5.906-3.511 7.206-6.852 7.588.538.476 1.018 1.413 1.018 2.848 0 2.057-.018 3.714-.018 4.22 0 .41.27.89 1.031.738C28.708 30.925 33 25.166 33 18.374 33 9.88 26.284 3 18 3Z"
          />
        </svg>
      )
    case "bash":
      return (
        <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" className={className}>
          <rect x="4" y="5" width="28" height="26" rx="6" fill="#161b1e" stroke="#394146" strokeWidth="1.6" />
          <path d="m11 13.5 5.2 4.5-5.2 4.5" stroke="#f1eee8" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18.5 22.5h6.5" stroke="#4ade80" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      )
    case "systemd":
      return (
        <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" className={className}>
          <path
            d="M11.5 9.5H7.5v17h4M24.5 9.5h4v17h-4"
            stroke="#2fd47a"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="4.3" fill="#2fd47a" />
        </svg>
      )
    case "python":
      return (
        <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" className={className}>
          <path
            fill="#3776ab"
            d="M17.8 4C11.9 4 12.3 6.5 12.3 6.5v3.1h5.7v1H9.9S6 10.2 6 16.2c0 6 3.4 5.8 3.4 5.8h2v-2.8s-.1-3.4 3.3-3.4h5.7s3.2.1 3.2-3.1V6.9S24.1 4 17.8 4Zm-3.1 1.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"
          />
          <path
            fill="#ffd43b"
            d="M18.2 32c5.9 0 5.5-2.5 5.5-2.5v-3.1H18v-1h8.1s3.9.4 3.9-5.6c0-6-3.4-5.8-3.4-5.8h-2v2.8s.1 3.4-3.3 3.4h-5.7s-3.2-.1-3.2 3.1v5.8s-.5 2.9 5.8 2.9Zm3.1-1.9a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z"
          />
        </svg>
      )
    default:
      return null
  }
}
