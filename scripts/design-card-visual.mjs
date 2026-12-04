// CI-only layout verification: actual card JSX and production CSS, synthetic artwork/data, no backend.
import assert from 'node:assert/strict';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const dependencies = process.env.VISUAL_DEPS;
assert(dependencies, 'VISUAL_DEPS must point to the CI-only dependencies');
const { build } = await import(pathToFileURL(resolve(dependencies, 'esbuild/lib/main.js')));
const { chromium } = await import(pathToFileURL(resolve(dependencies, 'playwright/index.mjs')));
const bundle = await build({
  entryPoints: ['tests/design-card.fixture.test.ts'], bundle: true, write: false, platform: 'browser', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_API_URL': '"https://fixture.invalid/api"' },
  plugins: [{ name: 'fixture-routing', setup(builder) {
    builder.onResolve({ filter: /^next\/(navigation|link)$/ }, ({ path }) => ({ path, namespace: 'fixture' }));
    builder.onLoad({ filter: /.*/, namespace: 'fixture' }, ({ path }) => ({
      resolveDir: process.cwd(),
      contents: path.endsWith('navigation')
        ? 'export const useRouter = () => ({ push: (href) => { window.lastNavigation = href; }, replace() {}, back() {}, refresh() {}, prefetch() {} }); export const usePathname = () => "/fixture"; export const useParams = () => ({taskId:"fixture-task"}); export const useSearchParams = () => new URLSearchParams();'
        : 'import {createElement} from "react"; export default function Link({href,children,...props}) { return createElement("a",{...props,href},children); }',
    }));
  } }],
});
const styles = (await readdir('.next', { recursive: true })).filter((name) => name.endsWith('.css'));
assert(styles.length > 0, 'Production CSS must exist');
const css = (await Promise.all(styles.map((name) => readFile(resolve('.next', name), 'utf8')))).join('\n');
const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><style>html{font-family:Arial,sans-serif;--font-geist-sans:Arial}body{margin:0;padding:16px;background:#f6f7fb}#fixture{width:100%;max-width:1080px;margin:auto;min-width:0}</style></head><body><div id="fixture"></div><script src="/fixture.js"></script></body></html>`;
const server = createServer((req, res) => {
  res.setHeader('Content-Type', req.url === '/fixture.js' ? 'text/javascript' : 'text/html');
  res.end(req.url === '/fixture.js' ? bundle.outputFiles[0].text : html);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const output = resolve(process.env.RUNNER_TEMP ?? '.', 'design-card-visual');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
let scenarios = 0;
const failures = [];
// Every check runs; the failures are listed together at the end and fail the job.
function check(condition, message) {
  if (condition) return;
  failures.push(message);
  console.error(`AssertionError: ${message}`);
}
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

/** The open menu is fully inside the viewport and nothing covers or clips it. */
async function checkMenuPlacement(page, trigger, label) {
  await settle(page);
  const state = await page.getByRole('menu').evaluate((menu) => {
    const box = menu.getBoundingClientRect();
    const points = [[box.left + 12, box.top + 12], [box.right - 12, box.top + 12], [box.left + 12, box.bottom - 12],
      [box.right - 12, box.bottom - 12], [(box.left + box.right) / 2, (box.top + box.bottom) / 2]];
    return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, natural: menu.scrollHeight,
      viewWidth: document.documentElement.clientWidth, viewHeight: document.documentElement.clientHeight,
      uncovered: points.every(([x, y]) => menu.contains(document.elementFromPoint(x, y))) };
  });
  const anchor = await trigger.evaluate((button) => { const { top, bottom } = button.getBoundingClientRect(); return { top, bottom }; });
  const detail = JSON.stringify({ ...state, anchor });
  check(state.left >= 0 && state.right <= state.viewWidth, `${label}: menu outside viewport horizontally ${detail}`);
  check(state.top >= 0 && state.bottom <= state.viewHeight, `${label}: menu outside viewport vertically ${detail}`);
  check(state.uncovered, `${label}: menu clipped or covered ${detail}`);
  const fitsBelow = state.viewHeight - anchor.bottom >= state.natural + 16;
  const fitsAbove = anchor.top >= state.natural + 16;
  if (fitsBelow || fitsAbove) check(state.top >= anchor.bottom || state.bottom <= anchor.top, `${label}: menu covers its button ${detail}`);
}

/** Draws a scenario from scratch, so no state is left over from an earlier check. */
async function render(page, scenario) {
  const generation = await page.evaluate((state) => window.renderScenario(state), scenario);
  if (scenario.withdrawn) {
    // Removed designs stay collapsed until asked for, as in the app.
    await page.locator(`[data-generation="${generation}"]`).getByRole('button', { name: `Show ${scenario.count} removed designs`, exact: true }).click();
  }
  // Every fixture design has artwork, and a card shows a spinner before its image exists. So each card must have a loaded
  // image: checking only the images already on the page also passes when there are none.
  await page.waitForFunction(({ count, generation }) => {
    const cards = [...document.querySelectorAll('.design-card')];
    return document.querySelector('[data-generation]')?.dataset.generation === String(generation) && cards.length === count
      && cards.every((card) => {
        const image = card.querySelector('.design-card-preview img');
        return image?.complete && image.naturalWidth > 0;
      });
  }, { count: scenario.count, generation }).catch(async (error) => {
    const previews = await page.locator('.design-card-preview').evaluateAll((all) => all.map((preview) => preview.innerHTML.slice(0, 120)));
    throw new Error(`expected ${scenario.count} cards with loaded artwork, found previews ${JSON.stringify(previews)} (${error.message.split('\n')[0]})`);
  });
}

/** Card geometry relative to each card, and whether each labelled control can really be reached. */
const measureSection = (page) => page.locator('.design-card').evaluateAll((cards) => cards.map((card) => {
  const box = card.getBoundingClientRect();
  const preview = card.querySelector('.design-card-preview').getBoundingClientRect();
  const image = card.querySelector('.design-card-preview img').getBoundingClientRect();
  const title = card.querySelector('p[title]');
  const titleBox = title.getBoundingClientRect();
  const buttons = [...card.querySelectorAll('button')].filter((button) => button.textContent.trim());
  const controls = buttons.map((button) => {
    const rect = button.getBoundingClientRect();
    return { text: button.textContent.trim(), left: rect.left - box.left, top: rect.top - box.top, width: rect.width, height: rect.height };
  });
  const result = { row: box.top + window.scrollY, width: box.width, height: box.height, previewWidth: preview.width, previewHeight: preview.height,
    imageInside: image.left >= preview.left - 1 && image.right <= preview.right + 1 && image.top >= preview.top - 1 && image.bottom <= preview.bottom + 1,
    titleInside: titleBox.left >= box.left && titleBox.right <= box.right, titleHeight: titleBox.height,
    titleCut: title.scrollWidth > title.clientWidth, name: title.textContent, tooltip: title.title, controls };
  // Last, because it scrolls the page: every corner of the control must be on screen and on top.
  buttons.forEach((button, index) => {
    button.scrollIntoView({ block: 'center' });
    const rect = button.getBoundingClientRect();
    controls[index].reachable = [[rect.left + 5, rect.top + 5], [rect.right - 5, rect.top + 5], [rect.left + 5, rect.bottom - 5], [rect.right - 5, rect.bottom - 5]]
      .every(([x, y]) => button.contains(document.elementFromPoint(x, y)));
  });
  return result;
}));

/** The production regression: an unbroken filename must not change anything about the card that a short name gives. */
async function checkSectionCards(page, label, scenario) {
  check(await page.locator(`#design-section-${scenario.section}`).isVisible(), `${label}: missing section ${scenario.section}`);
  const long = await measureSection(page);
  await render(page, { ...scenario, longName: false });
  const short = await measureSection(page);
  results.push({ label: `${label}-filename-comparison`, long, short });
  const same = (a, b) => Math.abs(a - b) < 1;
  for (const [index, card] of long.entries()) {
    const title = `${label}: card ${index}`;
    const base = short[index];
    for (const key of ['width', 'height', 'previewWidth', 'previewHeight', 'titleHeight']) {
      check(same(card[key], base[key]), `${title}: filename changes ${key} from ${base[key]} to ${card[key]}`);
    }
    check(same(card.previewWidth, card.width) || same(card.previewWidth, card.width - 2), `${title}: preview ${card.previewWidth} wide in a ${card.width} card`);
    check(card.imageInside, `${title}: artwork leaves the preview`);
    check(card.titleInside && card.titleCut, `${title}: filename not truncated inside the card`);
    check(card.name.length > 400 && card.tooltip === card.name, `${title}: full filename not kept in the tooltip`);
    for (const [kind, measured] of [['long', card], ['short', base]]) {
      const names = measured.controls.map((button) => button.text);
      check(JSON.stringify(names) === JSON.stringify(scenario.controls), `${title}: ${kind} name controls ${JSON.stringify(names)}`);
      for (const button of measured.controls) check(button.reachable, `${title}: ${kind} name hides ${button.text}`);
    }
    for (const button of card.controls) {
      const match = base.controls.find(({ text }) => text === button.text);
      check(match && ['left', 'top', 'width', 'height'].every((key) => same(button[key], match[key])),
        `${title}: filename moves ${button.text} ${JSON.stringify({ long: button, short: match })}`);
      for (const other of long) if (same(other.row, card.row)) {
        const peer = other.controls.find(({ text }) => text === button.text);
        check(peer && same(peer.top, button.top) && same(peer.left, button.left), `${title}: ${button.text} not aligned across the row`);
      }
    }
  }
}

async function checkDecisionMenus(page, label, width, scenario) {
  const triggers = page.getByRole('button', { name: 'Change decision', exact: true });
  const trigger = triggers.first();
  const menu = page.getByRole('menu');
  const focused = (locator) => locator.evaluate((element) => element === document.activeElement);

  // Each step starts from a fresh render and reports under its own name, so one failure neither hides nor causes another.
  async function step(name, run) {
    const title = `${label}: menu ${name}`;
    try {
      await page.setViewportSize({ width, height: 1000 });
      await render(page, scenario);
      await page.evaluate(() => { window.scrollTo(0, 0); window.menuEvents = []; });
      await settle(page);
      check(await menu.count() === 0, `${title}: a menu is open before the step`);
      await run(title);
    } catch (error) {
      const state = await page.evaluate(() => ({
        events: window.menuEvents.slice(-15), focus: document.activeElement?.outerHTML.slice(0, 90),
        expanded: [...document.querySelectorAll('[aria-haspopup="menu"]')].map((button) => button.getAttribute('aria-expanded')),
        menus: document.querySelectorAll('[role="menu"]').length, scroll: window.scrollY, height: window.innerHeight,
      })).catch(() => null);
      check(false, `${title}: ${error.message.split('\n')[0]} ${JSON.stringify(state)}`);
      await page.screenshot({ path: resolve(output, `${label}-menu-${name.replace(/\W+/g, '-')}-failure.png`) }).catch(() => {});
    }
  }
  async function open(button = trigger) {
    await button.click();
    await menu.waitFor({ state: 'visible' });
    await settle(page);
  }
  const closed = async (how) => {
    await menu.waitFor({ state: 'hidden' }).catch(() => { throw new Error(`still open after ${how}`); });
  };

  for (let card = 0; card < scenario.count; card += 1) await step(`placement on card ${card}`, async (title) => {
    await open(triggers.nth(card));
    await page.screenshot({ path: resolve(output, `${label}-menu-${card}.png`) });
    await checkMenuPlacement(page, triggers.nth(card), title);
  });
  // The button at the bottom and top edge of a short window, and a window shorter than the menu.
  for (const [height, block] of [[420, 'end'], [420, 'start'], [150, 'end']]) await step(`placement in ${height}px window at ${block}`, async (title) => {
    await page.setViewportSize({ width, height });
    await trigger.evaluate((button, position) => { button.scrollIntoView({ block: position }); button.click(); }, block);
    await settle(page);
    await page.screenshot({ path: resolve(output, `${label}-menu-${height}-${block}.png`) });
    await checkMenuPlacement(page, trigger, title);
  });
  await step('arrow keys', async (title) => {
    await open();
    const items = menu.getByRole('menuitem');
    check(await focused(items.nth(0)), `${title}: first option not focused on open`);
    for (const [key, index] of [['ArrowDown', 1], ['End', 2], ['ArrowDown', 0], ['ArrowUp', 2], ['Home', 0]]) {
      await page.keyboard.press(key);
      check(await focused(items.nth(index)), `${title}: ${key} does not move to option ${index}`);
    }
  });
  await step('Escape', async (title) => {
    await open();
    await page.keyboard.press('Escape');
    await closed('Escape');
    check(await focused(trigger), `${title}: focus not returned to the button`);
  });
  for (const key of ['Tab', 'Shift+Tab']) await step(key, async (title) => {
    await open();
    await page.keyboard.press(key);
    await closed(key);
    const moved = await trigger.evaluate((button, offset) => {
      const stops = [...document.querySelectorAll('button:not(:disabled), a[href]')];
      return document.activeElement === stops[stops.indexOf(button) + offset];
    }, key === 'Tab' ? 1 : -1);
    check(moved, `${title}: focus does not continue from the button`);
  });
  await step('outside press', async () => {
    await open();
    await page.mouse.click(2, 2);
    await closed('a press outside');
  });
  await step('outside click without a press', async () => {
    await open();
    await page.evaluate(() => document.body.click());
    await closed('a click outside');
  });
  await step('second button click', async () => {
    await open();
    await trigger.click();
    await closed('a second click on its button');
    await open();
  });
  await step('opening another card', async (title) => {
    await open();
    // The first menu can cover the next card's button on narrow screens, so use the keyboard-style click there.
    await triggers.nth(1).evaluate((button) => button.click());
    await settle(page);
    check(await menu.count() === 1, `${title}: expected one open menu, found ${await menu.count()}`);
    check(await trigger.getAttribute('aria-expanded') === 'false', `${title}: first menu still open`);
  });
  await step('scrolling', async (title) => {
    await page.setViewportSize({ width, height: 420 });
    await trigger.evaluate((button) => { button.scrollIntoView({ block: 'end' }); button.click(); });
    await settle(page);
    await page.evaluate(() => window.scrollBy(0, -20));
    await checkMenuPlacement(page, trigger, `${title} with the button in view`);
    await page.setViewportSize({ width, height: 150 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await closed('scrolling its button out of view');
  });
  await step('resizing', async (title) => {
    await open();
    await page.setViewportSize({ width, height: 600 });
    await checkMenuPlacement(page, trigger, `${title} with the button in view`);
    await page.setViewportSize({ width, height: 150 });
    await closed('resizing its button out of view');
  });
  for (const option of ['Reopen for review', 'Request changes', 'Reject design']) await step(`choosing ${option}`, async (title) => {
    await open();
    await menu.getByRole('menuitem').filter({ hasText: option }).click();
    await closed('a choice');
    const dialog = page.getByRole('dialog');
    check(await dialog.isVisible(), `${title}: dialog not opened`);
    check(await focused(dialog.getByRole('textbox')), `${title}: focus not moved into the dialog`);
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    check(await focused(trigger), `${title}: focus not returned after Cancel`);
  });
  await page.setViewportSize({ width, height: 1000 });
}

try {
  for (const width of [1440, 1024, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(10_000);
    // What the page really received, for the failure messages.
    await page.addInitScript(() => {
      window.menuEvents = [];
      for (const type of ['pointerdown', 'click', 'keydown', 'scroll', 'resize']) window.addEventListener(type, (event) => {
        const target = event.target;
        window.menuEvents.push(`${type}${event.key ? `:${event.key}` : ''}@${target?.getAttribute?.('role') ?? target?.nodeName ?? 'window'}`);
      }, true);
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    await page.waitForFunction(() => typeof window.renderScenario === 'function');
    const cases = [
      { count: 1, status: 'APPROVED', permission: 'assignee', longName: false },
      { count: 3, status: 'APPROVED', permission: 'reviewer', longName: true },
      { count: 3, status: 'PENDING_APPROVAL', permission: 'reviewer', longName: true },
      { count: 3, status: 'CHANGES_REQUESTED', permission: 'assignee', longName: true },
      { count: 3, status: 'APPROVED', permission: 'integrator', longName: false },
      { count: 1, status: 'APPROVED', permission: 'readonly', longName: true, historical: true },
      { count: 3, status: 'DRAFT', permission: 'assignee', longName: true, section: 'drafts', controls: ['Download', 'Remove draft', 'Replace'] },
      { count: 3, status: 'REJECTED', permission: 'assignee', longName: true, withdrawn: true, section: 'removed', controls: ['View history', 'Download'] },
    ];
    for (const [index, scenario] of cases.entries()) {
      const label = `${width}-${index}-${scenario.permission}-${scenario.section ?? scenario.status}`;
      errors.length = 0;
      scenarios += 1;
      try {
      await render(page, scenario);
      const metrics = await page.locator('.design-card').evaluateAll((cards) => cards.map((card) => {
        const box = card.getBoundingClientRect();
        const preview = card.querySelector('.design-card-preview').getBoundingClientRect();
        const title = card.querySelector('p[title]');
        const controls = [...card.querySelectorAll('button')].map((button) => {
          const rect = button.getBoundingClientRect();
          return { text: button.textContent.trim(), left: rect.left, right: rect.right, bottom: rect.bottom, top: rect.top };
        });
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width, height: box.height,
          overflow: card.scrollWidth > card.clientWidth + 1, ratio: preview.width / preview.height,
          title: title?.getAttribute('title'), ellipsis: title && getComputedStyle(title).textOverflow === 'ellipsis',
          fit: getComputedStyle(card.querySelector('img')).objectFit, text: card.textContent, controls };
      }));
      await page.screenshot({ path: resolve(output, `${label}.png`), fullPage: true });
      results.push({ label, metrics });
      check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `${label}: page overflow`);
      for (const card of metrics) {
        check(!card.overflow, `${label}: card overflow`);
        check(card.width <= 321 && card.height < 640, `${label}: excessive card size`);
        check(Math.abs(card.ratio - 4 / 3) < 0.02, `${label}: preview ratio`);
        check(card.fit === 'contain', `${label}: artwork fit`);
        if (scenario.longName) check(card.title?.length > 400 && card.ellipsis, `${label}: filename tooltip/ellipsis`);
        for (const button of card.controls) check(button.left >= card.left - 1 && button.right <= card.right + 1
          && button.top >= card.top - 1 && button.bottom <= card.bottom + 1, `${label}: clipped control ${button.text}`);
        for (const button of card.controls) if (button.text) check(button.bottom - button.top <= 40, `${label}: squeezed control ${button.text}`);
        if (scenario.status === 'CHANGES_REQUESTED') check(card.text.includes('Revision Required'), `${label}: missing Revision Required`);
        if (scenario.status === 'PENDING_APPROVAL') check(card.text.includes('Pending Review'), `${label}: missing Pending Review`);
        if (scenario.permission === 'readonly') check(!card.controls.some((button) => /Upload|Return|Remove|Assign/.test(button.text)), `${label}: read-only card has edit controls`);
      }
      for (const left of metrics) for (const right of metrics) {
        if (Math.abs(left.top - right.top) < 1) check(Math.abs(left.height - right.height) < 1, `${label}: unequal row heights`);
      }
      const firstCard = page.locator('.design-card').first();
      const expected = scenario.controls ? [...scenario.controls] : ['Download', scenario.permission === 'reviewer' && scenario.status === 'PENDING_APPROVAL' ? 'Review' : 'View Design'];
      if (scenario.permission === 'assignee' && !scenario.controls) expected.push('Upload New Version', 'Remove Design');
      if (scenario.permission === 'assignee' && scenario.status === 'CHANGES_REQUESTED') expected.push('Return to Original Contributor', 'Assign to Someone Else');
      if (scenario.permission === 'integrator') expected.push('Integrate into task');
      for (const name of expected) check(await firstCard.getByRole('button', { name, exact: true }).isVisible(), `${label}: missing ${name}`);
      if (scenario.permission === 'reviewer' && scenario.status === 'APPROVED') await checkDecisionMenus(page, label, width, scenario);
      if (scenario.section) await checkSectionCards(page, label, scenario);
      } catch (error) {
        // A missing element or a timeout: keep the picture and go on with the other scenarios.
        check(false, `${label}: ${error.message}`);
        await page.screenshot({ path: resolve(output, `${label}-failure.png`) }).catch(() => {});
        await page.setViewportSize({ width, height: 1000 });
      }
      check(errors.length === 0, `${label}: browser errors ${errors.join('; ')}`);
    }
    await page.close();
  }
  if (failures.length > 0) {
    console.error(`Browser layout checks failed: ${failures.length} problem(s) in ${scenarios} scenarios; screenshots in ${output}`);
    process.exitCode = 1;
  } else console.log(`Browser layout checks passed: ${scenarios} scenarios; screenshots in ${output}`);
} finally {
  await writeFile(resolve(output, 'metrics.json'), JSON.stringify(results, null, 2));
  await writeFile(resolve(output, 'failures.json'), JSON.stringify(failures, null, 2));
  await browser.close();
  await new Promise((done) => server.close(done));
}
