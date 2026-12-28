import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function readyGlobe(page) {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Pause rotation', exact: true })).toBeEnabled();
  await page.waitForTimeout(500);
}

test('Earth rotation, pause, drag, keyboard, reset, and appearance layers', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await readyGlobe(page);
  const canvas = page.locator('canvas');
  const before = await canvas.screenshot();
  await page.waitForTimeout(600);
  expect((await canvas.screenshot()).equals(before)).toBe(false);
  await page.getByRole('button', { name: 'Pause rotation', exact: true }).click();
  // A single 600ms sample failed about half the time on software GL, also before November 2026.
  // Poll for two identical frames instead: a globe that kept moving after pause would still fail.
  let paused;
  await expect.poll(async () => {
    paused = await canvas.screenshot();
    await page.waitForTimeout(600);
    return (await canvas.screenshot()).equals(paused);
  }).toBe(true);
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  expect((await canvas.screenshot()).equals(paused)).toBe(false);
  const rect = await canvas.boundingBox();
  const beforeDrag = await canvas.screenshot();
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * 0.7, rect.y + rect.height / 2, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  expect((await canvas.screenshot()).equals(beforeDrag)).toBe(false);
  await page.getByRole('button', { name: 'Reset view', exact: true }).click();
  for (const name of ['Night', 'Clouds', 'True colour']) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Countries', exact: true }).click();
  await expect(page.getByLabel('Explore a country')).toBeEnabled();
  await page.getByLabel('Explore a country').selectOption({ label: 'Ghana' });
  await expect(page.locator('.globe-status')).toContainText('Ghana');
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByLabel('Explore a country')).toHaveValue('');
  expect(errors).toEqual([]);
});

test('city lights finish loading before rotation can be paused', async ({ page }) => {
  let nightLoaded = false;
  await page.route('**/earth-night.webp', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
    nightLoaded = true;
  });
  await page.goto('/');
  const pause = page.getByRole('button', { name: 'Pause rotation', exact: true });
  await expect(pause).toBeEnabled();
  expect(nightLoaded).toBe(true);
  // The stage fades in over 600ms. A screenshot taken during that fade will not match a later one.
  await expect(page.locator('.globe-canvas')).toHaveCSS('opacity', '1');
  const canvas = page.locator('canvas');
  await pause.click();
  await expect.poll(async () => {
    const first = await canvas.screenshot();
    await page.waitForTimeout(250);
    return (await canvas.screenshot()).equals(first);
  }).toBe(true);
});

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`country selection centres the chosen landmass (${reducedMotion})`, async ({ page }) => {
    test.setTimeout(120000); // Six picks on software-rendered country geometry.
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await page.getByRole('button', { name: 'Countries', exact: true }).click();
    const selector = page.getByLabel('Explore a country');
    const canvas = page.locator('canvas');
    // Start from a rotated globe, then cross hemispheres and the date line.
    await page.getByRole('button', { name: 'Rotate Earth right', exact: true }).click();
    for (const name of ['Ghana', 'Japan', 'Brazil', 'Australia', 'Fiji', 'France']) {
      await selector.selectOption({ label: name });
      await page.waitForTimeout(reducedMotion === 'reduce' ? 150 : 1200);
      await page.getByRole('button', { name: 'Clear', exact: true }).click();
      // Picking the centre must identify the country, not just update its label.
      const rect = await canvas.boundingBox();
      await canvas.click({ position: { x: rect.width / 2, y: rect.height / 2 } });
      await expect(page.locator('.globe-status strong')).toHaveText(name);
    }
  });
}

test('responsive layouts, saved themes, navigation, filters, and image dialogs', async ({ page }) => {
  await readyGlobe(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I build software people can rely on.');
  await expect(page.getByRole('link', { name: /See my résumé, PDF/ })).toHaveAttribute('href', '/resume.pdf');
  await expect(page.getByRole('link', { name: "Let's build something" })).toHaveAttribute('href', /mailto:dogbeblessingkwame@gmail\.com\?subject=Project%20enquiry/);
  await expect(page.locator('#home')).toContainText('Edmund Blessing · Software engineer in Accra');
  await expect(page.locator('header').first().getByRole('link', { name: /home$/i })).toHaveText(/^EB/);
  // The old GitHub account name now returns 404; links must use the current handle.
  await expect(page.locator('a[href*="github.com/GeekKwame"]')).toHaveCount(0);
  await expect(page.locator('#contact a[href="https://github.com/edmund-dogbe"]')).toHaveCount(1);
  await expect(page.locator('#services li')).toHaveCount(5);
  // Skills merged into Services; links to the old section must still land.
  await expect(page.locator('#services #skills')).toHaveCount(1);
  await expect(page.getByText(/\bResume\b/)).toHaveCount(0); // Spelled "résumé" everywhere.
  await expect(page.locator('#experience')).toContainText('Data Entry, Returns Processing & IT Support Intern');
  await expect(page.locator('#experience img[alt$=" logo"]')).toHaveCount(9);
  const graLogo = page.getByAltText('Ghana Revenue Authority (GRA) logo');
  await graLogo.scrollIntoViewIfNeeded();
  await expect(graLogo).toBeVisible();
  await expect.poll(() => graLogo.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  for (const alt of ['KNUST logo', 'HubbleMind logo', 'Lerato Consult logo', 'Zidio Development logo']) {
    const logo = page.getByAltText(alt);
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  // The header hides while scrolling down, so return to the top before using it.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10);
  await page.getByRole('switch', { name: 'Dark theme' }).click();
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'false');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.locator('#main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('navigation', { name: 'Site menu' }).getByRole('link', { name: /Projects/ }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('a[href*="github.com/GeekKwame"]')).toHaveCount(0);
  // The KORA demo was suspended; only keep `links.live` while a demo is reachable.
  await expect(page.locator('#kora').getByRole('link', { name: /live demo/i })).toHaveCount(0);
  await expect(page.locator('#kora').getByRole('link', { name: /source on GitHub/i })).toHaveCount(1);
  await page.getByRole('button', { name: /Geospatial/ }).click();
  await expect(page).toHaveURL(/focus=geospatial/);
  await expect(page.locator('article')).toHaveCount(2);
  // Inline figures use the display-sized WebP; the dialog opens the full-resolution map.
  await expect(page.locator('#ghana-cocoa-belt figure > button img')).toHaveAttribute('src', /ghana-cocoa-belt-1600-[^/]+\.webp$/);
  await page.getByRole('button', { name: /Enlarge figure/ }).first().click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await expect(page.locator('dialog[open] img')).toHaveAttribute('src', /ghana-cocoa-belt-[^/]+\.png$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.getByRole('link', { name: 'Back to top', exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(100);
});

test('WCAG automated checks on both routes, both themes, and mobile menu', async ({ page }) => {
  for (const path of ['/', '/projects']) {
    await page.goto(path);
    await page.waitForTimeout(800);
    for (const theme of ['dark', 'light']) {
      if (theme === 'light') await page.getByRole('switch', { name: 'Dark theme' }).click();
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(result.violations, `${path} ${theme}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`).toEqual([]);
    }
    await page.getByRole('switch', { name: 'Dark theme' }).click();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('reduced motion stays still, accepts keyboard input, and responds to preference changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.globe-canvas')).toHaveClass(/is-ready/);
  await page.waitForTimeout(1000);
  await expect(page.getByRole('button', { name: 'Reduced motion' })).toBeDisabled();
  const canvas = page.locator('canvas');
  const before = await canvas.screenshot();
  await page.waitForTimeout(700);
  expect((await canvas.screenshot()).equals(before)).toBe(true);
  await canvas.focus();
  await page.keyboard.press('ArrowLeft');
  expect((await canvas.screenshot()).equals(before)).toBe(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.getByRole('button', { name: 'Pause rotation', exact: true })).toBeEnabled();
});

test('WebGL and texture failures leave the portfolio usable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes('webgl') ? null : getContext.call(this, type, ...args);
    };
  });
  await page.goto('/');
  await expect(page.getByText('Interactive Earth is unavailable. You can still explore all my work below.')).toBeVisible();
  await expect(page.getByRole('link', { name: "See what I've built", exact: true })).toBeVisible();
  // Without WebGL a retry cannot help, so none is offered.
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
  await expect(page.locator('#contact')).toContainText('dogbeblessingkwame@gmail.com');
});

test('failed textures, country data retry, and context loss have honest fallbacks', async ({ page }) => {
  await page.route('**/earth-blue-marble.webp', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByText('Interactive Earth is unavailable. You can still explore all my work below.')).toBeVisible();
  await page.unroute('**/earth-blue-marble.webp');
  await page.route('**/countries.geojson', (route) => route.fulfill({ status: 503, body: 'Unavailable' }));
  await readyGlobe(page);
  await page.getByRole('button', { name: 'Countries', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Retry countries' })).toBeVisible();
  await expect(page.locator('.globe-status')).not.toContainText('Select a country');
  await page.unroute('**/countries.geojson');
  await page.getByRole('button', { name: 'Retry countries' }).click();
  await expect(page.getByLabel('Explore a country')).toBeEnabled();
  await page.locator('canvas').evaluate((canvas) => canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await expect(page.getByText('Interactive Earth is unavailable. You can still explore all my work below.')).toBeVisible();
  // A lost context can recover: Try again remounts the scene through its normal cleanup path.
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('button', { name: 'Pause rotation', exact: true })).toBeEnabled();
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('a selected country, including Ghana, stands out from its neighbours', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // Country flights finish instantly.
  await page.goto('/');
  await page.getByRole('button', { name: 'Countries', exact: true }).click();
  await page.getByLabel('Explore a country').selectOption({ label: 'Ghana' });
  await expect(page.locator('.globe-status strong')).toHaveText('Ghana');
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  const png = await page.locator('canvas').screenshot();
  // Average 5 x 5 blocks at the centre (Ghana) and about 5 degrees west (Côte d'Ivoire).
  const [ghana, ivoire] = await page.evaluate(async (base64) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    context.drawImage(bitmap, 0, 0);
    const mean = (x, y) => {
      const { data } = context.getImageData(x - 2, y - 2, 5, 5);
      const sum = [0, 0, 0];
      for (let i = 0; i < data.length; i += 4) { sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2]; }
      return sum.map((v) => v / 25);
    };
    const cx = Math.round(bitmap.width / 2); const cy = Math.round(bitmap.height / 2);
    return [mean(cx, cy), mean(cx - Math.round(bitmap.width * 0.046), cy)];
  }, png.toString('base64'));
  const distance = Math.hypot(ghana[0] - ivoire[0], ghana[1] - ivoire[1], ghana[2] - ivoire[2]);
  expect(distance, `Ghana ${ghana.map(Math.round)} vs Côte d'Ivoire ${ivoire.map(Math.round)}`).toBeGreaterThan(180); // white selection measured 246, the old mint 110
});

test('Work leads with File Service, and its drawing always ends complete', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#work h3')).toHaveText([/File Service/, /YɛnCare/, /Event-Connect/, /Ghana Cocoa Belt/]);
  const lead = page.locator('#work article').first();
  await expect(lead.getByRole('img', { name: /404, not 403/ })).toHaveCount(1); // One layout per width.
  await lead.locator('.drawing').scrollIntoViewIfNeeded();
  await expect(lead.locator('.drawing')).toHaveClass(/is-playing/);
  // The finished drawing has no leftover animation state, so it cannot replay or stay half drawn.
  await expect(lead.locator('.drawing')).not.toHaveClass(/is-(armed|playing)/);
  await expect(lead.locator('.drawing-wide .outcome').first()).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await expect(lead.locator('.drawing')).not.toHaveClass(/is-(armed|playing)/);
});

test('project deep links land just below the header', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/#yencare');
  await expect.poll(() => page.locator('#yencare').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThanOrEqual(100);
  expect(await page.locator('#yencare').evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(64);
});

test('WebGL stops drawing offscreen and disposes on route changes', async ({ page }) => {
  await page.addInitScript(() => {
    window.drawCount = 0;
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      window.drawCount += 1;
      return draw.apply(this, args);
    };
  });
  await readyGlobe(page);
  const count = await page.evaluate(() => window.drawCount);
  await expect.poll(() => page.evaluate(() => window.drawCount)).toBeGreaterThan(count);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const hiddenCount = await page.evaluate(() => window.drawCount);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => window.drawCount)).toBe(hiddenCount);
  const cdp = await page.context().newCDPSession(page);
  for (let i = 0; i < 3; i += 1) {
    await page.locator('footer').getByRole('link', { name: /All projects/i }).click();
    await expect(page.locator('canvas')).toHaveCount(0);
    await page.waitForTimeout(150);
    await cdp.send('HeapProfiler.collectGarbage');
    const prototype = (await cdp.send('Runtime.evaluate', { expression: 'HTMLCanvasElement.prototype' })).result;
    const canvases = (await cdp.send('Runtime.queryObjects', { prototypeObjectId: prototype.objectId })).objects;
    const retained = (await cdp.send('Runtime.callFunctionOn', {
      objectId: canvases.objectId, functionDeclaration: 'function() { return this.length; }', returnByValue: true,
    })).result.value;
    await cdp.send('Runtime.releaseObject', { objectId: canvases.objectId });
    await cdp.send('Runtime.releaseObject', { objectId: prototype.objectId });
    expect(retained, 'Detached canvases must not be retained by document listeners').toBe(0);
    await page.locator('header').first().getByRole('link', { name: /home$/i }).click();
    await expect(page.locator('canvas')).toHaveCount(1);
    await page.locator('footer').scrollIntoViewIfNeeded();
  }
});

// Every image in the static HTML must decode. Prerendering through the dev server once wrote
// /src/... paths that 404 in production.
async function expectStaticImagesLoad(page) {
  const images = page.locator('img');
  expect(await images.count()).toBeGreaterThan(0);
  // Without JavaScript the browser loads lazy images eagerly, including those in closed dialogs.
  for (const image of await images.all()) {
    await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0), {
      message: await image.getAttribute('src'),
    }).toBe(true);
  }
}

test('production HTML works without JavaScript and has route-specific metadata', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const devPaths = [];
  page.on('request', (request) => { if (new URL(request.url()).pathname.startsWith('/src/')) devPaths.push(request.url()); });
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('h1')).toHaveText('I build software people can rely on.');
  await expect(page.locator('#home')).toContainText("I'm Edmund Blessing");
  await expect(page.locator('#home')).toContainText('Edmund Blessing · Software engineer in Accra');
  await expect(page.locator('#work-title')).toBeVisible();
  await expect(page.locator('#services li')).toHaveCount(5);
  await expect(page.locator('#experience')).toContainText('Ghana Revenue Authority (GRA)');
  await expect(page.locator('#experience')).toContainText('Zidio Development');
  await expect(page.locator('#contact')).toContainText('dogbeblessingkwame@gmail.com');
  // The old name order survives only inside the full legal name and the JSON-LD alternateName.
  const html = await page.content();
  expect(html.replaceAll('Blessing Edmund Kwame Dogbe', '').match(/Blessing Edmund/g)).toHaveLength(1);
  expect(html).toContain('"alternateName":["Blessing Edmund Kwame Dogbe","Blessing Edmund"]');
  await expectStaticImagesLoad(page);
  await page.goto('http://127.0.0.1:4173/projects/');
  await expect(page).toHaveTitle('Projects | Edmund Blessing');
  await expect(page.locator('article')).toHaveCount(10);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://dogbe.dev/projects');
  await expectStaticImagesLoad(page);
  expect(devPaths).toEqual([]);
  // Hosts serve this file for unknown URLs with a 404 status.
  await page.goto('http://127.0.0.1:4173/404.html');
  await expect(page.locator('h1')).toHaveText("There's nothing at this address.");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await context.close();
});

test('the 404 page stays out of search results until the visitor leaves it', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("There's nothing at this address.");
  await expect(page).toHaveTitle('Page not found | Edmund Blessing');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Browse projects' }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://dogbe.dev/projects');
});

test('Three.js never blocks the app, loads only near the Earth, and never on /projects', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const requested = [];
  let finished = false;
  page.on('request', (request) => { if (/\/assets\/three-[^/]+\.js$/.test(request.url())) requested.push(request.url()); });
  page.on('requestfinished', (request) => { if (/\/assets\/three-[^/]+\.js$/.test(request.url())) finished = true; });
  // Hold the globe code back: nothing else on the page may wait for it.
  await page.route(/\/assets\/three-[^/]+\.js$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 4000));
    await route.continue();
  });
  await page.goto('/projects/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: /Geospatial/ }).click();
  await expect(page).toHaveURL(/focus=geospatial/);
  expect(requested, 'no globe code on /projects').toEqual([]);
  // At 320 x 568 the Earth is beyond the 100px load margin.
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);
  expect(requested, 'no globe code while the Earth is out of range').toEqual([]);
  await page.locator('.globe-shell').scrollIntoViewIfNeeded();
  await expect.poll(() => requested.length).toBe(1);
  // While the chunk is still in flight, the rest of the page keeps working.
  expect(finished).toBe(false);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Pause rotation', exact: true })).toBeEnabled({ timeout: 30000 });
  await context.close();
});

test('the hero does not fade out again when the client replaces the static HTML', async ({ page }) => {
  // Hold the app back so the static entrance animation finishes before React mounts.
  await page.route(/\/assets\/index-[^/]+\.js$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    await route.continue();
  });
  await page.addInitScript(() => {
    window.__heroOpacity = [];
    const sample = setInterval(() => {
      const heading = document.querySelector('h1');
      if (heading) window.__heroOpacity.push(Number(getComputedStyle(heading).opacity));
      if (performance.now() > 4500) clearInterval(sample);
    }, 50);
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/static-replaced/);
  await page.waitForTimeout(1500);
  const samples = await page.evaluate(() => window.__heroOpacity);
  const firstVisible = samples.findIndex((value) => value >= 0.99);
  expect(firstVisible).toBeGreaterThanOrEqual(0);
  expect(Math.min(...samples.slice(firstVisible))).toBeGreaterThanOrEqual(0.99);
});
