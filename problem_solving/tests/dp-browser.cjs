// @ts-check
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.route('https://**/*', r => r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-dp.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Verify 5 algorithm-lab components are mounted
  const labs = page.locator('.algorithm-lab');
  const count = await labs.count();
  assert.equal(count, 5, `Expected 5 algorithm-lab sections in dsa-dp.html, found ${count}`);

  // Test Companion 1: Recursion tree explosion vs. Memoized DAG
  console.log('Testing Companion 1: Recursion Tree Explosion vs Memoized DAG...');
  const treeLab = labs.nth(0);
  const treeTitle = await treeLab.locator('h3').innerText();
  assert.ok(treeTitle.includes('Recursion tree explosion vs. Memoized DAG'), `Expected tree vs memo title, got: ${treeTitle}`);

  const treeStatus = treeLab.locator('[role=status]');
  const treeNext = treeLab.locator('[data-next]');
  const treePrev = treeLab.locator('[data-prev]');
  const treeReset = treeLab.locator('[data-reset]');
  const treeModeSelect = treeLab.locator('.dp-tree-mode');
  const treeNSelect = treeLab.locator('.dp-tree-n');

  // Test Memo Mode on f(5)
  let statusText = await treeStatus.innerText();
  assert.ok(statusText.includes('f(5)'), `Expected initial f(5) status, got: ${statusText}`);

  let sawMemoHit = false;
  while (await treeNext.isEnabled()) {
    await treeNext.click();
    const cur = await treeStatus.innerText();
    if (cur.includes('MEMO HIT')) sawMemoHit = true;
  }
  assert.ok(sawMemoHit, 'Expected at least one MEMO HIT during memoized execution');
  statusText = await treeStatus.innerText();
  assert.ok(statusText.includes('O(n) DAG') && statusText.includes('distinct states'), `Expected completion with O(n) DAG, got: ${statusText}`);

  // Test Naive Mode on f(4)
  await treeNSelect.selectOption('4');
  await treeModeSelect.selectOption('naive');
  let sawRedundant = false;
  while (await treeNext.isEnabled()) {
    await treeNext.click();
    const cur = await treeStatus.innerText();
    if (cur.includes('REDUNDANT WORK')) sawRedundant = true;
  }
  assert.ok(sawRedundant, 'Expected redundant repeated work detected in naive mode');
  statusText = await treeStatus.innerText();
  assert.ok(statusText.includes('O(2ⁿ)') || statusText.includes('Exponential explosion'), `Expected exponential explosion message, got: ${statusText}`);

  // Test reset button
  await treeReset.click();
  statusText = await treeStatus.innerText();
  assert.ok(statusText.includes('Call #1'), `Expected reset to step 1, got: ${statusText}`);


  // Test Companion 2: LIS Patience Sorting (Existing)
  console.log('Testing Companion 2: LIS Patience Sorting...');
  const lisLab = labs.nth(1);
  const lisTitle = await lisLab.locator('h3').innerText();
  assert.ok(lisTitle.includes('longest increasing subsequence'), `Expected LIS title, got: ${lisTitle}`);
  const lisNext = lisLab.locator('[data-next]');
  assert.ok(await lisNext.isEnabled(), 'Expected LIS next button to be enabled');
  await lisNext.click();


  // Test Companion 3: Edit Distance Table (Existing)
  console.log('Testing Companion 3: Edit Distance Table...');
  const editLab = labs.nth(2);
  const editTitle = await editLab.locator('h3').innerText();
  assert.ok(editTitle.toLowerCase().includes('edit') && editTitle.toLowerCase().includes('table'), `Expected edit distance title, got: ${editTitle}`);
  const editNext = editLab.locator('[data-next]');
  assert.ok(await editNext.isEnabled(), 'Expected edit distance next button to be enabled');
  await editNext.click();


  // Test Companion 4: Burst Balloons (First burst vs Last burst)
  console.log('Testing Companion 4: Burst Balloons First vs Last Burst...');
  const burstLab = labs.nth(3);
  const burstTitle = await burstLab.locator('h3').innerText();
  assert.ok(burstTitle.includes('Burst balloons'), `Expected Burst Balloons title, got: ${burstTitle}`);

  const burstStatus = burstLab.locator('[role=status]');
  const burstNext = burstLab.locator('[data-next]');
  const burstModeSelect = burstLab.locator('.dp-bb-mode');

  // Test Last Burst Mode
  statusText = await burstStatus.innerText();
  assert.ok(statusText.includes('Work backwards'), `Expected initial last burst text, got: ${statusText}`);
  while (await burstNext.isEnabled()) {
    await burstNext.click();
  }
  statusText = await burstStatus.innerText();
  assert.ok(statusText.includes('O(n³)') && statusText.includes('polynomial DP'), `Expected O(n^3) DP completion, got: ${statusText}`);

  // Test First Burst Mode
  await burstModeSelect.selectOption('first');
  statusText = await burstStatus.innerText();
  assert.ok(statusText.includes('burst balloon') && statusText.includes('FIRST'), `Expected first burst start, got: ${statusText}`);
  let sawCoupling = false;
  while (await burstNext.isEnabled()) {
    await burstNext.click();
    const cur = await burstStatus.innerText();
    if (cur.includes('Coupling disaster') || cur.includes('NOT independent')) sawCoupling = true;
  }
  assert.ok(sawCoupling, 'Expected coupling disaster message in first burst mode');
  statusText = await burstStatus.innerText();
  assert.ok(statusText.includes('2ⁿ bitmask states') || statusText.includes('NOT independent'), `Expected 2^n state failure message, got: ${statusText}`);


  // Test Companion 5: Stock Trading with Cooldown State Machine
  console.log('Testing Companion 5: Stock Trading with Cooldown State Machine...');
  const stockLab = labs.nth(4);
  const stockTitle = await stockLab.locator('h3').innerText();
  assert.ok(stockTitle.includes('Stock trading with cooldown'), `Expected Stock Cooldown title, got: ${stockTitle}`);

  const stockStatus = stockLab.locator('[role=status]');
  const stockNext = stockLab.locator('[data-next]');
  const stockPriceSelect = stockLab.locator('.dp-stock-p');

  // Test Default Prices: [1, 2, 3, 0, 2] -> Optimal Profit = 3
  statusText = await stockStatus.innerText();
  assert.ok(statusText.includes('Base State'), `Expected base state, got: ${statusText}`);

  while (await stockNext.isEnabled()) {
    await stockNext.click();
  }
  statusText = await stockStatus.innerText();
  assert.ok(statusText.includes('Optimal profit = max(rest, sold) = max(2, 3) = 3'), `Expected final profit 3, got: ${statusText}`);

  // Test with prices [1, 2, 4] -> Buy at 1, sell at 4 -> Profit 3
  await stockPriceSelect.selectOption('1,2,4');
  while (await stockNext.isEnabled()) {
    await stockNext.click();
  }
  statusText = await stockStatus.innerText();
  assert.ok(statusText.includes('Optimal profit') && statusText.includes('3'), `Expected profit 3 on [1, 2, 4], got: ${statusText}`);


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
      `Lab ${i + 1} overflowed on mobile: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`
    );
  }

  // 7. Check for Zero Console / Page Errors
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join('; ')}`);

  console.log('dp-browser: ALL 5 DP COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
  await browser.close();
})();
