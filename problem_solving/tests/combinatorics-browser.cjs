const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const p=await b.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://**/*',r=>r.abort());
  await p.goto('http://127.0.0.1:8765/mathematics/bogart_combinatorics.html');

  assert.equal(await p.locator('.combinatorics-lab').count(),24,'Expected 24 combinatorics labs in Bogart');

  // 1 & 2: Sum and Product Principles
  for(const id of ['sumprinc','prodprinc']){
    const lab=p.locator(`[data-figure=${id}]`);
    for(const [a,c] of [[0,0],[0,5],[8,8],[3,4]]){
      await lab.locator('[data-a]').fill(String(a));
      await lab.locator('[data-b]').fill(String(c));
      assert.equal(await lab.locator(id==='sumprinc'?'circle':'rect').count(),id==='sumprinc'?a+c:a*c);
    }
  }

  // 3: Function Digraphs (Mappings)
  const fn=p.locator('[data-figure=functiondigraphs]');
  for(const mapping of [[1,2,3],[1,1,1],[3,2,1],[1,2,1]]){
    for(let i=0;i<3;i++)await fn.locator('select').nth(i).selectOption(String(mapping[i]));
    const count=new Set(mapping).size;
    assert.match(await fn.locator('[role=status]').innerText(),new RegExp(`Image size = ${count}`));
    assert.match(await fn.locator('[role=status]').innerText(),count===3?/a bijection/:/Not injective/);
  }

  // 4: Catalan Lattice Paths
  const catLab=p.locator('[data-figure=CatalanPaths]');
  for(const n of [2,3,4,5]){
    await catLab.locator('select').selectOption(String(n));
    assert.match(await catLab.locator('svg').textContent(),new RegExp(`Valid complete paths: ${{2:2,3:5,4:14,5:42}[n]}`));
    await catLab.locator('[data-up]').click();
    await catLab.locator('[data-right]').click();
    assert.match(await catLab.locator('[role=status]').innerText(),/crossed above/);
    await catLab.locator('[data-reset]').click();
    for(let i=0;i<n;i++)await catLab.locator('[data-right]').click();
    for(let i=0;i<n;i++)await catLab.locator('[data-up]').click();
    assert.match(await catLab.locator('[role=status]').innerText(),/Complete valid/);
    assert.ok(await catLab.locator('[data-up]').isDisabled());
    await catLab.locator('[data-back]').click();
    assert.ok(await catLab.locator('[data-up]').isEnabled());
  }

  // 5: Deletion-Contraction for Spanning Trees (twodeletions)
  const delLab=p.locator('[data-figure=twodeletions]');
  assert.match(await delLab.locator('h3').innerText(),/Explore edge deletion and contraction for spanning trees/);
  assert.match(await delLab.locator('[role=status]').innerText(),/Total spanning trees = 8/);
  // Deletion view
  await delLab.locator('[data-op]').selectOption({index:1});
  assert.match(await delLab.locator('[role=status]').innerText(),/Deletion G - e.*Count: 4/);
  // Contraction view
  await delLab.locator('[data-op]').selectOption({index:2});
  assert.match(await delLab.locator('[role=status]').innerText(),/Contraction G \/ e.*Count: 4/);
  // Boundary edge (1, 2)
  await delLab.locator('[data-edge]').selectOption({index:1});
  await delLab.locator('[data-op]').selectOption({index:0});
  assert.match(await delLab.locator('svg').textContent(),/τ\(G - e\) \+ τ\(G \/ e\) = 5 \+ 3 = 8/);

  // 6: Dihedral Group D4 Symmetries of the Square (RotationsOfSquare)
  const d4=p.locator('[data-figure=RotationsOfSquare]');
  assert.match(await d4.locator('h3').innerText(),/Explore the Dihedral Group D₄/);
  assert.match(await d4.locator('[role=status]').innerText(),/Symmetry ρ.*Permutation cycle: \(1 2 3 4\)/);
  // 180 deg
  await d4.locator('[data-sym]').selectOption({index:1});
  assert.match(await d4.locator('[role=status]').innerText(),/Symmetry ρ².*\(1 3\)\(2 4\)/);
  // Horizontal flip
  await d4.locator('[data-sym]').selectOption({index:4});
  assert.match(await d4.locator('[role=status]').innerText(),/Symmetry H.*\(1 4\)\(2 3\)/);
  // Composition with rho
  await d4.locator('[data-comp]').selectOption({index:1});
  assert.match(await d4.locator('[role=status]').innerText(),/Composition ρ ∘ H/);

  // 7: Permutation Product in Two-Row Notation (permutationproduct)
  const prodLab=p.locator('[data-figure=permutationproduct]');
  assert.match(await prodLab.locator('h3').innerText(),/Multiply permutations in two-row notation/);
  assert.match(await prodLab.locator('[role=status]').innerText(),/Ready: Click Step/);
  await prodLab.locator('[data-step]').click(); // col 1
  assert.match(await prodLab.locator('[role=status]').innerText(),/Tracing column 1: φ\(1\) = 4, then σ\(4\) = 2/);
  await prodLab.locator('[data-step]').click(); // col 2
  await prodLab.locator('[data-step]').click(); // col 3
  await prodLab.locator('[data-step]').click(); // col 4
  await prodLab.locator('[data-step]').click(); // finish
  assert.match(await prodLab.locator('[role=status]').innerText(),/Finished.*\[2, 3, 1, 4\]/);
  assert.ok(await prodLab.locator('[data-step]').isDisabled());
  await prodLab.locator('[data-reset]').click();
  assert.match(await prodLab.locator('[role=status]').innerText(),/Ready: Click Step/);
  // S5 example
  await prodLab.locator('[data-ex]').selectOption({index:2});
  for(let i=0;i<6;i++)await prodLab.locator('[data-step]').click();
  assert.match(await prodLab.locator('[role=status]').innerText(),/Finished.*\[5, 1, 2, 3, 4\]/);

  // 8: Permutation Cycle Digraphs (permutationcycledigraph)
  const cycLab=p.locator('[data-figure=permutationcycledigraph]');
  assert.match(await cycLab.locator('h3').innerText(),/Decompose permutations into disjoint cycles/);
  assert.match(await cycLab.locator('[role=status]').innerText(),/Permutation cycle decomposition: \(1 2 3\)\(4\).*Order = 3/);
  // Two 2-cycles
  await cycLab.locator('[data-p]').selectOption({index:1});
  assert.match(await cycLab.locator('[role=status]').innerText(),/Permutation cycle decomposition: \(1 3\)\(2 4\).*Order = 2/);

  // Mobile responsiveness
  await p.setViewportSize({width:390,height:844});
  for(const widget of await p.locator('.combinatorics-lab').all()){
    assert.ok(await widget.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }

  assert.deepEqual(errors,[]);
  await b.close();
  console.log('PASS: counting zero/extreme cases, mapping classifications, Catalan paths, spanning tree deletion-contraction, D4 symmetries, two-row permutation product, disjoint cycle digraphs, and mobile overflow.');
})().catch(e=>{console.error(e);process.exit(1);});
