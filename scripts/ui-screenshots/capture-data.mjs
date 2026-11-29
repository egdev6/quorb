import { createHash } from 'node:crypto';

export function buildManifest(captures) {
  const screenshots = captures.map(({ view, locale, png }) => ({
    view,
    locale,
    // Playwright returns PNG bytes. IHDR contains the actual raster size.
    width: png.readUInt32BE(16),
    height: png.readUInt32BE(20),
    sha256: createHash('sha256').update(png).digest('hex'),
  }));
  const key = ({ locale, view }) => `${locale}/${view}`;
  return { screenshots: screenshots.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)) };
}

export function captureProblems({ unknownInvokes, pageErrors, networkErrors, emptyRoot, renderError }) {
  return [
    ...(unknownInvokes.length ? [`Unexpected Tauri invokes: ${unknownInvokes.toSorted().join(', ')}`] : []),
    ...pageErrors.map((error) => `Page error: ${error}`),
    ...networkErrors,
    ...(emptyRoot ? ['Empty #root'] : []),
    ...(renderError ? [`Render failed: ${renderError}`] : []),
  ];
}
