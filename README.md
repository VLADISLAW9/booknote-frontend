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

### Sign in with Google

In [Google Auth Platform](https://console.cloud.google.com/auth/clients), create a
Web application OAuth client. Add
`http://localhost:8000/api/auth/google/callback` to its authorized redirect URIs
for local development. Export `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on
the backend before running `yarn dev`. If the app is in Google testing mode,
add your Google account to its test users.

For Docker Compose, set both credentials in the deployment environment or its
local `.env`. Register the public site URL followed by
`/api/auth/google/callback` as the authorized redirect URI. Compose sets
`GOOGLE_REDIRECT_URI` from the site origin. For other deployments, set
`GOOGLE_REDIRECT_URI` to the browser-facing backend callback URL and
`FRONTEND_ORIGIN` to the site origin. Serve the frontend and API on the same
host so Booknote's session cookies are available to both.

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

### Automatic deployment with Jenkins

Jenkins deploys the same `booknote-v…` tags published by GitHub Actions. It
checks that the tag points to a commit on `main`, then waits for both images in
**Publish Booknote images** to be published successfully. It pulls the images
into the existing `booknote` Compose project and waits for both services to be
healthy. A failed publishing run stops deployment and leaves the running
containers in place.

Configure a GitHub Multibranch Pipeline to read the root `Jenkinsfile`. In its
GitHub branch source, enable **Discover tags** and add the **Tags** build
strategy from **Basic Branch Build Strategies**. Configure the GitHub webhook
to notify Jenkins on tag pushes. Give the Jenkins agent on the Booknote VPS
the label `booknote-deploy` and run it as `booknote-agent`. It needs Git, Bash,
`gh`, and `sudo`. Add a Jenkins **Secret text** credential named
`booknote-github-actions` with a GitHub token that can read repository contents
and Actions runs.

On the VPS, update the root-owned checkout at `/opt/booknote`. Keep the existing
`JWT_SECRET` in its `.env` and set `BOOKNOTE_ORIGIN` to the same URL configured
in GitHub Actions. For private images, sign in to GHCR as root. The root-owned
deployment command uses those existing credentials and Compose files.

```sh
cd /opt/booknote
install -o root -g root -m 0755 scripts/booknote-deploy.sh /usr/local/sbin/booknote-deploy
printf '%s\n' 'booknote-agent ALL=(root) NOPASSWD: /usr/local/sbin/booknote-deploy' > /etc/sudoers.d/booknote-deploy
chmod 0440 /etc/sudoers.d/booknote-deploy
visudo -cf /etc/sudoers.d/booknote-deploy
```

With Jenkins configured, push the next `booknote-v…` tag as above. The manual
Compose command remains available for rollback. The `booknote` project keeps
the existing SQLite volume.
