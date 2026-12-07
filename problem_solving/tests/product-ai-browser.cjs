const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  // 1. career-product.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/career-product.html');
  assert.equal(await page.locator('.learning-lab').count(),4);

  // prodLoop
  let lab=page.locator('.learning-lab').filter({hasText:'Compare the services loop vs the product loop'});
  assert.match(await lab.locator('svg').textContent(),/Closes at acceptance/);
  await lab.locator('[data-model]').selectOption({index:1});
  assert.match(await lab.locator('svg').textContent(),/Closes at the metric/);
  for(let i=0;i<4;i++)await lab.locator('[data-step]').click();
  assert.match(await lab.locator('[role=status]').innerText(),/Kohavi/);
  await lab.locator('[data-reset]').click();
  assert.match(await lab.locator('svg').textContent(),/1\. Problem/);

  // scopeExp
  lab=page.locator('.learning-lab').filter({hasText:'Inspect engineering scope growth'});
  assert.match(await lab.locator('[role=status]').innerText(),/Hours to days/);
  await lab.locator('[data-lvl]').selectOption({index:2}); // Senior
  assert.match(await lab.locator('svg').textContent(),/Quarter re-write/);
  await lab.locator('[data-lvl]').selectOption({index:3}); // Staff
  assert.match(await lab.locator('svg').textContent(),/Multi-team stranded effort/);

  // first90Days
  lab=page.locator('.learning-lab').filter({hasText:'Navigate the first 90 days plan'});
  assert.match(await lab.locator('[role=status]').innerText(),/\(Land\)/);
  await lab.locator('[data-day]').fill('30');
  assert.match(await lab.locator('[role=status]').innerText(),/Learn the terrain/);
  await lab.locator('[data-day]').fill('75');
  assert.match(await lab.locator('[role=status]').innerText(),/Own something/);

  // glueExp
  lab=page.locator('.learning-lab').filter({hasText:'Turn glue work into visible promotable impact'});
  assert.match(await lab.locator('[role=status]').innerText(),/Glue work/);
  await lab.locator('[data-convert]').click();
  assert.match(await lab.locator('[role=status]').innerText(),/Tanya Reilly.*quantify outcomes/i);
  await lab.locator('[data-quad]').selectOption({index:3}); // Preening
  assert.match(await lab.locator('[role=status]').innerText(),/Preening/);

  // 2. ai-agents.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/ai-agents.html');
  assert.equal(await page.locator('.concept-lab').count(),3);

  // delegation
  lab=page.locator('.concept-lab').filter({hasText:'Explore the AI agent delegation quadrant'});
  assert.match(await lab.locator('[role=status]').innerText(),/Delegate freely/);
  await lab.locator('[data-ver]').selectOption({index:1}); // Exp
  assert.match(await lab.locator('[role=status]').innerText(),/Delegate, then verify hard/);
  await lab.locator('[data-fam]').selectOption({index:1}); // Novel
  assert.match(await lab.locator('[role=status]').innerText(),/Think yourself; agent spars/);

  // agentLanes
  lab=page.locator('.concept-lab').filter({hasText:'Trace the two-lane collaborative agent loop'});
  assert.match(await lab.locator('[role=status]').innerText(),/Spec & tests/);
  await lab.locator('[data-step]').click();
  assert.match(await lab.locator('[role=status]').innerText(),/Plan & tiny case/);
  // Test counterexample loop
  await lab.locator('[data-scen]').selectOption({index:1});
  for(let i=0;i<4;i++)await lab.locator('[data-step]').click(); // advance to step 4 (Verify)
  assert.match(await lab.locator('[role=status]').innerText(),/Verify & audit/);
  await lab.locator('[data-step]').click(); // should loop back to step 3 (Agent small steps)
  assert.match(await lab.locator('[role=status]').innerText(),/Small TDD steps/);

  // parallelAgents
  lab=page.locator('.concept-lab').filter({hasText:'Coordinate isolated parallel agents and verifier'});
  assert.match(await lab.locator('[role=status]').innerText(),/isolated workspaces prevent cross-agent/);
  await lab.locator('[data-run]').click();
  assert.match(await lab.locator('[role=status]').innerText(),/All 3 parallel workers passed/);
  await lab.locator('[data-task]').selectOption({index:1});
  await lab.locator('[data-run]').click();
  assert.match(await lab.locator('[role=status]').innerText(),/Worker 2 failed independent verification/);

  // 3. ai-career.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/ai-career.html');
  assert.equal(await page.locator('.concept-lab').count(),1);
  lab=page.locator('.concept-lab').filter({hasText:'Observe the verification bottleneck'});
  assert.match(await lab.locator('[role=status]').innerText(),/Pre-AI/);
  await lab.locator('[data-era]').selectOption({index:2}); // Autonomous
  assert.match(await lab.locator('[role=status]').innerText(),/verification consumes the vast majority/);
  await lab.locator('[data-vol]').fill('10');
  assert.match(await lab.locator('svg').textContent(),/10 changes/);

  // Mobile overflow checks across all 3 pages
  await page.setViewportSize({width:390,height:844});
  for(const url of [
    'http://127.0.0.1:8765/problem_solving/book/career-product.html',
    'http://127.0.0.1:8765/problem_solving/book/ai-agents.html',
    'http://127.0.0.1:8765/problem_solving/book/ai-career.html'
  ]){
    await page.goto(url);
    for(const l of await page.locator('.learning-lab, .concept-lab').all()){
      assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    }
  }

  assert.deepEqual(errors,[]);
  await browser.close();
  console.log('PASS: product loop, scope growth, first 90 days, glue work, delegation quadrant, agent two lanes, parallel agents, and verification bottleneck.');
})().catch(e=>{
  console.error(e);
  process.exit(1);
});
