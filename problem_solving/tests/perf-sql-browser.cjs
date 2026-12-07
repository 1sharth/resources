const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/perf-sql.html');
  const perfLabs=page.locator('.concept-lab');
  assert.equal(await perfLabs.count(),5,'Expected 5 database/performance concept labs');

  // Lab 0: Investigation Flow
  const lab0=perfLabs.nth(0);
  assert.match(await lab0.locator('h3').innerText(),/Trace performance investigation branches/);
  // Step through branch 0 (Database bottleneck: 6 steps)
  assert.match(await lab0.locator('[role=status]').innerText(),/1\. Symptom observed: p99 latency spikes/);
  await lab0.locator('[data-step]').click(); // step 2
  assert.match(await lab0.locator('[role=status]').innerText(),/2\. RED metrics: Rate steady/);
  await lab0.locator('[data-step]').click(); // step 3
  assert.match(await lab0.locator('[role=status]').innerText(),/3\. Latency breakdown shows 85% of request time/);
  await lab0.locator('[data-step]').click(); // step 4
  assert.match(await lab0.locator('[role=status]').innerText(),/4\. Follow DB branch: Run EXPLAIN/);
  await lab0.locator('[data-step]').click(); // step 5
  assert.match(await lab0.locator('[role=status]').innerText(),/5\. Hypothesis: Full table scan/);
  await lab0.locator('[data-step]').click(); // step 6
  assert.match(await lab0.locator('[role=status]').innerText(),/6\. Change one thing: CREATE INDEX.*Verified/);
  assert.equal(await lab0.locator('[data-step]').isDisabled(),true);
  await lab0.locator('[data-reset]').click();
  assert.match(await lab0.locator('[role=status]').innerText(),/1\. Symptom observed/);

  // Switch to CPU branch
  await lab0.locator('[data-branch]').selectOption({index:1});
  assert.match(await lab0.locator('[role=status]').innerText(),/Host CPU pins at 100% saturation/);
  await lab0.locator('[data-step]').click();
  assert.match(await lab0.locator('[role=status]').innerText(),/Rate steady, Duration rising, CPU pegged/);

  // Lab 1: Flame Graph
  const lab1=perfLabs.nth(1);
  assert.match(await lab1.locator('h3').innerText(),/Inspect request wall-clock flame graph/);
  assert.match(await lab1.locator('[role=status]').innerText(),/Widest top edge is Socket\.read at 52%/);
  await lab1.locator('[data-view]').selectOption({index:1});
  assert.match(await lab1.locator('[role=status]').innerText(),/Off-CPU insight: 52% of time is spent waiting/);
  await lab1.locator('[data-view]').selectOption({index:2});
  assert.match(await lab1.locator('[role=status]').innerText(),/Socket\.read shrinks to 4% of total time/);

  // Lab 2: EXPLAIN Plan Tree
  const lab2=perfLabs.nth(2);
  assert.match(await lab2.locator('h3').innerText(),/Analyze EXPLAIN ANALYZE plan tree/);
  assert.match(await lab2.locator('[role=status]').innerText(),/Sequential scan takes 382ms and discards 995,020 rows/);
  await lab2.locator('[data-plan]').selectOption({index:1});
  assert.match(await lab2.locator('[role=status]').innerText(),/Index directly seeks pending orders.*3\.2ms/);

  // Lab 3: N+1 vs JOIN Fetch
  const lab3=perfLabs.nth(3);
  assert.match(await lab3.locator('h3').innerText(),/Compare N\+1 queries vs JOIN fetch round trips/);
  assert.match(await lab3.locator('[role=status]').innerText(),/50 orders trigger 51 network round trips/);
  await lab3.locator('[data-pattern]').selectOption({index:1});
  assert.match(await lab3.locator('[role=status]').innerText(),/Single SQL query joins parent and child tables.*1 network round trip/);
  await lab3.locator('[data-pattern]').selectOption({index:2});
  assert.match(await lab3.locator('[role=status]').innerText(),/Batch fetch: Executes 1 parent query and 1 child IN query/);

  // Lab 4: Row Lock Contention
  const lab4=perfLabs.nth(4);
  assert.match(await lab4.locator('h3').innerText(),/Diagnose transaction row lock contention/);
  assert.match(await lab4.locator('[role=status]').innerText(),/Auth filter verifies JWT/);
  await lab4.locator('[data-step]').click(); // step 1: Lock wait
  assert.match(await lab4.locator('[role=status]').innerText(),/BLOCKED for 2,140 ms waiting for another request’s row lock/);
  await lab4.locator('[data-step]').click(); // step 2: SELECT
  await lab4.locator('[data-step]').click(); // step 3: HTTP call inside tx
  assert.match(await lab4.locator('[role=status]').innerText(),/Calls external Pricing Service HTTP POST.*WHILE STILL HOLDING/);
  // Switch to fixed pattern
  await lab4.locator('[data-lock]').selectOption({index:1});
  assert.match(await lab4.locator('[role=status]').innerText(),/Auth filter verifies JWT/);
  await lab4.locator('[data-step]').click(); // step 1: HTTP call first
  assert.match(await lab4.locator('[role=status]').innerText(),/FIX: Call Pricing Service HTTP POST FIRST outside any database transaction/);
  await lab4.locator('[data-step]').click(); // step 2: Quick tx
  await lab4.locator('[data-step]').click(); // step 3: Done
  assert.match(await lab4.locator('[role=status]').innerText(),/Request finishes in 188 ms.*vs 2,380 ms/);
  assert.equal(await lab4.locator('[data-step]').isDisabled(),true);

  // Mobile viewport check
  await page.setViewportSize({width:390,height:844});
  for(let i=0;i<5;i++){
    const box=await perfLabs.nth(i).evaluate(el=>({scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}));
    assert.ok(box.scrollWidth<=box.clientWidth+1,`Mobile overflow in lab ${i}: ${box.scrollWidth} > ${box.clientWidth}`);
  }

  assert.equal(errors.length,0,'Zero page errors expected: '+errors.join('; '));
  await browser.close();
  console.log('perf-sql-browser: ALL 5 COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
})();
