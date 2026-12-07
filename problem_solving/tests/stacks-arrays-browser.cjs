const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  // 1. Test dsa-stacks.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-stacks.html');
  const stackLabs=page.locator('.algorithm-lab');
  assert.equal(await stackLabs.count(),4,'Expected 4 stack algorithm labs');

  // Stack Lab 0: Queue from Two Stacks
  const slab0=stackLabs.nth(0);
  assert.match(await slab0.locator('h3').innerText(),/Trace a FIFO Queue built from two LIFO Stacks/);
  for(let i=0;i<4;i++) await slab0.locator('[data-next]').click();
  assert.match(await slab0.locator('[role=status]').innerText(),/Pour all elements from Inbox to Outbox/);
  await slab0.locator('[data-next]').click();
  assert.match(await slab0.locator('[role=status]').innerText(),/Pop top of Outbox → returns 1! FIFO order preserved/);
  await slab0.locator('[data-next]').click(); // push 4
  await slab0.locator('[data-next]').click(); // pop 2
  assert.match(await slab0.locator('[role=status]').innerText(),/returns 2! No pouring needed: O\(1\)/);

  // Stack Lab 1: Daily Temperatures
  const slab1=stackLabs.nth(1);
  assert.match(await slab1.locator('h3').innerText(),/Trace Daily Temperatures with a Monotonic Stack/);
  for(let i=0;i<8;i++) await slab1.locator('[data-next]').click();
  assert.match(await slab1.locator('[role=status]').innerText(),/Day 7 \(73°\)/);
  await slab1.locator('[data-next]').click(); // final
  assert.match(await slab1.locator('[role=status]').innerText(),/Finished scan! Remaining unpopped days/);

  // Stack Lab 2: Largest Rectangle in Histogram
  const slab2=stackLabs.nth(2);
  assert.match(await slab2.locator('h3').innerText(),/Find Largest Rectangle in Histogram with Monotonic Stack/);
  for(let i=0;i<10;i++) await slab2.locator('[data-next]').click();
  assert.match(await slab2.locator('svg').textContent(),/Current Max Rectangle Area: 10/);

  // Stack Lab 3: Sliding Window Maximum
  const slab3=stackLabs.nth(3);
  assert.match(await slab3.locator('h3').innerText(),/Maintain Sliding Window Maximum using Monotonic Deque/);
  for(let i=0;i<6;i++) await slab3.locator('[data-next]').click();
  assert.match(await slab3.locator('svg').textContent(),/Sliding Window Maxima so far: \[5, 4, 4, 2\]/);

  // Mobile check on dsa-stacks
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.algorithm-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  // 2. Test dsa-arrays.html
  await page.setViewportSize({width:1280,height:800});
  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-arrays.html');
  const arrayLabs=page.locator('.algorithm-lab');
  assert.equal(await arrayLabs.count(),4,'Expected 4 array algorithm labs');

  // Array Lab 0: Prefix Sums
  const alab0=arrayLabs.nth(0);
  assert.match(await alab0.locator('h3').innerText(),/Query Range Sums in O\(1\) via Prefix Sum Array/);
  await alab0.locator('[data-next]').click();
  await alab0.locator('[data-next]').click();
  assert.match(await alab0.locator('[role=status]').innerText(),/Subtract: 2 - 2 = 0\. O\(1\) time/);
  // Entire array sum [0..5]
  await alab0.locator('select').selectOption({index:3});
  await alab0.locator('[data-next]').click();
  await alab0.locator('[data-next]').click();
  assert.match(await alab0.locator('[role=status]').innerText(),/Subtract: 11 - 0 = 11/);

  // Array Lab 1: Container with Most Water
  const alab1=arrayLabs.nth(1);
  assert.match(await alab1.locator('h3').innerText(),/Trace Two-Pointer Container with Most Water/);
  for(let i=0;i<9;i++) await alab1.locator('[data-next]').click();
  assert.match(await alab1.locator('[role=status]').innerText(),/Maximum water container area is 49 formed between walls 1 and 8/);

  // Array Lab 2: Floyd's Cycle Detection
  const alab2=arrayLabs.nth(2);
  assert.match(await alab2.locator('h3').innerText(),/Verify Floyd's Cycle Detection/);
  for(let i=0;i<11;i++) await alab2.locator('[data-next]').click();
  assert.match(await alab2.locator('[role=status]').innerText(),/COLLISION at node 3! Cycle entry discovered in exactly a = 3 steps!/);

  // Array Lab 3: Max Consecutive Ones III
  const alab3=arrayLabs.nth(3);
  assert.match(await alab3.locator('h3').innerText(),/Expand & Shrink Sliding Window/);
  for(let i=0;i<10;i++) await alab3.locator('[data-next]').click();
  assert.match(await alab3.locator('[role=status]').innerText(),/Maximum window with ≤ 2 zeros has length 7/);

  // Mobile check on dsa-arrays
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.algorithm-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  assert.deepEqual(errors,[],`Unexpected page errors: ${errors.join('; ')}`);
  await browser.close();
  console.log('PASS: all 8 stack, queue, array, two-pointer, and sliding window companions verified, mobile responsive, zero page errors.');
})().catch(e=>{
  console.error(e);
  process.exit(1);
});
