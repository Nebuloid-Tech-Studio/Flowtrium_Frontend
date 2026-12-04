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
try {
  for (const width of [1440, 1024, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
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
      const label = `${width}-${index}-${scenario.permission}-${scenario.status}`;
      await page.screenshot({ path: resolve(output, `${label}.png`), fullPage: true });
      results.push({ label, metrics });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${label}: page overflow`);
      for (const card of metrics) {
        assert(!card.overflow, `${label}: card overflow`);
        assert(card.width <= 321 && card.height < 640, `${label}: excessive card size`);
        assert(Math.abs(card.ratio - 4 / 3) < 0.02, `${label}: preview ratio`);
        assert.equal(card.fit, 'contain');
        if (scenario.longName) assert(card.title?.length > 400 && card.ellipsis, `${label}: filename tooltip/ellipsis`);
        for (const button of card.controls) assert(button.left >= card.left - 1 && button.right <= card.right + 1
          && button.top >= card.top - 1 && button.bottom <= card.bottom + 1, `${label}: clipped control ${button.text}`);
        if (scenario.status === 'CHANGES_REQUESTED') assert(card.text.includes('Revision Required'));
        if (scenario.status === 'PENDING_APPROVAL') assert(card.text.includes('Pending Review'));
        if (scenario.permission === 'readonly') assert(!card.controls.some((button) => /Upload|Return|Remove|Assign/.test(button.text)));
      }
      for (const left of metrics) for (const right of metrics) {
        if (Math.abs(left.top - right.top) < 1) assert(Math.abs(left.height - right.height) < 1, `${label}: unequal row heights`);
      }
      const firstCard = page.locator('.design-card').first();
      const expected = ['Download', scenario.permission === 'reviewer' && scenario.status === 'PENDING_APPROVAL' ? 'Review' : 'View Design'];
      if (scenario.permission === 'assignee') expected.push('Upload New Version', 'Remove Design');
      if (scenario.permission === 'assignee' && scenario.status === 'CHANGES_REQUESTED') expected.push('Return to Original Contributor', 'Assign to Someone Else');
      if (scenario.permission === 'integrator') expected.push('Integrate into task');
      for (const name of expected) assert(await firstCard.getByRole('button', { name, exact: true }).isVisible(), `${label}: missing ${name}`);
      if (scenario.permission === 'reviewer' && scenario.status === 'APPROVED') {
        await page.getByRole('button', { name: 'Change decision', exact: true }).first().click();
        const menu = page.getByRole('menu');
        assert(await menu.isVisible(), `${label}: missing decision menu`);
        await page.screenshot({ path: resolve(output, `${label}-menu.png`), fullPage: true });
        const bounds = await menu.boundingBox();
        assert(bounds.x >= 0 && bounds.x + bounds.width <= width, `${label}: menu outside viewport`);
      }
      assert.deepEqual(errors, [], `${label}: browser errors`);
    }
    await page.close();
  }
  console.log(`Browser layout checks passed: ${results.length} scenarios; screenshots in ${output}`);
} finally {
  await writeFile(resolve(output, 'metrics.json'), JSON.stringify(results, null, 2));
  await browser.close();
  await new Promise((done) => server.close(done));
}
