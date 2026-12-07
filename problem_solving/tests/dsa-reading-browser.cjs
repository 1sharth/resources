// @ts-check
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.route('https://**/*', r => r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-reading.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Verify built-in budget widget and 4 algorithm-lab sections
  const budgetViz = page.locator('#viz-budget');
  assert.equal(await budgetViz.count(), 1, 'Expected #viz-budget to exist');

  const labs = page.locator('.algorithm-lab');
  const count = await labs.count();
  assert.equal(count, 4, `Expected 4 algorithm-lab sections in dsa-reading.html, found ${count}`);

  // Test Built-in Budget Widget
  console.log('Testing Built-in Budget Widget...');
  const nSlider = page.locator('#c-n');
  await nSlider.fill('600');
  await nSlider.dispatchEvent('input');
  const readout = await page.locator('#c-readout').innerText();
  assert.ok(readout.includes('budget') || readout.includes('steps per second'), `Expected budget readout, got: ${readout}`);


  // Test Companion 1: Decision Map
  console.log('Testing Companion 1: Decision Map...');
  const dmLab = labs.nth(0);
  const dmTitle = await dmLab.locator('h3').innerText();
  assert.ok(dmTitle.includes('Decision Navigator') || dmTitle.includes('Decision Map'), `Expected Decision Map title, got: ${dmTitle}`);

  const dmStatus = dmLab.locator('[role=status]');
  const dmNext = dmLab.locator('[data-next]');
  const dmCueSelect = dmLab.locator('.dm-cue');

  // Step through window sum
  while (await dmNext.isEnabled()) await dmNext.click();
  let statusText = await dmStatus.innerText();
  assert.ok(statusText.includes('Sliding Window') || statusText.includes('O(n)'), `Expected Sliding window pattern, got: ${statusText}`);

  // Select binary search cue
  await dmCueSelect.selectOption('min_days');
  while (await dmNext.isEnabled()) await dmNext.click();
  statusText = await dmStatus.innerText();
  assert.ok(statusText.includes('Binary Search on Answers'), `Expected Binary search pattern, got: ${statusText}`);


  // Test Companion 2: Five-Minute Protocol
  console.log('Testing Companion 2: Five-Minute Protocol...');
  const protoLab = labs.nth(1);
  const protoTitle = await protoLab.locator('h3').innerText();
  assert.ok(protoTitle.includes('Five-Minute'), `Expected Five-Minute title, got: ${protoTitle}`);

  const protoStatus = protoLab.locator('[role=status]');
  const protoNext = protoLab.locator('[data-next]');

  // Step through Subarray Sum scenario with return loop
  let sawReturnLoop = false;
  while (await protoNext.isEnabled()) {
    await protoNext.click();
    const cur = await protoStatus.innerText();
    if (cur.includes('RETURN LOOP') || cur.includes('INVARIANT FAILURE')) sawReturnLoop = true;
  }
  assert.ok(sawReturnLoop, 'Expected return loop triggered when sliding window monotonicity invariant failed');
  statusText = await protoStatus.innerText();
  assert.ok(statusText.includes('Protocol Complete') || statusText.includes('Prefix Sum'), `Expected protocol completion, got: ${statusText}`);


  // Test Companion 3: Recursion Tree
  console.log('Testing Companion 3: Recursion Tree...');
  const recLab = labs.nth(2);
  const recTitle = await recLab.locator('h3').innerText();
  assert.ok(recTitle.includes('Recursion Tree'), `Expected Recursion Tree title, got: ${recTitle}`);

  const recStatus = recLab.locator('[role=status]');
  const recNext = recLab.locator('[data-next]');
  const recNSelect = recLab.locator('.rec-n');

  // Step to end on n=8
  while (await recNext.isEnabled()) await recNext.click();
  statusText = await recStatus.innerText();
  assert.ok(statusText.includes('O(n · log₂ n)') || statusText.includes('O(n log n)'), `Expected n log n work, got: ${statusText}`);

  // Change to n=16
  await recNSelect.selectOption('16');
  while (await recNext.isEnabled()) await recNext.click();
  statusText = await recStatus.innerText();
  assert.ok(statusText.includes('5 levels') || statusText.includes('O(n · log₂ n)'), `Expected 5 levels for n=16, got: ${statusText}`);


  // Test Companion 4: Stress Test
  console.log('Testing Companion 4: Stress Test...');
  const stressLab = labs.nth(3);
  const stressTitle = await stressLab.locator('h3').innerText();
  assert.ok(stressTitle.includes('Stress Testing'), `Expected Stress Testing title, got: ${stressTitle}`);

  const stressStatus = stressLab.locator('[role=status]');
  const stressNext = stressLab.locator('[data-next]');

  let sawDiff = false;
  let sawMinimized = false;
  while (await stressNext.isEnabled()) {
    await stressNext.click();
    const cur = await stressStatus.innerText();
    if (cur.includes('COUNTEREXAMPLE FOUND')) sawDiff = true;
    if (cur.includes('Minimizer') || cur.includes('MINIMAL failing')) sawMinimized = true;
  }
  assert.ok(sawDiff, 'Expected stress test to find counterexample disagreement');
  assert.ok(sawMinimized, 'Expected minimizer to isolate minimal reproducing test case');
  statusText = await stressStatus.innerText();
  assert.ok(statusText.includes('MINIMAL failing') || statusText.includes('regression'), `Expected minimized regression test, got: ${statusText}`);


  // 6. Mobile Viewport Responsiveness Check (390 x 844)
  console.log('Testing mobile viewport responsiveness (390x844)...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);

  for (let i = 0; i < count; i++) {
    const lab = labs.nth(i);
    const overflow = await lab.evaluate(el => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth
    }));
    assert.ok(
      overflow.scrollWidth <= overflow.clientWidth + 1,
      `Reading Lab ${i + 1} overflowed on mobile: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`
    );
  }

  // 7. Check for Zero Console / Page Errors
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join('; ')}`);

  console.log('dsa-reading-browser: ALL 4 READING COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
  await browser.close();
})();
