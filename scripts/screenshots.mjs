// Captures the screenshots used in README.md and docs/.
// Usage: npm run build && npm run preview, then `node scripts/screenshots.mjs`
import puppeteer from 'puppeteer';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://localhost:4173';
const OUT = process.env.OUT_DIR ?? 'docs/screenshots';

const SHOTS = [
  { name: 'lesson-01', hash: '#/lesson/1/1', width: 1440, height: 900 },
  { name: 'lesson-06-nms', hash: '#/lesson/6/4', width: 1440, height: 900 },
  { name: 'lesson-10-metrics', hash: '#/lesson/10/5', width: 1440, height: 900 },
  { name: 'mobile', hash: '#/lesson/6/4', width: 390, height: 844, mobile: true },
];

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
});

const page = await browser.newPage();
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(String(err)));

await mkdir(OUT, { recursive: true });

for (const shot of SHOTS) {
  await page.setViewport({
    width: shot.width,
    height: shot.height,
    deviceScaleFactor: shot.mobile ? 2 : 1,
    isMobile: Boolean(shot.mobile),
    hasTouch: Boolean(shot.mobile),
  });
  await page.goto(`${BASE}/${shot.hash}`, { waitUntil: 'networkidle0' });
  await new Promise((resolve) => setTimeout(resolve, 350));
  await page.screenshot({ path: `${OUT}/${shot.name}.png` });
  console.log(`wrote ${OUT}/${shot.name}.png`);
}

await browser.close();

if (errors.length) {
  console.error('console errors:', errors.slice(0, 10));
  process.exitCode = 1;
}
