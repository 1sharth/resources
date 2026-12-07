const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/cs-web.html');
  const labs=page.locator('.concept-lab');
  assert.equal(await labs.count(),4,'Expected 4 web/networking concept labs');

  // Lab 0: Latency Waterfalls
  const lab0=labs.nth(0);
  assert.match(await lab0.locator('h3').innerText(),/Inspect network hops and cold vs warm connection waterfalls/);
  assert.match(await lab0.locator('[role=status]').innerText(),/Total latency = 130ms/);
  await lab0.locator('[data-conn]').selectOption({index:1});
  assert.match(await lab0.locator('[role=status]').innerText(),/Total latency = 35ms/);
  await lab0.locator('[data-conn]').selectOption({index:2});
  assert.match(await lab0.locator('[role=status]').innerText(),/Total latency = 18ms/);

  // Lab 1: CORS Preflight
  const lab1=labs.nth(1);
  assert.match(await lab1.locator('h3').innerText(),/Trace CORS preflight request and credential evaluation/);
  // Allowed preflight
  for(let i=0;i<5;i++) await lab1.locator('[data-step]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/returns 200 OK with A-C-A-O header/);
  // Missing Origin error
  await lab1.locator('[data-cors]').selectOption({index:1});
  for(let i=0;i<3;i++) await lab1.locator('[data-step]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/CORS origin policy violation/);
  // Method mismatch error
  await lab1.locator('[data-cors]').selectOption({index:2});
  for(let i=0;i<3;i++) await lab1.locator('[data-step]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/PUT method not permitted/);
  // Simple request
  await lab1.locator('[data-cors]').selectOption({index:3});
  await lab1.locator('[data-step]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/No OPTIONS preflight needed/);

  // Lab 2: Webhook Pipeline
  const lab2=labs.nth(2);
  assert.match(await lab2.locator('h3').innerText(),/Simulate idempotent webhook receiver pipeline/);
  // Fresh event
  for(let i=0;i<5;i++) await lab2.locator('[data-step]').click();
  assert.match(await lab2.locator('[role=status]').innerText(),/Background worker consumes event/);
  // Duplicate event retry
  await lab2.locator('[data-wh]').selectOption({index:1});
  for(let i=0;i<3;i++) await lab2.locator('[data-step]').click();
  assert.match(await lab2.locator('[role=status]').innerText(),/Receiver immediately returns HTTP 200 OK.*duplicate processing averted/);
  // Tampered signature
  await lab2.locator('[data-wh]').selectOption({index:2});
  for(let i=0;i<2;i++) await lab2.locator('[data-step]').click();
  assert.match(await lab2.locator('[role=status]').innerText(),/rejects request immediately with HTTP 400/);

  // Lab 3: Keep-Alive 502 Timeout Race
  const lab3=labs.nth(3);
  assert.match(await lab3.locator('h3').innerText(),/Diagnose intermittent 502 Bad Gateway keep-alive timeout race/);
  // Flawed config
  for(let i=0;i<5;i++) await lab3.locator('[data-step]').click();
  assert.match(await lab3.locator('[role=status]').innerText(),/returns HTTP 502 Bad Gateway to client/);
  // Fixed config
  await lab3.locator('[data-race]').selectOption({index:1});
  for(let i=0;i<3;i++) await lab3.locator('[data-step]').click();
  assert.match(await lab3.locator('[role=status]').innerText(),/Intermittent 502 Bad Gateway race is completely eliminated/);

  // Mobile responsiveness
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.concept-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  assert.deepEqual(errors,[],`Unexpected page errors: ${errors.join('; ')}`);
  await browser.close();
  console.log('PASS: all 4 web & networking mechanical companions verified, mobile responsive, zero page errors.');
})().catch(e=>{
  console.error(e);
  process.exit(1);
});
