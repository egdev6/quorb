import assert from 'node:assert/strict';
import { makeFixture } from './fixtures/app.mjs';
import { captureView, settle } from './harness.mjs';
import { LOCALES } from './views.mjs';

const locale = 'es';
const labels = LOCALES[locale];
const settingsZoom = 1.5;
export const zoomProfiles = [
  { id: 'default', viewport: { width: 693, height: 613 }, textScale: 1 },
  { id: 'minimum', viewport: { width: 480, height: 520 }, textScale: 1 },
  { id: 'default-text125', viewport: { width: 693, height: 613 }, textScale: 1.25 },
  { id: 'minimum-text125', viewport: { width: 480, height: 520 }, textScale: 1.25 },
];

function fixture(...args) {
  const data = makeFixture(...args);
  data.responses.get_config.settingsZoom = settingsZoom;
  return data;
}

// A root-only bump misses typography defined in px. Scale resolved sizes once, before
// any measurement, without changing CSS pixels, spacing, media queries or raster DPR.
function scaleText(factor) {
  const sizes = [...document.body.querySelectorAll('*')]
    .filter((el) => el instanceof HTMLElement)
    .map((el) => {
      const { fontSize, lineHeight } = getComputedStyle(el);
      return [el, Number.parseFloat(fontSize), Number.parseFloat(lineHeight)];
    });
  for (const [el, fontSize, lineHeight] of sizes) {
    el.style.setProperty('font-size', `${fontSize * factor}px`, 'important');
    if (Number.isFinite(lineHeight)) el.style.setProperty('line-height', `${lineHeight * factor}px`, 'important');
  }
}

function inspectSettings(main) {
  const epsilon = 1; // Quantization of scroll sizes and fractional client rectangles.
  const screen = document.documentElement;
  const content = main.querySelector('.q-settings__content');
  const footer = main.querySelector('footer');
  const horizontal = new Set();
  const vertical = new Set();
  const controls =
    'button, a[href], input:not([type=hidden]), select, textarea, summary, [tabindex="0"], [role="slider"], [role="switch"], [role="combobox"], [role="tab"], [role="radio"], [role="checkbox"]';
  const describe = (el) => {
    const caption = el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent?.trim();
    return `${el.getAttribute('role') || el.localName}${caption ? ` «${caption.replace(/\s+/g, ' ').slice(0, 60)}»` : ''}`;
  };
  const painted = (el) => {
    if (el.ownerSVGElement || el.closest('[inert]') || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    const { width, height } = el.getBoundingClientRect();
    const { clip, clipPath } = getComputedStyle(el);
    // Exclude the deliberately visually hidden labels and native form mirrors, not aria-hidden art.
    return width > 1 && height > 1 && clip === 'auto' && clipPath !== 'inset(50%)';
  };
  const boxOf = (el) => {
    const { left, top } = el.getBoundingClientRect();
    const x = left + el.clientLeft;
    const y = top + el.clientTop;
    return { left: x, right: x + el.clientWidth, top: y, bottom: y + el.clientHeight };
  };
  const hardClip = (overflow) => overflow === 'hidden' || overflow === 'clip';
  const userScroll = (overflow) => overflow === 'auto' || overflow === 'scroll';
  const overflowAncestors = (start) => {
    const ancestors = [];
    for (let el = start; el; el = el.parentElement) {
      const { display, overflowX, overflowY, textOverflow, direction } = getComputedStyle(el);
      if (display === 'inline' || display === 'contents' || (overflowX === 'visible' && overflowY === 'visible')) continue;
      ancestors.push({ el, overflowX, overflowY, textOverflow, direction });
    }
    return ancestors;
  };
  const fitsX = (box, limit) => box.left >= limit.left - epsilon && box.right <= limit.right + epsilon;
  const fitsY = (box, limit) => box.top >= limit.top - epsilon && box.bottom <= limit.bottom + epsilon;
  const textNodes = (el) => [...el.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
  const explicitlyNamed = (el) =>
    el.getAttribute('aria-label')?.trim() ||
    el
      .getAttribute('aria-labelledby')
      ?.split(/\s+/)
      .some((id) => document.getElementById(id)?.textContent.trim()) ||
    [...(el.labels ?? [])].some((label) => label.textContent.trim());
  const hasTextAlternative = (el) => {
    const namedByContent = el.closest('button, a[href], summary, [role="button"], [role="option"], [role="tab"]');
    const exposed = !el.closest('[aria-hidden="true"]');
    return (
      el.closest('[title]')?.getAttribute('title').trim() ||
      (exposed && explicitlyNamed(el)) ||
      (namedByContent && (explicitlyNamed(namedByContent) || (exposed && namedByContent.textContent.trim())))
    );
  };
  const horizontallyCut = (rect, ancestors, mayElide) => {
    let { left, right } = rect;
    for (const { el, overflowX, textOverflow, direction } of ancestors) {
      if (!hardClip(overflowX) && !userScroll(overflowX)) continue;
      const port = boxOf(el);
      if (userScroll(overflowX)) {
        // Propagate the best reachable position of each edge, not its current
        // scroll position. A later hard clip may still make an edge unreachable.
        const travel = el.scrollWidth - el.clientWidth;
        if (travel > epsilon) {
          const max = direction === 'rtl' ? 0 : travel;
          left = Math.min(port.right, left + el.scrollLeft - (max - travel));
          right = Math.max(port.left, right - (max - el.scrollLeft));
        }
      } else if (!fitsX({ left, right }, port)) {
        if (!mayElide || textOverflow !== 'ellipsis' || !hasTextAlternative(el)) return true;
        // Only the visible part of a named ellipsis can meet an outer clip.
        left = Math.max(port.left, Math.min(port.right, left));
        right = Math.min(port.right, Math.max(port.left, right));
      }
    }
    return false;
  };
  const dimensions = { clientHeight: main.clientHeight, scrollHeight: main.scrollHeight, clientWidth: main.clientWidth, scrollWidth: main.scrollWidth };
  const elements = [...document.body.querySelectorAll('*')].filter(painted);
  for (const el of elements) {
    // Wrapped text has one rect per line. A scrollWidth mismatch on its own
    // is not evidence that any of those lines are lost behind a hard clip.
    const mayElide = getComputedStyle(el).display === 'inline' && Boolean(el.textContent?.trim()) && !el.matches(controls);
    const parents = overflowAncestors(el.parentElement);
    if ([...el.getClientRects()].some((box) => horizontallyCut(box, parents, mayElide))) {
      horizontal.add(`${describe(el)} crosses its horizontal clip`);
      continue;
    }
    const text = textNodes(el);
    if (!text.length) continue;
    const ancestors = overflowAncestors(el);
    const range = document.createRange();
    if (
      text.some((node) => {
        range.selectNodeContents(node);
        return [...range.getClientRects()].some((box) => horizontallyCut(box, ancestors, true));
      })
    )
      horizontal.add(`${describe(el)} text is clipped horizontally`);
  }

  function visibleBox(el) {
    const limit = { left: 0, right: screen.clientWidth, top: 0, bottom: screen.clientHeight };
    for (const { el: parent, overflowX, overflowY } of overflowAncestors(el.parentElement)) {
      const port = boxOf(parent);
      if (overflowX !== 'visible') {
        limit.left = Math.max(limit.left, port.left);
        limit.right = Math.min(limit.right, port.right);
      }
      if (overflowY !== 'visible') {
        limit.top = Math.max(limit.top, port.top);
        limit.bottom = Math.min(limit.bottom, port.bottom);
      }
    }
    if (content.contains(el)) limit.bottom = Math.min(limit.bottom, footer.getBoundingClientRect().top);
    return limit;
  }

  function scrollAsUser(el, block) {
    // scrollIntoView can move overflow:hidden containers programmatically.
    // Do not mistake that for content reachable via normal scrolling.
    const locked = overflowAncestors(el.parentElement).map(({ el: parent, overflowX, overflowY }) => ({
      parent,
      left: hardClip(overflowX) ? parent.scrollLeft : undefined,
      top: hardClip(overflowY) ? parent.scrollTop : undefined,
    }));
    el.scrollIntoView({ block, inline: 'nearest', behavior: 'instant' });
    for (const { parent, left, top } of locked) {
      if ((left !== undefined && left !== parent.scrollLeft) || (top !== undefined && top !== parent.scrollTop)) {
        parent.scrollTo({ left, top, behavior: 'instant' });
      }
    }
  }

  const focusTargets = elements.filter((el) => el.matches(controls));
  if (!focusTargets.some((el) => content.contains(el))) vertical.add('No controls in the Settings content');
  const canScroll = dimensions.scrollHeight > dimensions.clientHeight + epsilon;
  if (canScroll && !userScroll(getComputedStyle(main).overflowY)) vertical.add('main has no user-scrollable vertical overflow');
  for (const el of focusTargets) {
    let failure;
    for (const block of ['start', 'center', 'end']) {
      scrollAsUser(el, block);
      const bounds = el.getBoundingClientRect();
      const limit = visibleBox(el);
      if (!fitsX(bounds, limit) || !fitsY(bounds, limit)) {
        failure = 'is not fully visible after scrolling';
      } else if (
        !el.closest(':disabled, [aria-disabled="true"]') &&
        !el.contains(document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2))
      ) {
        failure = 'is covered after scrolling';
      } else {
        failure = undefined;
        break;
      }
    }
    if (failure) vertical.add(`${describe(el)} ${failure}`);
  }
  const last = elements.findLast((el) => content.contains(el) && (el.matches(controls) || textNodes(el).length));
  if (!last) vertical.add('No last content element to check');
  else {
    scrollAsUser(last, 'end');
    // The tail must clear the sticky footer at the actual scroll end. A long
    // paragraph need not be fully visible all at once to be readable.
    main.scrollTop = main.scrollHeight;
    const { bottom } = last.getBoundingClientRect();
    const limit = visibleBox(last);
    if (bottom < limit.top - epsilon || bottom > limit.bottom + epsilon) vertical.add(`last ${describe(last)} is not visible at the scroll end`);
  }
  const scrollEnd = main.scrollTop;
  if (canScroll && Math.abs(scrollEnd - (dimensions.scrollHeight - dimensions.clientHeight)) > epsilon) vertical.add('main cannot reach its scroll end');
  return { dimensions, controls: focusTargets.length, scrollEnd, horizontal: [...horizontal], vertical: [...vertical] };
}

export function captureSettingsZoom(context, url, profile, panel, version) {
  const view = { ...profile, panel, name: `${profile.id}-${panel}`, label: 'settings' };
  return captureView(
    context,
    url,
    locale,
    view,
    version,
    async (page) => {
      const main = page.getByRole('main');
      const heading = main.getByRole('heading', { level: 1 });
      const headingSize = () => heading.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize));
      const before = await headingSize();
      if (profile.textScale > 1) {
        await page.evaluate(scaleText, profile.textScale);
        await settle(page);
      }
      assert.equal(await headingSize(), before * profile.textScale, 'The large text case must actually reflow text at the same viewport');
      assert.deepEqual(await page.evaluate(() => ({ width: innerWidth, height: innerHeight })), profile.viewport);

      const nav = page.getByRole('navigation', { name: labels.settingsNav, exact: true });
      const item = nav.getByRole('button', { name: labels.panels[panel][0], exact: true });
      const expand = page.getByRole('button', { name: 'Expandir el menú', exact: true });
      await item.click({ trial: true }); // Real activation and aria-current were checked by captureView.
      await expand.click({ trial: true });
      await page.mouse.move(0, 0);
      await main.evaluate((el) => el.scrollTo(0, 0));
      const shot = () => page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
      const top = await shot();
      const result = await main.evaluate(inspectSettings);
      const end = await shot();
      return { ...result, top, end };
    },
    { fixture },
  );
}
