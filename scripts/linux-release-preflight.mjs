import { execFileSync as execute } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateReleaseInputs } from './macos-release-preflight.mjs';
import { packageJsonVersion, packageLockVersions, cargoTomlVersion, cargoLockVersion } from './bump.mjs';
import { releaseReader, releaseRepository } from './release-draft.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export function linuxAssetNames(version) {
  validateReleaseInputs({ ref: 'refs/heads/main', version, sourceSha: '0'.repeat(40) });
  const deb = `Quorb_${version}_amd64.deb`;
  const appimage = `Quorb_${version}_amd64.AppImage`;
  return [deb, `${deb}.sha256`, appimage, `${appimage}.sha256`];
}

// No import-time I/O; Git and HTTP can be replaced by offline test fakes.
export async function preflightRelease({ root = projectRoot, env = process.env, execFileSync = execute, fetch = globalThis.fetch } = {}) {
  const { GITHUB_REF: ref, RELEASE_VERSION: version, RELEASE_SOURCE_SHA: sourceSha, GITHUB_REPOSITORY, GH_TOKEN: token } = env;
  validateReleaseInputs({ ref, version, sourceSha });
  if (GITHUB_REPOSITORY !== releaseRepository || typeof token !== 'string' || !token.trim() || /[\r\n]/.test(token)) {
    throw new Error('Invalid release environment');
  }
  const git = (args) =>
    execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      timeout: 10_000,
      maxBuffer: 4 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  let failure = 'Release source_sha must be an ancestor of origin/main';
  try {
    git(['merge-base', '--is-ancestor', sourceSha, 'origin/main']);
    failure = 'Release manifest versions or Tauri configuration do not match source_sha';
    const at = (file) => git(['show', `${sourceSha}:${file}`]);
    const versions = [
      packageJsonVersion(at('package.json')),
      ...packageLockVersions(at('package-lock.json')),
      cargoTomlVersion(at('src-tauri/Cargo.toml')),
      cargoLockVersion(at('src-tauri/Cargo.lock')),
    ];
    const tauri = JSON.parse(at('src-tauri/tauri.conf.json'));
    if (versions.some((value) => value !== version) || tauri?.productName !== 'Quorb' || !['../package.json', version].includes(tauri?.version))
      throw new Error();

    const api = releaseReader({ fetch, token });
    const tagName = `v${version}`;
    failure = 'Unable to verify release metadata';
    const release = await api.findRelease(tagName);

    failure = 'Release tag must point at source_sha';
    await api.verifySource(tagName, release, sourceSha);

    failure = 'Unable to verify release assets';
    const assets = await api.listAssets(release.id);
    for (const name of linuxAssetNames(version)) {
      if (assets.some((asset) => asset.name === name)) throw new Error(`Release already contains ${name}`);
    }
    return { sourceSha, version, releaseId: release.id };
  } catch (error) {
    if (failure === 'Unable to verify release metadata' && error.message === `Release v${version} must already exist`) {
      throw new Error(error.message);
    }
    if (failure === 'Unable to verify release assets' && linuxAssetNames(version).some((name) => error.message === `Release already contains ${name}`)) {
      throw new Error(error.message);
    }
    throw new Error(failure);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(await preflightRelease()));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
