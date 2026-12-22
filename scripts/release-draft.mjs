import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createGit } from './release-check.mjs';

export const releaseRepository = 'egdev6/quorb';
export const releaseWorkflowPath = '.github/workflows/release.yml';

const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const validSha = (value) => typeof value === 'string' && /^[0-9a-f]{40}$/.test(value) && value === value.trim();
const apiRoot = `https://api.github.com/repos/${releaseRepository}`;
const headers = (token) => ({ Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' });

async function readJson(response, signal, status = 200) {
  if (!response?.ok || response.status !== status || typeof response.body?.getReader !== 'function') throw new Error();
  const reader = response.body.getReader();
  const cancel = () => {
    void reader.cancel().catch(() => {});
  };
  signal.addEventListener('abort', cancel, { once: true });
  let complete = false;
  try {
    const chunks = [];
    let size = 0;
    for (;;) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      if (!(value instanceof Uint8Array)) throw new Error();
      size += value.byteLength;
      if (size > 1024 * 1024) throw new Error();
      chunks.push(value);
    }
    complete = true;
    return JSON.parse(Buffer.concat(chunks, size).toString('utf8'));
  } finally {
    signal.removeEventListener('abort', cancel);
    if (!complete) cancel();
    reader.releaseLock();
  }
}

export function releaseReader({ fetch, token }) {
  // One deadline bounds all requests, pages, annotated tags and streamed bodies.
  const signal = AbortSignal.timeout(30_000);
  const request = async (route, allowMissing = false) => {
    const response = await fetch(`${apiRoot}${route}`, {
      method: 'GET',
      redirect: 'error',
      signal,
      headers: headers(token),
    });
    if (allowMissing && response?.status === 404) {
      await response.body?.cancel();
      return undefined; // Only HTTP 404, never a successful JSON null, means absent.
    }
    return readJson(response, signal);
  };
  const list = async (route) => {
    const entries = [];
    for (let page = 1; page <= 20; page++) {
      const data = await request(`${route}?per_page=100&page=${page}`);
      if (!Array.isArray(data) || data.length > 100 || data.some((entry) => !record(entry))) throw new Error();
      entries.push(...data);
      if (data.length < 100) return entries;
    }
    throw new Error(); // Fail closed rather than assume truncated lists are complete.
  };

  return {
    async findRelease(tagName) {
      // List releases with a contents: write token to include drafts. A
      // release-by-tag lookup cannot reliably discover an unpublished draft.
      const releases = await list('/releases');
      if (releases.some((release) => typeof release.tag_name !== 'string')) throw new Error();
      const found = releases.filter((release) => release.tag_name === tagName);
      if (found.length === 0) throw new Error(`Release ${tagName} must already exist`);
      const release = found[0];
      if (found.length !== 1 || !Number.isSafeInteger(release.id) || release.id <= 0 || typeof release.draft !== 'boolean') throw new Error();
      return release;
    },
    async verifySource(tagName, release, sourceSha) {
      // A draft must be bound to the exact source SHA, not a movable branch.
      // GitHub may not create its tag until publication; verify any tag that does exist.
      if (release.draft && release.target_commitish !== sourceSha) throw new Error();
      const tag = await request(`/git/ref/tags/${tagName}`, true);
      if (tag === undefined && release.draft) return;
      let object = tag?.object;
      const visited = new Set();
      for (let depth = 0; ; depth++) {
        if (!record(object) || !validSha(object.sha)) throw new Error();
        if (object.type === 'commit') {
          if (object.sha !== sourceSha) throw new Error();
          return;
        }
        if (object.type !== 'tag' || depth >= 8 || visited.has(object.sha)) throw new Error();
        visited.add(object.sha);
        object = (await request(`/git/tags/${object.sha}`)).object;
      }
    },
    async listAssets(releaseId) {
      const assets = await list(`/releases/${releaseId}/assets`);
      if (assets.some((asset) => typeof asset.name !== 'string')) throw new Error();
      return assets;
    },
    async getDraft(releaseId, tagName, sourceSha) {
      if (!Number.isSafeInteger(releaseId) || releaseId <= 0) throw new Error();
      const release = await request(`/releases/${releaseId}`);
      requireDraft(release, tagName, sourceSha);
      if (release.id !== releaseId) throw new DraftError('Draft identity changed');
      return release;
    },
    async hasTag(tagName) {
      return (await request(`/git/ref/tags/${tagName}`, true)) !== undefined;
    },
  };
}

class DraftError extends Error {}

function requireDraft(release, tagName, sourceSha) {
  if (
    !Number.isSafeInteger(release?.id) ||
    release.id <= 0 ||
    release.draft !== true ||
    release.prerelease !== false ||
    release.tag_name !== tagName ||
    release.target_commitish !== sourceSha
  )
    throw new DraftError('Release is not the selected draft for this source');
}

async function postJson(url, { fetch, token, body, contentType, timeout }) {
  const signal = AbortSignal.timeout(timeout);
  const response = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    signal,
    headers: { ...headers(token), 'Content-Type': contentType },
    body,
  });
  return readJson(response, signal, 201);
}

async function findOrCreateDraft({ api, token, fetch, version, sourceSha, notes, platform, pinnedId }) {
  const tagName = `v${version}`;
  let release;
  try {
    release = await api.findRelease(tagName);
  } catch (error) {
    // Never infer absence from a failed, partial or ambiguous listing.
    if (platform !== 'windows' || error.message !== `Release ${tagName} must already exist`) throw error;
    if (await api.hasTag(tagName)) throw new DraftError(`Release tag ${tagName} already exists`);
    release = await postJson(`${apiRoot}/releases`, {
      fetch,
      token,
      contentType: 'application/json',
      timeout: 30_000,
      body: JSON.stringify({ tag_name: tagName, target_commitish: sourceSha, name: `Quorb v${version}`, body: notes, draft: true, prerelease: false }),
    });
    requireDraft(release, tagName, sourceSha);
    return release.id;
  }
  requireDraft(release, tagName, sourceSha);
  if (platform === 'linux' && String(release.id) !== pinnedId) throw new DraftError('Draft identity changed');
  await api.verifySource(tagName, release, sourceSha);
  return release.id;
}

async function loadArtifact({ env, fetch, platform, limits, githubClient, validateArtifact, downloadZip, extractZip }) {
  const runId = env.GITHUB_RUN_ID;
  const attempt = env.RELEASE_ARTIFACT_ATTEMPT;
  const api = githubClient({ token: env.GH_TOKEN, fetch });
  // Use the producing job's attempt, not the current attempt: GitHub can
  // reuse a successful build's outputs when only failed jobs are rerun.
  const run = await api.json(`/actions/runs/${runId}/attempts/${attempt}`);
  if (
    run?.id !== Number(runId) ||
    run.run_attempt !== Number(attempt) ||
    run.head_sha !== env.GITHUB_SHA ||
    run.head_branch !== 'main' ||
    run.event !== 'workflow_dispatch' ||
    run.path !== releaseWorkflowPath ||
    run.repository?.id !== Number(env.GITHUB_REPOSITORY_ID) ||
    run.head_repository?.id !== Number(env.GITHUB_REPOSITORY_ID) ||
    run.repository?.full_name !== releaseRepository ||
    run.head_repository?.full_name !== releaseRepository ||
    !Number.isFinite(Date.parse(run.run_started_at))
  )
    throw new DraftError('Untrusted release artifact run');
  const name = `${platform}-release-${runId}-${attempt}`;
  const found = (await api.artifacts(runId)).filter((artifact) => artifact.name === name);
  if (found.length !== 1 || String(found[0].id) !== env.RELEASE_ARTIFACT_ID || found[0].digest !== `sha256:${env.RELEASE_ARTIFACT_DIGEST}`) {
    throw new DraftError('Release artifact ID or digest mismatch');
  }
  const artifact = validateArtifact(found[0], run, name, { end: Date.now() });
  return extractZip(await downloadZip(artifact, { token: env.GH_TOKEN, fetch }), limits);
}

function windowsManifest({ files, version, notes, exe, msi }) {
  const installer = (name) => {
    const signature = files.get(`${name}.sig`).toString('utf8').trim();
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(signature) || !Buffer.from(signature, 'base64').toString('utf8').startsWith('untrusted comment: ')) {
      throw new DraftError('Invalid Windows updater signature');
    }
    return { signature, url: `https://github.com/${releaseRepository}/releases/download/v${version}/${name}` };
  };
  const nsis = installer(exe);
  const wix = installer(msi);
  // Keep the generic Windows fallback and explicit package-type slots; never
  // enroll Linux or macOS in the updater. No timestamp means stable reruns.
  return Buffer.from(
    `${JSON.stringify(
      {
        version,
        notes,
        platforms: { 'windows-x86_64': wix, 'windows-x86_64-nsis': nsis, 'windows-x86_64-msi': wix },
      },
      null,
      2,
    )}\n`,
  );
}

async function uploadMissing({ api, fetch, token, releaseId, files, hash }) {
  const existing = await api.listAssets(releaseId);
  const missing = [];
  // Verify every name before the first POST. A partial upload can be resumed
  // only with identical bytes; collisions (including incomplete assets) fail.
  for (const [name, bytes] of files) {
    const found = existing.filter((asset) => asset.name === name);
    if (!found.length) missing.push([name, bytes]);
    else if (found.length !== 1 || found[0].state !== 'uploaded' || found[0].size !== bytes.length || found[0].digest !== `sha256:${hash(bytes)}`) {
      throw new DraftError(`Release already contains a different asset: ${name}`);
    }
  }
  for (const [name, bytes] of missing) {
    try {
      const type = name.endsWith('.json') ? 'application/json' : /\.(sha256|sig)$/.test(name) ? 'text/plain' : 'application/octet-stream';
      const asset = await postJson(`https://uploads.github.com/repos/${releaseRepository}/releases/${releaseId}/assets?name=${encodeURIComponent(name)}`, {
        fetch,
        token,
        body: bytes,
        contentType: type,
        timeout: 120_000,
      });
      if (!Number.isSafeInteger(asset?.id) || asset.id <= 0) throw new Error();
    } catch {
      throw new DraftError(`Upload failed for ${name}; existing draft assets were left intact`);
    }
  }
}

async function assembleDraft({ platform, env, fetch, git }) {
  const { RELEASE_VERSION: version, RELEASE_SOURCE_SHA: sourceSha, GH_TOKEN: token, RELEASE_ID: pinnedId } = env;
  // Load these tools lazily: their preflight code also depends on the existing
  // read-only release client above.
  const [{ validateReleaseInputs }, { linuxAssetNames }, { positiveId, hex, hash, MAX_DMG }, artifactTools] = await Promise.all([
    import('./macos-release-preflight.mjs'),
    import('./linux-release-preflight.mjs'),
    import('./macos-notary-checkpoint.mjs'),
    import('./macos-notary-artifact.mjs'),
  ]);
  try {
    validateReleaseInputs({ ref: env.GITHUB_REF, version, sourceSha });
    if (
      !['windows', 'linux'].includes(platform) ||
      env.GITHUB_REPOSITORY !== releaseRepository ||
      !validSha(env.GITHUB_SHA) ||
      typeof token !== 'string' ||
      !token.trim() ||
      /[\r\n]/.test(token) ||
      ![env.GITHUB_REPOSITORY_ID, env.GITHUB_RUN_ID, env.GITHUB_RUN_ATTEMPT, env.RELEASE_ARTIFACT_ID, env.RELEASE_ARTIFACT_ATTEMPT].every(positiveId) ||
      Number(env.RELEASE_ARTIFACT_ATTEMPT) > Number(env.GITHUB_RUN_ATTEMPT) ||
      !hex(env.RELEASE_ARTIFACT_DIGEST, 64) ||
      (platform === 'linux' && (!positiveId(pinnedId) || !hex(env.DEB_SHA256, 64) || !hex(env.APPIMAGE_SHA256, 64)))
    )
      throw new Error();
  } catch {
    throw new DraftError('Invalid draft publication context');
  }
  if (!git.isAncestor(sourceSha, 'origin/main')) throw new DraftError('Release source_sha must be an ancestor of origin/main');
  const notes = git.fileAt(sourceSha, `docs/releases/v${version}.md`)?.trim().replaceAll('\r\n', '\n');
  if (!notes) throw new DraftError('Missing notes at the validated source');
  const exe = `Quorb_${version}_x64-setup.exe`;
  const msi = `Quorb_${version}_x64_en-US.msi`;
  const names = platform === 'windows' ? [exe, `${exe}.sig`, msi, `${msi}.sig`] : linuxAssetNames(version);
  const limits = Object.fromEntries(names.map((name) => [name, /\.(sha256|sig)$/.test(name) ? 4096 : MAX_DMG]));
  const archive = await loadArtifact({ env, fetch, platform, limits, ...artifactTools });
  const files = new Map(names.map((name) => [name, archive.get(name)]));
  if (platform === 'windows') {
    if (!files.get(exe).length || !files.get(msi).length) throw new DraftError('Empty Windows installer');
    files.set('latest.json', windowsManifest({ files, version, notes, exe, msi }));
  } else {
    for (const [name, expected] of [
      [names[0], env.DEB_SHA256],
      [names[2], env.APPIMAGE_SHA256],
    ]) {
      const bytes = files.get(name);
      if (!bytes.length || hash(bytes) !== expected || !files.get(`${name}.sha256`).equals(Buffer.from(`${expected}  ${name}\n`))) {
        throw new DraftError(`Linux bundle checksum mismatch: ${name}`);
      }
    }
  }
  const api = releaseReader({ fetch, token });
  const releaseId = await findOrCreateDraft({ api, token, fetch, version, sourceSha, notes, platform, pinnedId });
  await uploadMissing({ api, fetch, token, releaseId, files, hash });
  return releaseId;
}

export async function runDraftCommand({
  platform,
  env = process.env,
  fetch = globalThis.fetch,
  git = createGit(),
  output = console.log,
  error = console.error,
  outputReleaseId = (id) => {
    if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `release_id=${id}\n`);
  },
} = {}) {
  try {
    const releaseId = await assembleDraft({ platform, env, fetch, git });
    if (platform === 'windows') outputReleaseId(String(releaseId));
    output(`Draft v${env.RELEASE_VERSION} contains verified ${platform === 'windows' ? 'Windows' : 'Linux'} assets (ID ${releaseId}).`);
    return 0;
  } catch (cause) {
    error(cause instanceof DraftError ? cause.message : 'Draft assembly failed; inspect the run and existing release assets');
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Let this module finish evaluating before loading the artifact tools.
  void runDraftCommand({ platform: process.argv[2] }).then((status) => {
    process.exitCode = status;
  });
}
