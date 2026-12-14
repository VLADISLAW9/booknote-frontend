pipeline {
  agent none

  options {
    skipDefaultCheckout()
  }

  environment {
    BOOKNOTE_GITHUB_REPO = 'VLADISLAW9/booknote-frontend'
  }

  stages {
    stage('Deploy tagged release') {
      when {
        beforeAgent true
        tag pattern: '^booknote-v[0-9]+[.][0-9]+[.][0-9]+$', comparator: 'REGEXP'
      }
      agent { label 'booknote-deploy' }
      options {
        timeout(time: 20, unit: 'MINUTES')
      }

      steps {
        checkout scm
        withCredentials([string(credentialsId: 'booknote-github-actions', variable: 'GH_TOKEN')]) {
          sh '''#!/usr/bin/env bash
set -euo pipefail

commit=$(git rev-parse HEAD)
comparison=$(gh api "repos/$BOOKNOTE_GITHUB_REPO/compare/main...${commit}?per_page=1" --jq .status)
case "$comparison" in
  identical|behind) ;;
  *) echo "Tag $TAG_NAME must point to a commit on main." >&2; exit 1 ;;
esac

echo "Waiting for GitHub Actions to publish $TAG_NAME."
while true; do
  run_id=$(gh run list --repo "$BOOKNOTE_GITHUB_REPO" --workflow publish-images.yml \
    --event push --branch "$TAG_NAME" --commit "$commit" --limit 1 \
    --json databaseId --jq '.[0].databaseId // empty')
  [[ -n "$run_id" ]] && break
  sleep 10
done

while true; do
  result=$(gh run view "$run_id" --repo "$BOOKNOTE_GITHUB_REPO" \
    --json status,conclusion --jq 'if .status == "completed" then .conclusion else "pending" end')
  case "$result" in
    success) break ;;
    pending) sleep 10 ;;
    *) echo "GitHub Actions run $run_id ended with $result." >&2; exit 1 ;;
  esac
done
'''
        }

        sh 'sudo -n -H /usr/local/sbin/booknote-deploy "$TAG_NAME"'
      }
    }
  }
}
