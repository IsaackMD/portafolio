import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Pause, Play } from "lucide-react"

const motionQuery = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(callback) {
  if (typeof window === "undefined") return () => {}
  const media = window.matchMedia(motionQuery)
  media.addEventListener("change", callback)
  return () => media.removeEventListener("change", callback)
}

const getMotionPreference = () =>
  typeof window !== "undefined" && window.matchMedia(motionQuery).matches

function useWritingVisibility(ref, once, enabled) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return undefined
    if (!("IntersectionObserver" in window)) {
      setVisible(true)
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (entry.isIntersecting && once) observer.disconnect()
    }, { threshold: 0, rootMargin: "0px 0px -48px" })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, once, enabled])

  return visible
}

export function TypewriterText({
  text, phrases, ready = true, typeMs = 27, eraseMs = 32, holdMs = 1900, delayMs = 0, repeat = false, cursor = false,
}) {
  const root = useRef(null)
  const reduced = useSyncExternalStore(subscribeToMotion, getMotionPreference, () => false)
  const visible = useWritingVisibility(root, !phrases, ready && !reduced)
  const [paused, setPaused] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [pageVisible, setPageVisible] = useState(() =>
    typeof document === "undefined" ? true : !document.hidden,
  )
  const initial = phrases?.[0] ?? text
  const [step, setStep] = useState(() => (
    phrases
      ? { index: 0, length: Array.from(initial).length, phase: "hold" }
      : { index: 0, length: 0, phase: "start" }
  ))
  const phrase = phrases?.[step.index] ?? text
  const letters = Array.from(phrase)
  const finished = step.phase === "done"
  const running = hasStarted && ready && visible && pageVisible && !reduced && !paused && !finished

  useEffect(() => {
    if (ready && visible && !reduced && !hasStarted) {
      setHasStarted(true)
    }
  }, [ready, visible, reduced, hasStarted])

  useEffect(() => {
    if (!phrases || typeof document === "undefined") return undefined
    const update = () => setPageVisible(!document.hidden)
    document.addEventListener("visibilitychange", update)
    return () => document.removeEventListener("visibilitychange", update)
  }, [phrases])

  useEffect(() => {
    if (!running) return undefined

    const finalPhrase = !phrases || (!repeat && step.index === phrases.length - 1)
    let next
    let wait
    switch (step.phase) {
      case "start":
        wait = delayMs
        next = { index: 0, length: 1, phase: "type" }
        break
      case "type":
        wait = typeMs
        next = step.length >= letters.length
          ? { ...step, phase: finalPhrase ? "done" : "hold" }
          : { ...step, length: step.length + 1 }
        break
      case "hold":
        wait = holdMs
        next = { ...step, length: step.length - 1, phase: "erase" }
        break
      case "erase":
        wait = step.length ? eraseMs : 190
        next = step.length
          ? { ...step, length: step.length - 1 }
          : { index: (step.index + 1) % phrases.length, length: 1, phase: "type" }
        break
    }
    const timeout = window.setTimeout(() => setStep(next), wait)
    return () => window.clearTimeout(timeout)
  }, [running, phrases, repeat, step, letters.length, delayMs, typeMs, holdMs, eraseMs])

  const displayed = (!hasStarted || reduced) ? initial : letters.slice(0, step.length).join("")
  return (
    <span ref={root} className={phrases ? "typewriter typewriter--phrases" : "typewriter"}>
      <span className="sr-only">{phrases ? [...new Set(phrases)].join(". ") : text}</span>
      {phrases?.map((entry, index) => <span className="typewriter__space" key={`${index}-${entry}`} aria-hidden="true">{entry}</span>)}
      <span className="typewriter__text" aria-hidden="true">
        {displayed}
        {cursor && running ? <span className="typewriter__caret" /> : null}
        {!phrases && hasStarted && !reduced ? <span className="typewriter__space">{letters.slice(step.length).join("")}</span> : null}
      </span>
      {phrases && hasStarted && !reduced ? (
        <button
          type="button"
          className="typewriter__control"
          aria-label={finished ? "Repetir animación de especialidades" : paused ? "Reanudar animación de especialidades" : "Pausar animación de especialidades"}
          onClick={() => finished ? setStep({ index: 0, length: 0, phase: "start" }) : setPaused((value) => !value)}
        >
          {paused || finished ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
      ) : null}
    </span>
  )
}
