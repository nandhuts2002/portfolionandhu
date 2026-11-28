import { alsoBuilt, milestones, profile, projects, type Project } from '../data/content'
import { useUI } from '../experience/state'
import { Chars, Words } from './Split'
import { SkillsPanel } from './SkillsPanel'

function ProjectPanel({ p, i }: { p: Project; i: number }) {
  const right = i === 1
  return (
    <section data-beat={`project-${i}`} className={`beat proj ${right ? 'right' : 'left'}`}>
      <p className="eyebrow">
        <span>{p.index}</span> — {p.kind}
      </p>
      <h2 className="proj-name">{p.name}</h2>
      <p className="proj-desc">{p.description}</p>
      <ul className="proj-points">
        {p.points.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p className="proj-stack">{p.stack.join('  /  ')}</p>
      {p.url && (
        <a className="proj-link" href={p.url} target="_blank" rel="noreferrer">
          View project ↗
        </a>
      )}
    </section>
  )
}

export function Overlay() {
  const setContactOpen = useUI((s) => s.setContactOpen)
  return (
    <div className="overlay" id="overlay">
      <div className="flash" data-beat="flash" />

      {/* 01 */}
      <section data-beat="intro" className="beat intro">
        <p className="manifesto">“{profile.manifesto}”</p>
        <p className="scroll-cue">
          <span /> Scroll to enter
        </p>
      </section>
      <section data-beat="hero" className="beat hero">
        <h1 className="hero-name" data-beat="hero-name">
          <Chars text={profile.name} />
        </h1>
        <p className="hero-role" data-beat="hero-role">
          {profile.role}
        </p>
        <p className="hero-quote" data-beat="hero-quote">
          “{profile.tagline}”
        </p>
      </section>

      {/* 02 */}
      <p data-beat="mind-kicker" className="beat kicker">
        02 — The Digital Mind
      </p>
      <section data-beat="mind-text" className="beat mind">
        <p className="mind-copy">
          <Words text={profile.intro} />
        </p>
      </section>

      {/* 03 */}
      <h2 data-beat="skills-title" className="beat section-title">
        <small>03</small>
        The Universe
        <br />
        <em>of Skills</em>
      </h2>
      <SkillsPanel />

      {/* 04 */}
      <p data-beat="work-title" className="beat kicker">
        04 — Selected Work
      </p>
      {projects.map((p, i) => (
        <ProjectPanel key={p.id} p={p} i={i} />
      ))}
      <section data-beat="project-3" className="beat proj left also">
        <p className="eyebrow">
          <span>+</span> — Also built
        </p>
        <ul className="proj-also">
          {alsoBuilt.map((x) => (
            <li key={x.name}>
              <h3>{x.name}</h3>
              <p>{x.meta}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 05 */}
      <h2 data-beat="bridge-title" className="beat section-title">
        <small>05</small>
        The Road
        <br />
        <em>So Far</em>
      </h2>
      {milestones.map((m, i) => (
        <section key={m.title} data-beat={`mile-${i}`} className={`beat mile ${i % 2 ? 'right' : 'left'}`}>
          <p className="eyebrow">
            <span>{String(i + 1).padStart(2, '0')}</span> — {m.when}
          </p>
          <h3>{m.title}</h3>
          <p className="org">{m.org}</p>
          <ul>
            {m.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      ))}

      {/* 06 */}
      <p data-beat="portal-quote" className="beat portal-quote">
        The next great thing
        <br />
        starts with <em>an idea.</em>
      </p>
      <section data-beat="portal-cta" className="beat cta">
        <h2 data-beat="cta-title" className="cta-title">
          <Chars text="LET’S BUILD IT TOGETHER." />
        </h2>
        <div data-beat="cta-links" className="cta-links">
          <a href={`mailto:${profile.email}`} className="link">
            <small>Email</small>
            {profile.email}
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="link">
            <small>GitHub</small>
            github.com
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link">
            <small>LinkedIn</small>
            linkedin.com/in/nandhu-ts
          </a>
          <button className="btn btn-hot" onClick={() => setContactOpen(true)}>
            Start a conversation <span aria-hidden>→</span>
          </button>
        </div>
      </section>
    </div>
  )
}
