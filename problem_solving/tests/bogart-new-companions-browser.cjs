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
  await page.goto('http://127.0.0.1:8765/mathematics/bogart_combinatorics.html', { waitUntil: 'domcontentloaded' });

  // 1. hexagonalnetwork
  console.log('Testing #hexagonalnetwork...');
  const hexLab = page.locator('.combinatorics-lab[data-figure="hexagonalnetwork"]');
  assert.equal(await hexLab.count(), 1, 'hexagonalnetwork lab must mount');
  await hexLab.scrollIntoViewIfNeeded();

  // Test symmetry selection
  const symSel = hexLab.locator('[data-sym]');
  await symSel.selectOption('1'); // Rotate 60
  let statusText = await hexLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Assignment orbit 1/, 'Status should reflect orbit');
  assert.match(statusText, /720 \/ 48 = 15/, 'Status should explain orbit size 15');

  // Toggle complement non-edges
  const compBox = hexLab.locator('[data-comp]');
  await compBox.check();
  assert.equal(await hexLab.locator('line[stroke="#dc2626"]').count(), 3, 'Should render 3 complement non-edges');

  // 2. butane
  console.log('Testing #butane...');
  const butaneLab = page.locator('.combinatorics-lab[data-figure="butane"]');
  assert.equal(await butaneLab.count(), 1, 'butane lab must mount');
  await butaneLab.scrollIntoViewIfNeeded();

  const nSel = butaneLab.locator('[data-n]');
  await nSel.selectOption('4');
  const isoSel = butaneLab.locator('[data-iso]');
  assert.equal(await isoSel.locator('option').count(), 2, 'Butane should have 2 isomers');
  await isoSel.selectOption('1'); // Isobutane
  statusText = await butaneLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Alkane C4H10/, 'Status should confirm C4H10 formula');
  assert.match(statusText, /h = 2n \+ 2/, 'Status should cite tree formula');

  // 3. starhexagon
  console.log('Testing #starhexagon...');
  const starLab = page.locator('.combinatorics-lab[data-figure="starhexagon"]');
  assert.equal(await starLab.count(), 1, 'starhexagon lab must mount');
  await starLab.scrollIntoViewIfNeeded();

  const presetSel = starLab.locator('[data-preset]');
  await presetSel.selectOption('4col');
  statusText = await starLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Proper coloring under symmetry/, 'Should be valid proper coloring');
  assert.match(statusText, /2 orbits/, 'Should confirm Burnside 2 orbits');

  await presetSel.selectOption('invalid');
  statusText = await starLab.locator('[role="status"]').textContent();
  assert.match(statusText, /Improper coloring/, 'Should detect proper coloring conflict');

  // 4. butyl-alcohol-isomers
  console.log('Testing #butyl-alcohol-isomers...');
  const butylLab = page.locator('.combinatorics-lab[data-figure="butyl-alcohol-isomers"]');
  assert.equal(await butylLab.count(), 1, 'butyl-alcohol-isomers lab must mount');
  await butylLab.scrollIntoViewIfNeeded();

  const skelSel = butylLab.locator('[data-skel]');
  await skelSel.selectOption('nbutane');
  const subSel = butylLab.locator('[data-sub]');
  await subSel.selectOption('c2_h');
  statusText = await butylLab.locator('[role="status"]').textContent();
  assert.match(statusText, /2-butanol/, 'Should identify 2-butanol');
  assert.match(statusText, /2 orbits/, 'Should explain 2 orbits under C2h symmetry');

  // 5. HexNet
  console.log('Testing #HexNet...');
  const hexNetLab = page.locator('.combinatorics-lab[data-figure="HexNet"]');
  assert.equal(await hexNetLab.count(), 1, 'HexNet lab must mount');
  await hexNetLab.scrollIntoViewIfNeeded();

  const kSel = hexNetLab.locator('[data-k]');
  await kSel.selectOption('3');
  statusText = await hexNetLab.locator('[role="status"]').textContent();
  assert.match(statusText, /56 orbits/, 'Pólya enumeration for k=3 should equal 56 orbits');

  await kSel.selectOption('2');
  statusText = await hexNetLab.locator('[role="status"]').textContent();
  assert.match(statusText, /10 non-isomorphic/, 'Pólya enumeration for k=2 should equal 10 orbits');

  // Check mobile overflow
  const overflows = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.combinatorics-lab')).map(el => ({
      id: el.dataset.figure,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      overflow: el.scrollWidth > el.clientWidth + 1
    })).filter(x => x.overflow);
  });

  assert.equal(overflows.length, 0, `Mobile overflows detected: ${JSON.stringify(overflows)}`);
  assert.equal(errors.length, 0, `Page errors detected: ${JSON.stringify(errors)}`);

  console.log('All 5 Bogart new companions verified successfully!');
  await browser.close();
})();
