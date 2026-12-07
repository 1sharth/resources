// @ts-check
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.route('https://**/*', r => r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-advanced.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Verify 4 algorithm-lab components are mounted
  const labs = page.locator('.algorithm-lab');
  const count = await labs.count();
  assert.equal(count, 4, `Expected 4 algorithm-lab sections in dsa-advanced.html, found ${count}`);

  // Test Lab 1: Manacher's Algorithm
  console.log("Testing Lab 1: Manacher's Algorithm...");
  const manLab = labs.nth(0);
  const manTitle = await manLab.locator('h3').innerText();
  assert.ok(manTitle.includes("Manacher"), `Expected Manacher title, got: ${manTitle}`);

  const manStatus = manLab.locator('[role=status]');
  const manNext = manLab.locator('[data-next]');
  const manStrSelect = manLab.locator('.man-str');
  const manModeSelect = manLab.locator('.man-mode');

  // Step through xcabacdcabacx
  let sawInherited = false;
  while (await manNext.isEnabled()) {
    await manNext.click();
    const cur = await manStatus.innerText();
    if (cur.includes('Inherit radius') && cur.includes('ZERO comparisons')) {
      sawInherited = true;
    }
  }
  assert.ok(sawInherited, 'Expected mirror inheritance step with zero comparisons in Manacher');
  let statusText = await manStatus.innerText();
  assert.ok(statusText.includes('linear time') && statusText.includes('comparisons saved'), `Expected linear time summary, got: ${statusText}`);

  // Test Naive mode on abacaba
  await manStrSelect.selectOption('abacaba');
  await manModeSelect.selectOption('naive');
  while (await manNext.isEnabled()) await manNext.click();
  statusText = await manStatus.innerText();
  assert.ok(statusText.includes('Finished'), `Expected completion of naive mode, got: ${statusText}`);


  // Test Lab 2: Aho-Corasick Automaton
  console.log("Testing Lab 2: Aho-Corasick Automaton...");
  const acLab = labs.nth(1);
  const acTitle = await acLab.locator('h3').innerText();
  assert.ok(acTitle.includes("Aho-Corasick"), `Expected Aho-Corasick title, got: ${acTitle}`);

  const acStatus = acLab.locator('[role=status]');
  const acNext = acLab.locator('[data-next]');

  // Step through "ushers"
  let sawMultipleMatches = false;
  let sawFailureHop = false;
  while (await acNext.isEnabled()) {
    await acNext.click();
    const cur = await acStatus.innerText();
    if (cur.includes('MATCH FOUND') && cur.includes('"she"') && cur.includes('"he"')) {
      sawMultipleMatches = true;
    }
    if (cur.includes('Followed failure link')) {
      sawFailureHop = true;
    }
  }
  assert.ok(sawMultipleMatches, 'Expected simultaneous match of "she" and "he" via failure/output link');
  assert.ok(sawFailureHop, 'Expected failure link traversal during search');
  statusText = await acStatus.innerText();
  assert.ok(statusText.includes('Total matches found: 3'), `Expected 3 matches in ushers, got: ${statusText}`);


  // Test Lab 3: Tarjan's Bridges and Cut Vertices
  console.log("Testing Lab 3: Tarjan's Bridges and Cut Vertices...");
  const tarjLab = labs.nth(2);
  const tarjTitle = await tarjLab.locator('h3').innerText();
  assert.ok(tarjTitle.includes("Tarjan"), `Expected Tarjan title, got: ${tarjTitle}`);

  const tarjStatus = tarjLab.locator('[role=status]');
  const tarjNext = tarjLab.locator('[data-next]');
  const tarjEdgeSelect = tarjLab.locator('.tarj-edge');

  // Step to end on default C-D
  while (await tarjNext.isEnabled()) await tarjNext.click();
  statusText = await tarjStatus.innerText();
  assert.ok(statusText.includes('Selected edge C-D: It is a BRIDGE!'), `Expected C-D to be identified as bridge, got: ${statusText}`);

  // Select cycle protected edge A-B
  await tarjEdgeSelect.selectOption('A-B');
  while (await tarjNext.isEnabled()) await tarjNext.click();
  statusText = await tarjStatus.innerText();
  assert.ok(statusText.includes('NOT a bridge') && statusText.includes('cycle protected'), `Expected A-B to be cycle protected, got: ${statusText}`);


  // Test Lab 4: Ford-Fulkerson Residual Graph & Max Flow
  console.log("Testing Lab 4: Ford-Fulkerson Residual Graph & Max Flow...");
  const flowLab = labs.nth(3);
  const flowTitle = await flowLab.locator('h3').innerText();
  assert.ok(flowTitle.includes("Ford-Fulkerson"), `Expected Ford-Fulkerson title, got: ${flowTitle}`);

  const flowStatus = flowLab.locator('[role=status]');
  const flowNext = flowLab.locator('[data-next]');
  const flowPathSelect = flowLab.locator('.flow-path');

  // Step through greedy trap & residual recovery
  let sawGreedyTrap = false;
  let sawCancel = false;
  while (await flowNext.isEnabled()) {
    await flowNext.click();
    const cur = await flowStatus.innerText();
    if (cur.includes('GREEDY TRAP')) sawGreedyTrap = true;
    if (cur.includes('CANCELLED') || cur.includes('REVERSE EDGE')) sawCancel = true;
  }
  assert.ok(sawGreedyTrap, 'Expected greedy trap state where forward paths are saturated');
  assert.ok(sawCancel, 'Expected residual reverse edge flow cancellation');
  statusText = await flowStatus.innerText();
  assert.ok(statusText.includes('Max Flow = 2 reached') && statusText.includes('Min Cut'), `Expected Max Flow 2, got: ${statusText}`);

  // Test direct disjoint paths
  await flowPathSelect.selectOption('direct');
  while (await flowNext.isEnabled()) await flowNext.click();
  statusText = await flowStatus.innerText();
  assert.ok(statusText.includes('Flow = 2'), `Expected Flow 2 in direct mode, got: ${statusText}`);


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
      `Advanced Lab ${i + 1} overflowed on mobile: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`
    );
  }

  // 7. Check for Zero Console / Page Errors
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join('; ')}`);

  console.log('dsa-advanced-browser: ALL 4 ADVANCED COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
  await browser.close();
})();
