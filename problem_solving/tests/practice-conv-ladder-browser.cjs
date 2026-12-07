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

  const baseUrl = 'http://127.0.0.1:8765/problem_solving/book/';

  // 1. fallacies.html
  console.log('Testing fallacies.html...');
  await page.goto(`${baseUrl}fallacies.html`, { waitUntil: 'domcontentloaded' });
  const fallLab = page.locator('.learning-lab');
  assert.equal(await fallLab.count(), 1, 'fallacies.html must mount 1 learning-lab');
  await fallLab.scrollIntoViewIfNeeded();

  const scenSel = fallLab.locator('[data-scen]');
  await scenSel.selectOption('sunk');
  const moveSel = fallLab.locator('[data-move]');
  await moveSel.selectOption('defuse');
  let statusText = await fallLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Resistance: 15%/, 'Defuser should produce low resistance 15%');
  assert.match(statusText, /Graceful Exit: 95%/, 'Defuser should provide graceful exit');

  await moveSel.selectOption('name');
  statusText = await fallLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Resistance: 85%/, 'Naming should spike resistance to 85%');
  assert.match(statusText, /Graceful Exit: 10%/, 'Naming should close graceful exit');

  // 2. dsa-ladder.html
  console.log('Testing dsa-ladder.html...');
  await page.goto(`${baseUrl}dsa-ladder.html`, { waitUntil: 'domcontentloaded' });
  const ladderLab = page.locator('.learning-lab');
  assert.equal(await ladderLab.count(), 1, 'dsa-ladder.html must mount 1 learning-lab');
  await ladderLab.scrollIntoViewIfNeeded();

  const rungSel = ladderLab.locator('[data-rung]');
  await rungSel.selectOption('2');
  statusText = await ladderLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Rung 2 \(Read click note\)/, 'Should report Rung 2');
  assert.match(statusText, /Solved with hint/, 'Rung 2 classification is solved with hint');

  const stratSel = ladderLab.locator('[data-strat]');
  await stratSel.selectOption('volume');
  statusText = await ladderLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Engineer A achieves only 18\.1%/, 'Volume strategy achieves 18.1%');

  await stratSel.selectOption('spaced');
  statusText = await ladderLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Engineer B achieves 68\.2%/, 'Spaced redo strategy achieves 68.2%');

  // 3. practice-gym.html
  console.log('Testing practice-gym.html...');
  await page.goto(`${baseUrl}practice-gym.html`, { waitUntil: 'domcontentloaded' });
  const gymLab = page.locator('.learning-lab');
  assert.equal(await gymLab.count(), 1, 'practice-gym.html must mount 1 learning-lab');
  await gymLab.scrollIntoViewIfNeeded();

  const cueSel = gymLab.locator('[data-cue]');
  await cueSel.selectOption('two');
  assert.ok(await gymLab.locator('text=Two Pointers').count() > 0, 'Must select Two Pointers tool');

  await cueSel.selectOption('knap');
  assert.ok(await gymLab.locator('text=0/1 Knapsack').count() > 0, 'Must select Knapsack tool');

  statusText = await gymLab.locator('[role="status"]').textContent();
  assert.match(statusText, /3\.15× advantage/, 'Must report 3.15x interleaved advantage');

  // 4. conv-writing.html
  console.log('Testing conv-writing.html...');
  await page.goto(`${baseUrl}conv-writing.html`, { waitUntil: 'domcontentloaded' });
  const toneLab = page.locator('.learning-lab');
  assert.equal(await toneLab.count(), 1, 'conv-writing.html must mount 1 learning-lab');
  await toneLab.scrollIntoViewIfNeeded();

  const orderSel = toneLab.locator('[data-order]');
  await orderSel.selectOption('bluf');
  const askSel = toneLab.locator('[data-ask]');
  await askSel.selectOption('q');
  const specSel = toneLab.locator('[data-spec]');
  await specSel.selectOption('spec');
  const warmthSel = toneLab.locator('[data-warmth]');
  await warmthSel.selectOption('bal');

  statusText = await toneLab.locator('[role="status"]').textContent();
  assert.match(statusText, /US Clarity: 100%/, 'Optimal dials should produce 100% US clarity');
  assert.match(statusText, /UK Politeness: 95%/, 'Optimal dials should produce high UK politeness');
  assert.match(statusText, /Team Trust: 100%/, 'Optimal dials should produce 100% team trust');

  // 5. conv-stakeholders.html
  console.log('Testing conv-stakeholders.html...');
  await page.goto(`${baseUrl}conv-stakeholders.html`, { waitUntil: 'domcontentloaded' });
  const stakeLab = page.locator('.learning-lab');
  assert.equal(await stakeLab.count(), 1, 'conv-stakeholders.html must mount 1 learning-lab');
  await stakeLab.scrollIntoViewIfNeeded();

  const stakeStrat = stakeLab.locator('[data-strat]');
  await stakeStrat.selectOption('low');
  statusText = await stakeLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Trust score 18%/, 'Low-end trap yields 18% trust score');
  assert.match(statusText, /Catastrophic/, 'Low-end trap risk is Catastrophic');

  await stakeStrat.selectOption('pivot');
  statusText = await stakeLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Trust score 92%/, 'Pivot strategy yields 92% trust score');
  assert.match(statusText, /Controlled/, 'Pivot strategy risk is Controlled');

  const spikeCheck = stakeLab.locator('[data-spike]');
  await spikeCheck.check();
  assert.ok(await stakeLab.locator('text=Spike Confirmed: 4 Wks').count() > 0, 'Spike confirmation indicator must appear');

  // Mobile overflow verification
  console.log('Testing mobile responsiveness across all 5 pages at 390x844...');
  const pages = ['fallacies.html', 'dsa-ladder.html', 'practice-gym.html', 'conv-writing.html', 'conv-stakeholders.html'];
  for (const pName of pages) {
    await page.goto(`${baseUrl}${pName}`, { waitUntil: 'domcontentloaded' });
    const lab = page.locator('.learning-lab').first();
    const isOverflowing = await lab.evaluate(el => el.scrollWidth > el.clientWidth + 1);
    assert.equal(isOverflowing, false, `${pName} learning-lab must not overflow mobile viewport`);
  }

  // Desktop check
  console.log('Testing desktop viewport (1280x800)...');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}fallacies.html`, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('.learning-lab').count(), 1, 'Mounted on desktop');

  console.log(`Total uncaught page errors: ${errors.length}`);
  assert.deepEqual(errors, [], `Page must have zero errors. Errors found: ${errors.join('; ')}`);

  console.log('\nALL 5 DRILL & METHOD COMPANIONS VERIFIED SUCCESSFULLY!');
  await browser.close();
})();
