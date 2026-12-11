# Booknote App

Monorepo for the Booknote frontend and API, using Yarn Workspaces and Turborepo.

```text
apps/
  frontend/   Next.js 16 + React 19
  backend/    NestJS 11 + TypeORM + SQLite
```

## Setup

Use Node.js 24.15.0 or newer (or Node.js 22.22.2+) and Yarn 1.22.22. From this directory:

```sh
yarn install --frozen-lockfile
yarn dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8000/api
- Swagger: http://localhost:8000/api/docs
- OpenAPI: http://localhost:8000/api/docs-json

## Commands

Run these from the repository root:

| Command             | Action                                                    |
| ------------------- | --------------------------------------------------------- |
| `yarn dev`          | Start both applications in watch mode                     |
| `yarn dev:frontend` | Start only the frontend                                   |
| `yarn dev:backend`  | Start only the backend                                    |
| `yarn build`        | Build both applications                                   |
| `yarn start`        | Build as needed and start both production servers         |
| `yarn lint`         | Check both applications without applying fixes            |
| `yarn lint:fix`     | Apply lint fixes                                          |
| `yarn format`       | Format the repository with Oxfmt                          |
| `yarn format:check` | Check formatting without modifying files                  |
| `yarn typecheck`    | Check TypeScript in both applications                     |
| `yarn generate-api` | Generate the frontend API client; start the backend first |

Use `yarn workspace booknote-frontend <command>` or
`yarn workspace booknote-backend <command>` for application-specific scripts.
Install dependencies from the root, for example:

```sh
yarn workspace booknote-frontend add <package>
```

The applications share one root `yarn.lock`. Turbo caches build output in
`.next/` and `dist/`; development servers and commands that change source files
are not cached. Application source code and ESLint configurations stay within each application.

ESLint uses `@siberiacancode/eslint` in both applications; Oxfmt uses the shared `@siberiacancode/oxfmt` preset
in `oxfmt.config.mts`. Generated API files and build output are excluded.
`yarn install` installs Lefthook automatically. Its pre-commit hook extends
`@siberiacancode/lefthook`, applies ESLint fixes and Oxfmt to staged files,
and stages the fixes. Overrides live in `.lefthook/overrides.yml`; the shared
commit-message hook is disabled.

## Backend configuration

The API listens on port 8000 and accepts browser requests from
`http://localhost:3000`. Export backend variables in the shell before starting:

- `DATABASE_PATH`: defaults to `apps/backend/data/booknote.sqlite` when launched
  through workspace or root commands.
- `JWT_SECRET`: set a strong secret for deployments.
- `JWT_EXPIRES_IN`: optional access token lifetime, in seconds.
- `JWT_REFRESH_EXPIRES_IN`: optional refresh token lifetime, in seconds.

SQLite files and secrets are ignored by Git. The backend does not automatically
load `.env` files; pass variables through the shell or your deployment platform.
The frontend currently targets `http://localhost:8000` in its API client.

## Deployment

Build from the repository root with `yarn build`, or build a single application
with `yarn turbo run build --filter=booknote-frontend` (or `booknote-backend`).
The production entry points are `yarn workspace booknote-frontend start:prod`
and `yarn workspace booknote-backend start:prod`. Applications can deploy
independently; install dependencies using the root manifest and lockfile.
