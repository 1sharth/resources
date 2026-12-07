// @ts-check
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.route('https://**/*', r => r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-binary-search.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Check all mounted labs
  // Note: Lab 1 is diagram-lab from diagram-explorers.js, Labs 2,3,4 are algorithm-lab from algorithm-explorers.js
  const dLabs = page.locator('.diagram-lab');
  const aLabs = page.locator('.algorithm-lab');
  assert.equal(await dLabs.count(), 1, `Expected 1 diagram-lab, found ${await dLabs.count()}`);
  assert.equal(await aLabs.count(), 3, `Expected 3 algorithm-labs, found ${await aLabs.count()}`);

  // Test Lab 1 (diagram-lab): Invariant
  console.log('Testing Lab 1: Binary Search Invariant (diagram-lab)...');
  const lab1 = dLabs.nth(0);
  assert.ok((await lab1.locator('h3').innerText()).includes('Try the binary-search invariant'));
  await lab1.locator('[data-step]').click();
  let status1 = await lab1.locator('[role=status]').innerText();
  assert.ok(status1.includes('Probe index 5') || status1.includes('True') || status1.includes('hi moves'));

  // Test Lab 2: Rotated Array Min (algorithm-lab 0)
  console.log('Testing Lab 2: Rotated Array Min...');
  const rotLab = aLabs.nth(0);
  assert.ok((await rotLab.locator('h3').innerText()).includes('Find the minimum in a rotated array'));
  const rotStatus = rotLab.locator('[role=status]');
  const rotNext = rotLab.locator('[data-next]');
  while (await rotNext.isEnabled()) {
    await rotNext.click();
  }
  let rotText = await rotStatus.innerText();
  assert.ok(rotText.includes('first True at index 4; minimum = 0'), `Expected min = 0, got: ${rotText}`);

  // Test Lab 3: Ship Packages Within D Days (algorithm-lab 1)
  console.log('Testing Lab 3: Ship Packages Within D Days...');
  const shipLab = aLabs.nth(1);
  assert.ok((await shipLab.locator('h3').innerText()).includes('Ship Packages Within D Days'));
  const shipStatus = shipLab.locator('[role=status]');
  const shipNext = shipLab.locator('[data-next]');
  const shipSelect = shipLab.locator('select');

  // Scenario 0: [1..10], D = 5
  while (await shipNext.isEnabled()) {
    await shipNext.click();
  }
  let shipText = await shipStatus.innerText();
  assert.ok(shipText.includes('Minimum capacity to ship within 5 days is 15'), `Expected capacity 15, got: ${shipText}`);

  // Scenario 1: [3, 2, 2, 4, 1, 4], D = 3
  await shipSelect.selectOption({ index: 1 });
  while (await shipNext.isEnabled()) {
    await shipNext.click();
  }
  shipText = await shipStatus.innerText();
  assert.ok(shipText.includes('within 3 days is 6'), `Expected capacity 6, got: ${shipText}`);


  // Test Lab 4: Median of Two Sorted Arrays (algorithm-lab 2)
  console.log('Testing Lab 4: Median of Two Sorted Arrays...');
  const medLab = aLabs.nth(2);
  assert.ok((await medLab.locator('h3').innerText()).includes('Median of Two Sorted Arrays'));
  const medStatus = medLab.locator('[role=status]');
  const medNext = medLab.locator('[data-next]');
  const medSelect = medLab.locator('select');

  // Scenario 0: A=[1,3,8,9,15], B=[7,11,18,19,21,25]
  while (await medNext.isEnabled()) {
    await medNext.click();
  }
  let medText = await medStatus.innerText();
  assert.ok(medText.includes('PERFECT PARTITION') && medText.includes('Median = 11'), `Expected median 11, got: ${medText}`);

  // Scenario 1: A=[1, 2], B=[3, 4] (even length, median 2.5)
  await medSelect.selectOption({ index: 1 });
  while (await medNext.isEnabled()) {
    await medNext.click();
  }
  medText = await medStatus.innerText();
  assert.ok(medText.includes('PERFECT PARTITION') && medText.includes('Median = 2.5'), `Expected median 2.5, got: ${medText}`);


  // Mobile viewport responsiveness (390 x 844)
  console.log('Testing mobile viewport responsiveness (390x844)...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);

  const allLabs = [lab1, aLabs.nth(0), aLabs.nth(1), aLabs.nth(2)];
  for (let i = 0; i < allLabs.length; i++) {
    const lab = allLabs[i];
    const overflow = await lab.evaluate(el => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth
    }));
    assert.ok(
      overflow.scrollWidth <= overflow.clientWidth + 1,
      `Lab ${i + 1} overflowed on mobile: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`
    );
  }

  // Check for zero console/page errors
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join('; ')}`);

  console.log('binary-search-browser: ALL 4 BINARY SEARCH COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
  await browser.close();
})();
