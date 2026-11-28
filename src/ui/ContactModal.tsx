import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { profile } from '../data/content'
import { useUI } from '../experience/state'

/** Composes a pre-filled email in the visitor's own mail client — no backend needed. */
export function ContactModal() {
  const open = useUI((s) => s.contactOpen)
  const setOpen = useUI((s) => s.setContactOpen)
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  const href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${name || 'your portfolio'}`)}&body=${encodeURIComponent(msg)}`

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Contact"
            className="modal"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-x" onClick={() => setOpen(false)} aria-label="Close">
              ✕
            </button>
            <p className="eyebrow">
              <span>Contact</span> — let’s talk
            </p>
            <h3>Tell me what you’re building.</h3>
            <label>
              Your name
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" autoFocus />
            </label>
            <label>
              Message
              <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} placeholder="A few lines about the idea…" />
            </label>
            <div className="modal-actions">
              <a className="btn btn-hot" href={href}>
                Open in email <span aria-hidden>→</span>
              </a>
              <button
                className="btn"
                onClick={() => {
                  void navigator.clipboard?.writeText(profile.email)
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1800)
                }}
              >
                {copied ? 'Copied ✓' : 'Copy email'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
