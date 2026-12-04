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

async function checkDecisionMenus(page, label, width) {
  const triggers = page.getByRole('button', { name: 'Change decision', exact: true });
  const menu = page.getByRole('menu');
  for (let card = 0; card < await triggers.count(); card += 1) {
    const trigger = triggers.nth(card);
    await trigger.click();
    check(await menu.isVisible(), `${label}: missing decision menu on card ${card}`);
    await settle(page);
    await page.screenshot({ path: resolve(output, `${label}-menu-${card}.png`) });
    await checkMenuPlacement(page, trigger, `${label}: card ${card}`);
    await page.keyboard.press('ArrowDown');
    check(await menu.getByRole('menuitem').nth(1).evaluate((item) => item === document.activeElement), `${label}: arrow keys do not move in the menu`);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    check(await trigger.evaluate((button) => button === document.activeElement), `${label}: Escape does not return focus`);
  }
  const trigger = triggers.first();
  // The button at the bottom and top edge of a short window, and a window shorter than the menu.
  for (const [height, block] of [[420, 'end'], [420, 'start'], [150, 'end']]) {
    await page.setViewportSize({ width, height });
    await trigger.evaluate((button, position) => { button.scrollIntoView({ block: position }); button.click(); }, block);
    await settle(page);
    await page.screenshot({ path: resolve(output, `${label}-menu-${height}-${block}.png`) });
    await checkMenuPlacement(page, trigger, `${label}: ${height}px window, button at ${block}`);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
  }
  await page.setViewportSize({ width, height: 1000 });
  await trigger.click();
  await page.mouse.click(2, 2);
  await menu.waitFor({ state: 'hidden' });
  await trigger.click();
  await trigger.click();
  await menu.waitFor({ state: 'hidden' });
  await trigger.click();
  await menu.getByRole('menuitem').filter({ hasText: 'Reject design' }).click();
  check(await page.getByRole('dialog').isVisible(), `${label}: choosing a decision does not open its dialog`);
  check(!(await menu.isVisible()), `${label}: menu stays open after a choice`);
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
}

try {
  for (const width of [1440, 1024, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(10_000);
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
    ];
    for (const [index, scenario] of cases.entries()) {
      const label = `${width}-${index}-${scenario.permission}-${scenario.status}`;
      errors.length = 0;
      try {
      const generation = await page.evaluate((state) => window.renderScenario(state), scenario);
      await page.waitForFunction(({ count, generation }) => document.querySelector('[data-generation]')?.dataset.generation === String(generation)
        && document.querySelectorAll('.design-card').length === count
        && [...document.querySelectorAll('.design-card img')].every((image) => image.complete && image.naturalWidth > 0), { count: scenario.count, generation });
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
      const expected = ['Download', scenario.permission === 'reviewer' && scenario.status === 'PENDING_APPROVAL' ? 'Review' : 'View Design'];
      if (scenario.permission === 'assignee') expected.push('Upload New Version', 'Remove Design');
      if (scenario.permission === 'assignee' && scenario.status === 'CHANGES_REQUESTED') expected.push('Return to Original Contributor', 'Assign to Someone Else');
      if (scenario.permission === 'integrator') expected.push('Integrate into task');
      for (const name of expected) check(await firstCard.getByRole('button', { name, exact: true }).isVisible(), `${label}: missing ${name}`);
      if (scenario.permission === 'reviewer' && scenario.status === 'APPROVED') await checkDecisionMenus(page, label, width);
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
    console.error(`Browser layout checks failed: ${failures.length} problem(s) in ${results.length} scenarios; screenshots in ${output}`);
    process.exitCode = 1;
  } else console.log(`Browser layout checks passed: ${results.length} scenarios; screenshots in ${output}`);
} finally {
  await writeFile(resolve(output, 'metrics.json'), JSON.stringify(results, null, 2));
  await writeFile(resolve(output, 'failures.json'), JSON.stringify(failures, null, 2));
  await browser.close();
  await new Promise((done) => server.close(done));
}
