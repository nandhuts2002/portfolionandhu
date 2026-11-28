import { alsoBuilt, milestones, profile, projects, techs } from '../data/content'

/**
 * The graceful fallback: no WebGL, reduced-motion preference, or a device that can't carry the
 * 3D film. Same story and content, as a calm, fast, fully accessible page.
 */
export function Lite({ onEnter, reason }: { onEnter?: () => void; reason: string }) {
  return (
    <div className="lite">
      <header className="lite-hero">
        <p className="eyebrow">
          <span>Portfolio</span> — {profile.location}
        </p>
        <h1>{profile.name}</h1>
        <p className="hero-role">{profile.role}</p>
        <p className="hero-quote">“{profile.tagline}”</p>
        <p className="lite-manifesto">{profile.manifesto}</p>
        {onEnter && (
          <button className="btn btn-hot" onClick={onEnter}>
            Enter the 3D experience <span aria-hidden>→</span>
          </button>
        )}
        <p className="lite-note">{reason}</p>
      </header>

      <section>
        <p className="eyebrow">
          <span>02</span> — The Digital Mind
        </p>
        <p className="lite-lede">{profile.intro}</p>
      </section>

      <section>
        <p className="eyebrow">
          <span>03</span> — Skills
        </p>
        <ul className="lite-grid">
          {techs.map((t) => (
            <li key={t.name} style={{ ['--c' as string]: t.color }}>
              <h3>{t.name}</h3>
              <p>{t.blurb}</p>
              <div className="meter">
                <i style={{ width: `${t.level}%` }} />
                <b>{t.experience}</b>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <p className="eyebrow">
          <span>04</span> — Selected work
        </p>
        <ul className="lite-worlds">
          {projects.map((p) => (
            <li key={p.id}>
              <p className="eyebrow">
                <span>{p.index}</span> — {p.kind}
              </p>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <p className="proj-stack">{p.stack.join('  /  ')}</p>
              {p.url ? (
                <a className="proj-link" href={p.url} target="_blank" rel="noreferrer">
                  View project ↗
                </a>
              ) : null}
            </li>
          ))}
          {alsoBuilt.map((x) => (
            <li key={x.name}>
              <h3>{x.name}</h3>
              <p>{x.meta}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <p className="eyebrow">
          <span>05</span> — Experience
        </p>
        <ol className="lite-timeline">
          {milestones.map((m) => (
            <li key={m.title}>
              <p className="eyebrow">{m.when}</p>
              <h3>{m.title}</h3>
              <p className="org">{m.org}</p>
              <ul>
                {m.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <footer className="lite-footer">
        <h2>LET’S BUILD IT TOGETHER.</h2>
        <div className="cta-links">
          <a className="link" href={`mailto:${profile.email}`}>
            <small>Email</small>
            {profile.email}
          </a>
          <a className="link" href={profile.github} target="_blank" rel="noreferrer">
            <small>GitHub</small>
            github.com
          </a>
          <a className="link" href={profile.linkedin} target="_blank" rel="noreferrer">
            <small>LinkedIn</small>
            linkedin.com/in/nandhu-ts
          </a>
          <a className="btn btn-hot" href={`mailto:${profile.email}`}>
            Contact →
          </a>
        </div>
      </footer>
    </div>
  )
}
