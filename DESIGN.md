# Trig Master design notes

Company UI/UX rules + Impeccable polish/animate/delight pass (v1.0.3).
Upstream: pbakaus/impeccable (Apache-2.0) — principles summarised, not copied.

- One typeface (Manrope, bundled), Tailwind type scale, 4pt spacing,
  fixed radius tokens, flat surfaces, semantic colour tokens.
- Icons: single stroke SVG family, currentColor, 20px, optically aligned.
- Motion thesis: feedback 120ms, state change 220ms, view entrance 320ms,
  deceleration cubic-bezier(0.16,1,0.3,1). Question/option stagger explains
  sequence; flashcard flip explains reveal; bars grow to show progress;
  timer pulse only in danger. No decorative loops.
- Delight only at earned moments: streak flame, score entrance, review marks.
- prefers-reduced-motion: spatial movement removed, opacity/state kept.
- Anti-cheat lock, logic, and storage validation are behaviour — untouched
  by polish passes.
