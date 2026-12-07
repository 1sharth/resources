const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-backtracking.html');
  const btLabs=page.locator('.algorithm-lab');
  assert.equal(await btLabs.count(),5,'Expected 5 backtracking algorithm labs');

  // Lab 0: Subsets II Duplicate Pruning
  const lab0=btLabs.nth(0);
  assert.match(await lab0.locator('h3').innerText(),/Prune duplicate branches in Subsets II/);
  assert.match(await lab0.locator('[role=status]').innerText(),/Root: Record empty subset \[\]/);
  await lab0.locator('[data-next]').click(); // step 1: [1]
  assert.match(await lab0.locator('[role=status]').innerText(),/Level 1: Choose i=0 \(val 1\)/);
  await lab0.locator('[data-next]').click(); // step 2: [1, 2]
  await lab0.locator('[data-next]').click(); // step 3: [1, 2, 2]
  assert.match(await lab0.locator('[role=status]').innerText(),/repeat deeper is new set/);
  await lab0.locator('[data-next]').click(); // step 4: pruned sibling!
  assert.match(await lab0.locator('[role=status]').innerText(),/PRUNED! Sibling to left already branched on 2/);
  await lab0.locator('[data-next]').click(); // step 5: [2]
  await lab0.locator('[data-next]').click(); // step 6: [2, 2]
  await lab0.locator('[data-next]').click(); // step 7: pruned sibling at root!
  assert.match(await lab0.locator('[role=status]').innerText(),/Back at root \[\]: evaluate i=2.*PRUNED!/);
  await lab0.locator('[data-next]').click(); // step 8: finished
  assert.match(await lab0.locator('[role=status]').innerText(),/Finished! Exactly 6 unique subsets/);
  assert.ok(await lab0.locator('[data-next]').isDisabled());
  // Unpruned mode
  await lab0.locator('select').selectOption({index:1});
  assert.match(await lab0.locator('[role=status]').innerText(),/Unpruned search/);
  for(let i=0;i<8;i++)await lab0.locator('[data-next]').click();
  assert.match(await lab0.locator('[role=status]').innerText(),/Finished unpruned traversal: 8 subsets generated/);

  // Lab 1: Combination Sum Sorted Loop Break
  const lab1=btLabs.nth(1);
  assert.match(await lab1.locator('h3').innerText(),/Trace Combination Sum search tree with sorted loop break/);
  assert.match(await lab1.locator('[role=status]').innerText(),/Root: candidates \[2, 3, 6, 7\], target 7/);
  // Step through until first prune break
  for(let i=0;i<4;i++)await lab1.locator('[data-next]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/2 > remaining \(1\)! BREAK loop!/);
  // Step until first solution
  await lab1.locator('[data-next]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/SOLUTION FOUND: \[2, 2, 3\]!/);
  // Step until finished
  for(let i=0;i<7;i++)await lab1.locator('[data-next]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/Finished! 2 answers: \[2, 2, 3\] and \[7\]/);

  // Lab 2: N-Queens Constraint Propagation
  const lab2=btLabs.nth(2);
  assert.match(await lab2.locator('h3').innerText(),/Explore N-Queens O\(1\) constraint propagation/);
  assert.match(await lab2.locator('[role=status]').innerText(),/Queen at row 0, column 1 claims column 1, main diagonal r - c = -1, and anti-diagonal r \+ c = 1/);
  // Solution 1
  await lab2.locator('select').selectOption({index:1});
  assert.match(await lab2.locator('[role=status]').innerText(),/Valid Solution 1: Queens at columns \[1, 3, 0, 2\]/);
  // Solution 2
  await lab2.locator('select').selectOption({index:2});
  assert.match(await lab2.locator('[role=status]').innerText(),/Valid Solution 2: Queens at columns \[2, 0, 3, 1\]/);
  // Conflict
  await lab2.locator('select').selectOption({index:3});
  assert.match(await lab2.locator('[role=status]').innerText(),/Conflict! Queen at \(0, 1\) has r - c = -1; candidate at \(1, 2\) also has r - c = 1 - 2 = -1/);

  // Lab 3: Binary Bit Mechanics (Lowest Set Bit)
  const lab3=btLabs.nth(3);
  assert.match(await lab3.locator('h3').innerText(),/Inspect binary bit mechanics: Brian Kernighan vs Isolated Lowbit/);
  assert.match(await lab3.locator('[role=status]').innerText(),/lowest set bit is bit 3 \(weight 8\)\. x & \(x - 1\) clears it \(80\); x & \(-x\) isolates it \(8\)/);
  // Change to x = 12
  await lab3.locator('select').selectOption({index:1});
  assert.match(await lab3.locator('[role=status]').innerText(),/lowest set bit is bit 2 \(weight 4\)\. x & \(x - 1\) clears it \(8\); x & \(-x\) isolates it \(4\)/);

  // Lab 4: Shuffle Fairness
  const lab4=btLabs.nth(4);
  assert.match(await lab4.locator('h3').innerText(),/Analyze shuffle fairness: Naive .* vs Fisher–Yates/);
  assert.match(await lab4.locator('[role=status]').innerText(),/Mathematical proof: for n=3, naive swap chooses j in \[0\.\.2\] three times = 3\^3 = 27 execution paths.*ACB, BAC, BCA get 5\/27/);
  // Simulation mode
  await lab4.locator('select').selectOption({index:1});
  assert.match(await lab4.locator('[role=status]').innerText(),/Monte Carlo simulation.*ACB, BAC, BCA/);

  // Mobile viewport check
  await page.setViewportSize({width:390,height:844});
  for(let i=0;i<5;i++){
    const box=await btLabs.nth(i).evaluate(el=>({scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}));
    assert.ok(box.scrollWidth<=box.clientWidth+1,`Mobile overflow in backtracking lab ${i}: ${box.scrollWidth} > ${box.clientWidth}`);
  }

  assert.equal(errors.length,0,'Zero page errors expected: '+errors.join('; '));
  await browser.close();
  console.log('backtracking-browser: ALL 5 BACKTRACKING COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
})();
