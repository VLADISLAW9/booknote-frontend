# Repository Guidelines

## Monorepo

This repository contains `apps/frontend` (Next.js) and `apps/backend` (NestJS).
Read each application's `AGENTS.md` for its conventions. Paths in application-specific guidance are relative to that application.

Use Yarn 1.22.22 workspaces and the single root `yarn.lock`. Run `yarn install`
from the repository root. Do not add application-level lockfiles or nested Git
repositories. Turborepo runs tasks across the applications:

- `yarn dev`: run both development servers (frontend 3000, backend 8000).
- `yarn build`: build both applications.
- `yarn lint`: check both applications without modifying files.
- `yarn lint:fix`: explicitly apply lint fixes.
- `yarn typecheck`: check TypeScript in both applications.
- `yarn start`: build as needed and run both production servers.
- `yarn generate-api`: regenerate the frontend client with the backend running.

Before completing changes, run `yarn lint`, `yarn typecheck`, and `yarn build`.
Keep SQLite files, secrets, build output, and Turbo cache out of Git.

## Shared conventions

Before writing code, review the workspace's `package.json`, configuration, and
similar features. Follow the project's existing stack, module structure, naming,
and formatting conventions. Reuse existing components, hooks, services, and
utilities. Introduce new dependencies or patterns only when the current stack
cannot meet the requirement, and explain why.

Style frontend components with Tailwind CSS v4 utility classes in `className`.
Reuse UI components and their variants from `apps/frontend/src/components/ui`.
Keep shared design tokens and global styles in `apps/frontend/app/globals.css`.
Do not add CSS Modules, component stylesheets, or CSS-in-JS libraries.

Keep application code and configuration inside its workspace. Use TypeScript,
React function components on the frontend, and NestJS modules on the backend.
Follow each application's existing formatting. Do not mix unrelated refactors
with infrastructure changes. Shared packages should be introduced when code is
actually shared, not preemptively.

Before implementing frontend logic, check whether the installed version of
`@siberiacancode/reactuse` provides a suitable hook. Prefer it when it simplifies
the code and preserves behavior, including SSR, hydration, updates, and cleanup.

Do not commit secrets, local environment files, SQLite databases, or generated
build artifacts. Keep changes focused and use clear, imperative commit subjects.
PR descriptions should explain the resulting behavior and include validation.

## Graphify

Use the project Graphify skill when asked to run Graphify. For architecture
questions and changes spanning both applications, start with the local graph
when available. Verify relevant behavior in the source files.

Run `graphify update .` to build or refresh the local code graph after code
changes. Generated graph files live in `graphify-out/` and are ignored by Git.
