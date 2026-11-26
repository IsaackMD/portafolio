import { TypewriterText } from "./typewriter-text"

export function SectionHeading({ title, accent, description, align = "left" }) {
  const alignment = align === "center" ? "items-center text-center mx-auto" : "items-start"

  return (
    <div className={`section-heading flex max-w-3xl flex-col gap-3 ${alignment}`}>
      <h2>{title}{accent ? <> <span className="section-heading__accent"><TypewriterText text={accent} /></span></> : null}</h2>
      {description ? <p>{description}</p> : null}
    </div>
  )
}
