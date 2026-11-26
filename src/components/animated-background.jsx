import { AsciiBackground } from "./loading/ascii-background"

const ghostLines = [
  "⠀⠀⠀⠀⠀⢀⣴⣿⣿⣿⣦⠀",
  "⠀⠀⠀⠀⣰⣿⡟⢻⣿⡟⢻⣧",
  "⠀⠀⠀⣰⣿⣿⣇⣸⣿⣇⣸⣿",
  "⠀⠀⣴⣿⣿⣿⣿⠟⢻⣿⣿⣿",
  "⣠⣾⣿⣿⣿⣿⣿⣤⣼⣿⣿⠇",
  "⢿⡿⢿⣿⣿⣿⣿⣿⣿⣿⡿⠀",
  "⠀⠀⠈⠿⠿⠋⠙⢿⣿⡿⠁⠀",
]

const ghosts = [
  { id: "upper-left", size: "0.84rem", opacity: .34, duration: "19s", delay: "-3s", path: [[4, 9], [29, 28], [8, 62], [45, 34]] },
  { id: "upper-right", size: "0.78rem", opacity: .28, duration: "31s", delay: "-8s", path: [[88, 12], [98, 45], [66, 63], [59, 20]] },
  { id: "center", size: "0.68rem", opacity: .21, duration: "37s", delay: "-21s", path: [[47, 29], [68, 10], [81, 38], [39, 62]] },
  { id: "lower-left", size: "0.74rem", opacity: .27, duration: "29s", delay: "-16s", path: [[13, 73], [3, 48], [30, 58], [51, 95]] },
  { id: "lower-right", size: "0.88rem", opacity: .3, duration: "33s", delay: "-7s", path: [[89, 82], [67, 56], [95, 31], [97, 70]] },
  { id: "bottom", size: "0.7rem", opacity: .22, duration: "41s", delay: "-26s", path: [[56, 91], [25, 97], [38, 52], [72, 76]] },
]

const ghostArtwork = ghostLines.map((line) => (
  <span className="ascii-background__line" key={line}>
    {Array.from(line, (character, column) => <span key={column}>{character}</span>)}
  </span>
))

const ghostLayer = (
  <div className="ambient-background__ghosts">
    {ghosts.map(({ id, size, opacity, duration, delay, path }) => {
      const style = {
        "--haunt-size": size,
        "--haunt-opacity": opacity,
        "--haunt-duration": duration,
        "--haunt-delay": delay,
      }

      path.forEach(([x, y], index) => {
        style[`--haunt-x-${index}`] = `${x}cqw`
        style[`--haunt-y-${index}`] = `${y}cqh`
      })

      return (
        <pre className="ambient-background__figure ambient-background__figure--ghost" key={id} style={style}>
          {ghostArtwork}
        </pre>
      )
    })}
  </div>
)

export function AnimatedBackground() {
  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="ambient-background__glow ambient-background__glow--one" />
      <div className="ambient-background__glow ambient-background__glow--two" />
      <div className="ambient-background__texture" />
      <AsciiBackground />
      {ghostLayer}
    </div>
  )
}
