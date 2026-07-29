# Development Context

This is the onboarding map for the `portfolio` repository. It records how the application is put together, what the current interface is meant to feel like, which behavior already exists, and where changes are most likely to cause regressions.

The live checkout remains the source of truth. Read the relevant files before making a change, especially when this document and the code appear to disagree.

The project is Levin Oyugi's public portfolio. It is a single-page Next.js application with an introductory hero, a shared atmospheric WebGL shooting-star background across the dark sections, an interactive skills carousel, links to live projects, and a direct email contact path. It has no backend routes, authentication, persistence, submitted forms, CMS, analytics, or automated tests.

## Project Overview

**Project name:** `portfolio`

**Application identity:** Levin Oyugi | Software Developer

**Purpose:** Give recruiters, potential clients, and collaborators a concise view of Levin's development work, technical range, and contact details.

**Target users:**

- Recruiters and hiring teams evaluating Levin's experience and technology stack.
- Potential clients or collaborators looking for a software developer.
- Technical peers exploring the live projects and tools represented in the portfolio.
- Visitors who need a direct email contact path.

**What the page needs to accomplish:**

- Introduce Levin clearly as a software developer.
- Communicate experience across frontend, backend, databases, version control, and cloud computing.
- Make selected live applications easy to discover and open.
- Provide a direct contact path without adding unnecessary application complexity.
- Keep the dark technical design readable and usable across screen sizes.

**What is implemented:**

- A single home route built with the Next.js App Router.
- A full-height hero section with introduction copy, project/contact calls to action, and open visual space for the live shooting-star scene.
- An automatically advancing skills carousel with responsive visible-card counts.
- Manual previous/next carousel controls.
- Hover-to-pause and manual-pause carousel behavior.
- A projects section with external links, descriptions, and technology tags.
- A white contact section with a direct `mailto:` link.
- One shared Three.js/WebGL shooting-star tunnel behind Hero, Skills, and Projects.
- A CSS-only deep-space fallback for reduced motion, WebGL failure, and context loss.
- Responsive layouts implemented with Tailwind CSS utilities.
- Global metadata, local Merriweather font files, optimized images, and reduced-motion CSS handling.

**Spec-driven development**

All non-trivial features, enhancements, refactors, or architectural changes must follow a spec-driven development workflow.

Before writing implementation code:

1. Read the relevant project documentation and existing code of target area to understand the current architecture.
2. Create a specification document describing the proposed change.
3. Never overwrite an existing specification. If a specification already exists, create a new one using the format:
   - `spec_<feature-name>.md`
   - Examples:
     - `spec_chat_archiving.md`
     - `spec_password_reset_v2.md`
     - `spec_case_notifications.md`
4. The specification should be reviewed against the existing architecture before implementation begins.
5. Only begin implementation after the specification is complete.

Each specification should include, where applicable:

- Feature
- Goals
- Functional Requirements
- Data Model Changes
- API Contracts
- UI/UX Changes
- Implementation Plan
- Acceptance criteria

### Specification Required

A specification is required for:

- New features
- Feature enhancements
- Architectural changes
- Database changes
- API changes
- Authentication or authorization changes
- UI workflows
- Performance optimizations
- Refactors affecting multiple modules

A specification is NOT required for:

- Typo fixes
- Formatting changes
- Small bug fixes
- Comments
- Dependency version bumps
- Simple one-file fixes with no behavioral change


## Technology Stack

### Runtime and Framework

**Next.js `16.2.4`**

Next.js is the application framework. The project uses the App Router directly under `client/app/`. It handles the root route, metadata, static asset serving from `client/public/`, image optimization through `next/image`, and production builds through `next build`.

The only implemented application route is `/`, defined by `client/app/page.tsx`. There are no API route handlers, server actions, loading files, error boundaries, nested public routes, or dynamic routes.

**React `19.2.4` and React DOM `19.2.4`**

React is the rendering layer. Most components are server components by default. The current client components are `SkillCarousel.tsx`, for carousel state and browser events, and `ShootingStarBackground.tsx`, for the WebGL lifecycle and browser observers.

### Language and Type System

**TypeScript `^5`**

TypeScript is enabled with strict checking in `client/tsconfig.json`. The source uses `.tsx` for React components and `.ts` for Next configuration.

Important compiler choices:

- `strict: true`
- `noEmit: true`
- `moduleResolution: "bundler"`
- `jsx: "react-jsx"`
- `isolatedModules: true`
- `incremental: true`
- `paths: { "@/*": ["./*"] }`
- `allowJs: true`, although current application source is TypeScript

### Styling

**Tailwind CSS `^4`**

Tailwind is the primary styling system and is configured through the CSS-first Tailwind v4 approach:

- `client/app/globals.css` imports Tailwind with `@import "tailwindcss";`.
- `client/postcss.config.mjs` registers `@tailwindcss/postcss`.
- There is no `tailwind.config.*` file.
- Most visual styling is expressed through utilities and arbitrary values directly in JSX.
- More complex shared glass-card treatments and animations live in `client/app/globals.css`.

The main visual colors currently include:

- Primary dark background: `#07111f`
- Shared dark wrapper: `#07111f`, with transparent or low-alpha Hero, Skills, and Projects overlays
- Secondary dark surfaces around `#0f2742`, `#10243a`, and `#0d1f32`
- Cyan highlights through `cyan-100`, `cyan-200`, and sky/cyan rgba values
- Slate supporting text
- Contact background: `#f6fbff`
- White contact card surface

### Fonts

**`@fontsource/merriweather` `^5.2.11`**

`client/app/layout.tsx` imports Merriweather weights 300, 400, 700, and 900 from local package assets. `client/app/globals.css` sets Merriweather with Georgia and generic serif fallbacks.

The use of local `@fontsource` files means production builds do not need to fetch the font from Google.

### Icons

**Lucide React `^1.14.0`**

Lucide supplies the current interface icons:

- `BriefcaseBusiness`, `Mail`, and `Sparkles` in the hero.
- `ChevronLeft` and `ChevronRight` in the skills carousel.
- `ArrowUpRight` in project cards.

Decorative icons use `aria-hidden="true"`. Interactive icon buttons have accessible labels.

### Images

`next/image` is used for:

- Remote technology logos in the skill cards.

`client/next.config.ts` allows optimized remote images from:

- `https://cdn.jsdelivr.net/gh/devicons/devicon/**`

Current public assets include:

- `tech-orbit.png`, retained in `public/` but no longer imported or rendered after the shared WebGL scene replaced the Hero image.
- `black-n-white.jpg`, currently unused.
- `portfolio-pic.jpg`, currently unused.
- `profile-placeholder.svg`, currently unused.
- Default Create Next App SVG assets, currently unused.

### State management

The application has no global state library. The skills carousel keeps its interaction state locally, which matches the narrow scope of the feature.

There is no Redux, Zustand, Jotai, React Query, Context provider, or application-wide state store.

`SkillCarousel.tsx` owns:

- `activeIndex`, the first visible skill.
- `visibleSkillCount`, derived from viewport breakpoints.
- `isHovering`, used to pause automatic advancement.
- `isManuallyPaused`, set after a user chooses previous or next.

### Application systems not present

The portfolio is currently a static public frontend:

- It has no API client, custom backend, route handler, server action, or CMS.
- It has no authentication, protected routes, sessions, or authorization checks.
- It has no submitted form. Contact is a `mailto:` link.
- It has no runtime validation layer.
- It has no realtime data connection. The skills carousel's four-second browser interval is local UI behavior, not polling.

Remote technology logos are image assets, not API data.

### WebGL and Three.js

The project now depends on `three` for one decorative WebGL background. Type declarations are provided by `@types/three`.

The current shooting-star implementation supersedes the earlier orbital-data-currents specification and later galaxy direction. It uses:

- `client/app/components/webgl/ShootingStarBackground.tsx` for the client component boundary, CSS fallback, reduced-motion check, resize handling, visibility pause/resume, scroll progress reading, and context-loss cleanup.
- `client/app/components/webgl/createShootingStarScene.ts` for the Three.js renderer, scene, perspective camera, forward-moving shooting-star tunnel, dense stationary star field, multilayer atmospheric shaders, desktop/tablet post-processing, update loop, resize method, and disposal path.

The page uses one shared dark wrapper around Hero, Skills, and Projects. The canvas is sticky and viewport-sized inside that wrapper, with `pointer-events: none` and `aria-hidden="true"`. Contact remains a sibling after the wrapper and keeps its light background.

The current scene combines many cyan and sky-blue shooting stars travelling toward the camera, a clustered deep-navy star field with shiny blue and slate-white points, and multiple procedural atmospheric layers at different depths. Perspective causes approaching streaks to spread outward from the vanishing point and lengthen naturally. Shooting stars accelerate nonlinearly, flare near the camera, and shed small glowing fragments. Desktop and tablet add restrained Unreal Bloom post-processing; all quality tiers use ACES filmic tone mapping. The Hero keeps an open right column for the live scene instead of rendering `tech-orbit.png`. Scroll progress adds restrained camera drift through Skills and Projects.

Hero, Skills, and Projects remain three separate server components. They do not need to be merged to share the effect: `client/app/page.tsx` places them in one positioned wrapper behind one `ShootingStarBackground` canvas. Their section surfaces use transparent or alpha-only overlays, and there are no section-divider borders between them, so the scene reads as one continuous background.

The WebGL quality tiers currently render:

- Desktop: 1,950 stationary stars and 72 forward-moving shooting stars.
- Tablet: 1,275 stationary stars and 48 forward-moving shooting stars.
- Mobile: 950 stationary stars and 40 forward-moving shooting stars.

Shooting-star trails use additive ribbon geometry rather than `LineBasicMaterial` width, because native WebGL line width is not reliably supported across browsers. A custom trail shader creates tapered brightness, soft edges, a luminous center, and stronger near-camera heads. Stationary stars use depth-aware shader-rendered circular glows, varied clustering, twinkle, and cross-shaped flares. Mobile omits the bloom composer and nearest haze layer to control GPU cost.

The project does not use `@react-three/fiber`, `@react-three/drei`, OrbitControls, post-processing, textures, imported models, or WebGPU.

### Build, Linting, and Deployment Tooling

The project uses npm and has a committed `client/package-lock.json`.

Available scripts in `client/package.json`:

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`

`client/eslint.config.mjs` uses ESLint's flat configuration with Next.js Core Web Vitals and TypeScript presets.

`client/postcss.config.mjs` registers Tailwind v4's PostCSS plugin.

The README describes Vercel as the default deployment path. The Next.js application lives under the repository's `client/` directory, so hosting platforms must use `client` as the project/root directory.

There is no Dockerfile, CI workflow, or custom deployment configuration in this checkout.

## Project Structure

```text
portfolio/
|-- ai_context/
|   |-- CONTRACTS.md
|   |-- DEVELOPMENT_CONTEXT.md
|   `-- spec_webgl_orbital_data_currents.md
|-- client/
|   |-- app/
|   |   |-- components/
|   |   |   |-- ContactSection.tsx
|   |   |   |-- HeroSection.tsx
|   |   |   |-- ProjectsSection.tsx
|   |   |   |-- SkillCarousel.tsx
|   |   |   |-- SkillsSection.tsx
|   |   |   `-- webgl/
|   |   |       |-- ShootingStarBackground.tsx
|   |   |       `-- createShootingStarScene.ts
|   |   |-- favicon.ico
|   |   |-- globals.css
|   |   |-- layout.tsx
|   |   `-- page.tsx
|   |-- public/
|   |   |-- black-n-white.jpg
|   |   |-- portfolio-pic.jpg
|   |   |-- profile-placeholder.svg
|   |   |-- tech-orbit.png
|   |   `-- default Create Next App SVG assets
|   |-- eslint.config.mjs
|   |-- next.config.ts
|   |-- package-lock.json
|   |-- package.json
|   |-- postcss.config.mjs
|   |-- README.md
|   `-- tsconfig.json
|-- .gitignore
`-- .git/
```

Generated or local-only folders such as `client/.next/` and `client/node_modules/` are not part of the source architecture.

### What each layer is responsible for

- `client/app/layout.tsx` handles metadata, font loading, global CSS, document language, smooth scrolling, and the body shell.
- `client/app/page.tsx` assembles the visible sections and owns the shared dark WebGL wrapper around Hero, Skills, and Projects.
- `HeroSection.tsx` contains the introduction, calls to action, and left-side readability overlay. It does not import or render a Hero image; its right desktop column is intentionally open for the shared WebGL scene.
- `SkillsSection.tsx` provides the section shell; `SkillCarousel.tsx` contains the skills data and carousel behavior.
- `ProjectsSection.tsx` contains the project data, external links, cards, and technology tags.
- `ContactSection.tsx` renders the light contact region.
- `ShootingStarBackground.tsx` is the dedicated client component for the decorative WebGL layer and fallback.
- `createShootingStarScene.ts` owns Three.js scene construction, animation updates, resizing, and disposal.
- `client/app/globals.css` contains global styling, the shared skill/project glass effects, and reduced-motion rules.
- `client/public/` contains local static assets.

There is no `src/` directory. The app root is `client/`, and the App Router lives directly under `client/app/`.

## System Architecture and Rebuild Blueprint

### Application shape

The application is a single public route. Its top-level composition is:

1. `HeroSection`
2. `SkillsSection`
3. `ProjectsSection`
4. `ContactSection`

The current root composition is:

```tsx
<main className="min-h-screen overflow-x-clip bg-[#07111f] text-white">
  <div className="relative isolate bg-[#07111f]">
    <ShootingStarBackground />
    <div className="relative z-10">
      <HeroSection />
      <SkillsSection />
      <ProjectsSection />
    </div>
  </div>
  <ContactSection />
</main>
```

### Rendering model

Server components are the default:

- `page.tsx`
- `HeroSection.tsx`
- `SkillsSection.tsx`
- `ProjectsSection.tsx`
- `ContactSection.tsx`

`SkillCarousel.tsx` is a client component because it requires browser state and event handling.

`ShootingStarBackground.tsx` is also a client component because it owns browser-only WebGL setup, resize/intersection observers, scroll progress reads, visibility handling, and canvas context events.

Do not add `"use client"` to the page or static sections unless a concrete browser-only requirement is introduced. New client-only behavior should be isolated in the smallest practical component.

### Page flow and section responsibilities

1. **Hero**
   - Uses `min-h-[92vh]`.
   - Introduces Levin and the Software Developer role.
   - Links to `#projects` and the email address.
   - Does not render `tech-orbit.png` or another replacement image.
   - Leaves the right desktop column open for the live WebGL star tunnel.
   - Uses a restrained left-side protection gradient so the animation does not reduce copy contrast.

2. **Skills**
   - Uses the `#skills` anchor.
   - Displays a responsive carousel of technology cards.
   - Shows one card below 640 pixels, two from 640 pixels, and four from 1024 pixels.
   - Advances every four seconds unless hovered or manually paused.
   - Uses transparent overlays and glass-card styling so the shared scene remains visible.
   - Has no top or bottom divider border, preserving continuity with Hero and Projects.

3. **Projects**
   - Uses the `#projects` anchor.
   - Displays the current LawConnect and Task Management applications.
   - Opens each project in a new tab with `noopener noreferrer`.
   - Uses a two-column layout at the `md` breakpoint.
   - Uses transparent overlays and glass-card styling so the shared scene remains visible.

4. **Contact**
   - Uses a white/light surface that intentionally contrasts with the dark portfolio sections.
   - Contains a direct email link.
   - Does not currently define `id="contact"`.

### Skills data

Skills are stored in a component-local typed array in `SkillCarousel.tsx`. Each entry has:

- `name`
- `group`
- `image`
- `accent`

Current groups include Backend, Frontend, Databases, Version Control, and Cloud Computing.

The data is static and used only by the carousel, so it stays beside the component.

### Project data

Projects are stored in a component-local array in `ProjectsSection.tsx`. Each entry has:

- `title`
- `href`
- `description`
- `stack`

The current projects are:

- LawConnect
- Task Management

### Visual design

The page uses a dark, glassy technical style:

- **Tone:** polished, technical, modern, calm.
- **Palette:** deep navy and slate with cyan highlights, followed by a clean light contact region.
- **Typography:** Merriweather serif with strong 700/900 weights.
- **Surfaces:** translucent glass-like skill and project cards.
- **Backgrounds:** one shared Three.js shooting-star tunnel with a dense shiny star field, atmospheric cyan-blue haze, and restrained deep-navy CSS fallback gradients.
- **Controls:** rounded pill calls to action and circular carousel/project controls.
- **Motion:** shooting stars accelerating toward the camera, stationary-star twinkle, slow atmospheric drift, restrained scroll-driven camera movement, card entrance, hover lift, and carousel progression.

New work should extend this system rather than layering an unrelated theme over it.

### Global CSS responsibilities

`client/app/globals.css` currently owns:

- Tailwind import.
- Root background and foreground variables.
- Tailwind font token mapping.
- Body font and colors.
- Selection colors.
- Global image max width.
- `.skill-card` glass surface, pseudo-elements, hover state, and shadow behavior.
- `.skill-logo-panel` surface treatment.
- `.project-card` glass surface, pseudo-elements, hover state, and stacking.
- `card-rise` keyframes.
- Global `prefers-reduced-motion` handling.

The glass effects depend on pseudo-elements, `isolation`, positioning, and backdrop filtering. A stacking-context change can alter or hide them even when the CSS still compiles.

### Responsive behavior

- Section horizontal padding increases from `px-6` to `sm:px-10` and `lg:px-16`.
- Hero text scales from `text-5xl` to `md:text-7xl`.
- Hero becomes a two-column layout at `lg`, leaving the right column open for the WebGL shooting-star scene.
- Hero calls to action stack vertically until `sm`.
- Skills display one, two, or four cards based on viewport width.
- Project cards become two columns at `md`.
- Contact content and action become a horizontal layout at `md`.

### Accessibility

- One page-level `h1`.
- Logical `h2` and `h3` headings.
- Semantic `main`, `section`, and `article` regions.
- Descriptive image alt text.
- Accessible labels on carousel icon buttons.
- Decorative Lucide icons marked `aria-hidden`.
- Visible focus rings on links and buttons.
- External project links use safe `rel` attributes.
- Reduced-motion CSS limits animations and transitions.

Future animation work must preserve `prefers-reduced-motion` behavior and must not reduce text contrast or interfere with focus and pointer interaction.

### Performance

- `tech-orbit.png` remains an unused public asset and is no longer requested by the Hero.
- Skill logos are remote and optimized through `next/image`.
- The skills carousel adds a resize listener and interval; both are cleaned up in effects.
- Backdrop blur and layered shadows are visually important but can be expensive on lower-powered devices.
- The WebGL background uses one renderer, one canvas, one animation loop, preallocated stationary-star and shooting-star ribbon buffers, and breakpoint-specific scene density.
- The WebGL layer caps device pixel ratio, pauses when the shared wrapper is offscreen or the tab is hidden, and falls back to CSS under reduced motion, renderer failure, or context loss.
- Desktop and tablet use one `EffectComposer` with render, Unreal Bloom, and output passes; mobile renders the scene directly.
- WebGL cleanup must stop `renderer.setAnimationLoop`, remove observers/listeners, dispose geometries/materials and post-processing passes, dispose the composer, and dispose the renderer.

## Development Workflow

### Important Development Notes

- Run npm commands from `client/`.
- On Windows PowerShell, prefer `npm.cmd` and `npx.cmd`.
- Keep `package-lock.json` committed when dependencies change.
- Do not add a second package-manager lockfile unless the package manager is intentionally changed.
- Use the existing Tailwind v4 CSS-first setup.
- Keep major visible sections in `client/app/components/`.
- Keep `client/app/page.tsx` focused on composition.
- Preserve server components by default.
- Read current files before editing because the user may have made changes between turns.
- Do not start the development server unless the user asks.

## AI agent context

### Critical architectural rules

- The live codebase is the source of truth.
- The Next.js application lives in `client/`, not at the repository root.
- The App Router lives directly under `client/app/`; there is no `src/`.
- Keep page composition in `client/app/page.tsx` simple.
- Preserve separate Hero, Skills, Projects, and Contact components.
- Use server components by default.
- Keep carousel state and browser APIs isolated in `SkillCarousel.tsx`.
- Use Tailwind utilities as the primary styling method.
- Keep shared complex card effects and global motion rules in `client/app/globals.css`.
- Preserve the light Contact section as a deliberate boundary from the dark upper page unless a redesign is explicitly requested.
- Do not describe a backend, authentication, CMS, forms, analytics, or automated tests as implemented.
- Keep the WebGL renderer isolated in `ShootingStarBackground.tsx` and `createShootingStarScene.ts`.

### Patterns to follow

- Keep small, one-use datasets local to the component that renders them.
- Use semantic HTML and preserve heading order.
- Use `next/image` for important local and remote images.
- Add remote image hosts deliberately through `client/next.config.ts`.
- Use `aria-hidden` for decorative icons and accessible labels for icon-only controls.
- Clean up timers and event listeners in client components.
- Respect `prefers-reduced-motion`.
- Test desktop and mobile behavior separately for visual changes.

### Common pitfalls

- Running npm commands from the repository root instead of `client/`.
- Treating the contact call to action as a working form.
- Adding another WebGL renderer or converting static sections into client components for background animation.
- Converting all sections or `page.tsx` into client components for one animation.
- Hiding the shared canvas behind opaque section gradient backgrounds.
- Breaking carousel pause behavior or responsive visible-card counts.
- Removing pseudo-element stacking required by the glass-card designs.
- Treating unused public images as current UI assets.
- Replacing local Merriweather loading with network font loading without a reason.
- Reverting user changes already present in the working tree.

### Areas not to refactor without human approval

- The dark navy/cyan visual identity.
- Merriweather typography.
- The separation of page sections into individual components.
- Skills carousel timing, pause behavior, and responsive card counts.
- Project destinations and content.
- Contact email address.
- The dark-to-light transition before Contact.
- Shared glass-card styling in `globals.css`.
- Package manager and dependency stack.

### Recommended Workflow

1. Inspect the current relevant component and nearby patterns.
2. Decide whether the feature is static content, client interactivity, API-backed behavior, or routing.
3. Search for existing specifications related to the feature.
4. Create a new specification document (`spec_<feature>.md`) if none exists for the proposed work.
5. Keep the smallest possible component boundary that matches the existing structure.
6. Preserve server components unless interactivity requires a client component.
7. Produce an implementation plan for human approval.
8. Implement the feature incrementally.
9. Reuse CSS variables and existing spacing conventions.
10. Update navigation IDs or routes consistently.
11. Add dependencies only when the feature clearly needs them.
12. Run `npm run lint` from `client/`.

### Current safe extension points

- Add more portfolio projects through the existing project data shape.
- Add or edit skills through the existing typed skills array.
- Add a matching `id="contact"` if in-page contact navigation is introduced.
- Add new static sections as separate server components.
- Improve metadata and social sharing metadata.
- Optimize or replace unused/oversized local assets deliberately.

### Current high-risk extension points

- Shared WebGL background lifecycle, density, fallback, and scroll-progress behavior.
- Changes to global stacking contexts, overflow, transparency, or backdrop filtering.
- Carousel state/timer behavior.
- Remote image host configuration.
- Large typography or card surface changes that affect mobile layouts.
- Introducing new client dependencies or converting server components unnecessarily.

## Rebuild Checklist

1. Create a Next.js App Router project under `client/`.
2. Install the dependency versions recorded in `client/package.json`.
3. Configure strict TypeScript with the existing `tsconfig.json` options.
4. Configure ESLint with Next Core Web Vitals and TypeScript flat-config presets.
5. Configure Tailwind CSS v4 through `@tailwindcss/postcss`.
6. Install `@fontsource/merriweather` and import weights 300, 400, 700, and 900 in `app/layout.tsx`.
7. Install `three` and `@types/three`.
8. Add the global metadata and root document shell.
9. Add `app/globals.css` with Tailwind, body typography, glass-card styles, and reduced-motion handling.
10. Add Hero, Skills, Projects, and Contact section components.
11. Add `SkillCarousel` as a client component and preserve responsive counts, automatic timing, and pause behavior.
12. Add `ShootingStarBackground` and `createShootingStarScene` for the shared WebGL background and fallback.
13. Configure `cdn.jsdelivr.net/gh/devicons/devicon/**` as a remote image pattern.
14. Add the current LawConnect and Task Management project data.
15. Compose the dark WebGL wrapper plus the four visible sections in `app/page.tsx`.
16. Run lint, TypeScript checking, and a production build from `client/`.
