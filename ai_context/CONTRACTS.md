# System Contracts

This file is the short guardrail document for `portfolio`. It separates settled project rules from incidental implementation details. When a requested change conflicts with a rule below, point out the conflict before editing. When a listed detail has simply become stale, update the documentation to match the approved implementation.

## Source of truth

- Always inspect the live code before making claims or edits.
- The Next.js application lives in `client/`, not the repository root.
- The App Router lives directly under `client/app/`; there is no `src/` directory.
- `ai_context/DEVELOPMENT_CONTEXT.md` is the longer architecture and onboarding reference.
- Non-trivial work must follow the spec-driven workflow in `ai_context/DEVELOPMENT_CONTEXT.md`.
- Never overwrite an existing specification; create a new `spec_<feature-name>.md`.
- The user may make manual changes between turns. Read current files first and preserve those changes.

## Project identity

- The site is Levin Oyugi's personal software-development portfolio.
- Global metadata must continue to identify Levin Oyugi and the software-development purpose unless the user explicitly requests new positioning.
- Do not invent employers, projects, skills, certifications, contact methods, or project outcomes that are not present in the code or supplied by the user.

## Architecture

- `client/app/page.tsx` should remain a simple composition of major page sections.
- Keep major visible sections under `client/app/components/`.
- Current page order is:
  - `HeroSection`
  - `SkillsSection`
  - `ProjectsSection`
  - `ContactSection`
- Do not combine all sections into one large component.
- Keep server components as the default.
- Add `"use client"` only where state, effects, event handlers, or browser APIs require it.
- `SkillCarousel.tsx` and `ShootingStarBackground.tsx` are the current client components.
- Keep WebGL behavior isolated in `ShootingStarBackground.tsx` and `createShootingStarScene.ts`; do not convert the page or static sections into client components to host background animation.
- Hero, Skills, and Projects remain separate components inside one positioned wrapper in `client/app/page.tsx`; they do not need to be merged to share the WebGL canvas.

## Styling

- Tailwind CSS is the primary styling method. Use Tailwind utilities first.
- Use `client/app/globals.css` for shared global styles, reusable complex effects, pseudo-elements, keyframes, and design tokens.
- Preserve the Tailwind v4 CSS-first setup.
- Do not introduce a `tailwind.config.*` file unless theme extension is genuinely required.
- Preserve the deep navy, cyan, slate, glass-surface visual language unless the user requests a redesign.
- Preserve readable contrast for white and slate text on dark backgrounds.
- Preserve the clean white/light Contact region unless the user explicitly requests a different boundary.
- Avoid introducing unrelated accent colors or a generic visual system that conflicts with the current design.

## Typography

- Merriweather is the current font for body and display text.
- Font weights 300, 400, 700, and 900 are loaded locally through `@fontsource/merriweather`.
- Do not replace Merriweather or introduce a second font without explicit approval.
- Preserve the current strong serif heading hierarchy and readable body line height.
- Keep a single page-level `h1`.

## Hero

- `HeroSection.tsx` owns the introductory content and hero calls to action.
- Preserve the project anchor link to `#projects`.
- Preserve the direct email link unless the user provides a replacement.
- The WebGL shooting-star scene is the current Hero visual. The former `/tech-orbit.png` rendering was intentionally removed.
- Keep the open right desktop column so the live star tunnel can replace the former image without competing with the copy.
- Do not restore `tech-orbit.png` or add a separate Hero image unless the user explicitly requests it.
- Maintain hero readability and first-viewport emphasis.

## Skills carousel

- `SkillCarousel.tsx` owns the skills data and carousel interaction.
- Visible card counts are:
  - mobile: 1
  - from 640px: 2
  - from 1024px: 4
- Automatic advancement currently runs every four seconds.
- Hovering pauses automatic advancement.
- Selecting previous or next sets `isManuallyPaused` and stops automatic advancement for the rest of that component mount.
- Previous and next controls must keep accessible labels.
- Resize listeners and intervals must be cleaned up.
- Skill logo sources use the configured Devicon CDN path.
- Keep the `Skill` type aligned with the skills data.
- Do not silently remove skills, change skill groups, or rewrite experience claims.

## Projects

- `ProjectsSection.tsx` owns the current project data.
- Existing project links open in a new tab.
- External project links must preserve `rel="noopener noreferrer"`.
- Keep project titles, descriptions, URLs, and stacks accurate to user-provided information.
- Do not claim features or results beyond the content supplied by the user.
- Preserve the `#projects` section ID because the hero links to it.

## Contact

- The Contact section must remain visually distinct from the dark Hero, Skills, and Projects regions.
- The current background is light (`#f6fbff`) with a white translucent card.
- The current contact method is a `mailto:` link, not a submitted form.
- Do not describe contact form submission, validation, persistence, or delivery as implemented.
- Preserve the current email address unless the user provides a replacement.
- Contact must remain outside the shared dark WebGL wrapper unless the user explicitly changes the requirement.

## Images

- `client/next.config.ts` allows remote images only from the configured Devicon path on `cdn.jsdelivr.net`.
- Add new remote hosts narrowly and deliberately.
- Use `next/image` for rendered portfolio and technology images unless there is a clear technical reason not to.
- No local public image is currently rendered by the Hero.
- Do not treat `tech-orbit.png`, `black-n-white.jpg`, `portfolio-pic.jpg`, `profile-placeholder.svg`, or default starter SVGs as active UI assets without verifying current usage.
- Keep descriptive alt text for meaningful images.

## WebGL and animation

- Three.js and WebGL are implemented only as a decorative shooting-star background behind Hero, Skills, and Projects.
- The earlier orbital-data-currents specification is retained as historical context but has been superseded by the current direct shooting-star redesign requested on 2026-07-28.
- Hero, Skills, and Projects may share one positioning wrapper without becoming one React component.
- Keep the canvas in `ShootingStarBackground.tsx`. Do not convert the page or the three content sections to client components just to host it.
- The absolute WebGL root may clip overflow, but it must not create an overflow scroll container that prevents its sticky canvas from following the full shared wrapper.
- The canvas must not intercept pointer input intended for page controls or links.
- End the shared scene before Contact and preserve Contact's light background.
- Hero, Skills, and Projects must keep transparent or alpha-only decorative overlays so the shared canvas is not hidden.
- Keep section-level divider borders absent between Hero, Skills, and Projects so the shared scene reads as one continuous region.
- Preserve the cyan and sky-blue palette, tapered forward-moving perspective streaks, nonlinear acceleration, near-camera flares, dense depth-aware stationary-star field, multilayer atmospheric haze, and restrained scroll-driven camera movement unless a new motion design is approved.
- Respect `prefers-reduced-motion`.
- Provide a safe fallback when WebGL is unavailable.
- Cap device pixel ratio and reduce scene complexity on mobile.
- Keep Unreal Bloom and the nearest atmospheric layer disabled on mobile unless performance testing supports enabling them.
- Dispose of renderers, animation loops, observers, event listeners, geometries, materials, and textures during cleanup.
- Dispose of every post-processing pass and the `EffectComposer` during cleanup.
- Do not add multiple simultaneous WebGL canvases when one shared scene can satisfy the design.

## Accessibility

- Preserve semantic elements including `main`, `section`, and `article`.
- Preserve logical heading order and the single `h1`.
- Keep accessible labels on icon-only buttons.
- Keep decorative icons hidden from assistive technology.
- Preserve visible focus rings for links and buttons.
- Preserve meaningful image alt text.
- Keep external-link safety attributes.
- Preserve and extend reduced-motion behavior when adding animation.
- Background effects must not reduce content contrast or create an accessibility barrier.

## Performance

- Keep client JavaScript limited to behavior that requires it.
- Do not convert the root page or every section into client components for a localized interaction.
- Preserve carousel listener and timer cleanup.
- Avoid adding large dependencies for effects that can be implemented safely with the existing stack, unless the feature clearly requires them.
- Treat backdrop filters, layered shadows, large raster assets, and WebGL rendering as cumulative performance costs.
- Test animation and responsive changes on mobile-sized viewports.

## Build and verification

- Run commands from `client/`, not the repository root.
- Preferred verification commands:
  - `npm.cmd run lint`
  - `npx.cmd tsc --noEmit`
  - `npm.cmd run build`
- On this Windows environment, use `npm.cmd` and `npx.cmd` because PowerShell may block `.ps1` shims.
- Do not start the development server unless the user asks.
- Update `client/package-lock.json` whenever dependencies change.
- Do not introduce another package-manager lockfile unless the package manager is deliberately changed.

## Deployment

- The deployable Next.js application root is `client/`.
- Vercel or another hosting platform must use `client` as its root/project directory.
- Do not assume repository-root build commands will resolve the application dependencies.
- There is currently no Dockerfile, CI workflow, or custom hosting configuration in the checkout.

## Git and change safety

- The working tree may contain user changes. Do not revert them.
- Before editing a file, read its current state.
- Keep requested changes narrow and avoid unrelated refactors.
- If a file is already modified by the user, preserve their manual edits and change only relevant lines.
- Do not stage, commit, push, or create a pull request unless the user asks.
- Do not remove public assets merely because they are currently unused unless cleanup is explicitly requested.

## Current non-features

Do not describe these as implemented:

- Backend APIs.
- Server actions.
- Authentication or authorization.
- Database persistence.
- Contact form submission.
- Runtime validation.
- CMS integration.
- Analytics.
- Automated tests.
- Additional application routes beyond `/`.
- Global state management.

## High-risk areas

These files have the widest regression surface:

- `client/app/page.tsx`: owns page order, the root background, overflow behavior, and section composition.
- `client/app/globals.css`: owns shared glass surfaces, pseudo-elements, stacking, animation, and reduced-motion handling.
- `client/app/components/webgl/ShootingStarBackground.tsx`: owns the WebGL client boundary, fallback layer, observers, visibility handling, reduced-motion behavior, and context-loss cleanup.
- `client/app/components/webgl/createShootingStarScene.ts`: owns Three.js scene construction, typed buffers, trail/atmospheric/star shaders, bloom and tone mapping, forward shooting-star animation, resizing, and disposal.
- `client/app/components/SkillCarousel.tsx`: owns all client state, timing, responsive counts, and remote skill images.
- `client/app/components/HeroSection.tsx`: owns first-viewport copy, calls to action, the left-side contrast gradient, and the open right column used by the WebGL scene.
- `client/app/components/SkillsSection.tsx`: owns the transparent skills-section overlays; it must not reintroduce divider borders without an explicit design change.
- `client/app/components/ProjectsSection.tsx`: owns project data and overlays that affect canvas visibility.
- `client/app/components/ContactSection.tsx`: owns the required transition to the light page region.
- `client/next.config.ts`: owns remote image permissions.

## User preferences recorded for this project

- Explain first and do not edit when the user explicitly requests explanation only.
- Preserve separate visible section components and existing behavior.
- Maintain the current design and functionality unless a redesign is requested.
- Inspect the live project before proposing project-specific changes.
- Use spec-driven development for non-trivial features.
- Produce the implementation plan for human approval before implementation.
- Do not start the development server unless explicitly asked.
- Be explicit about desktop and mobile behavior for UI changes.
- Preserve manual user changes and avoid unrelated refactors.
