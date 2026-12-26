#!/usr/bin/env bash
set -euo pipefail

version=${1:?Pass the release version, for example 1.3.0}
build=${2:?Pass a numeric build number}
if [[ ! $version =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ || ! $build =~ ^[1-9][0-9]*$ ]]; then
  echo 'Expected a version like 1.3.0 and a positive build number.' >&2
  exit 1
fi

cd "$(dirname "$0")/.."
output="$PWD/ios/App/output"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# Use the existing static export, enforcing the same HTTPS policy as Android previews.
BOOKNOTE_PREVIEW=1 yarn mobile:build
yarn cap sync ios

xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -configuration Release -destination 'generic/platform=iOS' \
  -derivedDataPath "$work/DerivedData" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO \
  MARKETING_VERSION="$version" CURRENT_PROJECT_VERSION="$build" build

app="$work/DerivedData/Build/Products/Release-iphoneos/App.app"
test -x "$app/App"
test -s "$app/public/index.html"
test -s "$app/capacitor.config.json"
test "$(plutil -extract CFBundleShortVersionString raw "$app/Info.plist")" = "$version"
test "$(plutil -extract CFBundleVersion raw "$app/Info.plist")" = "$build"

# AltServer signs the unmodified device bundle with the user's own Apple account.
mkdir -p "$work/Payload" "$output"
mv "$app" "$work/Payload/"
ditto -c -k --norsrc --keepParent "$work/Payload" "$work/Booknote.ipa"
unzip -tq "$work/Booknote.ipa"
mv "$work/Booknote.ipa" "$output/Booknote.ipa"
