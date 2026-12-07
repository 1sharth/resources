const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-greedy.html');
  const greedyLabs=page.locator('.algorithm-lab');
  assert.equal(await greedyLabs.count(),5,'Expected 5 greedy algorithm labs');

  // Lab 0: Exchange Argument
  const lab0=greedyLabs.nth(0);
  assert.match(await lab0.locator('h3').innerText(),/Explore the exchange argument for earliest-finish/);
  assert.match(await lab0.locator('[role=status]').innerText(),/Step 1\/5: Suppose an optimal schedule O exists/);
  await lab0.locator('[data-next]').click(); // step 1
  assert.match(await lab0.locator('[role=status]').innerText(),/finish\(g₁\) = 4 ≤ finish\(o₁\) = 5/);
  await lab0.locator('[data-next]').click(); // step 2
  assert.match(await lab0.locator('[role=status]').innerText(),/Replace o₁ with g₁/);
  await lab0.locator('[data-next]').click(); // step 3
  assert.match(await lab0.locator('[role=status]').innerText(),/start\(o₂\) = 6 ≥ finish\(o₁\) = 5 ≥ finish\(g₁\) = 4/);
  await lab0.locator('[data-next]').click(); // step 4
  assert.match(await lab0.locator('[role=status]').innerText(),/\|O'\| = 3 = \|O\|.*greedy is optimal/);
  assert.equal(await lab0.locator('[data-next]').isDisabled(),true);
  await lab0.locator('[data-reset]').click();
  assert.match(await lab0.locator('[role=status]').innerText(),/Step 1\/5/);
  // Flawed pick mode
  await lab0.locator('select').selectOption({index:1});
  assert.match(await lab0.locator('[role=status]').innerText(),/Step 1\/4/);
  await lab0.locator('[data-next]').click(); // step 1
  await lab0.locator('[data-next]').click(); // step 2: collision
  assert.match(await lab0.locator('[role=status]').innerText(),/Collision! x ends at t=8.*o₂ must be dropped/);
  await lab0.locator('[data-next]').click(); // step 3: size drops
  assert.match(await lab0.locator('[role=status]').innerText(),/Schedule size drops from 3 to 2/);

  // Lab 1: Earliest-Finish Intervals
  const lab1=greedyLabs.nth(1);
  assert.match(await lab1.locator('h3').innerText(),/Schedule intervals: earliest-finish vs naive/);
  assert.match(await lab1.locator('[role=status]').innerText(),/Start simulation with Earliest Finish Time/);
  // Step through all 8 intervals + finish
  for(let i=0;i<9;i++){
    await lab1.locator('[data-next]').click();
  }
  assert.match(await lab1.locator('[role=status]').innerText(),/Provably optimal maximum schedule!/);
  // Naive earliest start time
  await lab1.locator('select').selectOption({index:1});
  for(let i=0;i<9;i++){
    await lab1.locator('[data-next]').click();
  }
  assert.match(await lab1.locator('[role=status]').innerText(),/Suboptimal! Earliest finish scheduling achieves 3/);

  // Lab 2: Jump Game II
  const lab2=greedyLabs.nth(2);
  assert.match(await lab2.locator('h3').innerText(),/Trace Jump Game II: BFS layers as index ranges/);
  assert.match(await lab2.locator('[role=status]').innerText(),/Layer 0 starts at index 0/);
  // Step through BFS layers until finished
  for(let i=0;i<4;i++){
    await lab2.locator('[data-next]').click();
  }
  assert.match(await lab2.locator('[role=status]').innerText(),/Finished!.*Minimum jumps needed = 2/);
  // Naive greedy trap
  await lab2.locator('select').selectOption({index:2});
  assert.match(await lab2.locator('[role=status]').innerText(),/Naive greedy rule/);
  for(let i=0;i<4;i++){
    await lab2.locator('[data-next]').click();
  }
  assert.match(await lab2.locator('[role=status]').innerText(),/Naive greedy finished in 3 jumps.*Suboptimal/);

  // Lab 3: Gas Station
  const lab3=greedyLabs.nth(3);
  assert.match(await lab3.locator('h3').innerText(),/Analyze gas station circular circuit: lowest point proof/);
  assert.match(await lab3.locator('[role=status]').innerText(),/Start at Station 3 with empty tank = 0/);
  // Step through 5 legs + completion
  for(let i=0;i<6;i++){
    await lab3.locator('[data-next]').click();
  }
  assert.match(await lab3.locator('[role=status]').innerText(),/Circuit complete! Returned to station 3 with tank = 0 ≥ 0/);
  // Station 0 fail
  await lab3.locator('select').selectOption({index:1});
  await lab3.locator('[data-next]').click();
  assert.match(await lab3.locator('[role=status]').innerText(),/Tank drops to -2 < 0! Car runs dry/);
  // Impossible mode
  await lab3.locator('select').selectOption({index:5});
  await lab3.locator('[data-next]').click();
  assert.match(await lab3.locator('[role=status]').innerText(),/Sum\(gas\) < Sum\(cost\).*No starting station can ever complete/);

  // Lab 4: Huffman Tree
  const lab4=greedyLabs.nth(4);
  assert.match(await lab4.locator('h3').innerText(),/Construct optimal Huffman tree via min-priority queue/);
  assert.match(await lab4.locator('[role=status]').innerText(),/Initial Min-Heap: 6 leaf nodes/);
  // Step through 5 merges + final code calculation
  for(let i=0;i<6;i++){
    await lab4.locator('[data-next]').click();
  }
  assert.match(await lab4.locator('[role=status]').innerText(),/Optimal Prefix Codes.*total cost = 224 bits vs 300 bits/i);
  // Uniform mode
  await lab4.locator('select').selectOption({index:1});
  for(let i=0;i<3;i++){
    await lab4.locator('[data-next]').click();
  }
  assert.match(await lab4.locator('[role=status]').innerText(),/Every symbol has equal depth 2.*Cost = 200 bits/);

  // Mobile viewport check
  await page.setViewportSize({width:390,height:844});
  for(let i=0;i<5;i++){
    const box=await greedyLabs.nth(i).evaluate(el=>({scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}));
    assert.ok(box.scrollWidth<=box.clientWidth+1,`Mobile overflow in greedy lab ${i}: ${box.scrollWidth} > ${box.clientWidth}`);
  }

  assert.equal(errors.length,0,'Zero page errors expected: '+errors.join('; '));
  await browser.close();
  console.log('greedy-browser: ALL 5 GREEDY COMPANIONS AND MOBILE CHECKS PASSED CLEANLY');
})();
