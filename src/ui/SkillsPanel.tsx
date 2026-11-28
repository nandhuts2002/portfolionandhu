import { AnimatePresence, motion } from 'framer-motion'
import { techs } from '../data/content'
import { useUI } from '../experience/state'

/** Legend + info card. Hovering a legend row or a planet drives the same state (and the camera zoom). */
export function SkillsPanel() {
  const hovered = useUI((s) => s.hovered)
  const setHovered = useUI((s) => s.setHovered)
  const t = hovered === null ? null : techs[hovered]

  return (
    <section data-beat="skills-ui" className="beat skills-ui">
      <ul className="legend" aria-label="Technologies">
        {techs.map((tech, i) => (
          <li key={tech.name}>
            <button
              className={hovered === i ? 'on' : ''}
              style={{ ['--c' as string]: tech.color }}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              onClick={() => setHovered(hovered === i ? null : i)}
            >
              <i /> {tech.name}
            </button>
          </li>
        ))}
      </ul>

      <div className="tech-card" aria-live="polite">
        <AnimatePresence mode="wait">
          {t ? (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
              style={{ ['--c' as string]: t.color }}
            >
              <p className="eyebrow">
                <span>Experience</span> — {t.experience}
              </p>
              <h3>{t.name}</h3>
              <p className="tech-blurb">{t.blurb}</p>
              <div className="meter" role="img" aria-label={`Proficiency ${t.level} percent`}>
                <motion.i initial={{ width: 0 }} animate={{ width: `${t.level}%` }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }} />
                <b>{t.level}%</b>
              </div>
            </motion.div>
          ) : (
            <motion.p key="hint" className="tech-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span /> Hover — or tap — a planet to dive in
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
