# Fraktal QA Cloud

## Product profile

- Product type: B2B SaaS + Developer Tool + QA Audit Platform
- Primary audience: product managers, QA leads, engineering managers, founders, growth and UX teams
- Main jobs: submit a digital product for audit, monitor run progress, review findings, export reports, decide priorities
- Interface mood: premium, clear, operational, credible, fast-moving without looking cold

## Pattern

- Recommended pattern: analytics workspace + guided intake
- Conversion pattern for public pages: hero-centric with trust signals and immediate CTA
- App pattern: split information density between summary, timeline, and action cards
- Repeated CTA: create analysis, view active run, review findings

## Style direction

- Style family: editorial analytics + warm glass surfaces
- Keywords: premium operations, tactile surfaces, warm neutrality, technical confidence, light-first, humanized SaaS
- Why: the product audits real experiences and must feel rigorous, not playful or speculative

## Avoid

- Generic purple AI gradients
- Stark black dashboards with neon accents
- Excessive blur without hierarchy
- Motion that competes with reading
- Decorative illustrations that dilute the operational tone

## Color system

- Background: `#f3efe5`
- Surface: `rgba(255, 250, 240, 0.86)`
- Surface strong: `rgba(255, 248, 233, 0.96)`
- Primary text: `#15202b`
- Secondary text: `#5b6470`
- Brand: `#d95d39`
- Brand deep: `#92321a`
- Accent: `#0f766e`
- Accent soft: `#d7f0ec`
- Warning: `#c58b14`
- Danger: `#b93827`
- Borders: `rgba(36, 45, 58, 0.12)`

## Typography

- Display: Space Grotesk
- Body: Manrope
- Tone: crisp, modern, directional, highly legible for dense product UI
- Heading usage: short, compressed, high-contrast
- Body usage: neutral, readable, generous line-height in explanatory areas

## Spacing and shape

- Base spacing rhythm: 8px
- Large blocks: 22px to 38px internal padding
- Radius scale: 12 / 16 / 22 / 28 / 36
- Surfaces should feel soft and layered, not sharp-edged enterprise stock UI

## Effects and motion

- Motion: 150ms to 300ms, mostly on hover and state transition
- Hover behavior: small lift or border emphasis, never aggressive scale
- Shadows: warm, diffused, low opacity
- Background atmosphere: subtle radial color fields, never noisy textures

## Accessibility rules

- Light mode first
- Minimum contrast target: WCAG AA for text and controls
- Focus states always visible
- Respect reduced motion
- Clickable targets require clear hover and keyboard affordance

## Component rules

- Cards: glass-like but readable, strong headline and one main action
- KPI blocks: large value, one-line context, one delta or health hint
- Status chips: use semantic color only when tied to run state
- Timeline: event-first, timestamps compact, stage labels secondary
- Findings: severity and area always visible before recommendation
- Forms: one intent per section, clear labels, avoid placeholder-only communication

## Public page rules

- Hero should communicate outcome in one sentence
- Show operational credibility early: realtime, structured findings, exportable reports
- Keep social proof area optional until real customer data exists

## App page rules

- Prioritize “what needs attention now” above broad navigation
- One main run can dominate the right rail or top fold
- Findings should be legible enough for triage without opening every detail page

## Implementation notes

- Nuxt stack only
- Prefer CSS variables for tokens already defined in `assets/css/main.css`
- New pages should reuse global tokens before introducing new visual directions
- Only create page overrides when the page needs a deliberate deviation from this master