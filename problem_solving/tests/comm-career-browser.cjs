const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  // 1. comm-core.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/comm-core.html');
  assert.equal(await page.locator('.learning-lab').count(),3);
  let lab=page.locator('.learning-lab').filter({hasText:'Explore the Minto Pyramid structure'});
  assert.match(await lab.locator('[role=status]').innerText(),/Governing thought/);
  await lab.locator('[data-level]').selectOption({index:1});
  assert.match(await lab.locator('[role=status]').innerText(),/MECE/);
  await lab.locator('[data-branch]').selectOption({index:1});
  assert.match(await lab.locator('[role=status]').innerText(),/Fixes throttling/);

  lab=page.locator('.learning-lab').filter({hasText:'Climb the ladder of abstraction'});
  assert.match(await lab.locator('svg').textContent(),/Kinesis consumer falls behind/);
  await lab.locator('[data-rung]').fill('6');
  assert.match(await lab.locator('svg').textContent(),/Shard 3 at 19:42/);
  await lab.locator('[data-aud]').selectOption({index:1});
  assert.match(await lab.locator('[role=status]').innerText(),/Mismatch.*needs a different level/);

  lab=page.locator('.learning-lab').filter({hasText:'Assemble a four-part action message'});
  assert.match(await lab.locator('[role=status]').innerText(),/All 4 blocks present/);
  await lab.locator('[data-b0]').uncheck();
  assert.match(await lab.locator('[role=status]').innerText(),/Missing Ask \+ Deadline/);
  await lab.locator('[data-b0]').check();
  await lab.locator('[data-b3]').uncheck();
  assert.match(await lab.locator('[role=status]').innerText(),/Missing Default Action/);

  // 2. comm-situations.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/comm-situations.html');
  assert.equal(await page.locator('.learning-lab').count(),3);
  lab=page.locator('.learning-lab').filter({hasText:'Watermelon reporting vs early amber'});
  assert.match(await lab.locator('[role=status]').innerText(),/Watermelon.*Reported GREEN/);
  await lab.locator('[data-week]').fill('6');
  assert.match(await lab.locator('[role=status]').innerText(),/RED \(cliff!\)/);
  await lab.locator('[data-style]').selectOption({index:1});
  await lab.locator('[data-week]').fill('3');
  assert.match(await lab.locator('[role=status]').innerText(),/AMBER.*Early amber gives leadership options/);

  lab=page.locator('.learning-lab').filter({hasText:'Narrowing the cone of uncertainty'});
  assert.match(await lab.locator('svg').textContent(),/Uncertainty range: 2.5 to 40.0 weeks/);
  await lab.locator('[data-phase]').selectOption({index:5});
  assert.match(await lab.locator('svg').textContent(),/Uncertainty range: 10.0 to 10.0 weeks/);

  lab=page.locator('.learning-lab').filter({hasText:'Navigate the 5-step escalation ladder'});
  assert.match(await lab.locator('[role=status]').innerText(),/Direct, specific ask/);
  await lab.locator('[data-step]').fill('4');
  assert.match(await lab.locator('[role=status]').innerText(),/Premature escalation warning/);
  await lab.locator('[data-tried]').check();
  assert.match(await lab.locator('[role=status]').innerText(),/Always inform owner/);

  // 3. career-interviews.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/career-interviews.html');
  assert.equal(await page.locator('.learning-lab').count(),3);
  lab=page.locator('.learning-lab').filter({hasText:'Filter requirements across the interview loop'});
  assert.match(await lab.locator('svg').textContent(),/Primary filter: Basic alignment/);
  await lab.locator('[data-stage]').selectOption({index:4});
  assert.match(await lab.locator('svg').textContent(),/Primary filter: Engineering trade-offs/);

  lab=page.locator('.learning-lab').filter({hasText:'Manage time in a 45-minute technical round'});
  assert.match(await lab.locator('svg').textContent(),/Phase "Optimizing"/);
  await lab.locator('[data-adv]').click();
  assert.match(await lab.locator('svg').textContent(),/Phase "Coding"/);
  await lab.locator('[data-reset]').click();
  assert.match(await lab.locator('svg').textContent(),/Phase "Introductions"/);

  lab=page.locator('.learning-lab').filter({hasText:'Explore the negotiation zone'});
  assert.match(await lab.locator('svg').textContent(),/ZOPA \(35L – 50L\)/);
  await lab.locator('[data-ceil]').fill('30');
  assert.match(await lab.locator('svg').textContent(),/No ZOPA/);

  // 4. brain-science.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/brain-science.html');
  assert.equal(await page.locator('.learning-lab').count(),4);
  lab=page.locator('.learning-lab').filter({hasText:'Compare working memory load'});
  assert.match(await lab.locator('svg').textContent(),/Novice: Low-level syntax fills all 4 slots/);
  await lab.locator('[data-lvl]').selectOption({index:1});
  assert.match(await lab.locator('svg').textContent(),/\[FREE\] Novel problem twist/);

  lab=page.locator('.learning-lab').filter({hasText:'Inspect the transfer gradient'});
  assert.match(await lab.locator('svg').textContent(),/Transfer strength: 95%/);
  await lab.locator('[data-dist]').selectOption({index:2});
  assert.match(await lab.locator('svg').textContent(),/Transfer strength: 15%/);

  lab=page.locator('.learning-lab').filter({hasText:'Simulate spaced retrieval'});
  assert.match(await lab.locator('svg').textContent(),/Estimated retention.*with Spaced Retrieval/);
  await lab.locator('[data-strat]').selectOption({index:1});
  assert.match(await lab.locator('svg').textContent(),/with No Review/);

  lab=page.locator('.learning-lab').filter({hasText:'Compare blocked vs interleaved practice'});
  assert.match(await lab.locator('svg').textContent(),/Blocked.*90% accuracy/);
  await lab.locator('[data-time]').selectOption({index:1});
  assert.match(await lab.locator('svg').textContent(),/yields 2× better retention/);
  assert.match(await lab.locator('[role=status]').innerText(),/Interleaved practice wins decisively/);

  // Mobile overflow test
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.learning-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  assert.deepEqual(errors,[]);
  await browser.close();
  console.log('PASS: Minto pyramid, ladder of abstraction, chat blocks, watermelon reporting, cone of uncertainty, escalation ladder, interview loop/timeline/ZOPA, working memory, transfer, spaced retrieval, and interleaving.');
})().catch(e=>{
  console.error(e);
  process.exit(1);
});
