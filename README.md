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
and stages the fixes.
The shared commit-message hook prefixes messages with the branch name and emoji.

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
For local development, create `apps/frontend/.env.local` with
`NEXT_PUBLIC_API_URL=http://localhost:8000`.

## Deployment

Build from the repository root with `yarn build`, or build a single application
with `yarn turbo run build --filter=booknote-frontend` (or `booknote-backend`).
The production entry points are `yarn workspace booknote-frontend start:prod`
and `yarn workspace booknote-backend start:prod`. Applications can deploy
independently; install dependencies using the root manifest and lockfile.

### Docker Compose

From the repository root, run `docker compose up --build --remove-orphans` and open
http://localhost:3000/auth. Next.js forwards `/api/*` to NestJS over the
Compose network. Compose sets `NEXT_PUBLIC_API_URL` from `BOOKNOTE_ORIGIN`,
with localhost as the default. Both the browser and the Next.js server use
that address. Only the frontend publishes a host port, bound to loopback.
Use `BOOKNOTE_PORT` to change it.

The `sqlite` volume stores `/app/data/booknote.sqlite`. A regular
`docker compose down` keeps the volume. The `-v` flag deletes it.
The default JWT secret is for local development. Set `JWT_SECRET` on
any shared environment.

### Release with GitHub Actions and GHCR

Use this path when the deployment host has limited disk space. GitHub Actions
builds the two images on GitHub-hosted runners and publishes both under the same
version tag. The VPS only pulls and runs the images.

- For an x86_64 VPS, use the default runner. For an aarch64 VPS, set the GitHub
  Actions repository variable `BOOKNOTE_RUNNER` to `ubuntu-24.04-arm` before
  publishing the release.
- For an SSH-tunnel deployment on port 3000, the default origin is
  `http://localhost:3000`. For public HTTPS, set the Actions repository variable
  `BOOKNOTE_ORIGIN` to the public URL and use the same value in the VPS's `.env`.
  Publish a new tag after changing the build-time origin.
- Set `JWT_SECRET` in the VPS's existing `.env`. If the GHCR packages are
  private, sign in once on the VPS with a GitHub token that has `read:packages`
  and access to both packages.

After the workflow is on `main`, tag and push the commit you want to release:

```sh
git tag -a booknote-v1.0.0 -m "Booknote v1.0.0"
git push origin booknote-v1.0.0
```

Wait for both jobs in **Publish Booknote images** to succeed. On the VPS, update
the checkout once to get `compose.release.yaml`. For each release, run this from
the same checkout and Compose project used for the SQLite volume:

```sh
BOOKNOTE_RELEASE=booknote-v1.0.0 docker compose -f compose.yaml -f compose.release.yaml up -d --no-build --pull always --wait
```

If a previous local build filled the VPS disk, run `docker builder prune` once
before pulling. Check `df -h /` after the first deployment and before updating.
An update needs space to pull the new image layers while the current containers
are running.

### Release with Jenkins

Push a tag from `main` for the service you want to deploy.

```sh
git switch main
git pull --ff-only
git tag -a frontend-v1.2.0 -m "Frontend v1.2.0"
git push origin frontend-v1.2.0
```

Use `backend-v1.2.0` for a backend release. For the first deployment, push one
tag for each service. Versions can advance independently after that.

One Jenkins Multibranch Pipeline reads the root `Jenkinsfile`. In its GitHub
branch source, enable **Discover tags** and add the **Tags** build strategy
from **Basic Branch Build Strategies**. Configure the GitHub webhook to
notify Jenkins on pushes. Give the Jenkins agent on the deployment host
the label `booknote-deploy`. It needs Git, Bash, Docker Compose with
`up --wait`, `flock`, and the GitHub CLI (`gh`). Add a Jenkins **Secret text**
credential named `booknote-github-release` with a GitHub token that has
Contents read/write access to the repository. Update `BOOKNOTE_GITHUB_REPO`
in the Jenkinsfile if you change the repository.

On the deployment host, create `~/booknote/deploy.env` under the Jenkins
agent user's home with shell assignments.

```sh
BOOKNOTE_ORIGIN=https://books.example.com
BOOKNOTE_PORT=3000
JWT_SECRET='replace-with-a-generated-secret'
```

Configure the host's HTTPS proxy to forward the public origin to
`127.0.0.1:3000` and preserve the public `Host` header. Jenkins builds and
updates the selected service in the `booknote` Compose project using
`--no-deps`. It creates a GitHub Release after that service passes its
health check. Use `docker ps` on the host to see the running image tags.
The stable Compose project preserves the SQLite volume across versions.
Before using real user data, switch TypeORM to migrations and verify
SQLite backup and restore.
