# Animated Portfolio (Next.js) — Project Documentation

## Overview
This repository contains a statically-exported Next.js portfolio site designed for GitHub Pages. The UI is built around a layered animated background (scroll-driven image sequence + particles + matrix rain), a theme system (dark/light), and section-based content (Hero, Skills, Projects, About, Contact).

## Tech Stack
- Framework: Next.js (App Router)
- Language: TypeScript + React
- Styling: Tailwind CSS v4 (via `@import "tailwindcss"`) + CSS Modules + CSS variables theme files
- Animation: Framer Motion, Typed.js, canvas-based effects
- Theme: `next-themes` (class-based theme switching)
- Content/CMS: Firebase (Cloud Firestore + Email/Password Authentication), edited through the `/admin` panel. See `docs/FIREBASE_SETUP.md`.
- Deployment: Static export (`output: 'export'`) + `gh-pages` publish

## Quick Start (Local)
From the repository root (`portfolio/`):

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## NPM Scripts
Defined in `package.json`:
- `npm run dev`: starts the local dev server.
- `npm run build`: builds the app. Because `next.config.ts` uses `output: 'export'`, the build produces a static site in `out/`.
- `npm run predeploy`: builds and ensures `out/.nojekyll` exists.
- `npm run deploy`: publishes the `out/` directory to the `gh-pages` branch using the `gh-pages` package.
- `npm run start`: starts a production server (mainly useful outside GitHub Pages).
- `npm run lint`: runs ESLint.

## Project Structure
High-level structure (generated/build folders included for clarity):

```text
portfolio/
  .git/                      # Git repository metadata
  .gitignore                 # Ignored files/folders for Git
  .next/                     # Next.js build output (generated)
  out/                       # Static export output (generated)
  node_modules/              # Dependencies (generated)
  public/                    # Static assets served as-is
  firestore.rules            # Firestore security rules (public read, admin write)
  .env.example               # Firebase env variable template
  src/
    app/                     # Next.js App Router entrypoints
      admin/                 # Admin panel (login + content editors)
    components/              # UI building blocks
    lib/                     # Firebase init, types, default content, content provider
    styles/                  # Global CSS + theme variables
  eslint.config.mjs          # ESLint configuration
  next-env.d.ts              # Next.js TypeScript references (generated)
  next.config.ts             # Next.js config (static export + GitHub Pages basePath)
  package.json               # Dependencies and scripts
  postcss.config.mjs         # PostCSS config (Tailwind v4)
  tsconfig.json              # TypeScript configuration
  README.md                  # Default scaffold readme (can be replaced)
```

Notes:
- `package-lock.json` pins dependency versions for consistent installs.
- `.nojekyll` exists to prevent GitHub Pages from running Jekyll processing (important for paths like `/_next/`).

## Application Architecture

### App Router Entry Points (`src/app/`)

#### `src/app/layout.tsx`
- Defines the global HTML shell for all routes (`suppressHydrationWarning` on `<html>` because `next-themes` sets the theme class before hydration).
- Imports global styles from `src/styles/globals.css`.
- Loads Google fonts using `next/font/google` (Geist, Geist Mono, Bitter).
- Wraps the app with `Providers` (theme/content context) and renders `NetworkStatus` globally.
- Loads Boxicons CSS from the self-hosted copy in `public/vendor/boxicons/` (no render-blocking third-party request); includes a `<noscript>` rule that hides the boot loader when JavaScript is disabled.

#### `src/app/providers.tsx`
- Client component that always wraps the app (no post-mount remount) in:
  - `ThemeProvider` from `next-themes` (`attribute="class"`, `defaultTheme="dark"`, `enableSystem={false}`).
  - Framer Motion's `MotionConfig reducedMotion="user"`.
  - `ContentProvider` (Firestore live content).
- Individual components that depend on the resolved theme (`Home`, `ThemeToggle`) keep their own mount guards to avoid hydration mismatches.

#### `src/app/page.tsx`
- Main portfolio page (client component) with the terminal boot intro (`BootLoader`) and page load-in choreography.
- Composes the page from:
  - `Navbar`
  - Section components: `Skills`, `Projects`, `AboutCard`, `Contact`
  - Background layers: `ScrollSequence`, `Particles`, `MatrixRain`
  - Typed hero subtitle using `typed.js`

Base path handling:
- Uses `process.env.NODE_ENV` to set `base` to `'/portfolio'` in production and `''` in development.
- This matches the GitHub Pages URL pattern: `https://<username>.github.io/portfolio/`.
- Static assets are referenced like `${base}/profile_photo/profile_photo.png`.

Scroll-driven background:
- Builds arrays of 51 image URLs for dark and light laptop frame sequences.
- `ScrollSequence` renders the right frame based on scroll position.

#### `src/app/admin/` (Admin Panel)
- `page.tsx`: Auth gate using Firebase `onAuthStateChanged`. Shows a setup notice if Firebase env vars are missing, `Login` when signed out, or `Dashboard` when signed in. Optional `NEXT_PUBLIC_ADMIN_EMAIL` check signs out other accounts.
- `Login.tsx`: Email/password sign-in form with friendly error messages.
- `Dashboard.tsx`: Loads `siteContent/main`, `skills`, `certificates`, and `projects` from Firestore. On first run (no `siteContent/main`) shows an “Initialize content” onboarding action that calls `seedDefaults`. Hosts the main tabs (Site Content, Skills, Certificates, Top Projects, Other Projects) and keeps editors mounted so drafts survive tab switches.
- `SiteContentEditor.tsx`: Edits all site-wide text (hero, about, contact, navbar, headings, footer) with sub-tabs and a single Save button writing `siteContent/main`.
- `SkillsEditor.tsx`: Add/edit/delete/reorder/show-hide skills, including their `level` (proficiency 0–100).
- `CertificatesEditor.tsx`: Add/edit/delete/reorder/show-hide certificates (title, issuer, issue date, skills earned as a comma-separated list, Credly badge URL and badge image).
- `ProjectsEditor.tsx`: Add/edit/delete/reorder/show-hide projects for a given category (`top` or `other`); can move a project between categories.
- `utils.ts`: shared Firestore error-message helper.
- `ImageUrlField.tsx`: reusable image input with live preview, URL paste, and **Upload** button that uploads a local image to Cloudinary and fills the URL.
- `admin.module.css`: Admin-only styling based on the site theme CSS variables.
- `layout.tsx`: Admin metadata with `noindex`.
- How auth/security work: content is public-read; Firestore rules only allow writes from the admin UID configured in `firestore.rules`. Full setup steps are in `docs/FIREBASE_SETUP.md`.

#### `src/lib/` (Firebase & Content Layer)
- `firebase.ts`: Lazily initializes the Firebase app, Auth, and Firestore in the browser from `NEXT_PUBLIC_FIREBASE_*` env vars. Exposes `isFirebaseConfigured` and `getFirebase()`.
- `types.ts`: TypeScript types for `SiteContent`, `Skill`, `Certificate`, `Project`, social/nav links.
- `defaults.ts`: Built-in default content (mirrors the original hardcoded portfolio) used as fallback and as seed data.
- `normalize.ts`: Safe normalizers merging Firestore data over defaults and mapping skill/project documents.
- `content.tsx`: `ContentProvider` + `useContent()` hook. Subscribes once with `onSnapshot` to `siteContent/main`, `skills`, `certificates`, and `projects`; falls back to defaults if Firebase is missing/offline or content has not been seeded yet.
- `seed.ts`: `seedDefaults(db)` batch write of defaults (site content, skills, certificates, projects) to Firestore using deterministic IDs.
- `cloudinary.ts`: `uploadImageToCloudinary(file)` — uploads a device image through an unsigned Cloudinary preset and returns its public https URL (configured via `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`).

#### `src/app/not-found.tsx`
- Custom 404 page with a “system error” aesthetic.
- Uses `.glitch-text` styles defined in `src/styles/globals.css`.

### Components (`src/components/`)

#### Layout

`src/components/layout/Navbar.tsx`
- Fixed top navigation with a scroll-progress bar at the very top.
- Shrinks its padding once the page is scrolled; highlights the active section link with an animated underline (IntersectionObserver).
- Desktop links + CTA + theme toggle; CTA uses a magnetic wrapper, shine sweep, and click ripple.
- Mobile hamburger menu with an animated slide-down dropdown.

#### Sections

`src/components/sections/Skills.tsx`
- Renders the visible skills from Firestore via `useContent()` (falls back to `defaultSkills`) as a rotating globe where only land is drawn, using alternating `1` and `0` characters on a canvas. The land shape comes from `src/lib/worldMask.ts`, a 1° land mask generated from Natural Earth 110m coastlines.
- Each skill is a glass pill (icon, name, percentage, mini progress bar) that drifts slowly across the globe in any direction (sideways and up or down; vertical speed is 1.6× the sideways speed, see `VERTICAL_RATIO`), bounces off the edges, and bounces off other pills. Only 5 skills (`VISIBLE_COUNT`) are on the globe at a time. After a pill has collided with other pills 3 times (`REPLACE_AFTER_HITS`), it is swapped for a skill that hasn't been shown yet in the current round; when every skill has been shown, a new round starts. Certificate-earned skills (from each certificate's `skills` list) are added too, shown as “Certified” pills with no bar.
- Skills carry a `level` (0–100); hidden skills are skipped. Reduced motion draws a static globe.
- Styling is handled by `src/components/sections/Skills.module.css`.

`src/components/sections/Certificates.tsx`
- Renders the “Certificates” section from Firestore via `useContent()` (falls back to `defaultCertificates`).
- Each glass card shows the badge image, title, issuer, issue date, the skills earned (chips from the `skills` list; if a certificate has more than 4, four are shown and one chip swaps for the next skill every 2.5 seconds), and a “Verify on Credly” link to the badge URL.
- Cards reveal with a staggered scroll animation and lift on hover; hidden certificates are skipped.
- Styling is handled by `src/components/sections/Certificates.module.css`.

`src/components/sections/Projects.tsx`
- Implements a 3D spinning carousel of visible “top” projects (ordered by `order`) plus a responsive grid of visible “other projects”.
- Uses requestAnimationFrame for continuous animation and momentum after dragging.
- Computes the carousel radius dynamically from the actual number of top projects and viewport breakpoint: `r = (cardWidth / 2 + gap) / sin(π / N)`, clamped safely for 1–2 projects; cards are positioned with `rotateY(angle) translateZ(radius)`.
- Headings for both project sections come from `siteContent/main` (`headings`).
- The “TOP PROJECTS” title uses `src/components/ui/WaveHeading.tsx`, a CSS 3D type stage adapted from a standalone demo: each letter is a stack of depth layers (`--layer` count and `--depth` in px) with a chrome-gradient face, unfolds in on first view, bobs gently, and the word tilts toward the pointer. Reduced motion renders it flat and still. All of it is editable in `/admin` → Site Content → “TOP PROJECTS title (3D)”: layers per letter, depth, the face start/end/highlight colours, the depth colour, and the unfold, bob and tilt switches (stored in `siteContent/main` as `titleEffect`). It sits in the same glass panel as `PressureScrambleHeading` and is static under reduced motion.
- Images are resolved from editable `imageUrl` URLs. Clicking **View Project** on any card (carousel or grid) opens `ProjectModal.tsx` with the image, full `details` write-up, stack, and **Live Site** / **GitHub Repo** buttons. Grid cards use a shared-element zoom into the modal; the modal fades/pops in and exits via `AnimatePresence`.
- Carousel pauses its idle spin on hover, while the details popup is open, when the tab is hidden, and when the carousel is scrolled offscreen (IntersectionObserver); the loop is time-based and throttled to ~30 FPS. Carousel buttons fade in on hover (always visible on touch).
- Image containers show a shimmer while loading (`:has` stops it once loaded); grid cards reveal with a stagger and have a pointer spotlight; images zoom on hover.
- Section heading uses a terminal hint (`$ projects --top`), gradient shimmer, and an animated underline.
- Drag/spin feel is tuned by `AUTO_SPIN`, `FRICTION`, and `DRAG_SENSITIVITY` near the top of `Projects.tsx`.
- Styling is handled by `src/components/sections/Projects.module.css`.

Important asset note:
- `Projects.tsx` references several images under `public/img/projects/` (for example `ai_sec.jpg`, `net_vis.jpg`, etc.).
- In the current repo, only a subset exists (for example `public/img/projects/pass_vault.jpg` and `public/img/projects/landing.jpg`). Missing files will render as broken images after deployment.
- GitHub Pages is case-sensitive. Ensure file names and extensions match exactly (for example `.jpg` vs `.JPG`).

`src/components/sections/AboutCard.tsx`
- A 3D flip-card with hover tilt and a cursor-following spotlight on the front face; contact links on the back.
- Uses Typed.js for the rotating “About me” text; runs only while the card is in the viewport and the page is not actively scrolling (IntersectionObserver + `scrollActivity`), uses `textContent` rendering, and shows the first line directly under reduced motion.
- The typing box uses `contain: layout paint`; status dot, background glows and glows use cheap paint properties instead of blur filters.
- Heading underline draws in when scrolled into view.
- Uses utility classes defined in `src/styles/globals.css` for 3D transforms.

`src/components/sections/Contact.tsx`
- Contact form UI; columns reveal on scroll, subtitle bar grows in, and the vertical title drifts with a transform-only animation + static text-shadow (paused while scrolling by the global `data-scrolling` rule).
- Inputs highlight their labels on focus; the submit button has a magnetic hover, shine sweep, ripple, spinner while sending, checkmark success state, and the status message slides in (with a shake on error).
- Form card has a pointer-following spotlight.
- Submits form content via `fetch()` to a Discord webhook.

Security note (important for GitHub uploads):
- The Discord webhook URL is a secret and is currently hard-coded in `src/components/sections/Contact.tsx`.
- If you push this repository to GitHub, the webhook will be exposed publicly and can be abused.
- GitHub Pages is static, so you cannot securely hide a webhook/secret in frontend code. Use one of these approaches instead:
  - Replace the form with `mailto:` or direct links.
  - Use a form provider (Formspree, Getform, etc.)
  - Use a backend/serverless function (Vercel/Netlify/Cloudflare) and call that endpoint from the form.
  - Rotate/revoke the current webhook immediately if it has been exposed.

#### UI / Effects

`src/components/ui/ThemeToggle.tsx`
- Toggles between `dark` and `light` using `next-themes`.
- Uses a circular View Transitions reveal expanding from the button (falls back to an instant switch when unsupported or when reduced motion is requested).
- Uses a mounted check to avoid hydration issues.

`src/components/ui/BootLoader.tsx`
- Full-screen terminal boot intro shown on first load of the home page: types `open terminal` / `search "code monarch"`, streams binary rows (`10101010 …`) into an animated server rack, fills an uplink progress bar, then fades out while the hero animates in.
- The CSS choreography starts at the loader’s first paint; the JS timer (~2.8 s from first-contentful-paint, 700 ms fade) is aligned using `performance.now()`. `Esc` or the **Skip intro** button skips it, and `prefers-reduced-motion` skips it entirely.
- Locks body scrolling while visible via `body:has([data-boot-loader])` plus a JS fallback, then restores the previous overflow value. The hero Typed.js subtitle and entrance animations wait for the loader’s `onComplete`. Styling lives in `BootLoader.module.css`.

`src/components/ui/Reveal.tsx`
- Reusable Framer Motion wrapper that fades/slides children in on first scroll into view.

`src/components/ui/Magnetic.tsx`
- Wrapper that pulls its children slightly toward the pointer using spring motion values (disabled on touch / reduced motion).

`src/components/sections/ProjectModal.tsx`
- Animated project details dialog; shares `layoutId` image with the clicked grid card for a zoom transition.

`src/lib/` interaction helpers
- `motion.ts`: shared easing/spring constants.
- `useSpotlight.ts`: pointer hook exposing `--mx` / `--my` CSS variables for spotlight gradients.
- `ripple.ts`: `triggerRipple(event)` helper used by buttons/links with `.btn-shine`.
- `scrollActivity.ts`: shared scroll tracker used by `Providers`, the hero, and `AboutCard`. While the page scrolls it sets `data-scrolling="true"` on `<html>` and notifies subscribers, cleared 150 ms after the last scroll event; CSS uses this to pause animations/backdrop blur and Typed.js pauses until scrolling settles.

`src/components/ui/NetworkStatus.tsx`
- Listens to `online`/`offline` events.
- When offline, shows a full-screen overlay with an animated progress bar.

`src/components/ui/Particles.tsx`
- Canvas particle system with connecting lines, rendered at 24 FPS and paused while scrolling or when the tab is hidden.
- Reads `--main-color` from CSS variables (via a `MutationObserver`, not per frame) so it matches the current theme.

`src/components/ui/MatrixRain.tsx`
- Canvas-based “matrix” character effect rendered at half resolution / 20 FPS and paused while scrolling or when the tab is hidden.

`src/components/ui/ScrollSequence.tsx`
- Preloads and asynchronously decodes an array of images and draws the correct frame to a full-screen canvas.
- Uses Framer Motion’s `useScroll()` and a transform to map scroll progress to an image index.
- Renders at a capped internal resolution (max 1024 px wide), caps redraws at ~24 FPS, and only redraws when the rounded frame index or viewport size changes; skips work while the tab is hidden.

## Styling System

### Global CSS
`src/styles/globals.css`:
- Imports Tailwind v4 and both theme files.
- Defines global typography and scroll behavior.
- Defines custom utility classes and keyframe animations used by components:
  - Profile border morph (`.animate-morph`) and glow pulse (`.animate-glow-pulse`)
  - Gradient text (`.text-gradient`) and animated shimmer (`.text-shimmer`)
  - 404 glitch text (`.glitch-text`)
  - 3D card helpers (`.perspective-1400`, `.transform-style-3d`, etc.)
  - Offline progress bar animation (`.animate-progress-indeterminate`)
  - Button shine (`.btn-shine`), click ripple (`.ripple`), spotlight surface (`.spotlight-surface`)
  - Contact vertical title drift (`.animate-title-drift`)
  - View transitions for the theme reveal (`::view-transition-*`)
  - Scroll lock while the boot loader is mounted (`body:has([data-boot-loader])`)
  - Scroll-activity guards (`html[data-scrolling='true']`): pause all CSS animations, and temporarily replace the navbar’s backdrop blur with a more opaque background while scrolling
  - Global `prefers-reduced-motion` override that disables CSS animations/transitions
- `Providers` wraps the app in Framer Motion's `MotionConfig reducedMotion="user"` and keeps the shared scroll-activity tracker alive, so JS motion also respects reduced-motion settings.

### Performance notes
- A shared scroll-activity tracker (`src/lib/scrollActivity.ts`) flags active scrolling (150 ms idle debounce):
  - all CSS animations pause via `animation-play-state: paused` while scrolling;
  - Typed.js in the hero and About card pauses while scrolling (and when off-screen), resuming when scrolling settles;
  - the fixed navbar skips its `backdrop-filter` during scroll and uses a denser translucent background instead.
- Repeated glass cards/tiles use translucent `--glass-bg` without per-card `backdrop-filter`; only the navbar (at rest), modal, and overlays keep blur.
- About/Contact cards use cheaper `text-shadow` glows and reduced shadow blur; section heading reveals avoid animating `filter: blur()`.
- Ambient canvases (Particles/MatrixRain) pause during active scrolling and when the tab is hidden, and `ScrollSequence` redraws at a capped 1024 px internal width / 24 FPS.
- The carousel loop only runs while in the viewport and skips redundant DOM writes; contact-title drift and status pulses are paused while scrolling.
- Boxicons and the Share Tech Mono font are self-hosted/loaded via `next/font` instead of render-blocking external CSS imports.

### Themes
- `src/styles/themes/light.css`: defines CSS variables on `:root` for light mode.
- `src/styles/themes/dark.css`: defines CSS variables under `.dark` for dark mode.

These variables drive:
- `--background`, `--second-bg-color`
- `--foreground`
- `--main-color`, `--gradient-second`
- glass effects: `--glass-bg`, `--glass-border`, `--glass-blur`

## Static Assets (`public/`)
Everything in `public/` is served as-is.
- `public/profile_photo/`: profile images used in the hero.
- `public/dark_animated_laptop/` and `public/light_animated_laptop/`: frame-by-frame background images used by `ScrollSequence`.
- `public/img/projects/`: project card images used by `Projects`.

If you add new assets, keep paths and file name casing consistent with the imports/URLs in code.

## Configuration Files

### `next.config.ts`
Key settings:
- `output: 'export'`: generates a fully static site in `out/`.
- `trailingSlash: true`: exports routes as folders (`admin/index.html`) so direct URLs like `/portfolio/admin/` resolve reliably on GitHub Pages.
- `basePath` and `assetPrefix`: set to `'/portfolio'` only in production.
- `images.unoptimized: true`: required for static export when using Next image optimization (this project uses plain `<img>` tags, but the setting is safe).

If your GitHub repository name is not `portfolio`, update the production prefix to match:

```ts
basePath: isProd ? '/<your-repo-name>' : '',
assetPrefix: isProd ? '/<your-repo-name>/' : '',
```

### `eslint.config.mjs`
- Uses Next.js “core web vitals” + TypeScript rules.
- Ignores generated folders like `.next/` and `out/`.

### `tsconfig.json`
- Strict TypeScript settings.
- Path alias `@/*` maps to `src/*`.

## Deploying to GitHub Pages (Full Guide)

This project is already configured for GitHub Pages deployment via the `gh-pages` branch.

### One-Time GitHub Setup
1. Ensure the repository exists on GitHub (example remote in this repo: `origin`).
   - If you do not have a GitHub repo yet:
     - Create a new repository on GitHub named to match your desired Pages URL (for project pages, this is typically the repo name).
     - In `next.config.ts`, set `basePath`/`assetPrefix` to that repo name for production.
     - Initialize and push from your local folder:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

2. On GitHub, go to:
   - Repository `Settings` → `Pages`.
3. Under “Build and deployment”, set:
   - Source: `Deploy from a branch`
   - Branch: `gh-pages`
   - Folder: `/ (root)`
4. Save. GitHub will publish at:
   - `https://<username>.github.io/<repo>/`

### Deploy Command
From `portfolio/`:

```bash
npm run predeploy
npm run deploy
```

What happens:
- `predeploy` runs a full static build and creates `out/.nojekyll`.
- `deploy` pushes `out/` to the `gh-pages` branch.

### Pushing Your Source Code
If `git status` says you are ahead of `origin/main`, push your latest commit(s):

```bash
git push
```

### Project Pages vs User/Org Pages
- Project Pages URL format: `https://<username>.github.io/<repo>/` (this project is configured for this).
- User/Org Pages URL format: `https://<username>.github.io/` (repo must be named `<username>.github.io`, and typically `basePath` should be empty).

### Troubleshooting
- Blank page or missing assets on GitHub Pages:
  - Check `next.config.ts` `basePath` matches your repository name.
  - Verify asset URLs in `src/app/page.tsx` and `src/components/sections/Projects.tsx`.
- Images work locally but fail on GitHub Pages:
  - Fix file name casing (`.JPG` vs `.jpg`) and ensure the files exist in `public/`.
- Contact form works locally but is unreliable/unsafe on Pages:
  - Remove secrets (webhooks) from frontend code and use a proper backend or a form provider.

## Common Customizations
Most content is now editable online at `/admin` (stored in Firestore). Code-level changes are only needed for layout/behaviour or default fallback content:
- Default/fallback content (before seeding or when offline): `src/lib/defaults.ts`
- Firebase config/env: `.env.local` (template in `.env.example`)
- Security rules: `firestore.rules`
- Admin panel UI: `src/app/admin/`
- Navbar layout (labels/links come from Firestore): `src/components/layout/Navbar.tsx`
- Skills tile layout/styles: `src/components/sections/Skills.module.css`
- Project carousel layout/styles: `src/components/sections/Projects.module.css` (if card sizes change, update `getCardMetrics` in `Projects.tsx`)
- About card layout/3D flip logic: `src/components/sections/AboutCard.tsx`
- Contact form UI (text comes from Firestore): `src/components/sections/Contact.tsx`
- Theme colors: `src/styles/themes/light.css`, `src/styles/themes/dark.css`
