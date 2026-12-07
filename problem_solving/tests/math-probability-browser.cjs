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

  const pagesToTest = [
    'http://127.0.0.1:8765/mathematics/counting_probability.html',
    'http://127.0.0.1:8765/mathematics/counting_probability_statistics.html'
  ];

  for (const pageUrl of pagesToTest) {
    console.log(`\n========================================`);
    console.log(`Testing page: ${pageUrl}`);
    console.log(`========================================`);

    await page.goto(pageUrl, { waitUntil: 'domcontentloaded' });

    const labs = page.locator('.math-lab');
    const labCount = await labs.count();
    console.log(`Mounted .math-lab count: ${labCount}`);
    assert.equal(labCount, 7, 'Must mount exactly 7 mathematical companions');

    // 1. Companion 1: André's Reflection Principle
    console.log('Testing Companion 1: André\'s Reflection Principle...');
    const andreLab = labs.nth(0);
    await andreLab.scrollIntoViewIfNeeded();

    const nSel = andreLab.locator('[data-n]');
    await nSel.selectOption('4');
    let statusText = await andreLab.locator('[role="status"]').textContent();
    assert.match(statusText, /Valid paths = 70 - 56 = 14/, 'Should calculate Catalan number 70 - 56 = 14');

    const pSel = andreLab.locator('[data-preset]');
    await pSel.selectOption('invalid2'); // Touch at (1,2)
    const reflectBtn = andreLab.locator('[data-reflect]');
    await reflectBtn.click(); // toggle off
    statusText = await andreLab.locator('[role="status"]').textContent();
    assert.match(statusText, /Enable 'Reflect Across y = x \+ 1'/, 'Should prompt to reflect');

    await reflectBtn.click(); // toggle on
    statusText = await andreLab.locator('[role="status"]').textContent();
    assert.match(statusText, /Reflected tail terminates at \(3, 5\)/, 'Reflected endpoint must be (n-1, n+1) = (3, 5)');
    assert.match(statusText, /70 - 56 = 14/, 'Must prove 70 - 56 = 14');

    // 2. Companion 2: Birthday Paradox
    console.log('Testing Companion 2: Birthday Collision Phase Transition...');
    const bdayLab = labs.nth(1);
    await bdayLab.scrollIntoViewIfNeeded();

    const snap23 = bdayLab.locator('[data-snap="23"]');
    await snap23.click();
    statusText = await bdayLab.locator('[role="status"]').textContent();
    assert.match(statusText, /50\.73%/, 'k=23 must yield exact probability 50.73%');
    assert.match(statusText, /C\(23, 2\) = 253/, 'k=23 has 253 pairs');

    const snap50 = bdayLab.locator('[data-snap="50"]');
    await snap50.click();
    statusText = await bdayLab.locator('[role="status"]').textContent();
    assert.match(statusText, /97\.04%/, 'k=50 must yield exact probability 97.04%');

    const simBtn = bdayLab.locator('[data-sim]');
    await simBtn.click();
    assert.ok(await bdayLab.locator('text=100-Trial Sim:').count() > 0, 'Simulation result must render in stats card');

    // 3. Companion 3: Monty Hall
    console.log('Testing Companion 3: Monty Hall Problem...');
    const montyLab = labs.nth(2);
    await montyLab.scrollIntoViewIfNeeded();

    // Pick Door 1
    const pick1 = montyLab.locator('[data-pick="0"]');
    await pick1.click();
    const stayBtn = montyLab.locator('[data-action="stay"]');
    const switchBtn = montyLab.locator('[data-action="switch"]');
    assert.equal(await stayBtn.isEnabled(), true, 'Stay button should be enabled after pick');
    assert.equal(await switchBtn.isEnabled(), true, 'Switch button should be enabled after pick');

    await switchBtn.click();
    statusText = await montyLab.locator('[role="status"]').textContent();
    assert.match(statusText, /Outcome: You decided to Switch/, 'Status must report switch outcome');

    // Auto simulate 500
    const sim500 = montyLab.locator('[data-sim500]');
    await sim500.click();
    statusText = await montyLab.locator('[role="status"]').textContent();
    assert.match(statusText, /501 simulated games/, 'Total games should be 501');

    // 4. Companion 4: Central Limit Theorem
    console.log('Testing Companion 4: Central Limit Theorem...');
    const cltLab = labs.nth(3);
    await cltLab.scrollIntoViewIfNeeded();

    const distSel = cltLab.locator('[data-dist]');
    await distSel.selectOption('exp');
    const nInput = cltLab.locator('[data-n]');
    await nInput.fill('25');
    await nInput.dispatchEvent('input');

    statusText = await cltLab.locator('[role="status"]').textContent();
    assert.match(statusText, /n = 25/, 'Should reflect sample size n = 25');
    assert.match(statusText, /0\.2000/, 'Std error for exp(1) at n=25 should be 1/5 = 0.2000');

    const resampleBtn = cltLab.locator('[data-resample]');
    await resampleBtn.click();
    assert.equal(await cltLab.locator('rect[fill="#93c5fd"]').count(), 30, 'Should render 30 histogram bars');

    // 5. Companion 5: Markov Chains & Stationarity
    console.log('Testing Companion 5: Markov Chains...');
    const markovLab = labs.nth(4);
    await markovLab.scrollIntoViewIfNeeded();

    const markovStep = markovLab.locator('[data-step]');
    await markovStep.click();
    statusText = await markovLab.locator('[role="status"]').textContent();
    assert.match(statusText, /step t = 1/, 'Should advance step to t=1');

    const markovModel = markovLab.locator('[data-model]');
    await markovModel.selectOption('weather');
    statusText = await markovLab.locator('[role="status"]').textContent();
    assert.match(statusText, /step t = 0/, 'Changing model resets to t=0');
    assert.match(statusText, /\[100\.0%, 0\.0%, 0\.0%\]/, 'Initial state should be [1,0,0]');

    // 6. Companion 6: Judea Pearl Causal DAGs & Simpson
    console.log('Testing Companion 6: Causal DAGs & Simpson...');
    const causalLab = labs.nth(5);
    await causalLab.scrollIntoViewIfNeeded();

    const dagSel = causalLab.locator('[data-dag]');
    await dagSel.selectOption('fork');
    let condBtn = causalLab.locator('[data-toggle-cond]');
    await condBtn.click();
    statusText = await causalLab.locator('[role="status"]').textContent();
    assert.match(statusText, /BLOCKED \(d-separated/, 'Conditioning on fork middle node blocks backdoor path');

    await dagSel.selectOption('collider');
    statusText = await causalLab.locator('[role="status"]').textContent();
    assert.match(statusText, /BLOCKED \(d-separated/, 'Unconditioned collider is blocked');

    condBtn = causalLab.locator('[data-toggle-cond]');
    await condBtn.click();
    statusText = await causalLab.locator('[role="status"]').textContent();
    assert.match(statusText, /ACTIVE \(association flows\)/, 'Conditioning on collider OPENS path (Berkson)');

    await dagSel.selectOption('simpson');
    statusText = await causalLab.locator('[role="status"]').textContent();
    assert.match(statusText, /Simpson's Paradox in action/, 'Simpson paradox explanation must render');
    assert.ok(await causalLab.locator('text=+42.0% gap').count() > 0, 'Must display +42% pooled gap');

    // 7. Companion 7: Reservoir Sampling
    console.log('Testing Companion 7: Reservoir Sampling...');
    const resLab = labs.nth(6);
    await resLab.scrollIntoViewIfNeeded();

    const resStep = resLab.locator('[data-step]');
    await resStep.click();
    await resStep.click();
    statusText = await resLab.locator('[role="status"]').textContent();
    assert.match(statusText, /processed 2\/20 items/, 'Should report 2/20 items');

    const res500 = resLab.locator('[data-sim500]');
    await res500.click();
    statusText = await resLab.locator('[role="status"]').textContent();
    assert.match(statusText, /500 simulated streams/, 'Should report 500 completed streams');
    assert.match(statusText, /20\.0%/, 'Theoretical target k/N = 4/20 = 20.0%');

    // Check Mobile Viewport Overflow
    console.log('Testing mobile responsiveness at 390x844...');
    for (let i = 0; i < labCount; i++) {
      const lab = labs.nth(i);
      const isOverflowing = await lab.evaluate(el => el.scrollWidth > el.clientWidth + 1);
      assert.equal(isOverflowing, false, `Lab ${i + 1} must not overflow mobile viewport (scrollWidth <= clientWidth + 1)`);
    }
  }

  // Desktop check
  console.log('\nTesting desktop viewport responsiveness (1280x800)...');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(pagesToTest[0], { waitUntil: 'domcontentloaded' });
  const desktopLabs = page.locator('.math-lab');
  assert.equal(await desktopLabs.count(), 7, 'All 7 labs mounted on desktop');

  console.log(`Total uncaught page errors: ${errors.length}`);
  assert.deepEqual(errors, [], `Page must have zero errors. Errors found: ${errors.join('; ')}`);

  console.log('\nALL 7 MATHEMATICAL & PROBABILITY COMPANIONS VERIFIED SUCCESSFULLY ACROSS BOTH BOOKS!');
  await browser.close();
})();
