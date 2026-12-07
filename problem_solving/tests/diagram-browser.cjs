// Run with NODE_PATH pointing to an installation of playwright; serve repo on port 8765.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**/*',route=>route.abort());
 for(const [file,count] of [['dsa-graphs',6],['dsa-dp',5],['math-calculus',1]]){
  await page.goto(`http://127.0.0.1:8765/problem_solving/book/${file}.html`);
  const labs=page.locator('.algorithm-lab');assert.equal(await labs.count(),count);
  for(let i=0;i<count;i++){
   const lab=labs.nth(i),next=lab.locator('[data-next]');let steps=0;
   while(await next.isEnabled()){await next.click();assert.ok(++steps<60);}
   const status=await lab.locator('[role=status]').innerText();
   const title=await lab.locator('h3').innerText();
   if(title.includes('DFS'))assert.match(status,/cycle detected/);
   if(title.includes('topological'))assert.match(status,/all 6 services in 4 waves/);
   if(title.includes('Dijkstra'))assert.match(status,/reported distance to B = 1, but A → C → B costs 0/);
   if(file==='dsa-graphs')assert.match(status,/Finished/);
   if(title.includes('longest increasing subsequence'))assert.match(status,/length so far = 4/);
   if(title.toLowerCase().includes('edit'))assert.match(status,/distance = 3/);
   if(file==='math-calculus')assert.match(status,/−|-/);
   await lab.locator('[data-prev]').click();assert.ok(await next.isEnabled());
   await lab.locator('[data-reset]').click();assert.ok(await lab.locator('[data-prev]').isDisabled());
   const select=lab.locator('select').first();const options=await select.locator('option').count();
   for(let j=1;j<options;j++){await select.selectOption({index:j});while(await next.isEnabled())await next.click();const result=await lab.locator('[role=status]').innerText();if(title.includes('DFS'))assert.match(result,/no cycle/);if(title.includes('topological'))assert.match(result,/blocked after 2 of 6/);if(title.includes('Dijkstra'))assert.match(result,/correctly beating/);}
   await lab.locator('[data-reset]').click();await lab.locator('[data-play]').click();await page.waitForTimeout(1100);assert.ok(await lab.locator('[data-prev]').isEnabled());if(await lab.locator('[data-play]').isEnabled())await lab.locator('[data-play]').click();
  }
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:`/tmp/${file}-mobile.png`,fullPage:true});await page.setViewportSize({width:1280,height:800});
 }
 await page.goto('http://127.0.0.1:8765/problem_solving/book/math-calculus.html');
 const neuron=page.locator('.algorithm-lab');
 for(const w of [-2,-.3,0,1.5,2]){
  await neuron.locator('input').first().fill(String(w));
  while(await neuron.locator('[data-next]').isEnabled())await neuron.locator('[data-next]').click();
  const message=await neuron.locator('[role=status]').innerText();
  const actual=Number(message.match(/∂L\/∂w = ∂L\/∂z × x = (-?[0-9]+\.[0-9]+)/)[1]);
  const loss=weight=>(1/(1+Math.exp(-2*weight))-1)**2,eps=1e-5;
  assert.ok(Math.abs(actual-(loss(w+eps)-loss(w-eps))/(2*eps))<.00006);
 }
 await page.goto('http://127.0.0.1:8765/problem_solving/book/dsa-binary-search.html');
 const rotated=page.locator('.algorithm-lab').first();
 for(let rotation=0;rotation<4;rotation++){
  await rotated.locator('select').selectOption({index:rotation});
  while(await rotated.locator('[data-next]').isEnabled())await rotated.locator('[data-next]').click();
  assert.match(await rotated.locator('[role=status]').innerText(),new RegExp(`index ${[4,0,1,6][rotation]}; minimum = 0`));
 }
 const lab=page.locator('.diagram-lab');
 for(let target=0;target<=10;target++){
  await lab.locator('input').fill(String(target));await lab.locator('[data-reset]').click();let n=0;
  while(await lab.locator('[data-step]').isEnabled()){await lab.locator('[data-step]').click();assert.ok(++n<=4);}
  assert.match(await lab.locator('[role=status]').innerText(),target===10?/no True/:new RegExp(`first True is ${target}`));
 }
 for(const name of ['bogart_combinatorics','counting_probability','counting_probability_statistics']){
  await page.goto(`http://127.0.0.1:8765/mathematics/${name}.html`);const ferrers=page.locator('.diagram-lab');assert.equal(await ferrers.count(),1);
  const before=await ferrers.locator('circle').evaluateAll(nodes=>nodes.map(n=>[+n.getAttribute('cx'),+n.getAttribute('cy')]));
  await ferrers.locator('input').fill('100');const after=await ferrers.locator('circle').evaluateAll(nodes=>nodes.map(n=>[+n.getAttribute('cx'),+n.getAttribute('cy')]));assert.deepEqual(after,before.map(([x,y])=>[y,x]));
 }
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: all new explorers, alternate examples, binary boundaries, transpose geometry, playback, reset, and page errors.');
})().catch(e=>{console.error(e);process.exit(1)});
