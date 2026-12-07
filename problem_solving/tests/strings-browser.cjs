// @ts-check
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.route('https://**/*', r => r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-strings.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Verify 4 algorithm-lab components are mounted
  const labs = page.locator('.algorithm-lab');
  assert.equal(await labs.count(), 4, `Expected 4 algorithm-lab sections, found ${await labs.count()}`);

  // Test Companion 1: Anagram Window
  console.log('Testing Companion 1: Anagram Window...');
  const anagramLab = labs.nth(0);
  const anagramTitle = await anagramLab.locator('h3').innerText();
  assert.ok(anagramTitle.includes('Anagram Window'), `Expected Anagram Window title, got: ${anagramTitle}`);

  const anagramStatus = anagramLab.locator('[role=status]');
  const anagramNext = anagramLab.locator('[data-next]');
  const anagramPrev = anagramLab.locator('[data-prev]');
  const anagramReset = anagramLab.locator('[data-reset]');
  const anagramSelect = anagramLab.locator('select');

  // Initial state check
  let statusText = await anagramStatus.innerText();
  assert.ok(statusText.includes('Initialize diff array'), `Expected initialization message, got: ${statusText}`);

  // Step through until first match (right = 2: window 'cba')
  for (let i = 0; i < 3; i++) {
    await anagramNext.click();
  }
  statusText = await anagramStatus.innerText();
  assert.ok(statusText.includes('MATCH AT START INDEX 0') || statusText.includes('off = 0'), `Expected match at index 0, got: ${statusText}`);

  // Step through to completion
  while (await anagramNext.isEnabled()) {
    await anagramNext.click();
  }
  statusText = await anagramStatus.innerText();
  assert.ok(statusText.includes('Scan complete') && statusText.includes('indices [0, 6]'), `Expected scan complete with [0, 6], got: ${statusText}`);

  // Test switching scenario to p longer than s
  await anagramSelect.selectOption({ index: 3 }); // abc, p = abcd
  statusText = await anagramStatus.innerText();
  assert.ok(statusText.includes('Pattern length m = 4 > text length n = 3'), `Expected m > n message, got: ${statusText}`);

  // Test switching to abab, p = ab
  await anagramSelect.selectOption({ index: 1 });
  while (await anagramNext.isEnabled()) {
    await anagramNext.click();
  }
  statusText = await anagramStatus.innerText();
  assert.ok(statusText.includes('indices [0, 1, 2]'), `Expected overlapping matches [0, 1, 2], got: ${statusText}`);


  // Test Companion 2: Palindromes Expand Around Centres
  console.log('Testing Companion 2: Palindromes Expand Around Centres...');
  const palLab = labs.nth(1);
  const palTitle = await palLab.locator('h3').innerText();
  assert.ok(palTitle.includes('Palindromes'), `Expected Palindromes title, got: ${palTitle}`);

  const palStatus = palLab.locator('[role=status]');
  const palNext = palLab.locator('[data-next]');
  const palStrSelect = palLab.locator('select').nth(0);
  const palFilterSelect = palLab.locator('select').nth(1);

  // Initial message for racecar
  statusText = await palStatus.innerText();
  assert.ok(statusText.includes('racecar'), `Expected racecar initial state, got: ${statusText}`);

  // Step to end of racecar
  while (await palNext.isEnabled()) {
    await palNext.click();
  }
  statusText = await palStatus.innerText();
  assert.ok(statusText.includes('Longest: "racecar"') && statusText.includes('Total palindromes: 10'), `Expected 10 palindromes and longest racecar, got: ${statusText}`);

  // Switch to cabbad
  await palStrSelect.selectOption({ index: 1 }); // cabbad
  while (await palNext.isEnabled()) {
    await palNext.click();
  }
  statusText = await palStatus.innerText();
  assert.ok(statusText.includes('Longest: "abba"') && statusText.includes('Total palindromes: 8'), `Expected 8 palindromes and longest abba, got: ${statusText}`);


  // Test Companion 3: KMP Prefix Function & Search
  console.log('Testing Companion 3: KMP Prefix Function & Search...');
  const kmpLab = labs.nth(2);
  const kmpTitle = await kmpLab.locator('h3').innerText();
  assert.ok(kmpTitle.includes('KMP Prefix Function'), `Expected KMP title, got: ${kmpTitle}`);

  const kmpStatus = kmpLab.locator('[role=status]');
  const kmpNext = kmpLab.locator('[data-next]');
  const kmpSelect = kmpLab.locator('select');

  // Mode 0: Build pi for ababaca
  statusText = await kmpStatus.innerText();
  assert.ok(statusText.includes('Build π table for "ababaca"'), `Expected Build pi initial state, got: ${statusText}`);

  while (await kmpNext.isEnabled()) {
    await kmpNext.click();
  }
  statusText = await kmpStatus.innerText();
  assert.ok(statusText.includes('[0, 0, 1, 2, 3, 0, 1]'), `Expected pi = [0, 0, 1, 2, 3, 0, 1], got: ${statusText}`);

  // Mode 1: Search ababaca in abababaca
  await kmpSelect.selectOption({ index: 1 });
  let sawMismatchFallback = false;
  while (await kmpNext.isEnabled()) {
    await kmpNext.click();
    const cur = await kmpStatus.innerText();
    if (cur.includes('Mismatch') && cur.includes('keeps border') && cur.includes('stays at')) {
      sawMismatchFallback = true;
    }
  }
  assert.ok(sawMismatchFallback, 'Expected KMP mismatch fallback preserving text pointer without re-reading');
  statusText = await kmpStatus.innerText();
  assert.ok(statusText.includes('Found 1 matches at indices [2]'), `Expected match at index 2, got: ${statusText}`);

  // Mode 3: Repeated Substring Pattern
  await kmpSelect.selectOption({ index: 3 });
  while (await kmpNext.isEnabled()) {
    await kmpNext.click();
  }
  statusText = await kmpStatus.innerText();
  assert.ok(statusText.includes('period = len - π[len-1] = 9 - 6 = 3'), `Expected repeated period calculation, got: ${statusText}`);


  // Test Companion 4: Recursive Descent Parser
  console.log('Testing Companion 4: Recursive Descent Parser...');
  const parserLab = labs.nth(3);
  const parserTitle = await parserLab.locator('h3').innerText();
  assert.ok(parserTitle.includes('Recursive Descent Parser'), `Expected Parser title, got: ${parserTitle}`);

  const parserStatus = parserLab.locator('[role=status]');
  const parserNext = parserLab.locator('[data-next]');
  const parserSelect = parserLab.locator('select');

  // Expression 0: 2 + 3 * (4 - 1)
  while (await parserNext.isEnabled()) {
    await parserNext.click();
  }
  statusText = await parserStatus.innerText();
  assert.ok(statusText.includes('evaluated to 11') && statusText.includes('Naive left-to-right gave: 15'), `Expected result 11 and naive 15, got: ${statusText}`);

  // Expression 1: 2 - 3 - 4 (left associativity)
  await parserSelect.selectOption({ index: 1 });
  while (await parserNext.isEnabled()) {
    await parserNext.click();
  }
  statusText = await parserStatus.innerText();
  assert.ok(statusText.includes('evaluated to -5'), `Expected result -5, got: ${statusText}`);

  // Expression 2: 2 + 3 * 4 (precedence)
  await parserSelect.selectOption({ index: 2 });
  while (await parserNext.isEnabled()) {
    await parserNext.click();
  }
  statusText = await parserStatus.innerText();
  assert.ok(statusText.includes('evaluated to 14') && statusText.includes('20'), `Expected result 14 vs naive 20, got: ${statusText}`);


  // 6. Mobile viewport responsiveness (390 x 844)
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

  // 7. Check for zero console/page errors
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join('; ')}`);

  console.log('strings-browser: ALL 4 STRING COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
  await browser.close();
})();
