const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox']
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];

  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('Failed to load resource')) {
      errors.push(msg.text());
    }
  });

  await page.route('https://**/*', route => route.abort());

  // 1. comm-audiences.html
  console.log('Testing comm-audiences.html...');
  await page.goto('http://127.0.0.1:8765/problem_solving/book/comm-audiences.html', { waitUntil: 'domcontentloaded' });

  const labs1 = page.locator('.learning-lab');
  assert.equal(await labs1.count(), 3, 'comm-audiences.html should have 3 learning labs');

  // Mendelow's Power-Interest grid
  const piLab = labs1.nth(1);
  await piLab.scrollIntoViewIfNeeded();
  const stSel = piLab.locator('[data-stakeholder]');
  await stSel.selectOption('vp');
  let statusText = await piLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Sarah \(VP Eng\)/, 'Should describe VP');
  assert.match(statusText, /Manage Closely/, 'VP belongs to Manage Closely');

  // Causal Chain
  const causalLab = labs1.nth(2);
  await causalLab.scrollIntoViewIfNeeded();
  const latInp = causalLab.locator('[data-latency]');
  await latInp.fill('1500');
  await latInp.dispatchEvent('input');
  statusText = await causalLab.locator('[role="status"]').textContent();
  assert.match(statusText, /technical latency spike of \+1\.5s/, 'Should reflect +1.5s');
  assert.match(statusText, /revenue/, 'Should calculate revenue loss');

  // 2. comm-live.html
  console.log('Testing comm-live.html...');
  await page.goto('http://127.0.0.1:8765/problem_solving/book/comm-live.html', { waitUntil: 'domcontentloaded' });

  const labs2 = page.locator('.learning-lab');
  assert.equal(await labs2.count(), 2, 'comm-live.html should have 2 learning labs');

  // Hard questions
  const hardLab = labs2.nth(0);
  await hardLab.scrollIntoViewIfNeeded();
  const scenSel = hardLab.locator('[data-scenario]');
  await scenSel.selectOption('hard_scale');
  statusText = await hardLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Step 3 \(Direct Answer\)/, 'Should feature 4-step sequence');

  // Call Delay / Turn-taking
  const delayLab = labs2.nth(1);
  await delayLab.scrollIntoViewIfNeeded();
  const stratSel = delayLab.locator('[data-strat]');
  await stratSel.selectOption('protocol');
  statusText = await delayLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Clean turn-taking achieved/, 'Protocol pause should achieve clean turn-taking');

  // 3. plan.html
  console.log('Testing plan.html...');
  await page.goto('http://127.0.0.1:8765/problem_solving/book/plan.html', { waitUntil: 'domcontentloaded' });

  const labs3 = page.locator('.learning-lab');
  assert.equal(await labs3.count(), 2, 'plan.html should have 2 learning labs');

  // Four phases
  const phasesLab = labs3.nth(0);
  await phasesLab.scrollIntoViewIfNeeded();
  const phaseSel = phasesLab.locator('[data-phase]');
  await phaseSel.selectOption('1'); // Phase 2
  statusText = await phasesLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Training Grounds/, 'Should show Training Grounds');
  assert.match(statusText, /Gate 2/, 'Should describe Gate 2');

  // Weekly schedule
  const schedLab = labs3.nth(1);
  await schedLab.scrollIntoViewIfNeeded();
  const slider = schedLab.locator('[data-slider]');
  await slider.fill('70');
  await slider.dispatchEvent('input');
  statusText = await schedLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Practice accounts for/, 'Should show practice dominance');

  // 4. start.html
  console.log('Testing start.html...');
  await page.goto('http://127.0.0.1:8765/problem_solving/book/start.html', { waitUntil: 'domcontentloaded' });

  const labs4 = page.locator('.learning-lab');
  assert.equal(await labs4.count(), 1, 'start.html should have 1 learning lab');

  const startLab = labs4.nth(0);
  await startLab.scrollIntoViewIfNeeded();
  const tierSel = startLab.locator('[data-tier]');
  await tierSel.selectOption('training');
  const nodeSel = startLab.locator('[data-node]');
  await nodeSel.selectOption('dsa');
  statusText = await startLab.locator('[role="status"]').textContent();
  assert.match(statusText, /DSA & Ranges/, 'Should inspect DSA & Ranges node');
  assert.match(statusText, /Feeds into/, 'Should show dependency flow');

  // Mobile overflow verification
  for (const url of [
    'comm-audiences.html',
    'comm-live.html',
    'plan.html',
    'start.html'
  ]) {
    await page.goto('http://127.0.0.1:8765/problem_solving/book/' + url, { waitUntil: 'domcontentloaded' });
    const overflows = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.learning-lab')).map(el => ({
        tag: el.querySelector('h3')?.textContent || 'lab',
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        overflow: el.scrollWidth > el.clientWidth + 1
      })).filter(x => x.overflow);
    });
    assert.equal(overflows.length, 0, `Mobile overflows in ${url}: ${JSON.stringify(overflows)}`);
  }

  assert.equal(errors.length, 0, `Page errors detected: ${JSON.stringify(errors)}`);

  console.log('All comm-plan-start companions tested and verified successfully!');
  await browser.close();
})();
