pipeline {
  agent none

  options {
    skipDefaultCheckout()
  }

  environment {
    BOOKNOTE_GITHUB_REPO = 'VLADISLAW9/booknote-frontend'
  }

  stages {
    stage('Deploy tagged service') {
      when {
        beforeAgent true
        tag pattern: '^(frontend|backend)-v[0-9]+[.][0-9]+[.][0-9]+$', comparator: 'REGEXP'
      }
      agent { label 'booknote-deploy' }

      steps {
        checkout scm
        withCredentials([string(credentialsId: 'booknote-github-release', variable: 'GH_TOKEN')]) {
          sh '''#!/usr/bin/env bash
set -euo pipefail

service=${TAG_NAME%%-*}
version=${TAG_NAME#*-}
commit=$(git rev-parse HEAD)
comparison=$(gh api "repos/$BOOKNOTE_GITHUB_REPO/compare/main...${commit}?per_page=1" --jq .status)
case "$comparison" in
  identical|behind) ;;
  *) echo "Tag $TAG_NAME must point to a commit on main." >&2; exit 1 ;;
esac

set -a
source "$HOME/booknote/deploy.env"
set +a
: "${JWT_SECRET:?Set JWT_SECRET in deploy.env}"
: "${BOOKNOTE_ORIGIN:?Set BOOKNOTE_ORIGIN in deploy.env}"

case "$service" in
  frontend) export BOOKNOTE_FRONTEND_TAG="$version" ;;
  backend) export BOOKNOTE_BACKEND_TAG="$version" ;;
esac

exec 9>"$HOME/booknote/deploy.lock"
flock 9

docker compose --env-file /dev/null -p booknote up -d --build --no-deps --wait --wait-timeout 90 "$service"

if ! gh release view "$TAG_NAME" --repo "$BOOKNOTE_GITHUB_REPO" >/dev/null 2>&1; then
  gh release create "$TAG_NAME" --repo "$BOOKNOTE_GITHUB_REPO" --verify-tag --generate-notes
fi
'''
        }
      }
    }
  }
}
