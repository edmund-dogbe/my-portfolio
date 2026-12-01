# Refinement plan — 30 November 2026

Branch audited: `codex/portfolio-professional-positioning` at `065eab2`. This is a plan, not a change log. No source, content, or configuration was changed, and nothing was committed, pushed, or deployed. The live deployment at `devedmund.vercel.app` serves the same hashed bundles as this branch's build (`index-D4j54pjc.js`, `three-DwehYp90.js`), so live findings and local findings describe the same code.

Each finding has an ID (W = website, G = globe). Each plan says which findings it closes, so sections can be approved independently.

**Implementation status (1 December):**

- **Done and tested:** P1–P4, P6–P12, P14, and P15 except G6. They are in commits `6c9aa3d`, `478cf0d`, and the globe commit that follows them.
- **P11 is not observable here.** Software WebGL always takes the low-power 30 fps path, so the new cap on capable GPUs is reviewed in code only.
- **Waiting:** P5 needs Edmund's edited PDF. G6 (the Accra label) needs a GPU look.
- **Not started:** P13 needs a screen-reader pass, and its touch-hint copy is still only a proposal.
- **Retry scope:** the chunk-load error boundary (`GlobeBoundary`) still has no retry; only scene failures do.

**Decisions recorded on 30 November** (Open questions 1–4 are answered; see §7):

- **GitHub:** `edmund-dogbe` is the permanent handle. P1 is unblocked.
- **KORA:** remove the "Live demo" link and keep the source link. P6 is decided.
- **Name:** the full name is Blessing Edmund Kwame Dogbe; the preferred names are "Edmund" or "Edmund Blessing". The hero intro is already right, so P7 now aligns the rest of the site with it.
- **Résumé:** the PDF is the authoritative source. P5 is now an edit of the PDF itself.

---

## 1. How this was checked

**Commands**

- `npm run lint`: exit 0, no output.
- `npm run build`: passed. Prerendered `/` (69,664 B) and `/projects` (67,324 B). Three.js chunk **1,821.59 KB / 517.35 KB gzip**; `HeroGlobe` 37.15 KB / 11.35 KB; entry 89.36 KB / 31.57 KB; React 140.80 KB / 45.27 KB. The existing large-chunk and Node CommonJS/ESM warnings are still printed.
- `vite preview` on 127.0.0.1:4173, driven by three throwaway Playwright scripts in a scratch folder. They use Chromium and SwiftShader, the same setup as `playwright.config.js`. CDP network throttling at 1.6 Mb/s down and 150 ms RTT is labelled "Slow 4G" below.
- `npx playwright test` (existing suite) against the same build: see the result at the end of this section.
- `curl` against the live site for status codes and response headers.
- `pdftotext public/resume.pdf` to read the résumé.
- Shallow clones of six linked public repositories, used only to count tests and resources with `grep`. No code from them was run.

**Routes and states opened:** `/`, `/projects/`, `/projects/#yencare`, `/nope` (locally), and `/does-not-exist` (live). Both themes. Widths 320, 390 (touch, DPR 3), 768, 1024, 1440, and 1920. Keyboard-only Tab order through the hero and globe, plus the skip link. `prefers-reduced-motion: reduce`. JavaScript disabled. Each globe look, plus country pick from the select and from the canvas, and Clear. Forced failures: WebGL unavailable, context loss, `clouds.webp` aborted, `countries.geojson` 503.

**Not run.** Nothing in this plan claims any of the following:

- Real iOS or Android devices, Safari, or Firefox. Only Chromium is installed.
- Any screen reader.
- Lighthouse, on the deployed site or locally.
- Field Core Web Vitals. `src/utils/analytics.js` is all no-op stubs, so no field data exists.
- A hardware GPU. Every render judgement and frame count here comes from software WebGL, which forces DPR 1 and the low-power path (`createGlobeScene.js:21-22`), so the DPR caps and full-rate behaviour could not be observed directly.
- A GPU memory soak.

**Existing suite result:** `npx playwright test` passed **11/11** in 3.4 minutes on this build. The current tests do not catch W1–W5 or G1: they check no-JS text but not images, external links are not tested, and nothing asserts which chunks load.

---

## 2. Still true from the October and November reports

- **KORA demo is down, and the site still calls it a live demo.** On 26 October it returned 503 (suspended). The 10 November report recorded 200. Today `https://kora-music-player.onrender.com` returned 503 twice with a Render "Service Suspended" body, and `src/data/projects.js:193` still renders it as "Live demo" (→ W6).
- **The résumé PDF is still stale.** It says "468 backend tests" and "82% reported" coverage, which the site removed on 10 November. It now also lists a GitHub URL that returns 404 (→ W5).
- **Manual device and accessibility passes are still undone:** physical iOS and Android, Safari and Firefox, a manual screen reader, and a GPU memory soak.
- **No Lighthouse or field Core Web Vitals exist.** With analytics stubbed, there is still no field data at all.
- **The globe bundle tradeoff is still open, and it is worse than reported.** The 1.82 MB Three.js chunk was described as deferred. It is not: it is fetched and evaluated on every route at startup (→ G1). This has been true since `vite.config.js` was last changed on 16 October, so it is a long-standing defect, not a new regression.
- **LinkedIn still returns 999 to automated clients**, so it remains unverified rather than broken.
- **The Node "CommonJS module … vite.config.js" warning is still printed.** It is harmless.

---

## 3. Preserve

A refinement must not break any of the following.

**Content rules**
- First person, plain, evidence-backed. No new metrics, employers, test counts, coverage figures, or accomplishments.
- Every project keeps a source link.
- `links.live` appears only while the demo is reachable.
- Project slugs are permanent anchors.
- The synthetic-data and team-attribution caveats stay.
- Every service keeps at least one evidence link.

**Two audience paths in the hero**
- The résumé link (`/resume.pdf`, new tab) comes first.
- The pre-addressed project-enquiry email comes second.

**Theme**
- Dark is the default and a saved choice wins.
- `public/theme-init.js` runs before paint because the CSP forbids inline scripts.
- Tokens live only in `src/index.css`.

**Static HTML**
- Both routes are prerendered with route-specific title, description, canonical URL, and JSON-LD.
- The client replaces the markup with `createRoot`. It does not hydrate.
- Content and links must work without JavaScript.

**Globe guarantees** (all re-observed today unless noted)
- Four looks; Accra at 5.6037° N, 0.187° W; the sun direction is artistic.
- Elapsed-time rotation at 0.035 rad/s. It resumes 5 s after interaction and is held in Countries mode.
- Arrow keys, Home, rotate left/right, pause, and reset all work. The canvas focus ring is visible (2 px, offset 3 px).
- Reduced motion is respected live: the scene is still and keyboard rotation still works (existing test).
- One owned frame loop; three-globe's loops stay paused. Rendering stops offscreen (existing draw-count test). Teardown leaves no detached canvases (existing heap test).
- Layout is reserved while loading: CLS was **0** at 390 px across the globe load and **0.0085** at 1440 px.
- The fallback image is shown during loading, when WebGL is unavailable, and after context loss. A globe failure leaves the rest of the page usable and never shows the global error screen (re-observed).
- Textures stay 2048×1024 WebP. Countries mode, clouds, and three-globe are all kept.

**Accessibility baseline**
- Skip link to `#main` works.
- Tab order is logical: nav → theme → hero CTAs → canvas → looks → controls → work.
- No horizontal overflow at 320 px.
- Axe is clean on both routes, both themes, and the mobile menu (existing test).

---

## 4. Findings

Severity: **blocker** means a primary path is broken for a main audience. **High** means visible harm to many visitors, or an untrue claim. **Medium** means real but contained. **Low** means polish.

### Website

| ID | Severity | What I saw | Where | Who it affects |
|---|---|---|---|---|
| W1 | **Blocker** | `https://github.com/GeekKwame` returns **404**. All 13 repo links return **301** to `github.com/edmund-dogbe/<repo>` (all 200), so the account appears to have been renamed. GitHub drops those redirects if the old name is ever claimed again. The profile link is rendered in the mobile menu, Contact ("@GeekKwame"), footer social icons, and JSON-LD `sameAs`. | `src/config/constants.js:62-63`; 13 × `src/data/projects.js` `links.source`; README credits; all routes | Hiring teams and clients checking code: the main proof link is dead |
| W2 | **High** | The prerendered HTML points every `<img>` at a dev path (`/src/assets/images/…`). Live, those URLs return **404**. With JavaScript disabled, all 13 images on `/` (4 project, 8 employer logos, portrait) and all 8 on `/projects` have `naturalWidth 0`. With JavaScript on, they are broken until React replaces the markup. The cause is that `scripts/prerender.mjs` renders through Vite's dev `ssrLoadModule`, so imported assets resolve to source paths. The existing no-JS test checks text only. | `scripts/prerender.mjs`; `dist/index.html`, `dist/projects/index.html` | No-JS visitors, crawlers and previews that read HTML, and everyone during the first paint |
| W3 | **High** | **The hero plays its entrance animation twice.** The prerendered `.text-rise` elements animate in, then `createRoot` replaces them with new nodes that start again from opacity 0. On Slow 4G the `h1` was visible from about 0.4 s to 4.6 s, disappeared at 4.6 s, and was back by about 5.6 s. The late mount is caused by G1. The same happens to the hero label, intro, and both CTAs. Reduced motion is unaffected. | `src/index.jsx:15`; `src/components/Home.jsx` (`text-rise`); `src/index.css:236-243` | Every first-time visitor, on their most important view |
| W4 | **High** | **The résumé PDF, the first hero CTA, contradicts the site.** It says "468 backend tests" (the site says 471, which matches the YɛnCare README), "82% reported" coverage (removed from the site as unverifiable), and lists `github.com/GeekKwame` (404). | `public/resume.pdf`; `resume/resume.html` | Hiring teams |
| W5 | **High** | **KORA's "Live demo" is shown but suspended** (503, "Service Suspended", twice today). This breaks the repo's own rule: "Add `links.live` only while the demo is reachable." | `src/data/projects.js:193`; `/projects#kora` | Both audiences; makes the site look unmaintained |
| W6 | **Medium** | **The hero says the name two ways three lines apart.** The label reads "Blessing Edmund · Software engineer in Accra" and the intro reads "I'm Edmund Blessing, a software engineer in Accra." Edmund prefers "Edmund Blessing", which matches the intro and the LinkedIn slug `edmund-blessing`. Everything else uses "Blessing Edmund": `PERSONAL_INFO.name` (label, footer, nav screen-reader text, portrait alt, page titles, JSON-LD), `SEO`, `index.html` meta, `manifest.json`, and the text baked into `og-image.png`. | `src/config/constants.js:16-25`; `index.html`; `public/manifest.json`; `public/og-image.png` | Anyone searching for, citing, or addressing Edmund |
| W7 | **Medium** | **No real 404 in production.** On Vercel, a bad path returns Vercel's plain `NOT_FOUND` page, so `NotFoundPage` never appears on a direct load. On Netlify, the `/* → /index.html 200` rule turns bad paths into soft 404s that serve homepage HTML with `robots: index, follow`. `NotFoundPage` itself never sets `noindex` (observed locally). | `vercel.json`; `netlify.toml:10-13`; `src/pages/NotFoundPage.jsx`; `scripts/prerender.mjs` | Visitors following a mistyped or old link; search indexing |
| W8 | **Medium** | **Hashed bundles aren't cached.** Live, `/assets/*.js` and the HTML both send `cache-control: public, max-age=0, must-revalidate`. Every repeat visit revalidates every hashed bundle, including the 1.82 MB Three.js chunk, before it can be used. | `vercel.json` (no `/assets` header), `netlify.toml` | Returning visitors on slow or high-latency connections |
| W9 | **Medium** | **Some images are much heavier than their slots.** `ghana-cocoa-belt.png` is 660 KB at 2572×1818. It is the first homepage card and the eager first figure on `/projects`, and it was fetched within 2.5 s at both 390 and 1440 px. The employer logos shown in a 96×64 slot weigh 102 KB (`knust.jpg`, 350×442) and 105 KB (`lerato.jpg`, 900×900). | `src/assets/images/portfolio/`, `src/assets/images/companies/`; `src/data/projects.js:4`; `Figure.jsx` | Phone visitors on metered data |
| W10 | Low | **Project #01 is a learning project.** Card and case study #01 is Ghana Cocoa Belt, labelled "Learning project" with synthetic farms. The production-style work (File Service, YɛnCare) comes second and third. This is a positioning question, not a defect (see Open questions). | `src/data/projects.js` order | Hiring teams skimming the first card |
| W11 | Low | **A deep link lands 168 px below the header** at 390 px, because `scroll-padding-top: 4.5rem` on `html` and `scroll-mt-24` on the target add together. Observed on `/projects#yencare`. | `src/index.css:61`; `ProjectsPage.jsx` `scroll-mt-24` | People following a shared case-study link |
| W12 | Low | **Small hero and asset polish:** at 390 px the focus line breaks as "Data / & GIS". `public/earth-dark.jpg` (95 KB) is not referenced anywhere in `src`. | `Home.jsx:16`; `public/` | Cosmetic |

### Globe

| ID | Severity | What I saw | Where | Who it affects |
|---|---|---|---|---|
| G1 | **High** | **The deferred Three.js chunk is not deferred.** The manual chunk `three: ['three','three-globe']` also received Rollup's CommonJS interop helper. The entry uses that helper for React (`import{g as de}from"./three-…js"`), so `dist/index.html` *and* `dist/projects/index.html` `modulepreload` the 517 KB gzip chunk, and the app cannot mount until it arrives. Measured at 390 px on Slow 4G: entry finished at 1.0 s, Three.js at 4.4 s, and the Menu button first worked at **4.8 s**. (Correction, found during implementation: on most phones the globe *section* starts at the fold, about 813 px down on a 390×844 screen, so the 200 px margin correctly starts the globe load at once. The defect is that the whole app waited for that chunk, not that it was fetched.) `/projects` downloads it too and never uses it. `GlobeExperience`'s 200 px margin only delays `HeroGlobe` (11 KB gzip). | `vite.config.js:13-16`; `dist/index.html` | Every visitor on every route; worst on phones |
| G2 | Medium | **Ambient rotation draws every display frame on capable devices.** On devices that are not low-power, `render()` schedules itself every frame while the Earth rotates (`createGlobeScene.js:294`). At 0.035 rad/s that is roughly 0.1 px of movement per frame on a 60 Hz display, and twice as many frames on 120 Hz displays, for as long as the hero is visible. I could not measure real GPU cost (software GL ran at 20.7 fps); this is from the code. | `src/components/globe/createGlobeScene.js:251-295` | Laptop battery and fans; mid-range phones without a coarse-pointer or low-core match |
| G3 | Medium | **In Countries mode, Ghana disappears into Africa.** The selected country is mint `#7ee7b4` drawn over Africa's base `#4ade80`, so selecting Ghana (the home country) is barely distinguishable from its neighbours (screenshot). The Accra point and pulse are also green and sit at almost the same altitude as the country caps (0.018 vs 0.012), so the home marker effectively vanishes in this mode. | `createGlobeScene.js:8, 59-60, 145`; `countries.js:4-12` | Anyone who opens Countries; it undercuts the Accra story |
| G4 | Medium | **The canvas's role and the touch hint don't match how it's used.** The canvas is focusable and keyboard-operable but exposed as `role="img"` (`createGlobeScene.js:25-28`). In screen-reader browse mode an image is not expected to take arrow keys; axe does not flag this, and I did not run a screen reader. Touch phones also show "Drag the globe or use the arrow keys. Press Home…", which is keyboard-only advice. | `createGlobeScene.js:25-28`; `HeroGlobe.jsx:75` | Screen-reader users; phone visitors |
| G5 | Low | **Failure messages are inconsistent, with no way to retry.** WebGL failure shows two stacked messages ("A quieter view of our world." *and* "Interactive Earth is unavailable. You can still explore all my work below."), while the boundary uses a third wording. Context loss and the 15 s load timeout are permanent until reload: there is no retry button and no `webglcontextrestored` handling. When country data fails, "Select a country on the globe or from the list." still shows next to "Country data unavailable". | `HeroGlobe.jsx:49, 57, 94`; `GlobeExperience.jsx:11`; `createGlobeScene.js:369-371, 397-399` | Visitors on flaky GPUs or networks |
| G6 | Low | **The Accra label never shows up.** A text label "Accra" is configured, but no legible label appeared in renders at 1440 or 390 px. The Accra story currently rests on the caption under the globe. (Seen only in software GL; confirm on a GPU.) | `createGlobeScene.js:61-63` | Visual clarity |
| G7 | Low | **The selected look loses its highlight on hover.** `.globe-looks button:hover` overrides the `[aria-pressed='true']` style at equal specificity, so the selected look appears unselected while the pointer rests on it (light-theme screenshot after clicking True colour). | `src/index.css:312, 315` | Mouse users |

**Is the globe worth its weight?** Yes on desktop. It is the composition anchor, it carries the Accra story, it shifts nothing while loading, and it fails gracefully. On phones the canvas is below the first screen, so its cost is only defensible if it never delays the rest of the page. Today it does (G1). Fix G1 before deciding anything about Countries mode or three-globe.

---

## 5. Plans

### P1 — Point every GitHub link at the live account (W1)

- **Outcome:** Profile and source links open GitHub directly, with no 404 and no reliance on redirects.
- **Change:**
  - Replace the `GeekKwame` owner with `edmund-dogbe` (confirmed permanent) in the GitHub profile URL, the handle (`@edmund-dogbe`), and all 13 `links.source` URLs. Each target was confirmed 200 on 30 November.
  - Update the README credit links.
  - Leave the `origin` remote alone unless asked.
- **Files:** `src/config/constants.js`, `src/data/projects.js`, `README.md`.
- **Risk:** None to theme, prerender, or globe. JSON-LD `sameAs` updates automatically.
- **Verify:**
  - Add one assertion to the "responsive layouts…" test: no rendered `a[href*="github.com/GeekKwame"]` on `/` or `/projects`.
  - Run a manual `curl -L` pass recording status codes, outside CI because external.
- **Out of scope:** Renaming repositories. The résumé (P5).

### P2 — Make the Three.js chunk actually lazy (G1)

- **Outcome:** Phones and `/projects` never download Three.js until the Earth is near the viewport. Navigation works as soon as the entry loads.
- **Change:**
  - Stop forcing `three`/`three-globe` into a manual chunk. Either drop that entry and let the dynamic `import('./HeroGlobe')` split them naturally, or use a function form that assigns only `node_modules/three*` (and its globe-only dependencies) and leaves Rollup's `commonjsHelpers` in the entry or React chunk.
  - Keep the `react` manual chunk.
  - Accept whatever the new chunk names and sizes turn out to be, and record them.
- **Files:** `vite.config.js`. If needed, a one-line note in `docs/PORTFOLIO.md` under "Earth scene".
- **Risk:**
  - Globe lifecycle is unchanged.
  - CommonJS interop for three-globe's dependencies must still resolve in the lazy chunk; a build plus the globe tests will show it.
  - The prerender is unaffected because it does not use the client chunks.
- **Verify:**
  - `dist/index.html` and `dist/projects/index.html` contain no `modulepreload` for a Three.js chunk.
  - New Playwright test: at 390×844 on `/`, no request matching the Three.js chunk before scrolling to `.globe-shell`, then one after. On `/projects`, none at all.
  - Extend the "WebGL stops drawing offscreen…" test only if it relies on chunk timing; it should not need to.
  - Re-run the Slow 4G menu timing manually and record it.
- **Out of scope:** Shrinking three-globe, removing Countries, or swapping libraries.

### P3 — Make prerendered images real (W2)

- **Outcome:** Images load in the static HTML, without JavaScript and before React mounts.
- **Change:** Render with production asset URLs. Recommended: add a `vite build --ssr src/App.jsx` step to a temp folder and render from that bundle. With the same config, imported assets resolve to the same hashed `/assets/…` URLs the client build emits. The alternative is to enable `build.manifest` and map `/src/…` paths to hashed URLs after rendering.
- **Files:** `scripts/prerender.mjs`, `package.json` (`build` script), possibly `vite.config.js`, `.gitignore`.
- **Risk:**
  - The SSR build must not pull in Three.js. It won't render `HeroGlobe` (the observer gates it), but confirm that.
  - Title, meta, canonical, and JSON-LD replacement logic must stay identical.
  - Build time grows a few seconds.
- **Verify:**
  - Extend "production HTML works without JavaScript…": on both routes, every `img` has `naturalWidth > 0`, and no response under `/src/` is requested.
  - Grep `dist/**/*.html` for `/src/` → none.
- **Out of scope:** Switching to hydration.

### P4 — Stop the hero replaying its entrance (W3)

- **Outcome:** The headline and CTAs appear once and stay visible.
- **Change:**
  - Just before `createRoot` replaces prerendered markup, mark the document (for example, a class on `<html>`). A rule keyed to that class disables `.text-rise` on the new nodes.
  - The static HTML keeps its single entrance animation.
  - Client-only navigations (`/projects` → `/`) can keep or drop the effect; recommend dropping it there too, for consistency.
- **Files:** `src/index.jsx`, `src/index.css`.
- **Risk:**
  - Theme: none.
  - Reduced motion: already off.
  - Must not delay `createRoot`.
- **Verify:**
  - New Playwright test: delay the entry chunk by about 1.5 s with `page.route`, sample `h1` opacity every 50 ms after it first reaches 1, and assert it never drops below 0.99.
  - Existing no-JS `h1` assertion stays.
- **Out of scope:** Redesigning the hero animation. Hydration.

### P5 — Bring the résumé into line with the site (W4)

- **Outcome:** The first CTA for hiring teams makes no claim the site has withdrawn, and has no dead links.
- **Change:** The PDF is the authoritative source, so Edmund edits it in whatever tool produced it, making only these three edits:
  - drop "82% reported" coverage (File Service line);
  - change "468 backend tests" to "471 backend tests" (YɛnCare line; matches the repository README);
  - change `github.com/GeekKwame` to `github.com/edmund-dogbe` (header).

  Then the new file replaces `public/resume.pdf`, keeping that path.
- **Remove the stale generator.** `resume/render.mjs` writes `public/resume.pdf` from `resume/resume.html`, and that HTML still carries the withdrawn 468, 37 and 82% figures and is older than the PDF. Anyone who runs the script would silently overwrite the authoritative PDF with stale claims. Delete `resume/render.mjs` and `resume/resume.html` together. Nothing in `package.json`, CI, or `src` references either file.
- **Files:** `public/resume.pdf` (supplied by Edmund). `resume/render.mjs` and `resume/resume.html` were already deleted on 30 November at Edmund's request (staged, not committed). `public/resume.pdf` was untouched and still serves 200 `application/pdf` live.
- **Risk:** None to code or build.
- **Verify:**
  - `pdftotext public/resume.pdf - | grep -E "468|82%|GeekKwame"` returns nothing.
  - The existing résumé link test still passes.
- **Out of scope:** Rewriting the résumé.

### P6 — Remove or restore the KORA demo (W5)

- **Outcome:** No suspended demo is presented as live.
- **Decision: remove the link.** The demo has failed in two of three checks over five weeks (503 on 26 October, 200 on 10 November, 503 "Service Suspended" twice on 30 November). A suspended Render service usually means a billing or free-tier limit, so it can disappear again without anyone noticing. A dead "Live demo" costs more credibility than a missing one, and the case study already carries the evidence: 73 Django and 17 Node tests, confirmed in the repository today. The repo's own rule says to remove the link while the demo is unreachable.
- **Change:** Delete `links.live` from the `kora` entry. Source stays. Services' "Web applications" evidence still links to the KORA card. Keep `status: 'Complete'`: it describes the build, not the hosting. Re-add the link only after the service has stayed up for a week.
- **Files:** `src/data/projects.js`.
- **Risk:** None.
- **Verify:**
  - Add an assertion that `#kora` has no "Live demo" link.
  - Record a manual `curl` of every remaining `links.live` before each deploy.
- **Out of scope:** Fixing Render hosting.

### P7 — One name, the one Edmund uses (W6)

- **Outcome:** Every visible and machine-readable name says "Edmund Blessing", matching the intro, LinkedIn, and how Edmund wants to be addressed. The full name stays where formality matters.
- **Change:**
  - Set `PERSONAL_INFO.name` to "Edmund Blessing". This flows to the hero label, footer, nav screen-reader text, portrait alt, `/projects` and 404 titles, prerendered `/projects` meta, and JSON-LD `name`.
  - Leave `fullName` as "Blessing Edmund Kwame Dogbe". It already appears in the footer copyright and JSON-LD `alternateName`.
  - Make JSON-LD `alternateName` a list that also includes "Blessing Edmund", so the name people have searched for until now still matches.
  - Replace "Blessing Edmund" with "Edmund Blessing" in `SEO.title`, `SEO.description`, and `ogSiteName`; in `index.html` (title, author, og:site_name, og:title, both descriptions, both image alts, twitter:title); and in `manifest.json` (`name`, `short_name`).
  - Regenerate `public/og-image.png`: its headline "Blessing Edmund." is baked into the image. Same layout, new name only.
  - Change the initials mark from `BEKD` to `EB` (decided 30 November). Set `PERSONAL_INFO.initials`; the nav logo reads it. Check the logo's width at 320 px.
  - The hero intro sentence stays as it is.
- **Files:** `src/config/constants.js`, `src/components/StructuredData.jsx`, `index.html`, `public/manifest.json`, `public/og-image.png`, `tests/portfolio.spec.js` (the `Projects | Blessing Edmund` title assertion), `README.md` (title line), `docs/PORTFOLIO.md` if it uses the old name order.
- **Risk:**
  - Search results will show the old title until recrawl; the `alternateName` entry softens this.
  - Prerender, theme, and globe are not affected.
  - The OG image is cached by social platforms for days.
- **Verify:**
  - Update the existing no-JS title assertion to `Projects | Edmund Blessing`.
  - Add one assertion: neither route's HTML contains "Blessing Edmund" except within "Blessing Edmund Kwame Dogbe" and the JSON-LD `alternateName`.
  - Check the new OG image in a link-preview debugger after deploy.
- **Out of scope:** Changing the email address, the LinkedIn slug, or the résumé header (the PDF uses the full name, which is correct).

### P8 — A real 404 (W7)

- **Outcome:** Bad URLs show the site's own 404 page with a 404 status and `noindex`.
- **Change:**
  - Prerender `NotFoundPage` to `dist/404.html` (`initialPath: '/404'`) with `<meta name="robots" content="noindex">`.
  - Have `NotFoundPage` set `noindex` client-side.
  - Remove Netlify's `/* → /index.html 200` catch-all; only `/projects` needs a rewrite. Vercel serves `404.html` automatically.
- **Files:** `scripts/prerender.mjs`, `src/pages/NotFoundPage.jsx`, `src/hooks/useDocumentMeta.js` (robots support), `netlify.toml`.
- **Risk:**
  - The catch-all removal must not break `/projects?focus=…` or `/#section` links. Neither depends on it.
  - Prerender needs the P3 fix to avoid repeating W2.
- **Verify:**
  - No-JS test: `/404.html` has the "There's nothing at this address." heading and `noindex`.
  - After deploy, `curl -o /dev/null -w "%{http_code}"` on a bad path returns 404 with the site's HTML.
- **Out of scope:** Redirect maps for old URLs.

### P9 — Long-cache hashed assets (W8)

- **Outcome:** Returning visitors reuse bundles without a round trip.
- **Change:**
  - Add `Cache-Control: public, max-age=31536000, immutable` for `/assets/(.*)` in `vercel.json` and a matching `[[headers]]` block in `netlify.toml`.
  - Leave HTML and unhashed `public/` files (textures, résumé) on the host default.
- **Files:** `vercel.json`, `netlify.toml`.
- **Risk:** None for hashed names. Don't extend it to `/resume.pdf` or textures, which change in place.
- **Verify:** After deploy, `curl -I` an `/assets/*.js` URL and check the header. Nothing to add to Playwright.
- **Out of scope:** CSP changes.

### P10 — Right-size the heaviest images (W9)

- **Outcome:** The first project card and `/projects` figure 1 cost a fraction of today's 660 KB. Employer logos cost a few KB each.
- **Change:**
  - Add a WebP derivative of the cocoa map at about 1600 px wide for the card and inline figure. Keep the PNG as the full-resolution enlargement and as the source the README says to refresh alongside the PDF.
  - Resize `knust.jpg`, `lerato.jpg`, and `hubblemind.jpg` to about 2× their display size.
  - Delete the unused `earth-dark.jpg` (W12) once confirmed unused in deploys.
- **Files:** `src/assets/images/portfolio/`, `src/assets/images/companies/`, `src/data/projects.js`, `src/components/Figure.jsx` (only if a separate full-size `src` is added), `docs/PORTFOLIO.md` (note on derivatives), `public/earth-dark.jpg`.
- **Risk:** Diagram legibility in the enlargement dialog; keep the PNG there. The logo decode test covers regressions.
- **Verify:**
  - The existing logo `naturalWidth` checks pass.
  - Compare file sizes before and after in the PR description.
  - Visually check figure 1 at 1440 px and in the dialog.
- **Out of scope:** Changing what the images show.

### P11 — Cap ambient-only frames at 30 fps (G2)

- **Outcome:** The same slow rotation, at roughly half the GPU work (or less on 120 Hz screens) while the hero is idle.
- **Change:** In `render()`, apply the existing 30 fps gate whenever the only reason to draw is autonomous rotation. That means: not dragging, no country flight, no damping or settle window. Keep full refresh during interaction.
- **Files:** `src/components/globe/createGlobeScene.js`.
- **Risk:**
  - Must keep the single scheduler and `invalidate()` semantics.
  - Damping after drag must still run at full rate; `settleUntil` already marks this.
  - No change to reduced motion.
- **Verify:**
  - Extend "WebGL stops drawing offscreen…": count `clear()` calls over 2 s of idle rotation and assert ≤ about 64. That works even on software GL.
  - Existing rotation, drag, and pause tests unchanged.
- **Out of scope:** Changing the speed, or the low-power heuristics.

### P12 — Make the selected country and Accra readable in Countries mode (G3)

- **Outcome:** A selected country, Ghana in particular, stands out clearly. The home marker stays visible.
- **Change:**
  - Use a selection treatment that contrasts with every continent colour: for example, a near-white fill with a stronger outline, or lowering the opacity of unselected caps while one is selected.
  - In Countries mode, give the Accra point and pulse a contrasting colour and lift them clearly above the cap altitude.
- **Files:** `src/components/globe/createGlobeScene.js`, `src/components/globe/countries.js`.
- **Risk:**
  - Style must still be reapplied after three-globe's batched polygon build (`settleUntil` path).
  - Light and dark page themes do not affect the canvas.
- **Verify:**
  - Extend "country selection centres the chosen landmass": after selecting Ghana, sample the centre pixel and a pixel inside Côte d'Ivoire, and assert a minimum colour difference.
  - Screenshot review on a GPU.
- **Out of scope:** New country data, labels, or statistics.

### P13 — Honest semantics and touch instructions (G4)

- **Outcome:** Assistive tech announces the canvas as an interactive control. Phone visitors get instructions that match touch.
- **Change:**
  - Give the canvas an interactive role. Recommend `role="application"` with `aria-roledescription="interactive globe"` and the current label; decide only after a screen-reader check.
  - Swap the instruction text by `(pointer: coarse)` in CSS, so it works in static HTML too.
  - Proposal, not approved copy. Current: "Drag the globe or use the arrow keys. Press Home whenever you want to return to Accra." Touch alternative: "Drag sideways to turn the globe. Reset view brings you back to Accra."
- **Files:** `createGlobeScene.js`, `HeroGlobe.jsx`, `src/index.css`.
- **Risk:** `application` changes screen-reader modes and can trap users if misapplied. This plan **requires** a manual NVDA + Firefox and VoiceOver + Safari pass before it ships.
- **Verify:**
  - Axe stays clean (existing test).
  - New assertion on the canvas role.
  - Manual screen-reader notes recorded in the PR.
- **Out of scope:** A text alternative that lists countries.

### P14 — One failure message and a retry (G5)

- **Outcome:** A visitor whose globe fails sees one clear sentence and can try again without reloading the page.
- **Change:**
  - Show one fallback message, not two.
  - Add a "Try again" button for context loss and timeout. It remounts `HeroGlobe` with a new React `key` from `GlobeExperience`, so the existing `destroy()` path does all cleanup.
  - Hide the "Select a country…" hint while country data is in the error state.
- **Files:** `src/components/HeroGlobe.jsx`, `src/components/GlobeExperience.jsx`.
- **Risk:** Remounting must not leak. The existing heap and canvas-count test covers this; add a remount cycle to it.
- **Verify:** Extend "failed textures, country data retry, and context loss…": after `loseContext()`, click Try again and expect an enabled "Pause rotation" and exactly one canvas. Run the detached-canvas check after.
- **Out of scope:** `webglcontextrestored` in-place recovery, which is more complex than a remount.

### P15 — Small polish (W11, W12, G6, G7)

- **Outcome:** Tidy edges.
- **Change:**
  - Let the pressed look keep its style on hover (G7).
  - Stop the `scroll-padding` and `scroll-margin` double offset, keeping one of them (W11).
  - Keep "Data & GIS" on one line (W12).
  - Either make the Accra label legible at hero size or drop the label layer and rely on marker plus caption, after a GPU check (G6).
- **Files:** `src/index.css`, `src/components/Home.jsx`, `src/pages/ProjectsPage.jsx`, `createGlobeScene.js`.
- **Risk:** Low.
- **Verify:**
  - Deep-link target top ≤ 100 px at 390 px (add to the filters/dialogs test).
  - Screenshot review.
- **Out of scope:** Anything else visual.

---

## 6. Sequence

**First, in this order:**
1. P2 (lazy Three.js), the biggest win, and P3 (real images). P8 depends on P3.
2. P4 (no replayed hero).
3. P1 (GitHub links) and P6 (remove KORA demo), both decided and small. P5 (résumé) as soon as Edmund supplies the edited PDF.
4. P7 (name), now decided, together with P1: both edit `constants.js` and the same tests.

**Only once the first set has landed:**
- P8 (404), P9 (cache headers), and P10 (images).
- Then P12 (Countries readability), P14 (failure retry), and P11 (frame cap).
- P13 only alongside a real screen-reader session.
- P15 last.

**Leave alone:**
- Night-look shading. Software GL showed a pale grey patch over the Sahara and sparse lights around Accra, but this needs a GPU look before anyone touches the shader.
- The 60 px push below the hero when the Countries select appears. It is user-initiated and is not counted as layout shift.
- Texture sizes, bloom, a live sun, replacing three-globe, and TypeScript.

---

## 7. Open questions for you

**Answered on 30 November**

1. ~~GitHub handle~~ `edmund-dogbe` is permanent; move every link (P1).
2. ~~KORA~~ Left to engineering judgement: remove the "Live demo" link, keep the source link (P6).
3. ~~Name order~~ "Edmund Blessing", with the full name kept for formal places (P7).
4. ~~Résumé source~~ The PDF is authoritative (P5).

**Still open**

4a. ~~`resume/` folder~~ Deleted (staged, not committed).
4b. ~~Initials mark~~ `EB` (P7).
5. **Countries mode.** After P2 makes the cost lazy, is Countries mode still worth the three-globe dependency for you? Nothing here recommends removing it.
6. **Lead project.** Should #01 stay Ghana Cocoa Belt (learning project, synthetic data), or should a production-style project such as File Service or YɛnCare lead?
7. **Measurement.** Do you want privacy-respecting analytics or field Web Vitals? Without them there's no data on whether visitors use the résumé, the enquiry link, or the globe. Any service would need a `connect-src` change to the CSP.
