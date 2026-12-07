// @ts-check
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.route('https://**/*', r => r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-ranges.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Verify 4 algorithm-lab components are mounted
  const labs = page.locator('.algorithm-lab');
  assert.equal(await labs.count(), 4, `Expected 4 algorithm-lab sections, found ${await labs.count()}`);

  // Test Companion 1: Decision Tree Matrix
  console.log('Testing Companion 1: Decision Tree Matrix...');
  const decLab = labs.nth(0);
  const decTitle = await decLab.locator('h3').innerText();
  assert.ok(decTitle.includes('Choose the Right Range Structure'), `Expected Decision Matrix title, got: ${decTitle}`);

  const decStatus = decLab.locator('[role=status]');
  const decNext = decLab.locator('[data-next]');
  const decSelect = decLab.locator('select');

  // Scenario 0: Fenwick
  let statusText = await decStatus.innerText();
  assert.ok(statusText.includes('Inspect operation "sum"'), `Expected step 1, got: ${statusText}`);
  while (await decNext.isEnabled()) {
    await decNext.click();
  }
  statusText = await decStatus.innerText();
  assert.ok(statusText.includes('Fenwick Tree'), `Expected Fenwick Tree choice, got: ${statusText}`);

  // Scenario 1: Sparse Table
  await decSelect.selectOption({ index: 1 });
  while (await decNext.isEnabled()) {
    await decNext.click();
  }
  statusText = await decStatus.innerText();
  assert.ok(statusText.includes('Sparse Table'), `Expected Sparse Table choice, got: ${statusText}`);

  // Scenario 2: Lazy Seg Tree
  await decSelect.selectOption({ index: 2 });
  while (await decNext.isEnabled()) {
    await decNext.click();
  }
  statusText = await decStatus.innerText();
  assert.ok(statusText.includes('Lazy Propagation'), `Expected Lazy Seg Tree choice, got: ${statusText}`);


  // Test Companion 2: Sparse Table Overlap
  console.log('Testing Companion 2: Sparse Table Overlap...');
  const sparseLab = labs.nth(1);
  const sparseTitle = await sparseLab.locator('h3').innerText();
  assert.ok(sparseTitle.includes('Sparse Table'), `Expected Sparse Table title, got: ${sparseTitle}`);

  const sparseStatus = sparseLab.locator('[role=status]');
  const sparseNext = sparseLab.locator('[data-next]');
  const sparseOpSelect = sparseLab.locator('select').nth(0);

  // Mode 0: Min (Idempotent safe)
  while (await sparseNext.isEnabled()) {
    await sparseNext.click();
  }
  statusText = await sparseStatus.innerText();
  assert.ok(statusText.includes('CORRECT') && statusText.includes('min(2, 3) = 2'), `Expected correct min overlap, got: ${statusText}`);

  // Mode 1: Sum (Non-idempotent trap)
  await sparseOpSelect.selectOption({ index: 1 }); // sum
  while (await sparseNext.isEnabled()) {
    await sparseNext.click();
  }
  statusText = await sparseStatus.innerText();
  assert.ok(statusText.includes('WRONG') && statusText.includes('42') && statusText.includes('39'), `Expected corrupted sum 42 vs 39, got: ${statusText}`);

  // Mode 2: GCD
  await sparseOpSelect.selectOption({ index: 2 }); // gcd
  while (await sparseNext.isEnabled()) {
    await sparseNext.click();
  }
  statusText = await sparseStatus.innerText();
  assert.ok(statusText.includes('CORRECT') && statusText.includes('gcd'), `Expected correct gcd overlap, got: ${statusText}`);


  // Test Companion 3: Lazy Segment Tree
  console.log('Testing Companion 3: Lazy Segment Tree...');
  const lazyLab = labs.nth(2);
  const lazyTitle = await lazyLab.locator('h3').innerText();
  assert.ok(lazyTitle.includes('Lazy Segment Tree'), `Expected Lazy Seg Tree title, got: ${lazyTitle}`);

  const lazyStatus = lazyLab.locator('[role=status]');
  const lazyNext = lazyLab.locator('[data-next]');
  const lazyActionSelect = lazyLab.locator('select');

  // Action 0: Add +5 to [2..7]
  while (await lazyNext.isEnabled()) {
    await lazyNext.click();
  }
  statusText = await lazyStatus.innerText();
  assert.ok(statusText.includes('recomputed to 20 + 46 = 66'), `Expected root recomputation to 66, got: ${statusText}`);

  // Action 1: Query [4..5] (triggers pushdown)
  await lazyActionSelect.selectOption({ index: 1 });
  let sawPushdown = false;
  while (await lazyNext.isEnabled()) {
    await lazyNext.click();
    const cur = await lazyStatus.innerText();
    if (cur.includes('PUSH DOWN') && cur.includes('Lazy tag +5 passed')) {
      sawPushdown = true;
    }
  }
  assert.ok(sawPushdown, 'Expected pushdown event triggered during query');
  statusText = await lazyStatus.innerText();
  assert.ok(statusText.includes('Query returns sum of [4,5] = 21'), `Expected query sum = 21, got: ${statusText}`);


  // Test Companion 4: Two-Stack Queue
  console.log('Testing Companion 4: Two-Stack Queue...');
  const queueLab = labs.nth(3);
  const queueTitle = await queueLab.locator('h3').innerText();
  assert.ok(queueTitle.includes('Two-Stack Queue'), `Expected Two-Stack Queue title, got: ${queueTitle}`);

  const queueStatus = queueLab.locator('[role=status]');
  const queueActionSelect = queueLab.locator('select').nth(1);

  // Action 0: Initial
  statusText = await queueStatus.innerText();
  assert.ok(statusText.includes('Window gcd = gcd(6, 5) = 1'), `Expected window gcd 1, got: ${statusText}`);

  // Action 1: Pop 12
  await queueActionSelect.selectOption({ index: 1 });
  statusText = await queueStatus.innerText();
  assert.ok(statusText.includes('Popped 12 from Outbox top in O(1)'), `Expected pop 12, got: ${statusText}`);

  // Action 3: Pop 30 (empty outbox)
  await queueActionSelect.selectOption({ index: 3 });
  statusText = await queueStatus.innerText();
  assert.ok(statusText.includes('Outbox is now EMPTY'), `Expected empty outbox, got: ${statusText}`);

  // Action 4: Pour
  await queueActionSelect.selectOption({ index: 4 });
  statusText = await queueStatus.innerText();
  assert.ok(statusText.includes('POUR: Inbox items [10, 15] poured into Outbox'), `Expected pour, got: ${statusText}`);


  // 5. Mobile viewport responsiveness (390 x 844)
  console.log('Testing mobile viewport responsiveness (390x844)...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);

  const labCount = await labs.count();
  for (let i = 0; i < labCount; i++) {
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

  // 6. Check for zero console/page errors
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join('; ')}`);

  console.log('ranges-browser: ALL 4 RANGE COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
  await browser.close();
})();
