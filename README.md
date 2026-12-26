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

## Library sync and mobile apps

The PWA and both Capacitor 8 apps use the same React screens and NestJS API.
Sign in online once per device to load your library. Book additions, edits,
progress and deletions are saved to IndexedDB under the current account before
upload. Pending changes survive a restart and retry on reconnect or resume.
Active clients listen for changes to their account and refresh on focus.
A closed or suspended app finishes syncing when it runs again. **Профиль →
Библиотека → Синхронизация** displays the status and pending count.

Different fields merge automatically. Concurrent progress updates keep the
furthest page. A normal rewind still works. For competing changes to the same
metadata field the accepted server value wins. A deletion takes precedence
over an old edit. Export a JSON copy before clearing app data or signing out
with unsent changes.

The phone bundle is a static export of `apps/frontend/mobile`. It includes the
UI and does not need a running Next.js server to open. The iOS app targets
iOS 16.4+ to match [Next.js](https://nextjs.org/docs/architecture/supported-browsers)
and [Tailwind CSS](https://tailwindcss.com/docs/compatibility).
Set `BOOKNOTE_ORIGIN` to the public HTTPS origin without `/api` in the shell or in the ignored
`apps/frontend/mobile/.env.production.local`. For the configured GitHub project:

```sh
export BOOKNOTE_ORIGIN="$(gh variable get BOOKNOTE_ORIGIN)"
yarn mobile:sync
```

Deploy the matching API before distributing a build. Uploads use
`POST /api/books/sync`. A foreground client watches `GET /api/books/changes`
for a revision change. The server holds the request for up to 20 seconds.
The deployment uses a single NestJS process for in-memory change notifications.
Native Google sign-in uses the same server credentials
and redirect URI as the web app, then exchanges a one-time ticket at
`POST /api/auth/google/mobile`. The callback and exchange must reach the same
API process within 60 seconds. Keep the bundle ID and URL scheme
`io.github.vladislaw9.booknote` in sync with the mobile callback.

| Command                   | Action                                                        |
| ------------------------- | ------------------------------------------------------------- |
| `yarn mobile:build`       | Export web assets to `apps/frontend/mobile/out`               |
| `yarn mobile:sync`        | Rebuild assets and sync Android and iOS plugins               |
| `yarn mobile:android`     | Sync and open Android Studio                                  |
| `yarn mobile:ios`         | Sync and open Xcode on macOS, where you select a signing team |
| `yarn mobile:ipa 1.3.0 1` | Build an unsigned IPA on a Mac with Xcode 26+                 |
| `yarn mobile:apk`         | Sync and build a debug APK with JDK 21 and Android SDK 36     |
| `yarn mobile:preview`     | Build a non-debuggable test APK with the local debug key      |

APKs are under `apps/frontend/android/app/build/outputs/apk/`. Store releases
require separate signing. For an Android emulator or a USB-connected test
device, start NestJS locally and run:

```sh
adb reverse tcp:8000 tcp:8000
BOOKNOTE_ORIGIN=http://localhost:8000 yarn mobile:apk
adb install -r apps/frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

### AltStore Classic for iPhone

The [iOS workflow](.github/workflows/publish-ios.yml) packages the same mobile
export as Android. GitHub hosts the Mac that runs Xcode. No signing certificates
or Apple account credentials are needed in CI. The repository variable
`BOOKNOTE_ORIGIN` must point to the public HTTPS origin of the API. If the
default `macos-26-intel` runner is busy, set `BOOKNOTE_IOS_RUNNER` to
`macos-26` to use an Apple Silicon Mac for new runs.

- Use **Actions → Build Booknote for iOS → Run workflow** to get a test IPA
  without publishing it. The artifact expires after seven days.
- A normal `booknote-vX.Y.Z` release also publishes the iOS app.
- To distribute the iOS app alone, push an annotated `booknote-ios-vX.Y.Z` tag
  on the desired commit. This skips the Docker and Jenkins deployments.

The workflow uploads `Booknote.ipa` to the tagged GitHub Release, then updates
the [AltStore source](https://raw.githubusercontent.com/VLADISLAW9/booknote-frontend/altstore/altstore.json)
on the dedicated `altstore` branch. Re-running a tag reuses the published IPA.
Use a new version for a different binary. The local equivalent writes to
`apps/frontend/ios/App/output/Booknote.ipa`.

Follow the [AltStore Classic macOS guide](https://faq.altstore.io/altstore-classic/how-to-install-altstore-macos)
to install AltServer on the Mac and AltStore on the iPhone. Add the source URL
in AltStore under **Sources → +** and install Booknote. Keep AltServer
running and enable Wi-Fi sync in Finder. With a free Apple account the signature
expires after seven days. [Background Refresh](https://faq.altstore.io/altstore-classic/your-altstore)
can renew it while the iPhone can reach AltServer. Use **My Apps** in AltStore
to install new versions.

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
