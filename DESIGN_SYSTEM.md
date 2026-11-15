# DESIGN_SYSTEM.md

Official design reference for **R_HMT OFC Portfolio & Autonomous Agentic Engine Teardown** (`rhmt.biz.id`). Every page, component, and UI update in `/root/My-portofolio` must conform to these tokens and rules.

---

## 1. Project Overview

- **Website / product name:** R_HMT — Personal Digital Archive & Autonomous Agentic Engine (`rhmt.biz.id`)
- **Website type:** Developer portfolio (`/`) paired with an interactive architecture teardown case study (`/agentic-engine`)
- **Surface profile:** Content/Editorial Case Study + Interactive Technical Workbench + Archive Portfolio
- **Platform:** Web (Responsive desktop, tablet, mobile down to `375px`)
- **Target users:** Technical recruiters, fellow developers, clients, and collaborators evaluating Rohmatulloh's (`R_HMT OFC`) engineering execution
- **Main design goal:** Present an authentic, tactile engineering system (Dual-VPS gateway + AGY orchestrator + Gemini Puck TTS + Remotion Cloud Runner) with verifiable execution traces and real 9:16 video playback — without SaaS bloat, fake widgets, or decorative clutter.

---

## 2. Brand Direction

- **Visual style:** Industrial Darkroom Slate & Precision Technical Glass (`data-theme="dark"` default, crisp daylight paper `data-theme="light"` toggleable)
- **Mood & tone:** Technical, honest, calm, verifiable, grounded
- **Design concept:** A darkroom workbench paired with a live execution trace inspector and a 9:16 cloud-rendered device viewport, unified by shared palette tokens, `Space Grotesk` headings, and `Manrope` prose.
- **Voice & UX copy:** Concise Indonesian + authentic technical terminology (`Gateway`, `SILENCE_DETECT`, `Cloud Offload`, `OOM`). No hollow hype ("Elevate", "Revolutionary", "Seamless") and zero fabricated metrics.

---

## 3. Color System

All colors are declared in `src/glass.css` (`:root` dark default and `:root[data-theme=light]`) and consumed semantically across all views (`src/agentic-engine.css` uses CSS variables exclusively).

### Dark Theme (`:root` Default)

| Role | Token | Value | Usage |
|---|---|---|---|
| 60% — Dominant Base | `--bg` | `#080b10` | Canvas background, hero floor, viewport backing |
| 30% — Secondary Surface | `--surface` / `--surface-2` | `#10161e` / `#161d27` | Stage tabs, inspector panel, decision cards, stack columns, callout banners |
| Glass Overlay | `--glass` | `#151b25e8` | Sticky header / translucent navigation chrome |
| Primary Ink | `--ink` | `#f1f3f6` | Headlines, telemetry values, active trace code |
| Secondary / Muted Ink | `--muted` | `#a9b1be` | Body copy, stage summaries, supporting labels |
| Subtle Metadata Ink | `--quiet` | `#8390a1` | Archive secondary notes and small indices |
| 10% — Accent & Focus | `--accent` | `#d7e0ec` | Active indicators, arrows, focus rings (`:focus-visible`) |
| Primary CTA Button | `--button-bg` / `--button-ink` | `#e4eaf3` / `#111720` | Primary `.button-gold` actions |
| Structural Hairlines | `--line` / `--line-strong` | `#afbfda33` / `#b8c5d863` | Structural dividers, telemetry grid rules, inspector headers |

### Light Theme (`:root[data-theme=light]`)

| Role | Token | Value | Usage |
|---|---|---|---|
| 60% — Dominant Base | `--bg` | `#eef0f2` | Daylight canvas background |
| 30% — Secondary Surface | `--surface` / `--surface-2` | `#fafbfc` / `#e4e8ed` | Raised panels, inspector window, cards, banners |
| Glass Overlay | `--glass` | `#fafbfde8` | Sticky header chrome |
| Primary Ink | `--ink` | `#181e28` | Headlines and primary copy |
| Secondary / Muted Ink | `--muted` | `#4d5868` | Supporting paragraphs and captions |
| Subtle Metadata Ink | `--quiet` | `#616e80` | Tertiary markers |
| 10% — Accent & Focus | `--accent` | `#35445a` | Active tab indicator, flow arrows, `:focus-visible` outline |
| Primary CTA Button | `--button-bg` / `--button-ink` | `#19212d` / `#ffffff` | Primary `.button-gold` actions |

### Hard Color Bans
- Strictly zero `#8B5CF6` -> `#EC4899` or generic neon purple/pink gradients.
- No pure un-tinted `#000` / `#fff` page surfaces (`#080b10` and `#eef0f2` maintain tonal warmth/depth).

---

## 4. Typography System

Loaded locally from `/fonts/` with `font-display: swap`:

- **Display / Headings / Technical Mono Labels:** `Space` (`Space Grotesk`, weights 300–700)
- **Body & UI Copy:** `Manrope` (weights 200–800)
- **Code / Execution Trace Inspector:** System monospace stack (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`)

### Type Scale (`/agentic-engine` & Shared Elements)

| Step | CSS Rule | Size | Line Height | Usage |
|---|---|---|---|---|
| Hero H1 | `.ae-hero h1` | `clamp(38px, 5.4vw, 72px)` | `1.04` | Page title (`max-width: 16ch`) |
| Section H2 | `.ae-section-head h2` | `clamp(28px, 3.4vw, 44px)` | `1.1` | Pipeline, Showcase, Stack headings |
| Card / Stage H3 | `.ae-stage-detail h3` / `.ae-decision-card h3` | `clamp(22px, 2.2vw, 28px)` / `20px` | `1.25–1.3` | Active stage and decision headings |
| Lead Prose | `.ae-hero-lead` | `clamp(16px, 1.35vw, 19px)` | `1.65` | Hero subcopy (`max-width: 60ch`) |
| Body Prose | `.ae-section-desc`, `.ae-stage-summary`, `.ae-decision-body` | `16px` (`>= 16px` minimum) | `1.65–1.68` | Main reading prose |
| UI Control / Button | `.button`, `.ae-stage-name`, `.ae-back-link` | `13px–15px` | `1.3` | Buttons, navigation, tab labels |
| Mono Trace Code | `.ae-inspector-pre` | `13px` | `1.68` | Copyable JSON / Log / Python / Bash output |

---

## 5. Layout System

- **Max container width (`--max`):** `1440px` (`wrap` container)
- **Section cadence (`/agentic-engine`):**
  1. Sticky top header (`72px` approx height) with Back to Portfolio + Theme toggle + Jump Navigation menu
  2. Centered Editorial Hero (`min-height: calc(100svh - 72px)`) with real 4-cell telemetry bar (`ae-telemetry-strip`) fitting within desktop fold
  3. Interactive 4-Stage Pipeline Workbench (`#pipeline`) with WAI-ARIA tabs + Input/Process/Output flow ribbon + live code/log trace inspector
  4. 9:16 Video Showcase & Engineering Tradeoffs (`#showcase`) pairing sticky vertical Remotion preview frame + chapter jumps alongside engineering decision breakdown
  5. Stack & Infrastructure Matrix (`#stack`) 3-column hardware/agent/video breakdown + portfolio footer
- **Responsive breakpoints:** Desktop (`> 1024px`), Tablet (`<= 1024px` single-column workbench/showcase/stack, 2x2 telemetry strip), Mobile (`<= 640px` vertical stack down to `375px` with `overflow-x: clip`).

---

## 6. Component & Surface Elevation Rules

- **Max Elevation Depth:** Strictly 2 depths max above `--bg` (`--surface` card container -> `--surface-2` active header / flow ribbon / tool chip). Avoid triple nested cards.
- **No Stray SVG Circuit Lines:** Flow progression uses explicit structured grid ribbons (`.ae-flow-ribbon`) with crisp aligned vector arrows — never free-floating orthogonal SVG wires across arbitrary viewport spaces.
- **Homepage Entry & Discovery Spotlight:**
  - Header & Mobile Drawer: `.nav-engine-pill` / `.nav-modal-featured` visually distinguishes the standalone `/agentic-engine` route from page scroll anchors while preserving a clean Hero opening fold.
  - Archive Flagship Entry Banner (`AgenticSpotlight` / `.ae-spotlight`): Concise 2-column entry banner at the top of `#archive` pairing title, tagline, brief summary, and single primary CTA (`Bedah Arsitektur Engine`) with a clean n8n-inspired 4-node schematic diagram (`.ae-n8n-canvas` using tokenized dot grid and orthogonal node bridges — full pipeline tabs, traces, and 9:16 video live exclusively inside `/agentic-engine`), complemented by `.ae-feature-banner` inside `AiSandbox.tsx`.
- **Interactive Controls:** Minimum `44px` hit height across buttons, video scrubbers, chapter selectors, copy actions, and navigation links.

---

## 7. Iconography & Media Rules

- **UI Chrome & Interactive Controls:** `lucide-react` exclusively for navigation, actions, and media controls (`ArrowLeft`, `ArrowRight`, `ArrowUpRight`, `Play`, `Pause`, `Volume2`, `VolumeX`, `RotateCcw`, `Check`, `Copy`, `Sun`, `Moon`, `Menu`, `Workflow`, `Terminal`).
- **Official Brand & Stack Logos (Mandatory):** Every named platform, runtime, cloud runner, and AI model in workflow nodes, tool chips, stage tabs, and stack matrices MUST use its authentic official brand SVG/PNG asset from `/public/images/tools/` (`telegram.svg`, `bash.svg`, `ubuntu.svg`, `antigravity.svg`, `gemini.svg`, `ffmpeg.svg`, `remotion.svg`, `githubactions.svg`, `pm2.svg`, `playwright.svg`, `github.svg`, `google-ai-studio.png`, etc.). Never substitute generic wireframe `lucide-react` icons for real platform logos.
- **Zero Emoji Icons:** Never place Unicode/system emojis inside buttons, cards, badges, or headings.
- **Video Showcase Asset:** Real `1080x1920` MP4 output (`/videos/agentic-ops-demo.mp4` + `/videos/agentic-ops-thumb.jpg`) in an `aspect-ratio: 9 / 16` phone viewport container with synced timeline chapter triggers.

---

## 8. Animation, Motion & Accessibility Rules

- **Transitions:** Animate `transform` and `opacity` only (`transition: transform 0.2s ease, opacity 0.2s ease`). Never use `transition: all`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables UI transitions and prevents automatic trace stage cycling; user retains full manual control.
- **Keyboard & Focus:** Global `:focus-visible { outline: 2px solid var(--accent); outline-offset: 5px; }` preserved on every control. Pipeline tabs implement WAI-ARIA `tablist`/`tab`/`tabpanel` with ArrowLeft/ArrowRight/Home/End keyboard navigation.
- **Contrast Verification:** Dark and light token combinations satisfy WCAG AA (`>= 4.5:1` for text, `>= 3:1` for UI chrome).

---

## 9. Governance & Update Policy

1. Reuse existing CSS custom properties (`--bg`, `--surface`, `--surface-2`, `--ink`, `--muted`, `--accent`, `--line`, `--shadow`) for any new route or section.
2. Keep preview branches separate from `main` until Playwright desktop/tablet/mobile visual audits and build tests are verified.
3. Update `DESIGN_SYSTEM.md` alongside any token or component rule changes.
