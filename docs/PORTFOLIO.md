# Portfolio maintenance guide

How the site is put together, how the theme works, and how to add or change a project.

## Structure

Two pages, prerendered at build time and enhanced by a small client-side router (no router dependency):

| Path | Component | Contents |
|---|---|---|
| `/` | `src/pages/HomePage.jsx` | Hero, selected projects, services, experience, about, contact |
| `/projects` | `src/pages/ProjectsPage.jsx` | Every project: case studies, more projects, experiments |
| anything else | `src/pages/NotFoundPage.jsx` | 404 with links back |

```
src/
├── App.jsx                  # providers, navbar, page switch, footer
├── pages/                   # one file per route
├── components/              # sections and shared UI
│   ├── FeaturedProjects.jsx # homepage lead project and project cards
│   ├── drawings/           # project diagrams redrawn in the site palette
│   ├── Services.jsx         # five services with their tools and evidence
│   ├── ProjectThumb.jsx     # drawing or screenshot for a project, with a text fallback
│   ├── ProjectLinks.jsx     # live demo / source links
│   ├── Link.jsx             # internal link that routes without a reload
│   └── ThemeToggle.jsx      # light/dark switch
├── data/projects.js         # all project content
├── config/constants.js      # personal info, navigation, SEO copy
├── routing/navigation.js    # routes, navigate(), hash scrolling
├── theme/                   # theme provider and helpers
└── hooks/                   # usePathname, useTheme, useDocumentMeta, useReveal
public/theme-init.js         # applies the theme before first paint
```

### Adding a page

1. Add the path to `ROUTES` in `src/routing/navigation.js` and the component to `PAGES` in `src/App.jsx`.
2. Call `useDocumentMeta` in the page so it gets its own title, description, and canonical URL.
3. Add the route to `scripts/prerender.mjs` and point the host rewrite to its generated HTML file. `/projects` uses `dist/projects/index.html`; both Vercel and Netlify are configured for this.

Use `<Link to="/path">` for internal links. Links to homepage sections from other pages use `/#section-id`.

## Theme

- Colours are CSS variables in `src/index.css` (`:root` for light, `.dark` for dark), stored as space-separated RGB so Tailwind opacity modifiers work (`bg-ink/80`). Tailwind maps them in `tailwind.config.js`: `paper`, `ink`, `rule`, `accent`, `signal`. Use these names instead of raw colours so both themes stay consistent. Every section, Contact included, sits on the page colour.
- Every homepage section uses `Section.jsx`: heading, introduction, and content on one left edge. Labels are sentence case, and items are numbered only when order matters.
- `public/theme-init.js` runs in `<head>` before the page renders. It reads the saved choice from `localStorage` (`theme`), defaults to dark mode, and sets the `dark` class on `<html>`. It is an external file because the Content-Security-Policy in `vercel.json` blocks inline scripts.
- `src/theme/ThemeProvider.jsx` owns the theme in React. First visits use dark mode; after the visitor uses the switch, the saved choice wins. Other open tabs update through the `storage` event.
- While switching, the `theme-switching` class turns transitions off for one frame so every colour changes at once. Elements that should still animate (the switch knob) carry `data-theme-motion`.
- If you change the storage key or the background colours, update both `public/theme-init.js` and `src/theme/themeContext.js`.

## Projects

All project content lives in `src/data/projects.js`. Each project has a `tier`:

| Tier | Where it appears | Fields used |
|---|---|---|
| `featured` | Homepage card and full case study on `/projects` | everything below |
| `additional` | Card on `/projects` | `summary`, `approach`, `stack`, `links` |
| `supporting` | One-line entry on `/projects` | `summary`, `stack`, `links` |

Order within a tier is the order in the array. Keep three or four projects featured, each showing a different capability; the first one leads the homepage at full width and the rest share a three-column row, so four fits best.

## Services and experience

- `src/components/Services.jsx` lists five services, each with its tools and links to projects that show it. It replaced a separate Skills section that repeated the same links; `#skills` still lands here. Every service must keep at least one real evidence link; do not add a service or tool solely for keyword coverage.
- `src/components/Experience.jsx` is the single employment timeline. `size: 'lead'` is the current job (most room), `'medium'` is for recent, relevant roles, and entries without a size are one compact row. When the job changes, move `lead` to the new entry. Keep entries ordered by most recent completion date, preserve overlapping roles, and use only responsibilities supported by the résumé or user-supplied evidence.
- Employer logos belong in `src/assets/images/companies/`, are imported as modules, and sit in full colour on a white tile. Crop empty margins from a logo file so it fills the tile. `logoText` is the resilient fallback when an image fails.

### Adding or updating a project

1. Copy an existing entry of the same tier and give it a unique `slug`. The slug is its anchor on `/projects` (`/projects#slug`), so changing it breaks existing links, including the “See it in” links in `src/components/Services.jsx`.
2. Set `focus` to one or more ids from `FOCUS_AREAS`; these drive the filter chips on `/projects`. A focus area with no projects hides its chip.
3. Write `summary` as one sentence on what it does and for whom. For featured projects also write `capability` (what it proves), `highlight` (one engineering fact), and `problem`, `approach`, `decision`.
4. Only state facts you can point to in the repository: test counts from the test files, resource counts from the Terraform, live URLs you have opened recently. Leave optional fields out rather than guessing.
5. Images go in `src/assets/images/portfolio/` as WebP, imported at the top of the file. Keep `src` display-sized (about 1600px wide); if a detailed map or diagram needs more, set `full` to the larger file and the enlarge dialog opens it. Set `kind: 'diagram'` for architecture diagrams (shown on white, uncropped) or `'screenshot'` (cropped to the card). Give `width`, `height`, `alt`, and `caption`. Without an image, cards show a text panel instead.
   For featured projects, `drawing` names a component in `src/components/drawings/` (see [Project drawings](#project-drawings)) and `showcase` is the realistic image (see [Showcase images](#showcase-images)). The original stays on `/projects` as a small figure that enlarges.
6. Add `links.live` only while the demo is reachable. Remove it when a deployment is taken down.
7. For a static map, use `links.map` for a PDF instead of labelling it a live demo. Ghana Cocoa Belt uses `/ghana-cocoa-belt.pdf`, with a PNG preview imported from the published project (`full`) and a 1600px WebP derived from it (`src`). Refresh all three together and preserve the source attribution in the caption and README credits.

## Showcase images

`src/assets/images/showcase/` holds one realistic image per featured (1280px) and additional (960px) project, as WebP. The scenes (devices, desk) are 3D renders made in Blender; everything on a screen or on paper is a real capture:

| Image | What is on it |
|---|---|
| `file-service.webp` | The API running locally with two demo tenants; Tenant A requests Tenant B’s file in the generated docs and gets 404 |
| `yencare.webp` | The app’s own home and queue pages at phone size, with an empty queue |
| `event-connect.webp` | The frontend with the two default events from `list_events.py`, and its registration form |
| `ghana-cocoa-belt.webp` | The A4 map exported by the project |
| `keyless.webp` | Output of `keyless scan --no-aws` run on the terraformed-project repository |
| `kora.webp` | The home page, running locally |
| `asase-gis.webp` | `/api/parcels/` after `load_demo` |
| `renal-route.webp` | The dispatch board after submitting the app’s three presets and pressing Auto-Assign |
| `smart-task.webp` | `screenshots/dynamodb-item.png` from the project repository |
| `terraformed.webp` | `site/index.html` from the project repository |

Never put invented screens, numbers, or people in these images. The alt text says what the screen shows.

## Project drawings

Drawings in `src/components/drawings/` are inline SVG using the theme variables, so they work in both themes. The shared classes are in `src/index.css`: `road` is an allowed request (accent), `refused` and `stop` are a blocked one, `own`, `other`, and `boundary` are the dashed limits a request must be allowed to cross. Do not rely on colour alone: label every outcome.

- Keep text at 12px or larger at the drawn size. Use a `drawing-narrow` and a `drawing-wide` layout when one shape cannot do both; a container query switches at 600px.
- Give the SVG `role="img"` and an `aria-label` that states what happens, not what it looks like.
- Draw only behaviour the project repository shows. The File Service drawing follows `test_multi_tenant_isolation_prevents_cross_access`; Event-Connect follows the `ApiWebACL` in the SAM template.
- `useDrawOnce` plays the roads once on scroll. The drawing is complete without it, which covers static HTML and reduced motion.
- `cocoaBeltGeometry.js` is simplified from the GeoPackage in the ghana-cocoa-belt-qgis repository. Keep the OCHA / HDX credit visible.

## Checks before deploying

```bash
npm run lint
npm run build
npm run preview   # then check /, /projects, and /projects#<slug>
npx playwright install chromium
npm run test:e2e
```

Check both themes, a reload on `/projects`, and a phone-width viewport.

## Domain and hosting

The site is hosted on Vercel, which deploys every push to `main`. The canonical address is `https://dogbe.dev`; `www.dogbe.dev` redirects to it (308). The domain is registered at Namecheap and uses Namecheap BasicDNS:

| Type | Host | Value |
|---|---|---|
| A | `@` | `216.198.79.1` |
| CNAME | `www` | `7aa5d3d36bc9414c.vercel-dns-017.com` |

Vercel's **Domains** page is the source of truth for these values. It also issues and renews the HTTPS certificate, which `.dev` domains require.

### Changing the domain

1. Add the domain in Vercel, create the DNS records it shows, and wait until it is valid before deploying the code change.
2. Update the address in `src/config/constants.js` (`SITE_URL`), `index.html`, `public/robots.txt`, `public/sitemap.xml`, and the canonical URL checks in `tests/portfolio.spec.js`.
3. Update `public/og-image.png`: the domain is drawn into the image.
4. Redirect the old domain to the new one in Vercel.

### Node.js version

The project uses Node.js 26. Keep `engines.node` in `package.json`, `.nvmrc`, `.github/workflows/ci.yml`, `netlify.toml`, and the Vercel project setting on the same major version. `engines.node` overrides the Vercel setting, so an open-ended range such as `>=20` makes Vercel pick the newest release and show a warning.

## Earth scene

`GlobeExperience.jsx` defers the heavy import until the scene is within 100px of the viewport and contains a local error boundary. `HeroGlobe.jsx` owns UI state. `globe/createGlobeScene.js` owns Three.js, asset loading, controls, visibility, and cleanup. `globe/earthMaterial.js` adds the day/night shading; `globe/countries.js` holds the existing country material and picking helpers.

Keep the frame loop in the scene owner. Do not add React state updates to it or resume three-globe's internal animation loops. Every new geometry, texture, listener, and timer needs corresponding cleanup. Country-mode rotation is intentionally held while people explore it. The sun direction is artistic, not a live solar simulation.

The fallback image is a transparent capture of the scene facing Accra. Update it if the initial camera or day texture changes. Keep its dimensions and the reserved globe layout stable during loading.

## Static HTML

`npm run build` runs Vite followed by `scripts/prerender.mjs`, which renders the actual React pages and project data to `/index.html` and `/projects/index.html`. The client uses `createRoot` to replace this markup and activate interactions; it does not hydrate. Keep state initializers safe when `window` is absent. Effects remain client-only. Route-specific titles, descriptions, canonical URLs, and JSON-LD are in the generated HTML. Rebuild whenever portfolio content changes.
