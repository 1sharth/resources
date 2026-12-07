// @ts-check
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.route('https://**/*', r => r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/math-counting.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Verify all 3 combinatorics-lab components and 2 built-in viz components are present
  const labs = page.locator('.combinatorics-lab');
  const labCount = await labs.count();
  assert.equal(labCount, 3, `Expected 3 combinatorics-lab sections, found ${labCount}`);

  const pascalViz = page.locator('#viz-pascal');
  assert.equal(await pascalViz.count(), 1, 'Expected #viz-pascal to exist');

  const latticeViz = page.locator('#viz-lattice');
  assert.equal(await latticeViz.count(), 1, 'Expected #viz-lattice to exist');


  // Test Companion 1: Decision Tree & Multiplication Principle
  console.log('Testing Companion 1: Decision Tree & Multiplication Principle...');
  const treeLab = labs.nth(0);
  const treeTitle = await treeLab.locator('h3').innerText();
  assert.ok(treeTitle.includes('Multiplication Principle'), `Expected Decision Tree title, got: ${treeTitle}`);

  const treeStatus = treeLab.locator('[role=status]');
  const treeNext = treeLab.locator('[data-next]');
  const treeCondSelect = treeLab.locator('.tree-cond');
  const treeSSelect = treeLab.locator('.tree-s');

  // Test Uniform mode on 3 shirts x 2 trousers = 6 outfits
  let statusText = await treeStatus.innerText();
  assert.ok(statusText.includes('2 sequential steps'), `Expected initial step, got: ${statusText}`);

  while (await treeNext.isEnabled()) {
    await treeNext.click();
  }
  statusText = await treeStatus.innerText();
  assert.ok(statusText.includes('3 × 2 = 6 outfits') || statusText.includes('Rule of Product holds'), `Expected 6 outfits in uniform mode, got: ${statusText}`);

  // Test Restricted mode (Black shirt forbids chinos -> 5 outfits)
  await treeCondSelect.selectOption('restricted');
  while (await treeNext.isEnabled()) {
    await treeNext.click();
  }
  statusText = await treeStatus.innerText();
  assert.ok(statusText.includes('5 outfits') && statusText.includes('pure multiplication fails'), `Expected 5 outfits with restriction warning, got: ${statusText}`);


  // Test Built-in Widget 1: Pascal's Triangle
  console.log('Testing Built-in Widget 1: Pascal Triangle...');
  const pascalSlider = page.locator('#pascal-n');
  await pascalSlider.fill('7');
  await pascalSlider.dispatchEvent('input');
  const pascalReadout = await page.locator('#pascal-readout').innerText();
  assert.ok(pascalReadout.includes('Row 4') || pascalReadout.includes('ways to choose'), `Expected Pascal readout update, got: ${pascalReadout}`);


  // Test Built-in Widget 2: Lattice Paths
  console.log('Testing Built-in Widget 2: Lattice Paths...');
  const latticeM = page.locator('#lattice-m');
  await latticeM.fill('4');
  await latticeM.dispatchEvent('input');
  const latticeBtn = page.locator('#lattice-new');
  await latticeBtn.click();
  const latticeReadout = await page.locator('#lattice-readout').innerText();
  assert.ok(latticeReadout.includes('paths'), `Expected lattice readout text, got: ${latticeReadout}`);


  // Test Companion 2: Stars and Bars Theorem
  console.log('Testing Companion 2: Stars and Bars Theorem...');
  const sbLab = labs.nth(1);
  const sbTitle = await sbLab.locator('h3').innerText();
  assert.ok(sbTitle.includes('Stars and Bars'), `Expected Stars and Bars title, got: ${sbTitle}`);

  const sbStatus = sbLab.locator('[role=status]');
  const sbNext = sbLab.locator('[data-next]');
  const sbRuleSelect = sbLab.locator('.sb-rule');

  // Test nonneg mode: 7 cookies, 3 children -> C(7+3-1, 3-1) = C(9, 2) = 36
  statusText = await sbStatus.innerText();
  assert.ok(statusText.includes('Setup: We have 7 identical cookies'), `Expected setup status, got: ${statusText}`);

  while (await sbNext.isEnabled()) {
    await sbNext.click();
  }
  statusText = await sbStatus.innerText();
  assert.ok(statusText.includes('C(9, 2) = 36'), `Expected C(9, 2) = 36, got: ${statusText}`);

  // Test positive mode (a_i >= 1): C(7-1, 3-1) = C(6, 2) = 15
  await sbRuleSelect.selectOption('pos');
  while (await sbNext.isEnabled()) {
    await sbNext.click();
  }
  statusText = await sbStatus.innerText();
  assert.ok(statusText.includes('C(6, 2) = 15'), `Expected C(6, 2) = 15, got: ${statusText}`);


  // Test Companion 3: Principle of Inclusion-Exclusion (PIE)
  console.log('Testing Companion 3: Principle of Inclusion-Exclusion (PIE)...');
  const pieLab = labs.nth(2);
  const pieTitle = await pieLab.locator('h3').innerText();
  assert.ok(pieTitle.includes('Inclusion-Exclusion'), `Expected PIE title, got: ${pieTitle}`);

  const pieStatus = pieLab.locator('[role=status]');
  const pieNext = pieLab.locator('[data-next]');

  // Test N=10 with Even (5) and Multiples of 3 (3), overlap {6} (1) -> Union = 7
  statusText = await pieStatus.innerText();
  assert.ok(statusText.includes('Universe U = {1, 2, ..., 10}'), `Expected U={1..10}, got: ${statusText}`);

  let sawOverlapWarning = false;
  while (await pieNext.isEnabled()) {
    await pieNext.click();
    const cur = await pieStatus.innerText();
    if (cur.includes('OVERLAP TRAP') || cur.includes('counts the intersection')) sawOverlapWarning = true;
  }
  assert.ok(sawOverlapWarning, 'Expected overlap double-counting trap warning');
  statusText = await pieStatus.innerText();
  assert.ok(statusText.includes('|A ∪ B| = 10 − 7 = 3') || statusText.includes('7 distinct elements') || statusText.includes('5 + 3 − 1 = 7'), `Expected union = 7 / complement = 3, got: ${statusText}`);


  // 6. Mobile Viewport Responsiveness Check (390 x 844)
  console.log('Testing mobile viewport responsiveness (390x844)...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);

  for (let i = 0; i < labCount; i++) {
    const lab = labs.nth(i);
    const overflow = await lab.evaluate(el => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth
    }));
    assert.ok(
      overflow.scrollWidth <= overflow.clientWidth + 1,
      `Combinatorics Lab ${i + 1} overflowed on mobile: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`
    );
  }

  // 7. Check for Zero Console / Page Errors
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join('; ')}`);

  console.log('counting-browser: ALL COUNTING COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
  await browser.close();
})();
