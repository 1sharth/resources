const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());

  // 1. Test dsa-heaps.html
  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-heaps.html');
  const heapLabs=page.locator('.algorithm-lab');
  assert.equal(await heapLabs.count(),5,'Expected 5 heap algorithm labs');

  // Heap Lab 0: Dual Tree & Array Representation
  const lab0=heapLabs.nth(0);
  assert.match(await lab0.locator('h3').innerText(),/Explore min-heap dual representation/);
  // Default: Push 2 (sift up)
  await lab0.locator('[data-next]').click(); // step 1: append 2 at index 7
  assert.match(await lab0.locator('[role=status]').innerText(),/Appended 2 at index 7/);
  for(let i=0;i<3;i++) await lab0.locator('[data-next]').click(); // sift all the way to root
  assert.match(await lab0.locator('[role=status]').innerText(),/Min-heap property satisfied/);
  // Select Pop min (sift down)
  await lab0.locator('select').selectOption({index:1});
  assert.match(await lab0.locator('[role=status]').innerText(),/Initial min-heap of 8 elements/);
  await lab0.locator('[data-next]').click(); // step 1: replace root with 30
  assert.match(await lab0.locator('[role=status]').innerText(),/Popped 3.*Moved last element/);
  for(let i=0;i<2;i++) await lab0.locator('[data-next]').click(); // steps 2 and 3
  assert.match(await lab0.locator('[role=status]').innerText(),/Sift-down complete/);

  // Heap Lab 1: K-Way Merge
  const lab1=heapLabs.nth(1);
  assert.match(await lab1.locator('h3').innerText(),/Trace k-way merge with a min-heap/);
  for(let i=0;i<3;i++) await lab1.locator('[data-next]').click();
  assert.match(await lab1.locator('[role=status]').innerText(),/Popped minimum \d+ from List/i);

  // Heap Lab 2: Running Median
  const lab2=heapLabs.nth(2);
  assert.match(await lab2.locator('h3').innerText(),/Track running median with two heaps/);
  for(let i=0;i<5;i++) await lab2.locator('[data-next]').click();
  assert.match(await lab2.locator('svg').textContent(),/Median: \d+/);

  // Heap Lab 3: Meeting Rooms Sweep Line
  const lab3=heapLabs.nth(3);
  assert.match(await lab3.locator('h3').innerText(),/Sweep line for concurrent meeting rooms/);
  for(let i=0;i<10;i++) await lab3.locator('[data-next]').click();
  assert.match(await lab3.locator('svg').textContent(),/Peak rooms: 3/);

  // Heap Lab 4: Hashed Timing Wheel
  const lab4=heapLabs.nth(4);
  assert.match(await lab4.locator('h3').innerText(),/Simulate a hashed timing wheel/);
  for(let i=0;i<3;i++) await lab4.locator('[data-next]').click();
  assert.match(await lab4.locator('[role=status]').innerText(),/Cursor advances to slot 5.*Timer\(s\) \[T1\] fired!/);

  // Mobile check on dsa-heaps
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.algorithm-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  // 2. Test dsa-trees.html
  await page.setViewportSize({width:1280,height:800});
  await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-trees.html');
  const treeLabs=page.locator('.algorithm-lab');
  assert.equal(await treeLabs.count(),5,'Expected 5 tree algorithm labs');

  // Tree Lab 0: Diameter
  const tlab0=treeLabs.nth(0);
  assert.match(await tlab0.locator('h3').innerText(),/Compute tree diameter/);
  for(let i=0;i<10;i++) await tlab0.locator('[data-next]').click();
  assert.match(await tlab0.locator('svg').textContent(),/Global max diameter: 6 edges · Bends at: Node 2/);

  // Tree Lab 1: Traversals
  const tlab1=treeLabs.nth(1);
  assert.match(await tlab1.locator('h3').innerText(),/Step through four binary tree traversals/);
  // Preorder
  for(let i=0;i<5;i++) await tlab1.locator('[data-next]').click();
  assert.match(await tlab1.locator('[role=status]').innerText(),/Output so far: \[1, 2, 4, 5, 3\]/);
  // Inorder
  await tlab1.locator('select').selectOption({index:1});
  for(let i=0;i<5;i++) await tlab1.locator('[data-next]').click();
  assert.match(await tlab1.locator('[role=status]').innerText(),/Output so far: \[4, 2, 5, 1, 3\]/);
  // Postorder
  await tlab1.locator('select').selectOption({index:2});
  for(let i=0;i<5;i++) await tlab1.locator('[data-next]').click();
  assert.match(await tlab1.locator('[role=status]').innerText(),/Output so far: \[4, 5, 2, 3, 1\]/);
  // Level order
  await tlab1.locator('select').selectOption({index:3});
  for(let i=0;i<5;i++) await tlab1.locator('[data-next]').click();
  assert.match(await tlab1.locator('[role=status]').innerText(),/Output so far: \[1, 2, 3, 4, 5\]/);

  // Tree Lab 2: BST ancestor ranges
  const tlab2=treeLabs.nth(2);
  assert.match(await tlab2.locator('h3').innerText(),/Validate BST invariant with ancestor ranges/);
  for(let i=0;i<4;i++) await tlab2.locator('[data-next]').click();
  assert.match(await tlab2.locator('[role=status]').innerText(),/BST INVARIANT VIOLATED!/);

  // Tree Lab 3: Prefix Trie Autocomplete
  const tlab3=treeLabs.nth(3);
  assert.match(await tlab3.locator('h3').innerText(),/Search and autocomplete in a prefix Trie/);
  await tlab3.locator('[data-next]').click();
  assert.match(await tlab3.locator('svg').textContent(),/Cached completions: \[car, cart, cat\]/);
  await tlab3.locator('select').selectOption({index:3}); // prefix z
  await tlab3.locator('[data-next]').click();
  assert.match(await tlab3.locator('[role=status]').innerText(),/Prefix "z": root has no child "z"/);

  // Tree Lab 4: Fenwick Tree Prefix Sums & Point Updates
  const tlab4=treeLabs.nth(4);
  assert.match(await tlab4.locator('h3').innerText(),/Trace Fenwick tree prefix sums and updates/);
  // Initial state covers prefix sum 7
  assert.match(await tlab4.locator('[role=status]').innerText(),/Prefix sum\(7\)/);
  await tlab4.locator('[data-next]').click();
  assert.match(await tlab4.locator('[role=status]').innerText(),/Hop to i = 6/);
  await tlab4.locator('[data-next]').click();
  assert.match(await tlab4.locator('[role=status]').innerText(),/Hop to i = 4/);
  await tlab4.locator('[data-next]').click();
  assert.match(await tlab4.locator('[role=status]').innerText(),/Finished.*tree\[7\] \+ tree\[6\] \+ tree\[4\]/);
  // Point update at 3 -> 4 -> 8
  await tlab4.locator('select').selectOption({index:2});
  assert.match(await tlab4.locator('[role=status]').innerText(),/Point update at index 3/);
  await tlab4.locator('[data-next]').click();
  assert.match(await tlab4.locator('[role=status]').innerText(),/Hop forward to i = 4/);
  await tlab4.locator('[data-next]').click();
  assert.match(await tlab4.locator('[role=status]').innerText(),/Hop forward to i = 8/);

  // Mobile check on dsa-trees
  await page.setViewportSize({width:390,height:844});
  for(const l of await page.locator('.algorithm-lab').all()){
    assert.ok(await l.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  assert.deepEqual(errors,[],`Unexpected page errors: ${errors.join('; ')}`);
  await browser.close();
  console.log('PASS: all 10 heap and tree mathematical and mechanical companions verified, mobile responsive, zero page errors.');
})().catch(e=>{
  console.error(e);
  process.exit(1);
});
