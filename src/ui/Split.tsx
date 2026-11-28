/** Splits text into per-character spans (masked) so the timeline can reveal it letter by letter. */
export function Chars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span className="word" key={i} aria-hidden="true">
          {Array.from(w).map((c, j) => (
            <span className="chm" key={j}>
              <span className="ch">{c}</span>
            </span>
          ))}
          {' '}
        </span>
      ))}
    </span>
  )
}

/** Splits text into words that can be revealed one at a time. */
export function Words({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span className="wd" key={i} aria-hidden="true">
          {w}
        </span>
      ))}
    </span>
  )
}
