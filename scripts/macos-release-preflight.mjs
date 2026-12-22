import { execFileSync as execute } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { releaseReader, releaseRepository } from './release-draft.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const matches = (value, pattern) => typeof value === 'string' && value === value.trim() && pattern.test(value);
const validSha = (value) => matches(value, /^[0-9a-f]{40}$/);
const validVersion = (value) => matches(value, /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/);

// Pure input policy; invalid user input never reaches Git, URLs or a shell.
export function validateReleaseInputs({ ref, version, sourceSha }) {
  if (ref !== 'refs/heads/main') throw new Error('Release ref must be refs/heads/main');
  if (!validVersion(version)) throw new Error('Release version must be stable SemVer');
  if (!validSha(sourceSha)) throw new Error('Release source_sha must be 40 lowercase hex characters');
}

// No import-time I/O. All external observations are injectable for offline tests.
export async function preflightRelease({ root = projectRoot, env = process.env, execFileSync = execute, fetch = globalThis.fetch } = {}) {
  const { GITHUB_REF: ref, RELEASE_VERSION: version, RELEASE_SOURCE_SHA: sourceSha, GITHUB_REPOSITORY: repository, GH_TOKEN: token } = env;
  validateReleaseInputs({ ref, version, sourceSha });
  if (repository !== releaseRepository || typeof token !== 'string' || !token.trim() || /[\r\n]/.test(token)) {
    throw new Error('Invalid release environment');
  }
  const git = (args) =>
    execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      timeout: 10_000,
      maxBuffer: 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  let failure = 'Release source_sha must be an ancestor of origin/main';
  try {
    git(['merge-base', '--is-ancestor', sourceSha, 'origin/main']);
    failure = 'Release package.json version must match version at source_sha';
    if (JSON.parse(git(['show', `${sourceSha}:package.json`]))?.version !== version) throw new Error();

    const api = releaseReader({ fetch, token });
    const tagName = `v${version}`;
    failure = 'Unable to verify release metadata';
    const release = await api.findRelease(tagName);
    if (release.prerelease !== false || typeof release.target_commitish !== 'string') throw new Error();

    failure = 'Release tag must point at source_sha';
    await api.verifySource(tagName, release, sourceSha);

    failure = 'Unable to verify release assets';
    const assets = await api.listAssets(release.id);
    const dmg = `Quorb_${version}_aarch64.dmg`;
    for (const name of [dmg, `${dmg}.sha256`]) {
      if (assets.some((asset) => asset.name === name)) throw new Error(`Release already contains ${name}`);
    }
    return { sourceSha, version, releaseId: release.id };
  } catch (error) {
    // Only these locally constructed diagnostics can escape; HTTP/Git messages
    // can contain tokens, paths or server-controlled text.
    if (failure === 'Unable to verify release metadata' && error.message === `Release v${version} must already exist`) {
      throw new Error(error.message);
    }
    if (
      failure === 'Unable to verify release assets' &&
      [`Release already contains Quorb_${version}_aarch64.dmg`, `Release already contains Quorb_${version}_aarch64.dmg.sha256`].includes(error.message)
    ) {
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
