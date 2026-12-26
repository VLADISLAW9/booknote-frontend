import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';

const [, , ipa, source] = process.argv;
const { GITHUB_REF_NAME: tag, GITHUB_REPOSITORY: repo } = process.env;
const version = tag?.match(/^booknote-(?:ios-)?v(\d+\.\d+\.\d+)$/)?.[1];
if (!version || !repo || !ipa || !source)
  throw new Error('Missing release tag, repo, IPA or source');

// Read the packaged plist, after Xcode has expanded the target's build settings.
const input = execFileSync('unzip', ['-p', ipa, 'Payload/App.app/Info.plist']);
const info = JSON.parse(execFileSync('plutil', ['-convert', 'json', '-o', '-', '-'], { input }));
const bundleIdentifier = info.CFBundleIdentifier;
if (
  bundleIdentifier !== 'io.github.vladislaw9.booknote' ||
  info.CFBundleShortVersionString !== version ||
  !/^\d+$/.test(info.CFBundleVersion) ||
  !info.MinimumOSVersion ||
  info.DTPlatformName !== 'iphoneos'
) {
  throw new Error('The IPA does not match the Booknote iOS release');
}

const privacy = Object.fromEntries(
  Object.entries(info).filter(([key]) => key.endsWith('UsageDescription'))
);
const previous = existsSync(source) ? JSON.parse(readFileSync(source, 'utf8')) : null;
if (previous && previous.apps[0].bundleIdentifier !== bundleIdentifier) {
  throw new Error('Unexpected AltStore source');
}

const downloadURL = `https://github.com/${repo}/releases/download/${tag}/Booknote.ipa`;
const versions = previous?.apps[0].versions ?? [];
const archive = readFileSync(ipa);
const sha256 = createHash('sha256').update(archive).digest('hex');
const existing = versions.find((entry) => entry.downloadURL === downloadURL);
if (existing && existing.sha256 !== sha256) {
  throw new Error('A published IPA changed. Use a new release tag.');
}
if (!existing) {
  const release = {
    version,
    buildVersion: info.CFBundleVersion,
    date: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    downloadURL,
    size: archive.byteLength,
    sha256,
    minOSVersion: info.MinimumOSVersion
  };
  versions.push(release);
  versions.sort(
    (a, b) =>
      b.version.localeCompare(a.version, 'en', { numeric: true }) ||
      Number(b.buildVersion) - Number(a.buildVersion)
  );
  const app = {
    name: 'Booknote',
    bundleIdentifier,
    developerName: repo.split('/')[0],
    subtitle: 'Книги и прогресс чтения',
    localizedDescription:
      'Сканируйте ISBN, ведите библиотеку и отмечайте прочитанные страницы. Изменения сохраняются на устройстве и синхронизируются при подключении к сети.',
    iconURL: `https://raw.githubusercontent.com/${repo}/${tag}/apps/frontend/public/booknote-512.png`,
    tintColor: '#38755F',
    appPermissions: { entitlements: [], privacy },
    versions
  };
  // An older tag may finish later. Keep the metadata of the newest release.
  const catalog =
    versions[0] === release
      ? { name: 'Booknote', identifier: `${bundleIdentifier}.source`, apps: [app], news: [] }
      : previous;
  writeFileSync(source, `${JSON.stringify(catalog, null, 2)}\n`);
}
