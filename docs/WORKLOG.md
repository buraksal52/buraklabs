# Agent handoff log

## Current status
Phase 1 foundation, the first four project records, theme switching and locale-aware Pagefind search are now scaffolded. Phase 0 content inventory continues in `docs/CONTENT_INVENTORY.md`. User approved Warm Neutral initial palette, experimental hero, mixed page layouts and Creative Studio direction. Colors remain token-swappable.

## Next action
Follow the revised prototype-first order in `docs/REMAINING_PLAN.md`. Defer final owner profile/CV/contact/provenance completion until the site direction has been reviewed. Every completed batch must include actual checks, limitations and an example commit message.

## Last verified checks
`scripts/validate_playbook.py` is absent in this checkout. Astro typecheck and static build have been verified below; no browser/E2E, deployment or screenshot review has been run.

## Initial implementation handoff
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Added Astro static foundation, validated projects collection, four EN/TR project records, project filters, detail routes and basic Open Graph metadata.
- Decisions and ADR updates: Kept explicit manual `/` and `/tr/` route trees; made content-loader IDs unique across locales. No architectural decision changed.
- Commands run: `npm install` — PASS; `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (12 pages); `git diff --check` — PASS.
- Known issues / risks: Repository/demo URLs, dates, roles, media and some implementation evidence remain unresolved. No visual screenshot review or E2E has run; GitHub snapshot and demo integrations are not implemented. npm reported 4 dependency audit vulnerabilities; no forced upgrade was applied.

## Latest handoff
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Added light/dark theme persistence with system fallback, EN/TR search pages, Pagefind post-build indexing, Open Graph basics and content-only Pagefind boundaries.
- Decisions and ADR updates: No architectural decision changed.
- Commands run: `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (14 pages; Pagefind indexed 12 pages across EN/TR); `git diff --check` — PASS.
- Known issues / risks: Search has not been browser-tested; no visual screenshot matrix or E2E suite exists. Theme and search are not yet verified on real mobile/keyboard flows.

## Batch 1 handoff
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Started the local preview, verified route availability and inspected final build assets over HTTP.
- Decisions and ADR updates: No architectural decision changed.
- Commands run: `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS; `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS; preview HTTP checks for EN/TR routes — PASS (200); `/pagefind/pagefind.js` and `/pagefind/pagefind-entry.json` — PASS (200); `git diff --check` — PASS.
- Browser/E2E: NOT RUN. The in-app Browser control tool was unavailable in this session, so clicks, keyboard interaction, theme persistence, filter state and mobile screenshots were not claimed as verified.
- Known issues / risks: Batch 1 has HTTP route evidence but no visual or interactive evidence. Continue with Batch 2 SEO/i18n hardening after browser tooling is available, or keep it explicitly unverified.
- Example commit message: `test(quality): verify localized routes, theme and search flows`

## Batch 2 handoff
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Added site URL configuration, canonical metadata, self/alternate hreflang links, homepage `x-default`, search `noindex`, locale-safe language links and sitemap generation excluding search routes.
- Decisions and ADR updates: Kept manual EN/TR route tree; no content or translation claim was invented.
- Commands run: `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (14 pages; sitemap and Pagefind generated); SEO assertions — PASS; `git diff --check` — PASS.
- Known issues / risks: Browser visual and interaction checks remain NOT RUN because in-app Browser tooling was unavailable. Sitemap uses the configured target domain but production deployment has not been verified.
- Example commit message: `feat(i18n): add locale alternates, canonical metadata and sitemap rules`

## Batch 3 handoff
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Implemented Option A — Evidence Field homepage in EN/TR with static accessible hero fallback, asymmetric featured/supporting work layout, verified project data, working-principle section and responsive styles.
- Decisions and ADR updates: User selected the design direction consistent with the documents; no new ADR required.
- Commands run: `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (14 pages; Pagefind indexed 811 words across 2 locales); `git diff --check` — PASS.
- Known issues / risks: Screenshot matrix, browser interaction, contrast measurement and final visual approval are NOT RUN. No project imagery, research, writing, CV or demo content was invented.
- Example commit message: `feat(home): add approved creative studio homepage composition`

## Content surface progress
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Added EN/TR route shells for Research, Writing, About, CV and Contact with honest empty states; expanded global navigation and preserved canonical/hreflang metadata.
- Decisions and ADR updates: No public personal, publication, contact or credential claims were invented.
- Commands run: `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (24 pages; Pagefind indexed 22 pages across EN/TR); `git diff --check` — PASS.
- Known issues / risks: These are content shells, not final authored pages. Verified CV PDFs, research metadata, article content and public contact details are still missing.
- Example commit message: `feat(content): add verified research writing CV and contact surfaces`

## Release baseline progress
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Added Node pin, GitHub Actions check/build workflow, Node test script, safe empty demo registry with HTTPS allowlist helper, EN/TR 404 pages and robots.txt.
- Decisions and ADR updates: No external API, repo URL, demo URL, secret or public personal claim was invented.
- Commands run: `npm test` — PASS (2 tests); `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (26 pages; Pagefind indexed 22 pages); `git diff --check` — PASS.
- Known issues / risks: CI workflow has not run on GitHub; real demos, GitHub snapshot, Cloudflare deployment, CV PDFs, verified contact facts and project provenance are still missing.
- Example commit message: `ci(release): add quality gates and Cloudflare Pages release checks`

## Owner data integration handoff
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Integrated owner-supplied profile, project roles/context, CV facts, public GitHub/LinkedIn links and LucidUI ongoing research record. Added research/writing collection schemas; created one public LucidUI research entry and draft-only writing metadata.
- Decisions and ADR updates: Kept TODO fields unresolved; no repository, demo, publication, efficacy, CV PDF or personal email was invented.
- Commands run: `npm test` — PASS (2 tests); `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (26 pages; Pagefind indexed 1,038 words across 2 locales); `git diff --check` — PASS.
- Known issues / risks: Project repositories, demos, screenshots, exact dates, contribution splits, CV PDFs, email, research evidence and Cloudflare project details remain unresolved.
- Example commit message: `content(profile): add owner-approved portfolio and research data`

## Priority decision
- Date and agent: 2026-10-10 — Codex
- Decision: Site/product prototype first; final owner-specific information pass later.
- Consequence: Existing supplied facts remain available, but missing personal data, repository provenance and final CV/contact details are not blockers for the next design/interaction batches.
- Next concrete task: Implement and review project storytelling plus clearly labeled interactive simulations.

## Prototype experience handoff
- Date and agent: 2026-10-10 — Codex
- Scope / changes: Added React/Astro native demo host, Ghostellar offline payment lifecycle simulation, Physim mastery/review simulation, typed demo registry entries, accessible status/actions, reduced-motion-safe meter transition and project-role sidebars.
- Decisions and ADR updates: Simulations are explicitly example-data interactions; no real blockchain, backend, learning efficacy or production analytics claim is made. LucidUI and MIV receive no invented demo.
- Commands run: `npm test` — PASS (2 tests); `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (26 pages; Pagefind indexed 1,084 words across 2 locales); `git diff --check` — PASS.
- Known issues / risks: Browser click/touch/keyboard QA is still NOT RUN. React runtime and demo interactions need visual verification at 360/768/1440. npm audit still reports 4 vulnerabilities.
- Example commit message: `feat(prototype): complete project storytelling and interactive states`

## Prototype experience continuation
- Date and agent: 2026-10-11 — Codex
- Scope / changes: Extended the native simulation set to all four projects: LucidUI rule-review checklist and MIV Blockspace mock transaction-pattern explorer, alongside the existing Ghostellar and Physim simulations. Updated registry types, project demo IDs, tests and localized labels.
- Decisions and ADR updates: All four interactions are explicitly example-data simulations; none claims real UI evaluation output, live blockchain data, detection accuracy, learning efficacy or backend behavior.
- Commands run: `npm test` — PASS (2 tests); `ASTRO_TELEMETRY_DISABLED=1 npm run check` — PASS (0 errors, 0 warnings, 0 hints); `ASTRO_TELEMETRY_DISABLED=1 npm run build` — PASS (26 pages; Pagefind indexed 1,117 words across 2 locales); `git diff --check` — PASS.
- Known issues / risks: Browser click/touch/keyboard QA remains NOT RUN. Visual review at 360/768/1440 and CI-on-GitHub remain pending.
- Example commit message: `feat(demos): add localized example-data project simulations`

## Browser QA progress
- Date and agent: 2026-10-11 — Codex
- Scope / changes: Started Astro preview and verified EN/TR project detail route availability, all eight simulation markers and the Pagefind asset over HTTP.
- Decisions and ADR updates: No new decision; HTTP availability is not treated as proof of interaction correctness.
- Commands run: Preview route matrix — PASS (all checked routes 200); simulation markers — PASS (8/8); `/pagefind/pagefind.js` — PASS (200).
- Browser/E2E: NOT RUN. Browser control tooling was unavailable; no click, keyboard, touch, screenshot or viewport result is claimed.
- Known issues / risks: Interactive QA remains the primary open prototype verification task.
- Example commit message: `test(quality): verify localized simulation routes and assets`

## Batch 3 progress
- Date and agent: 2026-10-09 — Codex
- Scope / changes: Documented three homepage compositions with hierarchy, grid, typography, mobile behavior, motion purpose and evidence constraints in `docs/HOMEPAGE_DESIGN_PROPOSALS.md`.
- Decisions and ADR updates: No final hero/composition decision made; Option A is recommended but requires owner selection.
- Commands run: No code changed; no build required. Visual verification — NOT RUN.
- Known issues / risks: Final homepage implementation is intentionally paused until a composition is selected. Research/writing/CV/demo sections cannot be populated without verified content.
- Next concrete task: Owner selects Option A, B or C; then implement the chosen homepage and run screenshot QA.
- Example commit message: `feat(home): add approved creative studio homepage composition`

## Browser visual QA completion
- Date and agent: 2026-10-11 — Codex
- Scope / changes: Reviewed the built site in local Chromium at desktop and mobile sizes, including EN/TR home pages, dark/light homepage captures and the Ghostellar project detail with its example-data simulation. Fixed mobile overflow caused by the invalid `min(100% - 24px, ...)` width expression; constrained the mobile nav, hero heading and lead copy.
- Decisions and ADR updates: Kept the existing evidence-field composition. Mobile navigation uses a compact three-column grid; no menu dependency or new package was introduced.
- Visual evidence: Chromium screenshots saved under `/tmp/buraklabs-qa/` (`home-en-1440-dark.png`, `home-en-360-light-final4.png`, `home-en-1440-light-final4.png`, `home-tr-360.png`, `project-ghostellar-1440.png`). Final mobile and desktop captures were visually inspected.
- Commands run: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm run build` — PASS (26 pages; Pagefind indexed 22 pages / 1,117 words across 2 locales); `npm test` — PASS (2 tests); `git diff --check` — PASS; current preview route matrix — PASS (13/13 routes 200); `/pagefind/pagefind.js` — PASS (200).
- Browser limitations: In-app browser control and Puppeteer were unavailable in this workspace. Native Chromium screenshot capture was used for visual inspection; click/keyboard automation was not claimed as run.
- Known issues / risks: GitHub CI and production deployment remain unverified. Owner-specific final content, verified repository/demo links, CV PDF, public contact details and research evidence remain intentionally unresolved.
- Example commit message: `fix(responsive): complete local visual QA and mobile overflow fixes`

## Browser interaction QA completion
- Date and agent: 2026-10-11 — Codex
- Scope / changes: Ran Chrome DevTools automation against the local production preview. Verified theme persistence, project filtering, Pagefind search, all four native simulations, reduced-motion media behavior, Turkish mobile viewport width and visible keyboard focus.
- Interaction results: Theme `light → dark` and `localStorage` persistence — PASS; project filters `4 → 1` Research result — PASS; Ghostellar `Offline draft → Pending sync → Online verification step` — PASS; Physim `42% → 54%` — PASS; LucidUI checklist `0 → 1/4` — PASS; MIV tab selection to `Spam-like pattern` — PASS; search status `3 results` with Ghostellar result link — PASS; first Tab focus landed on visible `BurakLabs` link — PASS; reduced-motion match and disabled transition — PASS; Turkish mobile `scrollWidth === 360` — PASS.
- Commands run: Chrome DevTools automation on `astro preview` — PASS; `npm test` — PASS (2 tests); `npm run check` — PASS; `npm run build` — PASS; route matrix and Pagefind asset — PASS.
- Known issues / risks: This verifies the local built preview, not a deployed production environment. GitHub CI/deployment and final owner content remain separate tasks.
- Example commit message: `test(quality): complete interactive browser QA across locales`

## Homepage redesign handoff
- Date and agent: 2026-10-11 — Codex
- Scope / changes: Replaced the decorative problem/prototype/evidence diagram with an editorial hero and a real four-record studio index. Added a lead-project section that surfaces the first featured project with title, maturity, category, date state and summary. Applied the same structure and content discipline to EN/TR.
- Motion: Added a restrained page-entry rise on desktop, project-index hover/focus underline and arrow motion, lead-project lift transition, and reduced-motion suppression. Mobile content is visible immediately to prevent screenshot/slow-load fade states.
- Visual evidence: `/tmp/buraklabs-qa/redesign-final-1440-light.png`, `/tmp/buraklabs-qa/redesign-final-360-light-visible.png`; desktop and mobile inspected after animation settling.
- Commands run: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,137 words); `npm test` — PASS (2 tests); `git diff --check` — PASS.
- Known issues / risks: This is a homepage composition improvement; project detail pages still use the existing case-study layout. Final owner media and verified repository/demo links remain intentionally absent.
- Example commit message: `feat(home): replace decorative hero with editorial project index`

## Personal studio homepage handoff
- Date and agent: 2026-10-11 — Codex
- Scope / changes: Reframed the homepage around the person and the full studio archive, not only project showcase. The index now links to Projects, About Ömer Burak Şal, Writing & experiments and Research directions. Replaced the disliked “Selected work” lead section with a “More than projects” composition: project archive, personal introduction and writing/experiments panels. Replaced the angled closing note with a clean two-column archive/contact close.
- Content integrity: Public writing remains honestly marked as drafts being prepared because no owner-approved article is currently public. Research count is derived from the validated collection; no experiment result or blog claim was invented.
- Motion and responsive behavior: Existing desktop entrance/hover transitions remain; mobile CTA links now stack to prevent clipping. EN/TR layouts share the same hierarchy.
- Visual evidence: `/tmp/buraklabs-qa/studio-home-1440.png`, `/tmp/buraklabs-qa/studio-home-360.png` inspected after render settling.
- Commands run: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,162 words); `npm test` — PASS (2 tests); `git diff --check` — PASS.
- Example commit message: `feat(home): position BurakLabs as a personal studio archive`

## Scroll motion handoff
- Date and agent: 2026-10-12 — Codex
- Scope / changes: Added progressive scroll reveals to the homepage overview and closing sections, including staggered card reveals. Motion is implemented with a small native IntersectionObserver in `BaseLayout.astro`; no dependency or React bundle was added.
- Accessibility: Content remains visible without JavaScript; reduced-motion skips the hidden/reveal state entirely and keeps computed opacity at `1`. Hover/focus transitions remain short and non-essential.
- Verification: Chrome DevTools test confirmed overview/cards become visible after scrolling; reduced-motion confirmed `scroll-motion-ready` is absent and content remains visible. `npm run check`, `npm run build`, `npm test` and `git diff --check` all PASS.
- Example commit message: `feat(motion): add accessible scroll reveal transitions`

## Homepage narrative flow handoff
- Date and agent: 2026-10-12 — Codex
- Scope / changes: Reordered the homepage into the approved narrative: existing hero → three-step personal introduction → four project cards → writing/experiments block → Science → Engineering → Product cycle. Project cards expose category, technology stack, summary and owner-supplied role text, with hover/focus lift and border transitions. Added a clear all-projects link to `/projects`.
- Content integrity: Blog remains an honest empty/public-draft state because no writing entry is currently `draft: false`; no article title, experiment result or publication claim was invented. Personal copy uses previously owner-supplied profile facts.
- Motion: Existing scroll reveal now covers the personal sequence, project cards, writing block and cycle; cycle connectors animate a directional pulse and stop under reduced motion.
- Visual evidence: `/tmp/buraklabs-qa/flow-top-1440.png`, `/tmp/buraklabs-qa/flow-about-projects-1440.png`, `/tmp/buraklabs-qa/flow-cycle-1440.png`, `/tmp/buraklabs-qa/flow-top-360.png` inspected.
- Commands run: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,245 words); `npm test` — PASS (2 tests); `git diff --check` — PASS. Chromium confirmed `scrollWidth === 360`, cycle present and 4 project cards rendered.
- Example commit message: `feat(home): add personal story project archive and studio cycle`

## Sticky about storytelling handoff
- Date and agent: 2026-10-12 — Codex
- Scope / changes: Reworked the homepage About section into an Apple-style sticky scroll story. The left visual frame stays pinned on desktop while three right-side narrative steps move through the viewport; the visual stage switches 01 → 02 → 03 as each step becomes active. Mobile intentionally falls back to a normal readable flow.
- Motion and accessibility: Stage transitions use opacity/translate only; reduced-motion disables motion through the existing global rule. The story remains semantic text and links, with no required interaction or invented visual data.
- Verification: Chrome DevTools confirmed `position: sticky`, visual stage transitions at three scroll positions, mobile `position: relative` fallback and `scrollWidth === 360`. Screenshots: `/tmp/buraklabs-qa/about-sticky-stage-2-1440.png`, `/tmp/buraklabs-qa/about-sticky-mobile-360.png`.
- Commands run: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,267 words); `npm test` — PASS (2 tests); `git diff --check` — PASS.
- Example commit message: `feat(home): add sticky about storytelling sequence`

## Sticky about visual balance handoff
- Date and agent: 2026-10-12 — Codex
- Scope / changes: Reworked the left sticky About visual to fill the viewport while its story is active: `top: 0`, `height: 100vh`, full-width frame, and no artificial aspect-ratio constraint. This removes the upper/lower page gaps and lets the black panel travel with the scroll as a true sticky visual. Mobile still uses a bounded 360px readable fallback.
- Verification: `position: sticky`, `top: 0` and `height: 100vh` are now the desktop visual contract; mobile overrides to `position: relative` and 360px height. The user-provided screenshot was used to target the visible top/bottom gaps. A new Chrome screenshot could not be produced because the headless command exited without output in this environment.
- Commands run: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,267 words); `npm test` — PASS (2 tests); `git diff --check` — PASS.
- Example commit message: `fix(home): make about visual viewport sticky`

## Sticky about SVG stage handoff
- Date and agent: 2026-10-12 — Codex
- Scope / changes: Added stage-specific inline SVG art to both homepage locales. Stage 01 now has a restrained portrait-frame placeholder for a future owner-supplied photo; stage 02 animates a research-to-software signal path; stage 03 animates orbiting nodes for the living archive idea. SVGs are local, lightweight and switch with the existing scroll-driven stage observer.
- Content integrity: No personal photo or fabricated image was added. The profile art is explicitly an abstract placement frame until the content owner supplies approved photographs.
- Accessibility: SVGs are decorative (`aria-hidden`), text remains the semantic content, and the existing reduced-motion rule limits animation duration and iteration.
- Commands run: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,267 words); `npm test` — PASS (2 tests); `git diff --check` — PASS.
- Example commit message: `feat(home): add animated SVG story stages`

## Content input handoff
- Date and agent: 2026-10-12 — Codex
- Scope / changes: Added `docs/CONTENT_INPUT.md` as the owner-managed intake file for profile details, About copy, projects, writing/experiments, research records and visual assets. It uses explicit `TODO(content-owner)` placeholders, public flags, locale fields and evidence/rights fields so future updates can be made from one agreed source.
- Decision: This is an editorial input file, not a runtime CMS. The current static-first MDX content pipeline stays unchanged; after the owner fills the file, entries are validated and transferred into the appropriate content collection.
- Commands run: `git diff --check` — PASS.
- Example commit message: `docs(content): add owner input source of truth`

## Content input transfer handoff
- Date and agent: 2026-10-13 — Codex
- Scope / changes: Transferred the owner-provided bilingual Profile and About content into `/about`, `/tr/about`, and the homepage About narrative. Updated the public social links to match the content source. Project, writing and research blocks remain unpublished because their source records still declare `public: false` and contain unresolved evidence/publication fields.
- Provenance: All newly published prose comes from `docs/CONTENT_INPUT.md`; no email, dates, repository links, publication status or visual asset rights were invented.
- Commands run: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,317 words); `npm test` — PASS (2 tests); `git diff --check` — PASS after whitespace cleanup.
- Example commit message: `feat(content): transfer approved profile and about copy`

## Independent theme preference handoff
- Date and agent: 2026-10-14 — Codex
- Scope / changes: Removed the `prefers-color-scheme` dependency from the theme bootstrap and made the header control a delegated click toggle. The site defaults to light mode regardless of the computer theme; every press switches light ↔ dark and persists the chosen value in `localStorage`.
- Verification: `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,317 words); `git diff --check` — PASS.
- Example commit message: `fix(theme): make toggle switch light and dark modes`

## Vite dev-server verification handoff
- Date and agent: 2026-10-14 — Codex
- Scope / changes: Fixed the actual compatibility mismatch behind `builtin:vite-react-refresh-wrapper` / `Missing field moduleType`: Astro 5.18.2 uses Vite 6, while the previous `@astrojs/react` 7.0.1 pulled Vite 8. Pinned `@astrojs/react` to 4.4.2 and regenerated the lockfile so both integrations use Vite 6.4.4.
- Verification: Fresh dev server served `/` and `/projects/ghostellar` with HTTP 200 and no Vite error; `npm run check` — PASS; `npm run build` — PASS (26 pages; Pagefind indexed 1,317 words); `npm test` — PASS (2 tests); `git diff --check` — PASS.
- Example commit message: `fix(deps): align Astro React integration with Vite 6`

## Release QA baseline handoff
- Date and agent: 2026-10-14 — Codex
- Scope / changes: Began the final quality pass. EN/TR home, projects, Ghostellar detail, research, writing, About, CV profile surface, contact, search and 404 routes all returned expected HTTP statuses; light screenshots were captured at 360, 768 and 1440 widths after animation settling. The separate CV/PDF deliverable was removed from the launch plan per owner direction; `/cv` remains a profile/CV-like page.
- Evidence: `/tmp/buraklabs-qa/qa-home-360-light.png`, `/tmp/buraklabs-qa/qa-home-768-light.png`, `/tmp/buraklabs-qa/qa-home-1440-light-settled.png`; route matrix returned 200 for localized content routes and 404 for `/404.html`.
- Not run: interactive dark-toggle persistence, keyboard-only flow, reduced-motion browser flow and automated E2E because no browser test runner is installed in the repository. Static theme tokens and reduced-motion CSS remain present.
- Commands run: route matrix — PASS; visual light renders — PASS; `npm run check` — PASS; `npm run build` — PASS; `npm test` — PASS; `git diff --check` — PASS.
- Example commit message: `test(quality): verify localized routes and responsive light renders`

## Release QA interaction completion
- Date and agent: 2026-10-14 — Codex
- Scope / changes: Completed the interactive portion of the first QA batch using a real headless Chrome DevTools session. Verified light default, light → dark → light toggle, localStorage persistence, reduced-motion media handling, keyboard Tab focus and accessible names for links/buttons. Verified the About sticky visual at desktop scroll positions for stages 01/02/03 and the mobile fallback with `scrollWidth === 360`.
- Evidence: Theme result `{ defaultTheme: light, toggleResult: dark, toggleBack: light, persisted: light }`; reduced-motion result `{ media: true, readyClass: false }`; first Tab focused the BurakLabs link with `:focus-visible`; desktop stages resolved 01 → 02 → 03; mobile computed position was `relative`.
- Commands run: route matrix — PASS; 360/768/1440 screenshots — PASS; Chrome interaction QA — PASS; `npm run check` — PASS; `npm run build` — PASS; `npm test` — PASS; `git diff --check` — PASS.
- Remaining QA limitation: no Lighthouse baseline or touch-device hardware test; no blocker found in the implemented flows.
- Example commit message: `test(quality): complete browser interaction matrix`

## Git-backed CMS handoff
- Date and agent: 2026-10-14 — Codex
- Scope / changes: Added `.pages.yml` for Pages CMS. Profile/About data lives in `src/data/site-content.json`; EN/TR project, research and writing collections map directly to the existing Astro content model. Homepage About, About pages and contact pages now read the CMS-managed JSON source instead of duplicated hardcoded copy.
- Decision: Use a hosted Git-backed editor, not a runtime database or visitor-facing API. Pages CMS edits commit to GitHub; the connected Cloudflare Pages project can rebuild from those commits. The editor still needs a one-time GitHub App connection by the owner.
- Verification: `.pages.yml` parsed successfully with Ruby YAML; `npm run check` — PASS; `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,311 words); `git diff --check` — PASS.
- Example commit message: `feat(cms): add Git-backed Pages CMS content editing`

## Brand kit integration handoff
- Date and agent: 2026-10-15 — Codex
- Scope / changes: Integrated the owner-supplied `buraklabs-brand` Frame kit into `public/brand/`: outlined light/dark logos, symbol/favicon assets, app icons and the 1200×630 Open Graph image. Replaced the text-only header mark with theme-aware logo variants, added favicon/apple-touch-icon/Open Graph/Twitter metadata, and aligned the site token system with the kit’s ink `#191919`, canvas `#F5F3EF` and bronze `#B59A7B`. A readable derived accent token is used for small text labels.
- Content and provenance: Assets came directly from `/Users/omerburaksal/Downloads/buraklabs-brand`; no new generated artwork or personal imagery was added. The kit README identifies the artwork as an editable approximation and should be treated as approved only for this current integration unless the owner revises it.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm run build` — PASS (26 pages, Pagefind indexed 1,311 words); `git diff --check` — PASS. Headless Chrome screenshot attempt — NOT RUN successfully (`exit 134` in this environment), so live visual comparison remains pending.
- Example commit message: `feat(brand): integrate Frame brand kit across site shell`

## About portrait integration handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Added the owner-supplied `portrait.png` to `public/media/portrait.png` and set `profile.portrait` in `src/data/site-content.json`. Replaced the abstract profile SVG in the EN/TR homepage Scroll to explore stage 01 with the portrait, using localized alt text and responsive object cropping. Stages 02 and 03 remain unchanged.
- Content and provenance: The portrait came directly from `/Users/omerburaksal/Downloads/portrait.png`; no generated or fabricated personal image was used.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Mobile/desktop live screenshot — NOT RUN successfully in this environment.
- Known unrelated item: Existing untracked empty file `Icon\r` was preserved and not modified.
- Example commit message: `feat(about): add owner portrait to scroll story`

## About soft snap handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Added a non-blocking soft snap to the About scroll story. After scrolling settles, the nearest 01/02/03 narrative step aligns with a short smooth movement; the implementation does not prevent default scrolling, capture the wheel/touch gesture, or apply a global page snap. The existing sticky visual and IntersectionObserver stage changes remain the source of truth.
- Accessibility and motion: The behavior is disabled when `prefers-reduced-motion: reduce` is active. `scroll-margin-top` preserves a small reading offset and the snap only runs inside the story bounds, so leaving the section is not intercepted.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Browser interaction/screenshot verification — NOT RUN successfully in this environment.
- Example commit message: `feat(home): add soft snap transitions to about scroll story`

## About step-lock interaction handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Replaced the insufficient settle-only soft snap with an explicit About step driver. While the story is in its lock zone, wheel, touch swipe and Arrow/Page navigation advance or reverse one narrative step at a time; rapid input cannot jump directly from 01 to 03. At the first/last aligned step, movement toward the outside of the story is released back to normal page scrolling.
- Accessibility and motion: No global scroll lock is applied. The behavior is bypassed under `prefers-reduced-motion: reduce`; keyboard focus and regular navigation remain available. Touch uses a non-passive listener only while the story is actively controlling a swipe.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Real browser interaction — NOT RUN: local server was unavailable and Puppeteer is not installed.
- Example commit message: `feat(home): prevent skipped about story steps`

## About step-lock boundary fix handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Fixed the boundary deadlock in the step driver. At 01, upward wheel/touch/keyboard input now exits to normal page scrolling; at 03, downward input does the same. The step lock remains active only for transitions inside 01 ↔ 02 ↔ 03, and the transition timeout was shortened to reduce perceived hesitation.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Real browser interaction — NOT RUN in this environment.
- Example commit message: `fix(home): release about step lock at story boundaries`

## About step-lock entry fix handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Removed the automatic jump to step 01 when the user merely reaches the “The person behind the projects” intro. The page now scrolls naturally into the first step; the one-step driver starts once 01 is aligned. A very large wheel movement that would cross the first step is still caught at 01, preserving the no-skipping rule without snapping on ordinary entry.
- Interaction boundaries: Upward movement from 01 and downward movement from 03 remain fully released to normal page scroll. Touch entry uses the same natural-first-step behavior.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Real browser interaction — NOT RUN in this environment.
- Example commit message: `fix(home): avoid snapping on about story entry`

## UI/UX and HCI audit handoff
- Date and agent: 2026-10-17 — Codex
- Scope / evidence: Audited the current homepage narrative, responsive composition, theme tokens, navigation semantics, About step-lock behavior in code, and generated output. Accepted screenshots: `/private/tmp/buraklabs-qa/audit-home-1440-settled.png`, `/private/tmp/buraklabs-qa/audit-home-768-settled.png`, `/private/tmp/buraklabs-qa/audit-home-360-settled.png`.
- Findings: Editorial hierarchy, responsive layout and token contrast are healthy; body ink/canvas contrast is 15.86:1, light accent/canvas 5.87:1 and dark accent/canvas 7.77:1. The step-lock has explicit boundary release and reduced-motion bypass, but live wheel/touch validation remains pending. A skip link is not currently present, and Lighthouse/Core Web Vitals have not been measured.
- Commands: `npm run check` — PASS; `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Screenshot matrix 360/768/1440 light — PASS. Dark/reduced-motion live screenshots, Lighthouse, touch hardware and automated axe scan — NOT RUN.
- Verdict: Good MVP portfolio UX and visual foundation; not yet evidence-complete for a formal WCAG 2.2 AA or performance release claim.
- Example commit message: `docs(quality): record UI UX and HCI audit findings`

## Update format
- Date and agent:
- Scope / changes:
- Decisions and ADR updates:
- Commands run: PASS / FAIL / NOT RUN:
- Known issues / risks:
- Next concrete task:

## VPS installation handoff
- Date and agent: 2026-12-07 — Claude Code
- State on 31.58.247.154 (Ubuntu 24.04, shared with Coolify/Traefik): Node 24.23.0, user `buraklabs`, repo clone and first release built in `/srv/buraklabs`, `buraklabs.service` active on `10.0.1.1:8790`, `/etc/buraklabs.env` created (secrets generated on the server; GitHub OAuth id/secret still empty), narrow ufw rule for the Traefik network. The Traefik route is staged as `/data/coolify/proxy/dynamic/buraklabs.yaml.pending` and is NOT active.
- Remaining owner steps: point DNS for `buraklabs.studio` and `www` at the server, activate the route, create the GitHub OAuth App and webhook, fill `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET` in `/etc/buraklabs.env`, restart the service.
- Not run: public HTTPS (needs DNS), webhook delivery, OAuth sign-in.

## Self-hosted runtime handoff
- Date and agent: 2026-12-07 — Claude Code
- Scope / changes: Cloudflare Pages did not run `functions/` (live `/api/auth/callback` returned the static 404). Added `server/server.mjs` (static server + the same admin handlers + signed GitHub push webhook + serialized deployer), `deploy/` (deploy script with atomic release switch and rollback, systemd unit, Caddyfile, env example) and `docs/DEPLOY_VPS.md`. ADR-012 records the move; `functions/` is kept as the shared handler source.
- Verification: `npm test` — PASS (33 tests incl. static serving, traversal, redirects, webhook signature, deployer); local smoke test of the server against the real `dist` (home, TR, admin, pagefind, sitemap, 404, API 302/401) — PASS. NOT RUN on a real VPS: systemd unit, Caddy, webhook delivery, `deploy.sh` end to end, real OAuth sign-in.
- Example commit message: `feat(deploy): add self-hosted Node server, webhook rebuilds and VPS guide`

## Admin panel handoff
- Date and agent: 2026-12-07 — Claude Code
- Scope / changes: Added owner-only `/admin` (ADR-011): React editor for EN/TR projects, research, writing, profile/About JSON and media upload; Cloudflare Pages Functions for GitHub OAuth (`functions/api/auth`) and a validated, path-allowlisted GitHub Contents API proxy (`functions/api/admin`). Shared logic in `src/lib/admin`. `/admin` is `noindex`, excluded from sitemap/Pagefind, with `public/_headers`. Added `yaml` as a direct dependency. `.pages.yml` left in place as a fallback.
- Setup still required from the owner: GitHub OAuth App + Cloudflare env vars (see `docs/INTEGRATIONS.md`). Nothing was deployed.
- Verification: `npm run check` — PASS (0 errors); `npm test` — PASS (24 tests, incl. mocked-GitHub API tests); `npm run build` — PASS (22 pages indexed, `/admin` not in sitemap). NOT RUN: real GitHub OAuth sign-in, real commit, and browser/mobile/a11y inspection of the admin UI (needs the OAuth app and a browser session).
- Known conflict: AGENTS.md rule 3 still says no auth/CMS runtime; ADR-011 records the owner's newer decision. AGENTS.md wording not edited.
- Example commit message: `feat(admin): add owner-only content admin with GitHub OAuth`

## GEO navigation context handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Added localized `BreadcrumbList` JSON-LD to About, research and published project routes so answer engines can understand each page’s relationship to BurakLabs and its content hierarchy.
- Example commit message: `feat(geo): add localized breadcrumb context`

## GEO research context handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Added `ResearchProject` JSON-LD to the published EN/TR research index records, including existing authors, research areas, status and SEO description. Writing remains intentionally schema-free until an article is genuinely published.
- Example commit message: `feat(geo): describe research records without overstating status`

## GEO project context handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Added owner-backed `CreativeWork` JSON-LD to every published EN/TR project detail route. The graph includes the existing project title, SEO description, categories, technologies, status, optional dates and the shared Ömer Burak Şal `Person` entity; draft projects remain excluded by existing collection filters.
- Example commit message: `feat(geo): describe published projects with CreativeWork schema`

## GEO identity graph handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Extended the owner-approved identity graph with `WebSite` on EN/TR homepages and `ProfilePage` with the shared `Person` entity on EN/TR About pages. Added `docs/GEO.md` with evidence-first publishing rules for AI-search discoverability; no fabricated claims or public draft content were added.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS; generated JSON-LD parsed successfully on EN/TR home and About routes.
- Example commit message: `feat(geo): add website and profile identity graph`

## Personal SEO identity handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Added an owner-backed `Person` JSON-LD entity for the homepage, About and CV routes in both locales. The entity uses the existing name, portrait, profile headline, About copy and approved GitHub/LinkedIn links. Updated EN/TR home, About and CV titles/descriptions to include `Ömer Burak Şal` naturally for name-intent searches.
- Verification: `npm run check`, `npm test`, `npm run build` and `git diff --check` are required after this change; Google Search Console submission remains an owner-account step.
- Example commit message: `feat(seo): add personal identity metadata and Person schema`

## Release QA and contrast fix handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Ran production-oriented responsive screenshots at 360px EN, 768px TR and 1440px EN. Found Lighthouse’s About-panel contrast issue and added a theme-aware `--on-ink-accent` token for the always-ink visual panel. The initial Lighthouse run used Astro dev output and exposed the development toolbar; the release measurement is being repeated against static `dist` output.
- Evidence: `/private/tmp/buraklabs-qa/release-prod-360.png`, `/private/tmp/buraklabs-qa/release-prod-768-tr.png`, `/private/tmp/buraklabs-qa/release-prod-1440.png`; production Lighthouse JSON: `/private/tmp/buraklabs-qa/lighthouse-home-production.json`.
- Results: production Lighthouse Performance 100, Accessibility 100, Best Practices 100, SEO 100; FCP 0.9s, LCP 1.1s, CLS 0, TBT 0ms. Static route smoke test passed for EN/TR home, projects, About, research, writing, contact, search and 404 output. Physical touch hardware and live keyboard gesture simulation remain not run; the implementation respects native upward scrolling and reduced motion.
- Example commit message: `fix(quality): improve about panel contrast and release QA`

## About upward scroll release handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Restricted the About step driver to downward movement only. Upward wheel, touch and Arrow/Page navigation now remain native browser scrolling throughout the story; only downward movement between 01 → 02 → 03 can be captured one step at a time.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Real wheel/touch interaction remains pending because no browser interaction runner is installed.
- Example commit message: `fix(home): release about lock while scrolling upward`

## Accessibility audit fixes handoff
- Date and agent: 2026-10-17 — Codex
- Scope / changes: Added a keyboard-visible skip link to every localized route and gave every page main landmark the shared `main-content` target. Added live `aria-pressed` theme state and localized accessible labels to the theme toggle, synchronized after initial theme selection and every toggle.
- Verification: `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,321 words); `git diff --check` — PASS. Built HTML contains the skip target and theme state on EN/TR home routes.
- Remaining evidence gap: Lighthouse/Core Web Vitals, automated axe scan and physical touch-device testing are not available in the repository and were not claimed as run. These remain release-validation tasks rather than implementation blockers.
- Example commit message: `fix(a11y): add skip navigation and theme state`

## Try to beat me demo handoff
- Date and agent: 2026-10-18 — Codex
- Scope / changes: Added a localized EN/TR “Try to beat me” section to the bottom of both homepages. The section has a portrait-based idle preview and loads the React canvas game only when it becomes visible; the animation loop starts only after the user activates the challenge. Pointer, touch and arrow-key controls are supported, the opponent is intentionally hard to beat, ball speed increases on each return, losses show a retry action, and the third loss reveals a random internal-link recommendation.
- Performance and accessibility decisions: No requestAnimationFrame loop or canvas is active in the idle state. The canvas has a keyboard focus target, an accessible control label, visible focus styling and a live result region. Existing design tokens and the supplied portrait asset are reused; no fabricated portrait or project claim was added.
- Verification: `git diff --check` — PASS; `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,349 words). Local production server started successfully for visual QA, but the available Puppeteer package was missing, so automated desktop/mobile screenshots and real pointer/touch interaction were NOT RUN.
- Example commit message: `feat(home): add click-to-load try to beat me game`

## Try to beat me visual revision handoff
- Date and agent: 2026-10-18 — Codex
- Scope / changes: Removed the portrait from the challenge entirely. Reworked the idle preview from a flat CSS table into a vertical polygonal/trapezoid table drawn with inline SVG, including perspective edges, center line, two paddles and a restrained drifting ball. Matched the active canvas rendering to the same upright polygon language so the preview and game do not feel like separate designs.
- Motion and performance: The idle ball uses a lightweight CSS animation; the actual canvas loop remains inactive until the user starts the game. The SVG is semantic and remains visible as the reduced-motion fallback without relying on the photo asset.
- Verification: `git diff --check` — PASS; `npm run check` — PASS (0 errors, 0 warnings, 0 hints); `npm test` — PASS (2 tests); `npm run build` — PASS (26 pages, Pagefind indexed 1,349 words). Screenshot comparison and real pointer/touch interaction — NOT RUN because no browser automation package is installed.
- Example commit message: `refactor(home): replace challenge portrait with polygon table`
