export const releaseRepository = 'egdev6/quorb';

const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const validSha = (value) => typeof value === 'string' && /^[0-9a-f]{40}$/.test(value) && value === value.trim();

async function readJson(response, signal) {
  if (!response?.ok || response.status !== 200 || typeof response.body?.getReader !== 'function') throw new Error();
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
    const response = await fetch(`https://api.github.com/repos/${releaseRepository}${route}`, {
      method: 'GET',
      redirect: 'error',
      signal,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' },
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
  };
}
