/* Concept-specific interactive companions across mathematics and engineering. */
(() => {
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const style=document.createElement('style');style.textContent='.concept-lab{border:1px solid #8491a0;border-radius:12px;padding:20px;margin:24px 0}.concept-lab label{display:inline-block;margin:8px;max-width:100%}.concept-lab button,.concept-lab select,.concept-lab input{font:inherit;margin:5px;padding:7px;max-width:100%;box-sizing:border-box}.concept-lab svg{width:100%;height:auto}.concept-lab :focus-visible{outline:3px solid #d97706;outline-offset:3px}';document.head.append(style);
  function shape(svg,tag,attrs,value){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(value!==undefined)e.textContent=value;svg.append(e);return e;}
  function text(svg,x,y,value){shape(svg,'text',{x,y,fill:'currentColor','font-size':17},value);}
  function mount(prefix,title,controls){const original=[...document.querySelectorAll('svg[aria-label]')].find(e=>e.getAttribute('aria-label').startsWith(prefix));if(!original)return;const root=document.createElement('section');root.className='concept-lab';root.innerHTML=`<h3>${title}</h3>${controls}<svg viewBox="0 0 900 320" role="img" aria-label="${title}"></svg><p role="status" aria-live="polite"></p>`;original.closest('figure').before(root);return {root,svg:root.querySelector('svg'),status:root.querySelector('[role=status]')};}
  const bayes=mount(location.pathname.endsWith('traps.html')?'Natural-frequency tree for an alert':'Of 10,000 deploys','Explore base rates and false alarms','<label>Real-event rate (%) <input data-prior type="range" min="0.1" max="20" step="0.1" value="1"></label><label>Sensitivity (%) <input data-sensitivity type="range" min="0" max="100" value="95"></label><label>False-positive rate (%) <input data-false type="range" min="0" max="20" step="0.1" value="5"></label>');
  if(bayes){const {root,svg,status}=bayes;if(location.pathname.endsWith('traps.html')){root.querySelector('[data-prior]').value='0.1';root.querySelector('[data-sensitivity]').value='99';root.querySelector('[data-false]').value='1';}function draw(){svg.replaceChildren();const p=+root.querySelector('[data-prior]').value/100,s=+root.querySelector('[data-sensitivity]').value/100,f=+root.querySelector('[data-false]').value/100,n=10000,tp=n*p*s,fp=n*(1-p)*f,total=tp+fp,posterior=total?tp/total:null;const rows=[['Real event → alert',tp,'#93c5fd'],['Normal → false alert',fp,'#fdba74'],['Real event → missed',n*p*(1-s),'#fca5a5'],['Normal → quiet',n*(1-p)*(1-f),'#cbd5e1']];text(svg,20,30,'Expected counts per 10,000 events (bar scale: entire population)');rows.forEach(([label,count,color],i)=>{const y=65+i*48;text(svg,20,y+20,label);shape(svg,'rect',{x:280,y,width:count/n*430,height:28,fill:color});text(svg,730,y+20,count.toFixed(1));});text(svg,20,285,`Among alerts: ${tp.toFixed(1)} real / ${total.toFixed(1)} total`);status.textContent=`Base rate ${(p*100).toFixed(1)}%; sensitivity ${(s*100).toFixed(0)}%; false positives ${(f*100).toFixed(1)}%. ${posterior===null?'No alerts: the conditional probability is undefined.':`Probability an alert is real: ${(posterior*100).toFixed(2)}%.`} Change the base rate while keeping test accuracy fixed.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const quorum=mount(location.pathname.endsWith('moves-proof.html')?'Five replicas n1 to n5.':'Five replicas n1 to n5.','Explore quorum overlap','<label>Write quorum W <input data-write type="range" min="1" max="5" value="3"></label><label>Read quorum R <input data-read type="range" min="1" max="5" value="3"></label>');
  if(quorum){const {root,svg,status}=quorum;function draw(){svg.replaceChildren();const w=+root.querySelector('[data-write]').value,r=+root.querySelector('[data-read]').value,overlap=Math.max(0,w+r-5);text(svg,20,30,`N = 5; W = ${w}; R = ${r}. Read set placed to minimize overlap.`);for(let i=0;i<5;i++){const x=55+i*165,write=i<w,read=i>=5-r;shape(svg,'rect',{x,y:70,width:120,height:155,rx:10,fill:write&&read?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+60,y:100,'text-anchor':'middle',fill:'#172033'},`n${i+1}`);shape(svg,'text',{x:x+10,y:140,fill:'#172033'},write?'write v2':'old v1');shape(svg,'text',{x:x+10,y:185,fill:'#172033'},read?'read ✓':'not read');}text(svg,20,280,`Minimum overlap = max(0, W + R − N) = ${overlap}`);status.textContent=overlap?`Every read set of ${r} replicas intersects every write set of ${w} replicas. A completed write is encountered if reads reconcile versions. Overlap alone does not guarantee linearizability.`:'These read and write sets are disjoint: the read can miss the completed write. Require W + R > N to force overlap.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const order=mount('Order lifecycle.','Drive an order through its lifecycle','<button data-action="pay">Pay</button><button data-action="ship">Ship</button><button data-action="deliver">Deliver</button><button data-action="cancel">Cancel</button><button data-reset>Reset</button>');
  if(order){const {root,svg,status}=order;let state='CREATED',history=['CREATED'];const transitions={CREATED:{pay:'PAID',cancel:'CANCELLED'},PAID:{ship:'SHIPPED',cancel:'REFUNDED'},SHIPPED:{deliver:'DELIVERED'}};function draw(message){svg.replaceChildren();const names=['CREATED','PAID','SHIPPED','DELIVERED','CANCELLED','REFUNDED'];names.forEach((name,i)=>{const x=20+(i%3)*290,y=45+Math.floor(i/3)*100;shape(svg,'rect',{x,y,width:265,height:65,rx:9,fill:name===state?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+15,y:y+38,fill:'#172033'},`${name===state?'● ':''}${name}`);});text(svg,20,290,`Current state: ${state}`);status.textContent=message+' History: '+history.join(' → ');}root.querySelectorAll('[data-action]').forEach(button=>button.onclick=()=>{const action=button.dataset.action,next=transitions[state]?.[action];if(next){state=next;history.push(state);draw(`${action} accepted.`);}else draw(`${action} rejected in ${state}; state unchanged.`);});root.querySelector('[data-reset]').onclick=()=>{state='CREATED';history=['CREATED'];draw('Reset. Try shipping before paying, or cancelling after shipment.');};draw('Choose an event. Invalid events are rejected by the state machine.');}
  const circuit=mount('Circuit breaker state machine.','Experiment with a circuit breaker','<button data-result="success">Successful request</button><button data-result="failure">Failed request</button><button data-cooldown>Advance cooldown</button><button data-reset>Reset</button>');
  if(circuit){const {root,svg,status}=circuit;let state='CLOSED',window=[];function draw(message){svg.replaceChildren();['CLOSED','OPEN','HALF-OPEN'].forEach((name,i)=>{const x=25+i*290;shape(svg,'rect',{x,y:80,width:240,height:80,rx:10,fill:state===name?'#fed7aa':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+25,y:125,fill:'#172033'},name);if(i<2)text(svg,x+250,125,'→');});text(svg,20,220,'Example policy: 4-request window; open at ≥ 50% failures.');text(svg,20,255,'After cooldown, one successful trial closes; one failed trial reopens.');status.textContent=message+` State: ${state}. Window: ${window.join(', ')||'empty'}.`;}root.querySelectorAll('[data-result]').forEach(button=>button.onclick=()=>{const result=button.dataset.result;if(state==='OPEN'){draw('Request rejected immediately; downstream is not called.');return;}if(state==='HALF-OPEN'){state=result==='success'?'CLOSED':'OPEN';window=[];draw(`Trial ${result}.`);return;}window.push(result);if(window.length>4)window.shift();if(window.length===4&&window.filter(v=>v==='failure').length>=2)state='OPEN';draw(`Downstream request: ${result}.`);});root.querySelector('[data-cooldown]').onclick=()=>{if(state==='OPEN'){state='HALF-OPEN';draw('Cooldown elapsed. Allow one trial request.');}else draw('Cooldown changes only the OPEN state.');};root.querySelector('[data-reset]').onclick=()=>{state='CLOSED';window=[];draw('Reset.');};draw('Send requests to build the rolling window. This is one illustrative breaker policy.');}
  const quota=mount('CPU quota throttling:','Spend a CPU quota across a scheduling period','<label>Parallel busy threads <input data-threads type="range" min="1" max="8" value="4"></label><label>CPU limit <input data-limit type="range" min="0.5" max="4" step="0.5" value="1"></label><label>Arrival within period (ms) <input data-arrival type="range" min="0" max="99" value="42"></label>');
  if(quota){const {root,svg,status}=quota;function draw(){svg.replaceChildren();const threads=+root.querySelector('[data-threads]').value,limit=+root.querySelector('[data-limit]').value,arrival=+root.querySelector('[data-arrival]').value,run=Math.min(100,100*limit/threads),wait=arrival>=run?100-arrival:0;for(let period=0;period<2;period++){const x=40+period*400;shape(svg,'rect',{x,y:85,width:run*4,height:70,fill:'#bbf7d0'});if(run<100)shape(svg,'rect',{x:x+run*4,y:85,width:(100-run)*4,height:70,fill:'#fecaca'});text(svg,x,180,`${period*100} ms`);text(svg,x+run*4-10,70,`${period*100+run} ms`);}shape(svg,'line',{x1:40+arrival*4,y1:80,x2:40+arrival*4,y2:210,stroke:'#2563eb','stroke-width':3});text(svg,20,35,`CPU budget ${limit*100} ms per 100 ms · ${threads} parallel workers`);text(svg,20,250,`Green: runnable ${run} ms · Red: throttled ${100-run} ms per period`);status.textContent=`Arrival at ${arrival} ms: quota-induced wait ${wait} ms. Assumes enough host cores, continuously busy workers, simultaneous period start, and no burst credit. This isolates quota delay; other scheduling and queueing delays are excluded.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const shutdown=mount('Shutdown timeline with a 30 second','Race shutdown work against the grace period','<label>Drain and commit time (seconds) <input data-work type="range" min="1" max="45" value="8"></label><label>Grace period (seconds) <input data-grace type="range" min="1" max="45" value="30"></label><label><input data-ignore type="checkbox"> Ignore SIGTERM</label>');
  if(shutdown){const {root,svg,status}=shutdown;function draw(){svg.replaceChildren();const work=+root.querySelector('[data-work]').value,grace=+root.querySelector('[data-grace]').value,ignore=root.querySelector('[data-ignore]').checked,safe=!ignore&&work<grace,end=safe?work:grace;shape(svg,'rect',{x:30,y:100,width:end*18,height:65,fill:safe?'#bbf7d0':'#fecaca'});shape(svg,'line',{x1:30+grace*18,y1:70,x2:30+grace*18,y2:220,stroke:'#dc2626','stroke-width':3});text(svg,20,35,`SIGTERM at 0s; grace expires at ${grace}s`);text(svg,40,140,ignore?'Still accepting work':'Stop accepting → drain → commit → exit');text(svg,20,265,safe?`Clean exit at ${work}s`:`SIGKILL at ${grace}s; unfinished work may be replayed`);status.textContent=safe?'Shutdown completes before the deadline; in-flight work and offsets can be finalized.':!ignore&&work===grace?'Completion exactly at the deadline races with forced termination. Leave a safety margin.':'The deadline forces termination before a clean exit. Reduce drain time, extend grace, or fix signal handling. This is an illustrative process lifecycle.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const rag=mount('RAG pipeline:','Trace retrieval with access control','<label>Scenario <select><option>Allowed document, supported answer</option><option>Document belongs to another tenant</option><option>Citation does not support answer</option></select></label><button data-step>Next stage</button><button data-reset>Reset</button>');
  if(rag){const {root,svg,status}=rag;let step=0;function stages(){const scenario=root.querySelector('select').selectedIndex;return ['Ingest: split the document into chunks and preserve its tenant/access metadata.','Index: embed chunks and store vectors together with source IDs and access metadata.',scenario===1?'Retrieve: access filter removes the other tenant’s document. No authorized evidence remains; stop without generating.':'Retrieve: apply the user’s access filter, then rank matching authorized chunks.','Re-rank: select the strongest evidence from the authorized candidates.','Generate: draft an answer tied to source IDs and citations.',scenario===2?'Verify: cited evidence does not support the claim. Reject the draft and abstain or retrieve again.':'Verify: the cited evidence supports the answer; return the grounded response.'];}function draw(){svg.replaceChildren();const labels=['Ingest','Index','Retrieve','Re-rank','Generate','Verify'];labels.forEach((label,i)=>{const x=20+(i%3)*290,y=60+Math.floor(i/3)*110;shape(svg,'rect',{x,y,width:260,height:70,rx:8,fill:i===step?'#bfdbfe':i<step?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+15,y:y+40,fill:'#172033'},`${i+1}. ${label}`);});const end=root.querySelector('select').selectedIndex===1?2:5;root.querySelector('[data-step]').disabled=step===end;status.textContent=stages()[step];}function reset(){step=0;draw();}root.querySelector('[data-step]').onclick=()=>{step++;draw();};root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const evaluation=mount('Eval loop:','Run an evaluation release gate','<label>Scenario <select><option>All gates pass</option><option>Critical offline regression</option><option>Canary regression</option></select></label><button data-step>Next stage</button><button data-reset>Reset</button>');
  if(evaluation){const {root,svg,status}=evaluation;let step=0;function draw(){svg.replaceChildren();const scenario=root.querySelector('select').selectedIndex,labels=['Change','Golden set','Critical gate','Canary','Monitor','Learn'];labels.forEach((label,i)=>{const x=20+(i%3)*290,y=60+Math.floor(i/3)*110;shape(svg,'rect',{x,y,width:260,height:70,rx:8,fill:i===step?'#bfdbfe':i<step?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+15,y:y+40,fill:'#172033'},`${i+1}. ${label}`);});const messages=['Propose a change. Define the quality, safety and operational measures before testing.','Run the versioned golden set offline and compare against the baseline.',scenario===1?'Blocked: a critical regression fails the release gate. Fix the change before trying again.':'Critical checks pass. Aggregate improvements do not excuse critical regressions.',scenario===2?'Canary regression detected: stop rollout, roll back, and add this failure to the regression set.':'Canary passes its predefined checks; proceed to monitored rollout.','Monitor production and sample outputs for human review. Offline success cannot cover every input.','Feed newly discovered failure cases into the versioned golden set for the next change.'];status.textContent=messages[step];root.querySelector('[data-step]').disabled=step===(scenario===1?2:scenario===2?3:5);}function reset(){step=0;draw();}root.querySelector('[data-step]').onclick=()=>{step++;draw();};root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const agent=mount('Agent loop:','Simulate a tool-call policy gate','<label>Proposed tool <select><option>Read-only lookup</option><option>Side-effecting action</option></select></label><button data-propose>Propose call</button><button data-approve>Approve pending call</button><button data-deny>Deny pending call</button><button data-retry>Retry same call ID</button><button data-reset>Reset</button>');
  if(agent){const {root,svg,status}=agent;let state='Ready',pending=false,executed=false,count=0,kind=0;function draw(message){svg.replaceChildren();text(svg,20,45,`Policy state: ${state}`);const labels=['Model proposes','Policy checks','Tool executes','Untrusted result'];labels.forEach((label,i)=>{const x=20+i*220;shape(svg,'rect',{x,y:95,width:200,height:65,rx:8,fill:i===(pending?1:executed?3:0)?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+10,y:132,fill:'#172033'},label);});text(svg,20,235,`Simulated executions: ${count} · Call ID: example-1`);status.textContent=message;root.querySelector('[data-approve]').disabled=root.querySelector('[data-deny]').disabled=!pending;root.querySelector('[data-retry]').disabled=!executed;root.querySelector('[data-propose]').disabled=pending||executed;}function execute(){pending=false;executed=true;count++;state='Result received';draw('Tool ran once. Its result is data, not authority to bypass policy. Validate the final answer before returning it.');}function reset(){pending=executed=false;count=0;state='Ready';kind=root.querySelector('select').selectedIndex;draw('This is the chapter’s illustrative policy: reads run immediately; side effects require approval. No real tools are called.');}root.querySelector('[data-propose]').onclick=()=>{if(kind===0)execute();else{pending=true;state='Awaiting approval';draw('Side effect proposed. The policy gate holds execution until approved; no tool has run.');}};root.querySelector('[data-approve]').onclick=execute;root.querySelector('[data-deny]').onclick=()=>{pending=false;state='Denied';draw('Call denied. No side effect occurred. The model may revise its proposal.');};root.querySelector('[data-retry]').onclick=()=>draw(kind===1?'The same idempotency key returns the recorded result; the side effect is not repeated.':'This simulator reuses the recorded lookup result for the same call ID. No additional execution.');root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const memory=mount('Process memory layout on Linux:','Budget resident memory beyond the heap','<label>Heap reserved (MiB) <input data-heap type="range" min="128" max="2048" step="128" value="1024"></label><label>Heap touched (%) <input data-touch type="range" min="0" max="100" value="50"></label><label>Other resident memory (MiB) <input data-other type="range" min="0" max="1024" step="32" value="256"></label><label>Container limit (MiB) <input data-cap type="range" min="256" max="3072" step="128" value="1024"></label>');
  if(memory){const {root,svg,status}=memory;function draw(){svg.replaceChildren();const heap=+root.querySelector('[data-heap]').value,touch=+root.querySelector('[data-touch]').value,other=+root.querySelector('[data-other]').value,cap=+root.querySelector('[data-cap]').value,resident=heap*touch/100,total=resident+other,scale=800/3072;shape(svg,'rect',{x:40,y:90,width:heap*scale,height:65,fill:'#e2e8f0',stroke:'#64748b'});shape(svg,'rect',{x:40,y:90,width:resident*scale,height:65,fill:'#bfdbfe'});shape(svg,'rect',{x:40+resident*scale,y:185,width:other*scale,height:45,fill:'#fed7aa'});shape(svg,'line',{x1:40+cap*scale,y1:60,x2:40+cap*scale,y2:260,stroke:'#dc2626','stroke-width':3});text(svg,20,35,`Reserved heap ${heap} MiB; touched heap ${resident.toFixed(1)} MiB`);text(svg,20,280,`Resident total ${total.toFixed(1)} MiB / limit ${cap} MiB`);status.textContent=`Blue = touched heap; grey = reserved but untouched; orange = other resident pages. ${total>cap?'Resident total exceeds the limit in this model. A heap cap alone does not prevent memory exhaustion.':`Headroom: ${(cap-total).toFixed(1)} MiB.`} Simplified budgeting model: real cgroup accounting also includes charged file cache and kernel memory; reservations and RSS are different measures.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const eventloop=mount('Left: blocking I/O,','See one blocking handler stall an event loop','<label>Handler A blocking wait (ms) <input data-wait type="range" min="0" max="200" step="10" value="100"></label><label>Mode <select><option>Blocking handler on event loop</option><option>Nonblocking I/O with callback</option></select></label>');
  if(eventloop){const {root,svg,status}=eventloop;function draw(){svg.replaceChildren();const wait=+root.querySelector('input').value,async=root.querySelector('select').selectedIndex===1,scale=3;const jobs=async?[['A start',0,5],['B',5,5],['C',10,5],['A callback',Math.max(15,5+wait),5]]:[['A',0,10+wait],['B',10+wait,5],['C',15+wait,5]];jobs.forEach(([name,start,duration],i)=>{const y=65+i*55;shape(svg,'rect',{x:120+start*scale,y,width:duration*scale,height:30,fill:name.startsWith('A')?'#fed7aa':'#bfdbfe',stroke:'#64748b'});text(svg,10,y+23,name);text(svg,125+(start+duration)*scale,y+23,`${start}–${start+duration} ms`);});const finish=async?15:20+wait;status.textContent=`B and C are ready at time 0 and finish by ${finish} ms. ${async?'A yields during I/O, so the loop serves B and C before its callback.':'A holds the loop during its wait, delaying unrelated ready work.'} Assumptions: FIFO ready queue, 5 ms per short handler; A needs 5 ms before and after I/O. Nonblocking I/O does not make CPU-bound work free.`;}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const feed=mount('Three feed designs.','Compare push and pull work','<label>Followers per author <input data-followers type="range" min="100" max="10000" step="100" value="1000"></label><label>Followees per reader <input data-followees type="range" min="10" max="500" step="10" value="100"></label><label>Reads per post <input data-reads type="range" min="1" max="100" value="10"></label>');
  if(feed){const {root,svg,status}=feed;function draw(){svg.replaceChildren();const followers=+root.querySelector('[data-followers]').value,followees=+root.querySelector('[data-followees]').value,reads=+root.querySelector('[data-reads]').value,push=followers+reads,pull=1+reads*followees,max=Math.max(push,pull);[['Push',push,followers,reads],['Pull',pull,1,reads*followees]].forEach(([name,total,writes,readwork],i)=>{const y=80+i*105;text(svg,20,y,name);shape(svg,'rect',{x:100,y:y-25,width:writes/max*580,height:35,fill:'#fed7aa'});shape(svg,'rect',{x:100+writes/max*580,y:y-25,width:readwork/max*580,height:35,fill:'#bfdbfe'});text(svg,100,y+40,`${writes} write units + ${readwork} read units = ${total}`);});status.textContent=`Inputs: ${followers} followers, ${followees} followees, ${reads} reads per post. Orange = write work; blue = read work. This toy model counts one unit per timeline copy or source fetch, not measured latency/cost. Hybrid systems often pull celebrity posts to avoid huge write fan-out, while pushing ordinary authors.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const limiter=mount('Two rate limiter designs.','Compare coordinated and local request budgets','<label>Mode <select><option>Central shared budget</option><option>Independent local budgets</option><option>Preallocated local budgets</option></select></label><button data-server="0">Request to A</button><button data-server="1">Request to B</button><button data-server="2">Request to C</button><button data-reset>New window</button>');
  if(limiter){const {root,svg,status}=limiter;let accepted=[0,0,0],rejected=0;function draw(message){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex,total=accepted.reduce((a,b)=>a+b,0);['A','B','C'].forEach((name,i)=>{const x=30+i*285;shape(svg,'rect',{x,y:80,width:255,height:110,rx:8,fill:'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+15,y:115,fill:'#172033'},`Server ${name}: ${accepted[i]} accepted`);shape(svg,'text',{x:x+15,y:155,fill:'#172033'},`Remaining: ${mode===0?6-total:(mode===1?6:2)-accepted[i]}`);});text(svg,20,35,'Target global budget: 6 requests per window');text(svg,20,245,`Total accepted: ${total}; rejected: ${rejected}; excess: ${Math.max(0,total-6)}`);status.textContent=message+' '+['Central coordination enforces one shared budget; each decision needs access to shared state.','Here each server independently receives the full budget: skew and multiple servers can overshoot before synchronization. This is one naive local policy, not all local limiters.','Each server receives 2 of the 6 permits. Global usage stays bounded, but a busy server may reject while others have idle permits.'][mode];}root.querySelectorAll('[data-server]').forEach(button=>button.onclick=()=>{const i=+button.dataset.server,mode=root.querySelector('select').selectedIndex,total=accepted.reduce((a,b)=>a+b,0),allowed=mode===0?total<6:accepted[i]<(mode===1?6:2);if(allowed)accepted[i]++;else rejected++;draw(allowed?'Request admitted.':'Request rejected: budget exhausted.');});function reset(){accepted=[0,0,0];rejected=0;draw('New window.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const solved=mount('SOLVED applied to system design,','Trace the SOLVED interview design loop','<label>Phase <select data-phase><option>S: State requirements (6 min)</option><option>O: Outline model & diagram (9 min)</option><option>L: Limit & the hard part (4 min)</option><option>V: Venture 2–3 options (11 min)</option><option>E: Examine bottlenecks (8 min)</option><option>D: Deliver decision & trade-offs (3 min)</option></select></label><label>Branch at Examine <select data-branch><option>Deliver forward</option><option>Bottleneck found → loop to Venture</option><option>Requirement missing → loop to State</option></select></label><button data-step>Next phase</button><button data-reset>Reset</button>');
  if(solved){const {root,svg,status}=solved;const phaseSelect=root.querySelector('[data-phase]'),branchSelect=root.querySelector('[data-branch]');const steps=[{letter:'S',name:'State',mins:6,focus:'F1/F2 musts, scale N1..N3, explicitly out-of-scope X1..X2',note:'State the problem clearly before architecting. Clarify non-functional constraints and unneeded features early.'},{letter:'O',name:'Outline',mins:9,focus:'Numbers (RPS, storage), core APIs, schema, end-to-end box flow',note:'Build a working baseline: estimates, request flow, and data storage without over-optimizing yet.'},{letter:'L',name:'Limit',mins:4,focus:'Name the single hardest bottleneck (e.g. celebrity fan-out)',note:'Pinpoint where the system breaks under extreme load. A design without a hard part is an unexamined design.'},{letter:'V',name:'Venture',mins:11,focus:'Compare 2–3 distinct designs (e.g. push vs pull vs hybrid)',note:'Evaluate concrete options against latency, cost, and complexity. Never marry the first design.'},{letter:'E',name:'Examine',mins:8,focus:'Pre-mortem: failure modes, network partitions, operational cost',note:'Stress-test the chosen design. Check edge cases, hot partitions, and dependencies.'},{letter:'D',name:'Deliver',mins:3,focus:'Recommended architecture, accepted trade-offs, evolution plan',note:'Deliver a defensible recommendation, acknowledge trade-offs, and outline future enhancements.'}];let step=0;function draw(){svg.replaceChildren();const branch=branchSelect.selectedIndex;const cur=steps[step];const cumMins=[6,15,19,30,38,41];const timeSpent=branch===1&&step===3?34:branch===2&&step===0?43:cumMins[step];shape(svg,'rect',{x:30,y:20,width:840,height:14,rx:7,fill:'#e2e8f0'});shape(svg,'rect',{x:30,y:20,width:Math.min(840,840*(timeSpent/45)),height:14,rx:7,fill:timeSpent>45?'#ef4444':'#2563eb'});text(svg,30,55,`Elapsed interview time: ~${timeSpent} of 45 minutes · Phase ${cur.letter}: ${cur.name} (${cur.mins} min target)`);steps.forEach((s,i)=>{const x=30+i*142;const active=i===step;shape(svg,'rect',{x,y:75,width:130,height:130,rx:10,fill:active?'#bfdbfe':'#e2e8f0',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});shape(svg,'text',{x:x+65,y:115,'text-anchor':'middle',fill:'#172033','font-size':26,'font-weight':'bold'},s.letter);shape(svg,'text',{x:x+65,y:142,'text-anchor':'middle',fill:'#172033','font-size':14,'font-weight':'600'},s.name);shape(svg,'text',{x:x+65,y:170,'text-anchor':'middle',fill:'#475569','font-size':13},`${s.mins} min`);if(i<5){shape(svg,'line',{x1:x+130,y1:140,x2:x+142,y2:140,stroke:'#64748b','stroke-width':2});}});if(branch===1){shape(svg,'path',{d:'M 666 205 C 666 260, 486 260, 486 205',fill:'none',stroke:'#d97706','stroke-width':3,'stroke-dasharray':'5,5'});text(svg,280,260,'Loop back: bottleneck discovered at E → revise options in V (+4 min)');}else if(branch===2){shape(svg,'path',{d:'M 666 205 C 666 290, 95 290, 95 205',fill:'none',stroke:'#dc2626','stroke-width':3,'stroke-dasharray':'5,5'});text(svg,220,295,'Loop back: missing requirement discovered at E → clarify in S (+5 min)');}else{text(svg,30,240,`Output of this phase: ${cur.focus}`);}phaseSelect.selectedIndex=step;root.querySelector('[data-step]').disabled=step===5;status.textContent=`Phase ${cur.letter} (${cur.name}): ${cur.note} ${branch===1&&step===4?'Examine identified a critical bottleneck; looping back to Venture.':branch===2&&step===4?'Examine identified a missed constraint; looping back to State.':''}`;}phaseSelect.onchange=()=>{step=phaseSelect.selectedIndex;draw();};branchSelect.onchange=draw;root.querySelector('[data-step]').onclick=()=>{const branch=branchSelect.selectedIndex;if(step===4&&branch===1)step=3;else if(step===4&&branch===2)step=0;else if(step<5)step++;draw();};root.querySelector('[data-reset]').onclick=()=>{step=0;branchSelect.selectedIndex=0;draw();};draw();}
  const urlshort=mount('URL shortener. The write path:','Trace URL shortener write and read paths','<label>Action <select data-action><option>Write: lease range & encode new URL</option><option>Read: lookup hot code (cache hit)</option><option>Read: lookup cold code (cache miss)</option></select></label><button data-execute>Execute operation</button><button data-reset>Reset</button>');
  if(urlshort){const {root,svg,status}=urlshort;const actionSelect=root.querySelector('[data-action]');const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';let counterRow=10000,leaseStart=10000,leaseEnd=20000,currentId=10000;let cacheHits=0,cacheMisses=0,writes=0,lastCode='7bXkQ9z',lastAction='Ready';function permuteAndEncode(id){const space=3521614606208;const mult=2654435761;let n=(id*mult)%space;let chars=[];for(let i=0;i<7;i++){chars.push(alphabet[n%62]);n=Math.floor(n/62);}return chars.join('');}function draw(msg){svg.replaceChildren();const op=actionSelect.selectedIndex;text(svg,30,25,'Write path (rare, leases ranges of 10,000 IDs)');shape(svg,'rect',{x:30,y:35,width:150,height:55,rx:8,fill:op===0?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:40,y:68,fill:'#172033'},'Client: POST /links');shape(svg,'rect',{x:240,y:35,width:310,height:55,rx:8,fill:op===0?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:250,y:58,fill:'#172033','font-size':14},`API Server: range [${leaseStart}..${leaseEnd-1}]`);shape(svg,'text',{x:250,y:78,fill:'#475569','font-size':13},`Next ID: ${currentId} → base62: ${lastCode}`);shape(svg,'rect',{x:240,y:105,width:240,height:35,rx:6,fill:'#fed7aa',stroke:'#64748b'});shape(svg,'text',{x:250,y:128,fill:'#172033','font-size':13},`Central Counter: ${counterRow}`);shape(svg,'rect',{x:620,y:35,width:250,height:55,rx:8,fill:op===0?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:630,y:60,fill:'#172033','font-size':14},'Key-Value Store (Truth)');shape(svg,'text',{x:630,y:78,fill:'#475569','font-size':13},`Writes stored: ${writes}`);text(svg,30,175,'Read path (100× more frequent, cache absorbs hot links)');shape(svg,'rect',{x:30,y:190,width:150,height:60,rx:8,fill:op>0?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:40,y:218,fill:'#172033'},'Reader: GET /code');shape(svg,'text',{x:40,y:238,fill:'#2563eb','font-size':13},'Returns 302 redirect');shape(svg,'rect',{x:240,y:190,width:200,height:60,rx:8,fill:op>0?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:250,y:218,fill:'#172033','font-size':14},'API Server');shape(svg,'text',{x:250,y:238,fill:'#475569','font-size':13},'Check cache first');shape(svg,'rect',{x:490,y:190,width:190,height:60,rx:8,fill:op===1?'#bbf7d0':op===2?'#fecaca':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:500,y:218,fill:'#172033','font-size':14},'Redis Cache');shape(svg,'text',{x:500,y:238,fill:'#475569','font-size':13},`Hits: ${cacheHits} · Misses: ${cacheMisses}`);shape(svg,'rect',{x:730,y:190,width:140,height:60,rx:8,fill:op===2?'#fed7aa':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:740,y:218,fill:'#172033','font-size':14},'KV Store');shape(svg,'text',{x:740,y:238,fill:'#475569','font-size':13},'Read on miss');text(svg,30,290,`Total operations: ${writes} writes, ${cacheHits} cache hits, ${cacheMisses} cache misses. Last: ${lastAction}`);status.textContent=msg;}root.querySelector('[data-execute]').onclick=()=>{const op=actionSelect.selectedIndex;if(op===0){if(currentId>=leaseEnd){leaseStart=counterRow;leaseEnd=counterRow+10000;counterRow+=10000;currentId=leaseStart;}const id=currentId++;lastCode=permuteAndEncode(id);writes++;lastAction=`Write id=${id} → ${lastCode}`;draw(`Write succeeded. API leased range [${leaseStart}..${leaseEnd-1}]. Local ID ${id} was permuted and base62-encoded to '${lastCode}' and written to KV store. Central counter was not touched on this write.`);}else if(op===1){cacheHits++;lastAction=`Read hit: ${lastCode} → 302`;draw(`Read Cache HIT. Redis returned redirect for '${lastCode}' in <1 ms. Key-value store was not queried. Skewed hot links never hit the database.`);}else{cacheMisses++;lastAction=`Read miss: fetched KV → cached → 302`;draw(`Read Cache MISS. API queried Key-value store for '${lastCode}', filled Redis cache with TTL, and returned HTTP 302 redirect.`);}};root.querySelector('[data-reset]').onclick=()=>{counterRow=10000;leaseStart=10000;leaseEnd=20000;currentId=10000;cacheHits=cacheMisses=writes=0;lastCode='7bXkQ9z';lastAction='Reset';draw('Reset URL shortener state.');};actionSelect.onchange=()=>draw('Choose an operation to trace.');draw('URL shortener write path leases IDs in ranges to avoid central locks; read path caches hot links to protect the store.');}

  const delegation=mount('A two by two map. Horizontal axis: cost to verify','Explore the AI agent delegation quadrant','<label>Problem familiarity <select data-fam><option>Familiar (Standard patterns)</option><option>Novel (New domain / unique constraints)</option></select></label><label>Verification cost <select data-ver><option>Cheap (Automated tests / compilers / linters)</option><option>Expensive (Deep reasoning / security audit)</option></select></label>');
  if(delegation){const {root,svg,status}=delegation;const famSel=root.querySelector('[data-fam]'),verSel=root.querySelector('[data-ver]');const quads=[{fam:0,ver:0,title:'Delegate freely',action:'Let agent generate; tests verify correctness instantly.',examples:'CRUD boilerplate, regex, SQL queries, parser scaffolding, unit test suites',fill:'#bbf7d0'},{fam:0,ver:1,title:'Delegate, then verify hard',action:'Agent generates draft, but human must audit invariants thoroughly.',examples:'Database migrations, auth policies, encryption routines, money ledger math',fill:'#fed7aa'},{fam:1,ver:0,title:'Agent generates, you check',action:'Let agent explore hypotheses; automated harness validates candidates.',examples:'Algorithm optimization, fuzzing inputs, compiler flag tuning, benchmark exploration',fill:'#bfdbfe'},{fam:1,ver:1,title:'Think yourself; agent spars',action:'Human leads design; agent acts as adversary to critique assumptions.',examples:'Core distributed consensus, critical business logic, novel system architecture',fill:'#fecaca'}];function draw(){svg.replaceChildren();const fam=famSel.selectedIndex,ver=verSel.selectedIndex;const curIdx=fam===0?(ver===0?0:1):(ver===0?2:3);const layout=[{x:60,y:140,q:quads[0]},{x:460,y:140,q:quads[1]},{x:60,y:40,q:quads[2]},{x:460,y:40,q:quads[3]}];layout.forEach((l,i)=>{const active=i===curIdx;shape(svg,'rect',{x:l.x,y:l.y,width:380,height:85,rx:8,fill:active?l.q.fill:'#f8fafc',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});shape(svg,'text',{x:l.x+15,y:l.y+28,fill:'#172033','font-weight':'bold','font-size':14},l.q.title);shape(svg,'text',{x:l.x+15,y:l.y+50,fill:'#475569','font-size':11},l.q.action);shape(svg,'text',{x:l.x+15,y:l.y+70,fill:'#172033','font-size':11},`e.g.: ${l.q.examples}`);});text(svg,30,250,`Selected: ${fam===1?'Novel':'Familiar'} problem + ${ver===1?'Expensive':'Cheap'} verification → ${quads[curIdx].title}`);status.textContent=`${quads[curIdx].title}: ${quads[curIdx].action} Examples: ${quads[curIdx].examples}. Never delegate novel, expensive-to-verify work blindly.`;}famSel.onchange=draw;verSel.onchange=draw;draw();}

  const agentLanes=mount('The agent loop as two lanes.','Trace the two-lane collaborative agent loop','<label>Scenario <select data-scen><option>Normal progression (Passes verification)</option><option>Verification finds counterexample (Loop back to agent)</option><option>Spec mismatch during planning (Loop back to You)</option></select></label><button data-step>Next step</button><button data-reset>Reset</button>');
  if(agentLanes){const {root,svg,status}=agentLanes;const scenSel=root.querySelector('[data-scen]');const steps=[{lane:'You',name:'1. Spec & tests',desc:'You write the specification and executable tests. Define success criteria and invariants before generating code.'},{lane:'Agent',name:'2. Plan & tiny case',desc:'Agent works a tiny concrete case by hand and outlines an implementation plan.'},{lane:'You',name:'3. Approve plan',desc:'You review the plan, identify architectural flaws, and approve or reject before edits begin.'},{lane:'Agent',name:'4. Small TDD steps',desc:'Agent takes small steps: edit code, run test harness, inspect errors, repeat until green.'},{lane:'You',name:'5. Verify & audit',desc:'You inspect the diff, run full harness, and test edge cases. Verify what was changed and what was NOT changed.'},{lane:'You',name:'6. Deliver',desc:'You deliver the verified change and merge to main.'}];let step=0;function draw(){svg.replaceChildren();const scen=scenSel.selectedIndex;shape(svg,'rect',{x:30,y:35,width:840,height:85,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});text(svg,45,55,'YOU LANE (Spec, approval, verification, delivery)');shape(svg,'rect',{x:30,y:140,width:840,height:85,rx:8,fill:'#f0fdf4',stroke:'#86efac'});text(svg,45,160,'AGENT LANE (Exploration, implementation, test-driven iteration)');steps.forEach((s,i)=>{const x=45+i*135;const y=s.lane==='You'?65:170;const active=i===step;shape(svg,'rect',{x,y,width:125,height:50,rx:6,fill:active?'#bfdbfe':i<step?'#bbf7d0':'#ffffff',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});shape(svg,'text',{x:x+62,y:y+28,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':11},s.name);shape(svg,'text',{x:x+62,y:y+44,'text-anchor':'middle',fill:active?'#1e40af':'#64748b','font-size':10},active?'ACTIVE':i<step?'DONE':'');});if(scen===1&&step===4){shape(svg,'path',{d:'M 650 65 C 650 20, 480 20, 480 170',fill:'none',stroke:'#dc2626','stroke-width':3,'stroke-dasharray':'4,4'});text(svg,400,265,'Counterexample found: Send failing case back to Agent lane to refine code');}else if(scen===2&&step===2){shape(svg,'path',{d:'M 345 65 C 345 20, 105 20, 105 65',fill:'none',stroke:'#d97706','stroke-width':3,'stroke-dasharray':'4,4'});text(svg,180,265,'Plan reveals ambiguous requirement: Loop back to You lane to fix spec');}root.querySelector('[data-step]').disabled=step===5;const cur=steps[step];status.textContent=`${cur.name} (${cur.lane} lane): ${cur.desc} ${scen===1&&step===4?'Verification found a counterexample; looping back to Agent small steps.':scen===2&&step===2?'Plan uncovered spec flaw; looping back to Spec & tests.':''}`;}root.querySelector('[data-step]').onclick=()=>{const scen=scenSel.selectedIndex;if(step===4&&scen===1)step=3;else if(step===2&&scen===2)step=0;else if(step<5)step++;draw();};root.querySelector('[data-reset]').onclick=()=>{step=0;draw();};scenSel.onchange=()=>{step=0;draw();};draw();}

  const parallelAgents=mount('Parallel agents. On the left, a shared read-only bundle:','Coordinate isolated parallel agents and verifier','<label>Simulation <select data-task><option>Clean execution: all workers pass verification</option><option>Worker 2 introduces a lint/test error</option></select></label><button data-run>Run parallel swarm</button><button data-reset>Reset</button>');
  if(parallelAgents){const {root,svg,status}=parallelAgents;const taskSel=root.querySelector('[data-task]');let state='Ready';function draw(msg){svg.replaceChildren();const fail=taskSel.selectedIndex===1;shape(svg,'rect',{x:30,y:40,width:170,height:180,rx:8,fill:'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:40,y:65,fill:'#172033','font-weight':'bold','font-size':13},'Read-only Bundle');shape(svg,'text',{x:40,y:90,fill:'#475569','font-size':11},'• Style guide');shape(svg,'text',{x:40,y:115,fill:'#475569','font-size':11},'• Exemplar page');shape(svg,'text',{x:40,y:140,fill:'#475569','font-size':11},'• Manifest');shape(svg,'text',{x:40,y:165,fill:'#475569','font-size':11},'• Secret invariants');['Worker 1','Worker 2','Worker 3'].forEach((name,i)=>{const y=40+i*65;const isFailing=fail&&i===1&&state==='Tested';shape(svg,'rect',{x:260,y,width:220,height:50,rx:6,fill:isFailing?'#fecaca':state==='Running'?'#bfdbfe':state==='Tested'?'#bbf7d0':'#ffffff',stroke:isFailing?'#dc2626':'#64748b'});shape(svg,'text',{x:275,y:y+28,fill:'#172033','font-size':12,'font-weight':'bold'},`${name}: isolated branch`);shape(svg,'text',{x:275,y:y+44,fill:isFailing?'#dc2626':'#475569','font-size':10},isFailing?'FAIL: test failure':state==='Tested'?'PASS':'Scratch dir');});shape(svg,'rect',{x:540,y:40,width:170,height:180,rx:8,fill:state==='Tested'?(fail?'#fed7aa':'#bbf7d0'):'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:550,y:65,fill:'#172033','font-weight':'bold','font-size':13},'Independent Verifier');shape(svg,'text',{x:550,y:95,fill:'#475569','font-size':11},'• Executes code blocks');shape(svg,'text',{x:550,y:120,fill:'#475569','font-size':11},'• Runs test suite');shape(svg,'text',{x:550,y:145,fill:'#475569','font-size':11},'• Lints markdown');shape(svg,'text',{x:550,y:175,fill:fail&&state==='Tested'?'#dc2626':'#16a34a','font-size':11,'font-weight':'bold'},state==='Tested'?(fail?'Reject Worker 2':'All Approved'):'Waiting');shape(svg,'rect',{x:760,y:40,width:110,height:180,rx:8,fill:'#eff6ff',stroke:'#2563eb'});shape(svg,'text',{x:770,y:65,fill:'#172033','font-weight':'bold','font-size':13},'You');shape(svg,'text',{x:770,y:95,fill:'#475569','font-size':11},'Own publish');shape(svg,'text',{x:770,y:120,fill:'#475569','font-size':11},'Irreversible');shape(svg,'text',{x:770,y:145,fill:'#475569','font-size':11},'steps only');text(svg,30,260,`Swarm status: ${state}. Workers read shared context safely; writes are isolated per branch.`);status.textContent=msg;}root.querySelector('[data-run]').onclick=()=>{state='Tested';const fail=taskSel.selectedIndex===1;draw(fail?'Worker 2 failed independent verification. The defect is confined to Worker 2’s scratch workspace; Worker 1 and 3 remain untouched. Worker 2 receives the failure log to retry.':'All 3 parallel workers passed independent automated verification. Output reported to You for the irreversible publish step.');};root.querySelector('[data-reset]').onclick=()=>{state='Ready';draw('Parallel agent architecture: isolated workspaces prevent cross-agent file pollution.');};taskSel.onchange=()=>{state='Ready';draw('Select scenario and run swarm.');};draw('Parallel agent architecture: isolated workspaces prevent cross-agent file pollution.');}

  const genVsVer=mount('Generation cost has fallen sharply while verification cost','Observe the verification bottleneck as generation costs fall','<label>Era <select data-era><option>Manual engineering (Pre-AI)</option><option>AI Copilot assistants</option><option>Autonomous AI agents</option></select></label><label>Changes to process <input data-vol type="range" min="1" max="10" value="5"></label>');
  if(genVsVer){const {root,svg,status}=genVsVer;const eraSel=root.querySelector('[data-era]'),volInp=root.querySelector('[data-vol]');const eras=[{name:'Pre-AI',genPerChange:480,verPerChange:60,bottleneck:'Writing code (89% of time)'},{name:'Copilot',genPerChange:120,verPerChange:60,bottleneck:'Rough parity (67% generation)'},{name:'Autonomous Agents',genPerChange:10,verPerChange:60,bottleneck:'Verification (86% of total time!)'}];function draw(){svg.replaceChildren();const eraIdx=eraSel.selectedIndex;const vol=+volInp.value;const cur=eras[eraIdx];const genTot=cur.genPerChange*vol;const verTot=cur.verPerChange*vol;const total=genTot+verTot;const max=3000;shape(svg,'rect',{x:180,y:70,width:(genTot/max)*680,height:45,rx:6,fill:'#bfdbfe'});shape(svg,'rect',{x:180,y:145,width:(verTot/max)*680,height:45,rx:6,fill:'#fed7aa'});text(svg,30,98,'Generation cost');text(svg,30,173,'Verification cost');shape(svg,'text',{x:190+(genTot/max)*680,y:98,fill:'#172033','font-size':13},`${genTot} min (${(genTot/60).toFixed(1)} hrs)`);shape(svg,'text',{x:190+(verTot/max)*680,y:173,fill:'#172033','font-size':13},`${verTot} min (${(verTot/60).toFixed(1)} hrs)`);text(svg,30,35,`Era: ${cur.name} · ${vol} changes · Total time: ${(total/60).toFixed(1)} hrs · Bottleneck: ${cur.bottleneck}`);text(svg,30,245,'The Verification Gap: Generation cost drops 50×, while verification cost remains flat.');status.textContent=`Era: ${cur.name}. ${vol} changes require ${genTot} min generation vs ${verTot} min verification. ${eraIdx===2?'With autonomous agents, verification consumes the vast majority of engineering hours. The highest-leverage human skill is no longer typing code, but specification clarity, invariant proof, and testing.':'Writing code historically dominated the timeline.'}`;}eraSel.onchange=draw;volInp.oninput=draw;draw();}

  // CRYPTO 1: Six Primitives
  const cryptoPrim=mount('Six primitives side by side. Encoding and hashing use no key','Explore six crypto primitives: keys, guarantees, and tamper resistance','<label>Primitive <select data-prim><option>Encoding (Base64) - no key</option><option>Hash (SHA-256) - no key</option><option>MAC (HMAC-SHA256) - shared secret</option><option>Symmetric Encryption (AES-GCM) - shared secret</option><option>Asymmetric Encryption (RSA-OAEP) - key pair</option><option>Digital Signature (Ed25519) - key pair</option></select></label><label>Transmission <select data-tamper><option>Authentic payload ("transfer $100")</option><option>Tampered on wire ("transfer $99999")</option></select></label>');
  if(cryptoPrim){
    const {root,svg,status}=cryptoPrim;
    const primSel=root.querySelector('[data-prim]');
    const tamperSel=root.querySelector('[data-tamper]');
    function draw(){
      svg.replaceChildren();
      const p=primSel.selectedIndex;
      const tampered=tamperSel.selectedIndex===1;
      const prims=[
        {name:'Encoding (Base64)',key:'None',op:'base64_encode(data)',rev:'Anyone can reverse with base64_decode',tamperOutcome:'INSECURE: Tampered message accepted! Encoding protects nothing.'},
        {name:'Hash (SHA-256)',key:'None',op:'SHA-256(data) digest',rev:'Irreversible (one-way); anyone can recompute',tamperOutcome:'UNPROTECTED: Attacker recomputes hash of fake message. Unkeyed hash cannot detect tampering without out-of-band trust.'},
        {name:'MAC (HMAC-SHA256)',key:'Shared Secret K_shared',op:'HMAC(K, data) tag',rev:'Anyone with K verifies integrity & origin',tamperOutcome:tampered?'TAMPER DETECTED: Tag verification failed! Message rejected by receiver.':'AUTHENTIC: Valid tag confirms origin and integrity.'},
        {name:'Symmetric Encryption (AES-256-GCM)',key:'Shared Secret K_shared',op:'AES-GCM(K, IV, data) ciphertext + tag',rev:'Anyone with K decrypts & verifies',tamperOutcome:tampered?'TAMPER DETECTED: AEAD tag mismatch. Decryption aborted; plaintext never exposed.':'CONFIDENTIAL & INTEGRAL: Receiver decrypts "transfer $100".'},
        {name:'Asymmetric Encryption (RSA/ECIES)',key:'Public Key (encrypt), Private Key (decrypt)',op:'Encrypt(PK_B, data)',rev:'Only recipient B holding SK_B can decrypt',tamperOutcome:tampered?'TAMPER DETECTED: Padding/ciphertext corrupted. Decryption fails.':'CONFIDENTIAL: Only B decrypts message with private key.'},
        {name:'Digital Signature (Ed25519)',key:'Private Key (sign), Public Key (verify)',op:'Sign(SK_A, data) signature',rev:'Anyone holding PK_A can verify; only A can sign',tamperOutcome:tampered?'FORGERY DETECTED: Signature invalid for tampered payload. Rejected!':'AUTHENTIC & NON-REPUDIABLE: Valid signature proves sender A; A cannot deny sending.'}
      ];
      const cur=prims[p];
      shape(svg,'rect',{x:30,y:40,width:200,height:80,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
      text(svg,45,65,'Sender Alice');
      shape(svg,'text',{x:45,y:90,fill:'#475569','font-size':13},tampered?'Sends: transfer $100':'Sends: transfer $100');
      shape(svg,'rect',{x:260,y:40,width:380,height:80,rx:8,fill:tampered?'#fee2e2':'#f0fdf4',stroke:tampered?'#ef4444':'#22c55e'});
      shape(svg,'text',{x:275,y:65,fill:'#172033','font-weight':'bold','font-size':14},cur.name);
      shape(svg,'text',{x:275,y:85,fill:'#475569','font-size':12},`Key: ${cur.key}`);
      shape(svg,'text',{x:275,y:105,fill:tampered?'#dc2626':'#16a34a','font-size':12},`Wire: ${tampered?'[TAMPERED: transfer $99999]':'[UNMODIFIED]'}`);
      shape(svg,'rect',{x:670,y:40,width:200,height:80,rx:8,fill:'#f8fafc',stroke:'#64748b'});
      text(svg,685,65,'Receiver Bob');
      shape(svg,'text',{x:685,y:95,fill:tampered&&(p>=2)?'#dc2626':'#16a34a','font-size':12,'font-weight':'bold'},tampered&&(p>=2)?'REJECTED':'ACCEPTED');
      shape(svg,'rect',{x:30,y:140,width:840,height:95,rx:8,fill:'#f1f5f9',stroke:'#94a3b8'});
      shape(svg,'text',{x:45,y:165,fill:'#172033','font-weight':'bold','font-size':13},'Security Guarantees & Tamper Evaluation:');
      shape(svg,'text',{x:45,y:190,fill:'#334155','font-size':12},`Operation: ${cur.op}`);
      shape(svg,'text',{x:45,y:210,fill:'#334155','font-size':12},`Who can reverse/check: ${cur.rev}`);
      shape(svg,'text',{x:45,y:228,fill:tampered&&(p<2)?'#dc2626':'#16a34a','font-weight':'bold','font-size':12},`Outcome: ${cur.tamperOutcome}`);
      status.textContent=`${cur.name}. Key requirement: ${cur.key}. ${cur.tamperOutcome}`;
    }
    primSel.onchange=draw;
    tamperSel.onchange=draw;
    draw();
  }

  // CRYPTO 2: Envelope Encryption
  const envelopeEnc=mount('Envelope encryption. The service asks KMS for a data key','Trace AWS KMS envelope encryption and decryption','<label>Operation <select data-op><option>Write path: encrypt large data & store</option><option>Read path: fetch encrypted data & decrypt</option><option>KMS CMK Key Rotation</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(envelopeEnc){
    const {root,svg,status}=envelopeEnc;
    const opSel=root.querySelector('[data-op]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const stepsWrite=[
      {label:'1. kms:GenerateDataKey',msg:'Step 1: Your service calls AWS KMS GenerateDataKey(KeyId="kms-cmk-1") over TLS.'},
      {label:'2. Returns Plaintext DEK + Encrypted DEK',msg:'Step 2: KMS generates 256-bit AES Data Key (DEK). Returns plaintext DEK in memory and DEK encrypted by KMS CMK.'},
      {label:'3. Encrypt data locally with Plaintext DEK',msg:'Step 3: Service encrypts large payload (e.g. 100 MB S3 object) locally in RAM using AES-GCM. KMS CMK never leaves HSM.'},
      {label:'4. Zero & discard Plaintext DEK from RAM',msg:'Step 4: Crucial security invariant: plaintext DEK is securely zeroed and deleted from RAM immediately after encryption.'},
      {label:'5. Store Ciphertext + Encrypted DEK',msg:'Step 5: Service stores the ciphertext alongside the encrypted DEK in S3. Only encrypted keys are ever persisted.'}
    ];
    const stepsRead=[
      {label:'1. Fetch Ciphertext + Encrypted DEK',msg:'Step 1: Service retrieves the stored ciphertext and wrapped Encrypted DEK from S3/DynamoDB.'},
      {label:'2. kms:Decrypt(EncryptedDEK)',msg:'Step 2: Service sends Encrypted DEK to KMS Decrypt API. KMS verifies IAM caller identity and logs to CloudTrail.'},
      {label:'3. KMS unwraps & returns Plaintext DEK',msg:'Step 3: KMS uses CMK inside HSM to unwrap DEK, returning Plaintext DEK over TLS.'},
      {label:'4. Decrypt ciphertext locally in RAM',msg:'Step 4: Service decrypts payload with Plaintext DEK locally. Plaintext DEK is dropped immediately after use.'}
    ];
    const stepsRotate=[
      {label:'1. KMS CMK rotated to v2',msg:'Step 1: Annual KMS CMK automatic rotation generates key version 2. Key ARN remains unchanged.'},
      {label:'2. New writes use CMK v2',msg:'Step 2: Subsequent GenerateDataKey calls wrap new DEKs using CMK version 2.'},
      {label:'3. Historical reads use CMK v1 seamlessly',msg:'Step 3: KMS retains older CMK versions for decryption. Historical data does NOT need re-encryption! O(1) rotation cost.'}
    ];
    function draw(){
      svg.replaceChildren();
      const op=opSel.selectedIndex;
      const list=op===0?stepsWrite:op===1?stepsRead:stepsRotate;
      const cur=list[Math.min(step,list.length-1)];
      shape(svg,'rect',{x:20,y:40,width:170,height:180,rx:8,fill:'#eff6ff',stroke:'#2563eb'});
      shape(svg,'text',{x:105,y:65,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'AWS KMS (HSM)');
      shape(svg,'text',{x:105,y:90,'text-anchor':'middle',fill:'#475569','font-size':11},'CMK never leaves HSM');
      shape(svg,'text',{x:105,y:115,'text-anchor':'middle',fill:'#475569','font-size':11},'Policy & CloudTrail');
      shape(svg,'rect',{x:360,y:40,width:190,height:180,rx:8,fill:'#f8fafc',stroke:'#64748b'});
      shape(svg,'text',{x:455,y:65,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'Your Service');
      shape(svg,'text',{x:455,y:90,'text-anchor':'middle',fill:'#475569','font-size':11},'AES-GCM in RAM');
      shape(svg,'text',{x:455,y:115,'text-anchor':'middle',fill:'#475569','font-size':11},'Plaintext DEK dropped');
      shape(svg,'rect',{x:710,y:40,width:170,height:180,rx:8,fill:'#f0fdf4',stroke:'#16a34a'});
      shape(svg,'text',{x:795,y:65,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'Storage (S3/DB)');
      shape(svg,'text',{x:795,y:90,'text-anchor':'middle',fill:'#475569','font-size':11},'Ciphertext');
      shape(svg,'text',{x:795,y:115,'text-anchor':'middle',fill:'#475569','font-size':11},'+ Encrypted DEK');
      shape(svg,'rect',{x:20,y:235,width:860,height:70,rx:6,fill:'#fed7aa',stroke:'#ea580c'});
      shape(svg,'text',{x:35,y:260,fill:'#172033','font-weight':'bold','font-size':13},`Step ${step+1} of ${list.length}: ${cur.label}`);
      shape(svg,'text',{x:35,y:285,fill:'#475569','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=list.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    opSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // CRYPTO 3: OAuth 2.0 PKCE Flow
  const pkceFlow=mount('Authorization code flow with PKCE. The app makes a secret verifier','Walk through OAuth 2.0 Authorization Code flow with PKCE','<label>Scenario <select data-scen><option>Legitimate client with code_verifier (Happy Path)</option><option>Attacker steals authorization code (Blocked by PKCE)</option><option>CSRF injection attack (Blocked by state check)</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(pkceFlow){
    const {root,svg,status}=pkceFlow;
    const scenSel=root.querySelector('[data-scen]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const stepsHappy=[
      {phase:'Client init',lane:1,msg:'1. Client generates secret code_verifier (random string) and derives code_challenge = BASE64URL(SHA256(verifier)).'},
      {phase:'Front channel',lane:0,msg:'2. Browser redirects to Auth Server /authorize with client_id, code_challenge, and unique random state.'},
      {phase:'User auth',lane:2,msg:'3. User authenticates (+MFA) at Auth Server and consents to requested permission scopes.'},
      {phase:'Front channel code',lane:0,msg:'4. Auth Server issues short-lived authorization code and redirects browser back to Client URI.'},
      {phase:'CSRF check',lane:1,msg:'5. Client verifies returned state matches session state. Confirms response originated from this user.'},
      {phase:'Back channel token',lane:2,msg:'6. Client calls /token directly (back-channel) passing code + raw code_verifier in RAM.'},
      {phase:'PKCE check & tokens',lane:2,msg:'7. Auth Server computes SHA256(verifier) === code_challenge. Invariant holds! Returns access_token & id_token.'},
      {phase:'Resource access',lane:3,msg:'8. Client calls Resource API with Bearer token. API validates signature and serves protected data.'}
    ];
    const stepsAttack=[
      {phase:'Code theft',lane:0,msg:'1. Attacker registers custom URI scheme on victim device and intercepts authorization code from browser redirect.'},
      {phase:'Attacker redemption',lane:2,msg:'2. Attacker attempts to redeem stolen authorization code at /token.'},
      {phase:'Missing verifier',lane:2,msg:'3. Attacker does NOT have the secret code_verifier (held only in legitimate app’s volatile memory).'},
      {phase:'PKCE rejection',lane:2,msg:'4. Auth Server rejects request: invalid_grant (PKCE verification failed). Token theft completely thwarted!'}
    ];
    const stepsCsrf=[
      {phase:'Attacker injects',lane:0,msg:'1. Attacker generates auth code on attacker account and tricks victim into clicking redirect.'},
      {phase:'State mismatch',lane:1,msg:'2. Victim’s client compares received state against session state.'},
      {phase:'Aborted',lane:1,msg:'3. State mismatch detected! Client aborts request. Prevents binding victim session to attacker account.'}
    ];
    function draw(){
      svg.replaceChildren();
      const s=scenSel.selectedIndex;
      const list=s===0?stepsHappy:s===1?stepsAttack:stepsCsrf;
      const cur=list[Math.min(step,list.length-1)];
      const lanes=['User Browser','Client App','Auth Server','Resource API'];
      lanes.forEach((l,i)=>{
        const x=30+i*215;
        const active=i===cur.lane;
        shape(svg,'rect',{x,y:35,width:195,height:40,rx:6,fill:active?'#fed7aa':'#f1f5f9',stroke:active?'#ea580c':'#64748b','stroke-width':active?2:1});
        shape(svg,'text',{x:x+97,y:60,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':12},l);
        shape(svg,'line',{x1:x+97,y1:75,x2:x+97,y2:215,stroke:'#cbd5e1','stroke-dasharray':'4 4'});
      });
      shape(svg,'rect',{x:30,y:230,width:840,height:75,rx:8,fill:s===0?'#eff6ff':s===1&&step===3?'#fee2e2':'#fef3c7',stroke:s===0?'#3b82f6':s===1&&step===3?'#ef4444':'#f59e0b'});
      shape(svg,'text',{x:45,y:255,fill:'#172033','font-weight':'bold','font-size':13},`Step ${step+1} of ${list.length}: ${cur.phase}`);
      shape(svg,'text',{x:45,y:280,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=list.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    scenSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // CRYPTO 4: AWS IAM Policy Evaluation Logic
  const iamEval=mount('Simplified IAM evaluation for a request within one account.','Evaluate AWS IAM authorization decision tree','<label>Evaluation context <select data-iam><option>Standard: Identity policy allows</option><option>Explicit Deny: Deny s3:DeleteObject overrides allow</option><option>Org SCP: AWS Organizations SCP denies region</option><option>Resource Policy: S3 bucket policy allows same-account</option><option>Permissions Boundary: Action omitted from boundary</option><option>Default: No allow rule (Implicit Deny)</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(iamEval){
    const {root,svg,status}=iamEval;
    const iamSel=root.querySelector('[data-iam]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const scenarios=[
      {
        name:'Identity policy allows',
        steps:[
          {node:0,title:'Request arrived',msg:'Bob requests s3:GetObject on arn:aws:s3:::bucket/data.csv.'},
          {node:1,title:'Explicit Deny check',msg:'No explicit Deny found in any attached policy. Proceed.'},
          {node:2,title:'Organizations SCP check',msg:'Organizations SCP allows S3 operations in this region. Proceed.'},
          {node:3,title:'Resource policy check',msg:'No resource policy exists. Proceed to identity policies.'},
          {node:4,title:'Identity policy check',msg:'Identity policy DeveloperRole grants Allow s3:GetObject. Matched!'},
          {node:5,title:'Permissions boundary check',msg:'Permissions boundary attached to role permits s3:*. Proceed.'},
          {node:6,title:'Final Outcome: ALLOW',msg:'Decision: ALLOW. Principal granted access.'}
        ]
      },
      {
        name:'Explicit Deny overrides allow',
        steps:[
          {node:0,title:'Request arrived',msg:'Alice requests s3:DeleteObject on arn:aws:s3:::bucket/log.txt.'},
          {node:1,title:'Explicit Deny check',msg:'EXPLICIT DENY FOUND: Attached policy has Deny on s3:Delete*! Immediate exit.'},
          {node:6,title:'Final Outcome: DENY',msg:'Decision: DENY. An explicit deny anywhere trumps all allows.'}
        ]
      },
      {
        name:'SCP guardrail blocks',
        steps:[
          {node:0,title:'Request arrived',msg:'Service calls ec2:RunInstances in eu-west-3.'},
          {node:1,title:'Explicit Deny check',msg:'No explicit Deny in local account policies.'},
          {node:2,title:'Organizations SCP check',msg:'SCP Guardrail BLOCKS: Company SCP restricts infrastructure to us-east-1 and us-west-2!'},
          {node:6,title:'Final Outcome: IMPLICIT DENY',msg:'Decision: DENY. Organizations guardrail did not permit the action.'}
        ]
      },
      {
        name:'Resource policy allows',
        steps:[
          {node:0,title:'Request arrived',msg:'Lambda requests s3:PutObject on reporting-bucket.'},
          {node:1,title:'Explicit Deny check',msg:'No explicit Deny found.'},
          {node:2,title:'Organizations SCP check',msg:'SCP allows operation.'},
          {node:3,title:'Resource policy check',msg:'Bucket policy explicitly allows PutObject from same account. Early exit ALLOW!'},
          {node:6,title:'Final Outcome: ALLOW',msg:'Decision: ALLOW. Same-account resource policy grants access directly.'}
        ]
      },
      {
        name:'Permissions boundary blocks',
        steps:[
          {node:0,title:'Request arrived',msg:'Contractor role requests iam:CreateRole.'},
          {node:1,title:'Explicit Deny check',msg:'No explicit Deny.'},
          {node:2,title:'Organizations SCP check',msg:'SCP allows.'},
          {node:3,title:'Resource policy check',msg:'No resource policy.'},
          {node:4,title:'Identity policy check',msg:'Identity policy grants Allow iam:CreateRole.'},
          {node:5,title:'Permissions boundary check',msg:'Boundary VIOLATION: Permissions boundary does NOT allow iam:*!'},
          {node:6,title:'Final Outcome: IMPLICIT DENY',msg:'Decision: DENY. Permissions boundary sets maximum allowed privileges.'}
        ]
      },
      {
        name:'Default implicit deny',
        steps:[
          {node:0,title:'Request arrived',msg:'Intern requests dynamodb:DeleteTable.'},
          {node:1,title:'Explicit Deny check',msg:'No explicit Deny.'},
          {node:2,title:'Organizations SCP check',msg:'SCP permits DynamoDB.'},
          {node:3,title:'Resource policy check',msg:'No resource policy.'},
          {node:4,title:'Identity policy check',msg:'No identity policy mentions DeleteTable. Default is DENY.'},
          {node:6,title:'Final Outcome: IMPLICIT DENY',msg:'Decision: DENY. AWS defaults to deny unless an explicit allow exists.'}
        ]
      }
    ];
    function draw(){
      svg.replaceChildren();
      const sc=scenarios[iamSel.selectedIndex];
      const cur=sc.steps[Math.min(step,sc.steps.length-1)];
      const nodes=[
        {id:0,x:50,y:40,w:180,h:40,name:'1. Request'},
        {id:1,x:260,y:40,w:180,h:40,name:'2. Explicit Deny?'},
        {id:2,x:470,y:40,w:180,h:40,name:'3. Org SCP?'},
        {id:3,x:680,y:40,w:180,h:40,name:'4. Resource Policy?'},
        {id:4,x:260,y:115,w:180,h:40,name:'5. Identity Policy?'},
        {id:5,x:470,y:115,w:180,h:40,name:'6. Boundary?'},
        {id:6,x:680,y:115,w:180,h:40,name:'7. Final Decision'}
      ];
      nodes.forEach(n=>{
        const active=n.id===cur.node;
        const isDeny=cur.node===6&&cur.msg.includes('DENY')&&active;
        const isAllow=cur.node===6&&cur.msg.includes('ALLOW')&&active;
        shape(svg,'rect',{x:n.x,y:n.y,width:n.w,height:n.h,rx:6,fill:isDeny?'#fee2e2':isAllow?'#bbf7d0':active?'#fed7aa':'#f8fafc',stroke:active?'#ea580c':'#94a3b8','stroke-width':active?3:1});
        shape(svg,'text',{x:n.x+n.w/2,y:n.y+24,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':11},n.name);
      });
      shape(svg,'rect',{x:50,y:190,width:810,height:90,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
      shape(svg,'text',{x:70,y:220,fill:'#172033','font-weight':'bold','font-size':13},`Step ${step+1} of ${sc.steps.length}: ${cur.title}`);
      shape(svg,'text',{x:70,y:250,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=sc.steps.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    iamSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // CONTAINERS 1: Isolation Boundaries
  const containerIso=mount('Five deployment models side by side, each showing two tenants.','Compare five compute isolation boundaries','<label>Compute model <select data-model><option>Bare Metal (Zero boundary between tenants)</option><option>Virtual Machines (Hardware hypervisor boundary)</option><option>Containers (Linux namespaces & cgroups on shared kernel)</option><option>MicroVMs (Firecracker / KVM minimal guest kernel)</option><option>Serverless Functions (Managed handler runtime)</option></select></label>');
  if(containerIso){
    const {root,svg,status}=containerIso;
    const modSel=root.querySelector('[data-model]');
    const models=[
      {name:'Bare Metal',boundary:'None',attack:'Kernel exploit or raw memory access compromises all tenants immediately.',desc:'Both tenants share physical CPU, RAM, and one host kernel directly with no OS boundary.',color:'#fecaca'},
      {name:'Virtual Machines',boundary:'Hardware / Hypervisor (Type 1 or 2)',attack:'Guest kernel exploit is contained inside VM; requires hypervisor escape (rare).',desc:'Each tenant runs its own complete guest kernel, virtualized drivers, and dedicated memory space.',color:'#bbf7d0'},
      {name:'Containers',boundary:'Linux Namespaces (pid, net, mnt) & Cgroups',attack:'Shared kernel: a kernel panic or privilege escalation (e.g. Dirty COW) affects the whole host.',desc:'Tenants share one host kernel. Userland, filesystem, and network stack are isolated via kernel primitives.',color:'#fed7aa'},
      {name:'MicroVMs (Firecracker)',boundary:'Hardware KVM + stripped minimal guest kernel',attack:'Cold start ~5ms with VM-grade hardware memory isolation. Hypervisor boundary.',desc:'Minimal Linux kernel stripped of ACPI/PCI cruft. Multi-tenant density with true hardware virtualisation.',color:'#bbf7d0'},
      {name:'Serverless Functions',boundary:'Worker sandbox / MicroVM managed by cloud provider',attack:'Ephemeral single-execution lifecycle. Tenant writes handler only; zero infrastructure access.',desc:'Provider manages OS, patching, scaling, and runtime sandbox. Billed per millisecond of compute.',color:'#bfdbfe'}
    ];
    function draw(){
      svg.replaceChildren();
      const m=models[modSel.selectedIndex];
      shape(svg,'rect',{x:40,y:40,width:380,height:150,rx:8,fill:'#f8fafc',stroke:'#64748b'});
      text(svg,55,65,'Tenant A (Workload 1)');
      shape(svg,'rect',{x:480,y:40,width:380,height:150,rx:8,fill:'#f8fafc',stroke:'#64748b'});
      text(svg,495,65,'Tenant B (Workload 2)');
      shape(svg,'rect',{x:40,y:140,width:820,height:50,rx:6,fill:m.color,stroke:'#475569'});
      shape(svg,'text',{x:450,y:170,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':14},`Isolation Boundary: ${m.boundary}`);
      shape(svg,'rect',{x:40,y:210,width:820,height:85,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
      shape(svg,'text',{x:55,y:235,fill:'#172033','font-weight':'bold','font-size':13},`${m.name} Architecture:`);
      shape(svg,'text',{x:55,y:260,fill:'#334155','font-size':12},m.desc);
      shape(svg,'text',{x:55,y:282,fill:m.color==='#fecaca'||m.color==='#fed7aa'?'#dc2626':'#16a34a','font-weight':'bold','font-size':12},`Security: ${m.attack}`);
      status.textContent=`${m.name}. Boundary: ${m.boundary}. ${m.desc} ${m.attack}`;
    }
    modSel.onchange=draw;
    draw();
  }

  // CONTAINERS 2: Image Layers & Copy-On-Write
  const dockerLayers=mount('A Dockerfile\'s instructions map to stacked read-only layers:','Inspect container image layers and copy-on-write storage','<label>Build & Run scenario <select data-build><option>Initial image build (OS → JRE → App code)</option><option>Rebuild after app code modification (Layer cache hit)</option><option>Two running containers (Shared read-only + isolated writable layers)</option></select></label>');
  if(dockerLayers){
    const {root,svg,status}=dockerLayers;
    const buildSel=root.querySelector('[data-build]');
    function draw(){
      svg.replaceChildren();
      const b=buildSel.selectedIndex;
      if(b===0){
        const layers=[
          {name:'Layer 1: FROM alpine:3.19 (Base OS)',size:'5 MB',status:'Built (Download)',fill:'#e2e8f0'},
          {name:'Layer 2: RUN apk add openjdk17 (JRE)',size:'180 MB',status:'Built (Compile/Install)',fill:'#e2e8f0'},
          {name:'Layer 3: COPY target/app.jar /app.jar',size:'35 MB',status:'Built (Packaged)',fill:'#bfdbfe'}
        ];
        layers.forEach((l,i)=>{
          const y=160-i*55;
          shape(svg,'rect',{x:50,y,width:800,height:45,rx:6,fill:l.fill,stroke:'#64748b'});
          shape(svg,'text',{x:70,y:y+28,fill:'#172033','font-weight':'bold','font-size':13},l.name);
          shape(svg,'text',{x:650,y:y+28,fill:'#475569','font-size':12},`${l.size} · ${l.status}`);
        });
        text(svg,50,35,'Image build from scratch: every layer executed and hashed sequentially.');
        status.textContent='Initial build: All layers must be downloaded and executed. Total size = 220 MB.';
      } else if(b===1){
        const layers=[
          {name:'Layer 1: FROM alpine:3.19',size:'5 MB',status:'CACHED (0.0s)',fill:'#bbf7d0'},
          {name:'Layer 2: RUN apk add openjdk17',size:'180 MB',status:'CACHED (0.0s)',fill:'#bbf7d0'},
          {name:'Layer 3: COPY target/app.jar (Modified code!)',size:'35 MB',status:'REBUILT (Cache invalidated)',fill:'#fed7aa'}
        ];
        layers.forEach((l,i)=>{
          const y=160-i*55;
          shape(svg,'rect',{x:50,y,width:800,height:45,rx:6,fill:l.fill,stroke:'#64748b'});
          shape(svg,'text',{x:70,y:y+28,fill:'#172033','font-weight':'bold','font-size':13},l.name);
          shape(svg,'text',{x:600,y:y+28,fill:'#172033','font-weight':'bold','font-size':12},`${l.size} · ${l.status}`);
        });
        text(svg,50,35,'Layer cache hit: modifying only the top layer keeps bottom 185 MB cached!');
        status.textContent='Rebuild after code change: Layers 1 and 2 reuse Docker cache. Build finishes in seconds instead of minutes.';
      } else {
        shape(svg,'rect',{x:50,y:40,width:380,height:50,rx:6,fill:'#fee2e2',stroke:'#ef4444'});
        shape(svg,'text',{x:65,y:68,fill:'#172033','font-weight':'bold','font-size':12},'Container A: Writable Layer (/tmp, logs)');
        shape(svg,'rect',{x:470,y:40,width:380,height:50,rx:6,fill:'#fee2e2',stroke:'#ef4444'});
        shape(svg,'text',{x:485,y:68,fill:'#172033','font-weight':'bold','font-size':12},'Container B: Writable Layer (/tmp, logs)');
        shape(svg,'rect',{x:50,y:110,width:800,height:120,rx:8,fill:'#eff6ff',stroke:'#2563eb'});
        shape(svg,'text',{x:450,y:140,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':14},'Shared Read-Only Image Layers (OverlayFS LowerDir)');
        shape(svg,'text',{x:450,y:170,'text-anchor':'middle',fill:'#475569','font-size':12},'Alpine OS (5MB) + JRE (180MB) + App Jar (35MB)');
        shape(svg,'text',{x:450,y:200,'text-anchor':'middle',fill:'#16a34a','font-size':12,'font-weight':'bold'},'Zero disk duplication! 100 containers share the identical 220 MB read-only storage.');
        text(svg,50,265,'OverlayFS union mount combines read-only lower layers with isolated upper writable layer.');
        status.textContent='Two containers running from same image: share 100% of read-only image layers. Copy-on-write modifies files in isolated container layer.';
      }
    }
    buildSel.onchange=draw;
    draw();
  }

  // CONTAINERS 3: Linux CFS Quota & Throttling
  const cfsQuota=mount('A request that needs 8 threads times 25 ms of CPU.','Simulate Linux CFS quota and CPU throttling','<label>CFS Limit <select data-cfs><option>1 CPU limit (100 ms quota per 100 ms period)</option><option>2 CPU limit (200 ms quota per 100 ms period)</option><option>No CPU limit (8 cores burst)</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(cfsQuota){
    const {root,svg,status}=cfsQuota;
    const cfsSel=root.querySelector('[data-cfs]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const modes=[
      {
        name:'1 CPU Limit (100ms / 100ms)',
        steps:[
          {t:0,quota:100,state:'Running',msg:'t = 0 ms: Request arrives needing 8 threads × 25 ms CPU = 200 ms total CPU. 8 threads launch concurrently on 8 cores.'},
          {t:12.5,quota:0,state:'Throttled!',msg:'t = 12.5 ms: 8 threads × 12.5 ms = 100 ms CPU burned! CFS quota exhausted in 12.5 ms! CFS kernel scheduler throttles all 8 threads.'},
          {t:100,quota:100,state:'Period Reset',msg:'t = 100 ms: CFS 100 ms period expires. Kernel replenishes 100 ms quota! Throttled threads resume execution.'},
          {t:112.5,quota:0,state:'Finished',msg:'t = 112.5 ms: 8 threads finish remaining 12.5 ms runtime (total 200 ms CPU). Request completes! Latency bloated 4.5× (112.5 ms vs 25 ms) purely due to CPU throttling.'}
        ]
      },
      {
        name:'2 CPU Limit (200ms / 100ms)',
        steps:[
          {t:0,quota:200,state:'Running',msg:'t = 0 ms: 8 threads launch with 200 ms quota per 100 ms period.'},
          {t:25,quota:0,state:'Finished',msg:'t = 25 ms: 8 threads run for 25 ms wall time = 200 ms CPU consumed. Exactly meets quota with zero throttling! Finishes in 25 ms.'}
        ]
      },
      {
        name:'No CPU Limit',
        steps:[
          {t:0,quota:Infinity,state:'Running',msg:'t = 0 ms: Request arrives without CFS quota limits.'},
          {t:25,quota:Infinity,state:'Finished',msg:'t = 25 ms: All 8 threads burst in parallel across host cores. Finishes in 25 ms flat.'}
        ]
      }
    ];
    function draw(){
      svg.replaceChildren();
      const m=modes[cfsSel.selectedIndex];
      const cur=m.steps[Math.min(step,m.steps.length-1)];
      const toX=t=>60+(t/120)*750;
      shape(svg,'line',{x1:60,y1:140,x2:810,y2:140,stroke:'#64748b','stroke-width':2});
      [0,25,50,75,100,120].forEach(t=>{
        shape(svg,'line',{x1:toX(t),y1:135,x2:toX(t),y2:145,stroke:'#64748b'});
        shape(svg,'text',{x:toX(t),y:162,'text-anchor':'middle',fill:'#64748b','font-size':11},`${t}ms`);
      });
      if(cfsSel.selectedIndex===0){
        shape(svg,'rect',{x:toX(0),y:80,width:toX(12.5)-toX(0),height:45,rx:4,fill:'#bbf7d0',stroke:'#16a34a'});
        shape(svg,'text',{x:toX(6.25),y:108,'text-anchor':'middle',fill:'#172033','font-size':11},'Run');
        shape(svg,'rect',{x:toX(12.5),y:80,width:toX(100)-toX(12.5),height:45,rx:4,fill:'#fee2e2',stroke:'#ef4444'});
        shape(svg,'text',{x:toX(56.25),y:108,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold','font-size':12},'THROTTLED (87.5 ms stalled waiting for next CFS period)');
        shape(svg,'rect',{x:toX(100),y:80,width:toX(112.5)-toX(100),height:45,rx:4,fill:'#bbf7d0',stroke:'#16a34a'});
        shape(svg,'text',{x:toX(106.25),y:108,'text-anchor':'middle',fill:'#172033','font-size':11},'Run');
      } else {
        shape(svg,'rect',{x:toX(0),y:80,width:toX(25)-toX(0),height:45,rx:4,fill:'#bbf7d0',stroke:'#16a34a'});
        shape(svg,'text',{x:toX(12.5),y:108,'text-anchor':'middle',fill:'#172033','font-size':12},'8 threads run in parallel (25 ms)');
      }
      shape(svg,'line',{x1:toX(cur.t),y1:50,x2:toX(cur.t),y2:180,stroke:'#ea580c','stroke-width':3});
      shape(svg,'rect',{x:60,y:200,width:750,height:80,rx:8,fill:'#f8fafc',stroke:'#94a3b8'});
      shape(svg,'text',{x:80,y:228,fill:'#172033','font-weight':'bold','font-size':13},`Timeline pointer: t = ${cur.t} ms (${cur.state}) · Remaining quota: ${cur.quota===Infinity?'Unlimited':cur.quota+' ms'}`);
      shape(svg,'text',{x:80,y:258,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=m.steps.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    cfsSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // CONTAINERS 4: Kubernetes Pod Lifecycle
  const podLifecycle=mount('Timeline of a pod. It pulls the image, starts, and the startup probe fails','Trace Kubernetes Pod lifecycle: startup, readiness, and graceful shutdown','<label>Lifecycle phase <select data-pod><option>Normal startup: Startup probe → Readiness warm-up → Endpoints</option><option>Startup probe failure: Container killed & restarted (CrashLoopBackOff)</option><option>Graceful termination: preStop hook → SIGTERM → drain</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(podLifecycle){
    const {root,svg,status}=podLifecycle;
    const podSel=root.querySelector('[data-pod]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const flows=[
      {
        name:'Normal Startup',
        steps:[
          {phase:'Image Pull',status:'Pending',msg:'1. Kubelet schedules pod to node and pulls container image layers.'},
          {phase:'Container Created',status:'Running',msg:'2. Container starts. Process PID 1 launches.'},
          {phase:'Startup Probe',status:'Testing',msg:'3. Startup probe polls /healthz. Fails initial checks during heavy JVM/app bootstrap, then succeeds!'},
          {phase:'Readiness Probe',status:'Warming',msg:'4. Liveness and readiness probes now activate. Readiness fails twice during cache warm-up, then succeeds.'},
          {phase:'Endpoints Joined',status:'Ready',msg:'5. Pod joins Service Endpoints! Ingress and kube-proxy route live production traffic to container.'}
        ]
      },
      {
        name:'Startup Failure',
        steps:[
          {phase:'Container Created',status:'Running',msg:'1. Container starts.'},
          {phase:'Startup Probe Failing',status:'Failing',msg:'2. Startup probe fails consecutively: threshold failureThreshold=5 exceeded.'},
          {phase:'Killed by Kubelet',status:'Terminating',msg:'3. Kubelet kills the slow container! Prevents liveness probe from thrashing restart loops.'},
          {phase:'CrashLoopBackOff',status:'BackOff',msg:'4. Pod enters CrashLoopBackOff with exponential backoff delay (10s, 20s, 40s...).'}
        ]
      },
      {
        name:'Graceful Termination',
        steps:[
          {phase:'Pod Deleted',status:'Terminating',msg:'1. kubectl delete pod received. Pod marked Terminating.'},
          {phase:'Service Removal',status:'Draining',msg:'2. CRITICAL: Pod is immediately removed from Service Endpoints. No NEW traffic routed to this pod.'},
          {phase:'preStop Hook & SIGTERM',status:'Draining',msg:'3. preStop hook executes (e.g. sleep 5), followed by SIGTERM sent to PID 1.'},
          {phase:'Graceful Drain',status:'Draining',msg:'4. App finishes in-flight HTTP requests and database transactions, then exits cleanly (code 0).'},
          {phase:'Cleanup',status:'Terminated',msg:'5. Container terminates within terminationGracePeriodSeconds (no SIGKILL needed!).'}
        ]
      }
    ];
    function draw(){
      svg.replaceChildren();
      const f=flows[podSel.selectedIndex];
      const cur=f.steps[Math.min(step,f.steps.length-1)];
      f.steps.forEach((s,i)=>{
        const x=40+i*165;
        const active=i===step;
        shape(svg,'rect',{x,y:60,width:150,height:75,rx:8,fill:active?'#fed7aa':i<step?'#bbf7d0':'#f8fafc',stroke:active?'#ea580c':'#64748b','stroke-width':active?3:1});
        shape(svg,'text',{x:x+75,y:90,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':11},s.phase);
        shape(svg,'text',{x:x+75,y:115,'text-anchor':'middle',fill:active?'#ea580c':'#475569','font-size':11},s.status);
      });
      shape(svg,'rect',{x:40,y:170,width:810,height:80,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
      shape(svg,'text',{x:60,y:200,fill:'#172033','font-weight':'bold','font-size':13},`Step ${step+1} of ${f.steps.length}: ${cur.phase} (${cur.status})`);
      shape(svg,'text',{x:60,y:228,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=f.steps.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    podSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // WEB 1: Network Hops & Latency Waterfalls
  const webWaterfall=mount('Top: a request passes from client to CDN edge, load balancer','Inspect network hops and cold vs warm connection waterfalls','<label>Connection state <select data-conn><option>Cold connection: DNS + TCP 3-way handshake + TLS 1.3</option><option>Warm connection: Reused HTTP/2 keep-alive socket pool</option><option>CDN Edge Cache Hit: 0 origin round trips</option></select></label>');
  if(webWaterfall){
    const {root,svg,status}=webWaterfall;
    const connSel=root.querySelector('[data-conn]');
    function draw(){
      svg.replaceChildren();
      const m=connSel.selectedIndex;
      if(m===0){
        const bars=[
          {name:'DNS Lookup',start:0,dur:25,color:'#93c5fd',desc:'Resolves hostname to IP (UDP round trip)'},
          {name:'TCP Handshake',start:25,dur:35,color:'#fed7aa',desc:'SYN → SYN-ACK → ACK (1 RTT)'},
          {name:'TLS 1.3 Handshake',start:60,dur:35,color:'#c4b5fd',desc:'ClientHello / Certificate / Key Exchange (1 RTT)'},
          {name:'HTTP Request & TTFB',start:95,dur:35,color:'#bbf7d0',desc:'GET /api → Server processing → 1st byte'}
        ];
        bars.forEach((b,i)=>{
          const y=55+i*42;
          shape(svg,'rect',{x:60+b.start*5,y,width:b.dur*5,height:30,rx:5,fill:b.color,stroke:'#475569'});
          text(svg,70+b.start*5,y+21,`${b.name} (${b.dur}ms)`);
        });
        text(svg,60,35,'Cold request waterfall: 3 upfront round trips (95ms) before HTTP request is sent!');
        text(svg,60,250,'Total latency = 130 ms. Each new origin connection incurs DNS + TCP + TLS penalties.');
        status.textContent='Cold connection: Requires DNS (25ms), TCP (35ms), and TLS 1.3 (35ms) round trips before request dispatch. Total latency = 130ms.';
      } else if(m===1){
        shape(svg,'rect',{x:60,y:75,width:35*5,height:35,rx:5,fill:'#bbf7d0',stroke:'#16a34a','stroke-width':2});
        text(svg,75,98,'HTTP Request & TTFB (35ms) via pooled connection');
        text(svg,60,35,'Warm connection: connection pool skips DNS, TCP, and TLS entirely!');
        text(svg,60,180,'Total latency = 35 ms. 3.7× faster response time than cold connection.');
        status.textContent='Warm connection: Connection pooling reuses established TCP/TLS socket. Dispatches immediately with 0 RTT connection overhead. Total latency = 35ms.';
      } else {
        shape(svg,'rect',{x:60,y:75,width:18*5,height:35,rx:5,fill:'#fed7aa',stroke:'#ea580c','stroke-width':2});
        text(svg,75,98,'CDN Edge Cache Response (18ms)');
        text(svg,60,35,'CDN Edge Cache Hit: Request terminates at closest Point of Presence (PoP).');
        text(svg,60,180,'Zero round trips to origin server! Origin load balancer, gateway, and backend bypass.');
        status.textContent='CDN Cache Hit: Served directly from edge RAM. Bypasses all origin infrastructure. Total latency = 18ms.';
      }
    }
    connSel.onchange=draw;
    draw();
  }

  // WEB 2: CORS Preflight & Credentials
  const corsPreflight=mount('Sequence diagram. The page\'s script asks the browser to send a PUT with Authorization and JSON.','Trace CORS preflight request and credential evaluation','<label>CORS Scenario <select data-cors><option>Preflighted request: PUT + Authorization + JSON (Allowed)</option><option>CORS Error: Missing Access-Control-Allow-Origin</option><option>CORS Error: Allowed method mismatch (PUT rejected)</option><option>Simple request: GET with standard headers (No preflight)</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(corsPreflight){
    const {root,svg,status}=corsPreflight;
    const corsSel=root.querySelector('[data-cors]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const scenarios=[
      {
        name:'Allowed Preflight',
        steps:[
          {phase:'fetch() called',lane:0,msg:'1. Page script on https://app.com executes fetch(PUT, Authorization, application/json).'},
          {phase:'Preflight required',lane:1,msg:'2. Browser detects non-simple HTTP method (PUT) and custom Authorization header. Holds real request!'},
          {phase:'OPTIONS Preflight sent',lane:1,msg:'3. Browser dispatches OPTIONS /orders with Origin: https://app.com and requested method/headers. NO credentials sent.'},
          {phase:'204 Allow response',lane:2,msg:'4. Server responds 204 No Content with Access-Control-Allow-Origin: https://app.com and Allow-Methods: PUT.'},
          {phase:'Real PUT sent',lane:1,msg:'5. Browser verifies preflight grants permission. Dispatches real PUT with auth credentials!'},
          {phase:'200 OK & Script delivery',lane:0,msg:'6. Server executes update and returns 200 OK with A-C-A-O header. Browser delivers response payload to script.'}
        ]
      },
      {
        name:'CORS Error: Missing Origin',
        steps:[
          {phase:'fetch() called',lane:0,msg:'1. Script initiates cross-origin PUT request.'},
          {phase:'OPTIONS Preflight sent',lane:1,msg:'2. Browser sends OPTIONS preflight to server.'},
          {phase:'Origin rejected',lane:2,msg:'3. Server responds without Access-Control-Allow-Origin matching https://app.com.'},
          {phase:'CORS Error thrown',lane:1,msg:'4. Browser aborts! Real PUT is NEVER sent over the wire. Console logs CORS origin policy violation.'}
        ]
      },
      {
        name:'CORS Error: Method Mismatch',
        steps:[
          {phase:'fetch() called',lane:0,msg:'1. Script requests PUT method.'},
          {phase:'OPTIONS Preflight sent',lane:1,msg:'2. Browser asks server if PUT is permitted via Access-Control-Request-Method: PUT.'},
          {phase:'Method not allowed',lane:2,msg:'3. Server responds with Access-Control-Allow-Methods: GET, POST (PUT omitted!).'},
          {phase:'CORS Error thrown',lane:1,msg:'4. Browser aborts! PUT method not permitted by server preflight declaration.'}
        ]
      },
      {
        name:'Simple Request',
        steps:[
          {phase:'Simple fetch()',lane:0,msg:'1. Script executes simple GET with standard Accept header.'},
          {phase:'Direct GET sent',lane:1,msg:'2. Browser checks Simple Request rules. No OPTIONS preflight needed! Sends GET immediately with Origin header.'},
          {phase:'Response verified',lane:0,msg:'3. Server returns 200 OK. Browser verifies Access-Control-Allow-Origin matches before exposing body to script.'}
        ]
      }
    ];
    function draw(){
      svg.replaceChildren();
      const sc=scenarios[corsSel.selectedIndex];
      const cur=sc.steps[Math.min(step,sc.steps.length-1)];
      const lanes=['Page Script','Browser (Enforcer)','API Server'];
      lanes.forEach((l,i)=>{
        const x=50+i*290;
        const active=i===cur.lane;
        shape(svg,'rect',{x,y:35,width:230,height:40,rx:6,fill:active?'#fed7aa':'#f8fafc',stroke:active?'#ea580c':'#64748b','stroke-width':active?2:1});
        shape(svg,'text',{x:x+115,y:60,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':13},l);
        shape(svg,'line',{x1:x+115,y1:75,x2:x+115,y2:200,stroke:'#cbd5e1','stroke-dasharray':'4 4'});
      });
      const isError=cur.msg.includes('CORS Error')||cur.msg.includes('aborts');
      shape(svg,'rect',{x:50,y:215,width:800,height:80,rx:8,fill:isError?'#fee2e2':'#eff6ff',stroke:isError?'#ef4444':'#93c5fd'});
      shape(svg,'text',{x:70,y:242,fill:'#172033','font-weight':'bold','font-size':13},`Step ${step+1} of ${sc.steps.length}: ${cur.phase}`);
      shape(svg,'text',{x:70,y:272,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=sc.steps.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    corsSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // WEB 3: Idempotent Webhook Receiver Pipeline
  const webhookReceiver=mount('Webhook receiver. The provider posts a signed event.','Simulate idempotent webhook receiver pipeline','<label>Webhook event <select data-wh><option>Fresh event: Stripe payment_intent.succeeded (Event ID: evt_101)</option><option>Duplicate event retry: Provider retried evt_101 (At-least-once delivery)</option><option>Tampered signature / replay attack (Drift > 300s)</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(webhookReceiver){
    const {root,svg,status}=webhookReceiver;
    const whSel=root.querySelector('[data-wh]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const flows=[
      {
        name:'Fresh Webhook Event',
        steps:[
          {phase:'Incoming POST',box:0,msg:'1. Provider sends POST /webhook with header Stripe-Signature: t=1700000000,v1=9a7b...'},
          {phase:'1. Verify Signature',box:1,msg:'2. Receiver computes HMAC-SHA256(secret, payload) and verifies timestamp drift < 300s. Authenticity verified!'},
          {phase:'2. Dedupe Event ID',box:2,msg:'3. INSERT INTO processed_events (event_id) VALUES (\'evt_101\') ON CONFLICT DO NOTHING. New record inserted!'},
          {phase:'3. Enqueue Payload',box:3,msg:'4. Push event payload to SQS / background task queue. Decouples fast HTTP ack from slow business logic.'},
          {phase:'4. Acknowledge 200 OK',box:0,msg:'5. Return HTTP 200 OK to provider within 120 ms! Provider marks event delivered.'},
          {phase:'5. Async Worker Drain',box:4,msg:'6. Background worker consumes event from queue and executes business actions (provision license, send invoice).'}
        ]
      },
      {
        name:'Duplicate Event Retry',
        steps:[
          {phase:'Incoming POST',box:0,msg:'1. Provider retried evt_101 after network blip.'},
          {phase:'1. Verify Signature',box:1,msg:'2. Signature and timestamp validated successfully.'},
          {phase:'2. Dedupe Collision!',box:2,msg:'3. Event ID \'evt_101\' ALREADY EXISTS in database! Deduplication detects duplicate delivery.'},
          {phase:'Early Exit 200 OK',box:0,msg:'4. Receiver immediately returns HTTP 200 OK without re-enqueuing! Provider stops retrying; duplicate processing averted.'}
        ]
      },
      {
        name:'Tampered Signature',
        steps:[
          {phase:'Incoming POST',box:0,msg:'1. Untrusted caller POSTs malicious forged webhook.'},
          {phase:'Signature Check Fails',box:1,msg:'2. HMAC verification mismatch or timestamp expired!'},
          {phase:'400 Bad Request',box:0,msg:'3. Receiver rejects request immediately with HTTP 400. Pipeline terminates before database or queue access.'}
        ]
      }
    ];
    function draw(){
      svg.replaceChildren();
      const f=flows[whSel.selectedIndex];
      const cur=f.steps[Math.min(step,f.steps.length-1)];
      const boxes=[
        {x:30,y:40,w:140,name:'Provider'},
        {x:190,y:40,w:150,name:'1. Verify (HMAC)'},
        {x:360,y:40,w:150,name:'2. Dedupe (DB)'},
        {x:530,y:40,w:150,name:'3. Enqueue (Queue)'},
        {x:700,y:40,w:160,name:'Worker (Async)'}
      ];
      boxes.forEach((b,i)=>{
        const active=i===cur.box;
        shape(svg,'rect',{x:b.x,y:b.y,width:b.w,height:65,rx:8,fill:active?'#fed7aa':'#f8fafc',stroke:active?'#ea580c':'#64748b','stroke-width':active?3:1});
        shape(svg,'text',{x:b.x+b.w/2,y:b.y+38,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':12},b.name);
      });
      const isReject=cur.msg.includes('400')||cur.msg.includes('Fails');
      shape(svg,'rect',{x:30,y:140,width:830,height:80,rx:8,fill:isReject?'#fee2e2':'#eff6ff',stroke:isReject?'#ef4444':'#93c5fd'});
      shape(svg,'text',{x:50,y:168,fill:'#172033','font-weight':'bold','font-size':13},`Step ${step+1} of ${f.steps.length}: ${cur.phase}`);
      shape(svg,'text',{x:50,y:198,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=f.steps.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    whSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // WEB 4: Keep-Alive 502 Timeout Race
  const keepalive502=mount('Timeline with three lanes: client, load balancer with a 60 second idle timeout','Diagnose intermittent 502 Bad Gateway keep-alive timeout race','<label>Configuration <select data-race><option>Flawed: LB idle = 60s, Backend keep-alive = 5s (Causes 502)</option><option>Fixed: Backend keep-alive = 65s > LB idle = 60s (Zero 502s)</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(keepalive502){
    const {root,svg,status}=keepalive502;
    const raceSel=root.querySelector('[data-race]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const flawedSteps=[
      {t:'t = 0.0s',lane:1,msg:'1. Request A finishes successfully. Connection enters idle keep-alive pool on both Load Balancer and Backend.'},
      {t:'t = 4.9s',lane:1,msg:'2. 4.9 seconds pass with no traffic. Connection remains open in both socket pools.'},
      {t:'t = 5.0s',lane:2,msg:'3. Backend keep-alive timeout triggers (5s limit reached!). Backend kernel dispatches TCP FIN to close socket.'},
      {t:'t = 5.001s',lane:1,msg:'4. Simultaneously, Request B arrives at Load Balancer! LB sees connection idle for only 5s (< 60s LB limit) and forwards Request B.'},
      {t:'t = 5.005s',lane:2,msg:'5. Packets cross in flight! Backend receives Request B on a closing socket and replies with TCP RST.'},
      {t:'t = 5.010s',lane:0,msg:'6. Load Balancer receives RST from backend. LB aborts and returns HTTP 502 Bad Gateway to client! Intermittent outage.'}
    ];
    const fixedSteps=[
      {t:'t = 0.0s',lane:1,msg:'1. Invariant applied: Backend keep-alive (65s) > Load Balancer idle timeout (60s). Request A completes.'},
      {t:'t = 60.0s',lane:1,msg:'2. At 60.0s of inactivity, Load Balancer reaches idle timeout FIRST and closes connection gracefully with FIN.'},
      {t:'t = 62.0s',lane:1,msg:'3. When Request B arrives, Load Balancer recognizes no pooled connection exists and opens a fresh TCP handshake.'},
      {t:'t = 62.1s',lane:0,msg:'4. Request B succeeds with 200 OK! Intermittent 502 Bad Gateway race is completely eliminated.'}
    ];
    function draw(){
      svg.replaceChildren();
      const isFixed=raceSel.selectedIndex===1;
      const list=isFixed?fixedSteps:flawedSteps;
      const cur=list[Math.min(step,list.length-1)];
      const lanes=['Client','Load Balancer (Idle: 60s)','Backend (Keep-alive: '+(isFixed?'65s':'5s')+')'];
      lanes.forEach((l,i)=>{
        const y=40+i*55;
        const active=i===cur.lane;
        shape(svg,'rect',{x:40,y,width:250,height:40,rx:6,fill:active?'#fed7aa':'#f8fafc',stroke:active?'#ea580c':'#64748b','stroke-width':active?2:1});
        shape(svg,'text',{x:55,y:y+25,fill:'#172033','font-weight':'bold','font-size':12},l);
        shape(svg,'line',{x1:300,y1:y+20,x2:850,y2:y+20,stroke:'#cbd5e1','stroke-dasharray':'4 4'});
      });
      const is502=!isFixed&&step===5;
      shape(svg,'rect',{x:40,y:210,width:820,height:80,rx:8,fill:is502?'#fee2e2':'#eff6ff',stroke:is502?'#ef4444':'#93c5fd'});
      shape(svg,'text',{x:60,y:238,fill:'#172033','font-weight':'bold','font-size':13},`Timeline: ${cur.t}`);
      shape(svg,'text',{x:60,y:268,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=list.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    raceSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // PERF 1: Latency Breakdown & Investigation Flow
  const perfInvestigate=mount('Investigation flow. A symptom leads to RED metrics on the service','Trace performance investigation branches: CPU vs Database vs Resource saturation','<label>Bottleneck branch <select data-branch><option>Database bottleneck: Latency dominated by DB socket read</option><option>CPU bottleneck: Service pins 100% CPU</option><option>Resource saturation: Pool exhaustion & queueing</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(perfInvestigate){
    const {root,svg,status}=perfInvestigate;
    const branchSel=root.querySelector('[data-branch]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const branches=[
      {
        name:'Database Bottleneck',
        steps:[
          {phase:'Symptom',node:0,msg:'1. Symptom observed: p99 latency spikes on GET /orders from 50ms to 1,200ms.'},
          {phase:'RED Metrics',node:1,msg:'2. RED metrics: Rate steady, Error rate 0%, Duration elevated. Focus investigation on duration breakdown.'},
          {phase:'Latency Breakdown',node:2,msg:'3. Latency breakdown shows 85% of request time is spent inside OrderService waiting on DB socket read.'},
          {phase:'Database Branch',node:3,msg:'4. Follow DB branch: Run EXPLAIN (ANALYZE, BUFFERS) on the slow SQL query and inspect table locks.'},
          {phase:'Hypothesis & Kill Test',node:4,msg:'5. Hypothesis: Full table scan on 1,000,000 rows due to missing composite index. Test: EXPLAIN confirms Seq Scan.'},
          {phase:'Verify Fix',node:5,msg:'6. Change one thing: CREATE INDEX ON orders(status, customer_id). p99 drops from 1,200ms to 35ms! Verified.'}
        ]
      },
      {
        name:'CPU Bottleneck',
        steps:[
          {phase:'Symptom',node:0,msg:'1. Symptom observed: Host CPU pins at 100% saturation.'},
          {phase:'RED Metrics',node:1,msg:'2. Rate steady, Duration rising, CPU pegged.'},
          {phase:'Latency Breakdown',node:2,msg:'3. Latency breakdown shows thread state is strictly RUNNABLE on CPU (not blocked on I/O).'},
          {phase:'CPU Branch',node:3,msg:'4. Follow CPU branch: Attach async-profiler and generate flame graph of execution frames.'},
          {phase:'Hypothesis & Fix',node:4,msg:'5. Finding: Uncompiled regex Pattern.compile() called inside tight JSON loop. Pre-compile regex static final.'},
          {phase:'Verify Fix',node:5,msg:'6. CPU drops from 100% to 22% under identical load. Verified.'}
        ]
      },
      {
        name:'Resource Saturation',
        steps:[
          {phase:'Symptom',node:0,msg:'1. Symptom observed: High latency with low CPU and fast database queries.'},
          {phase:'Latency Breakdown',node:2,msg:'2. Latency breakdown: Time spent BEFORE reaching database or business logic.'},
          {phase:'USE Method Branch',node:3,msg:'3. Apply USE method: Check HikariCP connection pool utilization and thread pool queue depth.'},
          {phase:'Hypothesis',node:4,msg:'4. Pool exhaustion: All 30 database connections in use; 60 requests queueing waiting for a free connection.'},
          {phase:'Verify Fix',node:5,msg:'5. Fix slow transaction holding connection across HTTP call; tune pool size to match CPU cores. Queue clears!'}
        ]
      }
    ];
    function draw(){
      svg.replaceChildren();
      const b=branches[branchSel.selectedIndex];
      const cur=b.steps[Math.min(step,b.steps.length-1)];
      const nodes=['1. Symptom','2. RED Metrics','3. Latency Breakdown','4. Targeted Branch','5. Hypothesis & Test','6. Verify Fix'];
      nodes.forEach((n,i)=>{
        const x=40+i*138;
        const active=i===cur.node;
        shape(svg,'rect',{x,y:50,width:125,height:55,rx:6,fill:active?'#fed7aa':i<cur.node?'#bbf7d0':'#f8fafc',stroke:active?'#ea580c':'#64748b','stroke-width':active?3:1});
        shape(svg,'text',{x:x+62,y:82,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':11},n);
      });
      shape(svg,'rect',{x:40,y:140,width:815,height:80,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
      shape(svg,'text',{x:60,y:168,fill:'#172033','font-weight':'bold','font-size':13},`Step ${step+1} of ${b.steps.length}: ${cur.phase}`);
      shape(svg,'text',{x:60,y:198,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=b.steps.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    branchSel.onchange=()=>{step=0;draw();};
    draw();
  }

  // PERF 2: Request Wall-Clock Flame Graph
  const perfFlame=mount('A flame graph of 100 wall-clock samples from one request thread.','Inspect request wall-clock flame graph and locate the bottleneck','<label>View <select data-view><option>Wall-clock flame graph (100 samples) - find widest top edge</option><option>Off-CPU vs On-CPU reality (Socket.read blocked vs CPU)</option><option>Optimized profile after index fix (52% drops to 4%)</option></select></label>');
  if(perfFlame){
    const {root,svg,status}=perfFlame;
    const viewSel=root.querySelector('[data-view]');
    function draw(){
      svg.replaceChildren();
      const v=viewSel.selectedIndex;
      if(v===0){
        text(svg,40,30,'Flame Graph: X = width (% wall-clock time), Y = call stack depth. Top edge = bottleneck!');
        const frames=[
          {name:'handle (100%)',x:40,w:820,y:210,color:'#cbd5e1'},
          {name:'AuthFilter.check (10%)',x:40,w:82,y:170,color:'#fed7aa'},
          {name:'OrderResource.list (90%)',x:122,w:738,y:170,color:'#93c5fd'},
          {name:'Json.write (22%)',x:122,w:180,y:130,color:'#c4b5fd'},
          {name:'OrderService.list (66%)',x:318,w:542,y:130,color:'#bfdbfe'},
          {name:'Mapper.toDto (8%)',x:318,w:65,y:90,color:'#fed7aa'},
          {name:'Session.load (58%)',x:383,w:477,y:90,color:'#bfdbfe'},
          {name:'Hibernate.hydrate (6%)',x:383,w:50,y:50,color:'#fed7aa'},
          {name:'Jdbc.execute (52%)',x:433,w:427,y:50,color:'#fca5a5'},
          {name:'Socket.read (52% - WIDEST TOP EDGE!)',x:433,w:427,y:15,color:'#ef4444'}
        ];
        frames.forEach(f=>{
          shape(svg,'rect',{x:f.x,y:f.y,width:f.w,height:32,rx:4,fill:f.color,stroke:'#475569'});
          shape(svg,'text',{x:f.x+10,y:f.y+20,fill:'#172033','font-weight':'bold','font-size':11},f.name);
        });
        status.textContent='Flame graph: Widest top edge is Socket.read at 52% of total request time. This is where the time actually goes: blocked waiting on database response!';
      } else if(v===1){
        text(svg,40,35,'Off-CPU vs On-CPU Breakdown:');
        shape(svg,'rect',{x:40,y:60,width:427,height:45,rx:6,fill:'#ef4444'});
        shape(svg,'text',{x:55,y:88,fill:'#ffffff','font-weight':'bold','font-size':13},'Socket.read: 52% (Blocked Off-CPU on DB I/O)');
        shape(svg,'rect',{x:475,y:60,width:385,height:45,rx:6,fill:'#93c5fd'});
        shape(svg,'text',{x:490,y:88,fill:'#172033','font-weight':'bold','font-size':13},'On-CPU: 48% (JSON, Auth, Mapping, JVM)');
        shape(svg,'rect',{x:40,y:130,width:820,height:80,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
        shape(svg,'text',{x:60,y:158,fill:'#172033','font-weight':'bold','font-size':13},'The CPU-profiler trap:');
        shape(svg,'text',{x:60,y:185,fill:'#334155','font-size':12},'A standard CPU profiler (sampling execution on CPU) completely misses Socket.read because the thread is asleep. Wall-clock sampling is essential.');
        status.textContent='Off-CPU insight: 52% of time is spent waiting on socket read with 0% CPU consumption. CPU-only profilers are blind to database waits.';
      } else {
        text(svg,40,35,'Optimized Flame Graph after adding composite index:');
        shape(svg,'rect',{x:40,y:70,width:400,height:40,rx:6,fill:'#bbf7d0',stroke:'#16a34a'});
        shape(svg,'text',{x:55,y:95,fill:'#172033','font-weight':'bold','font-size':13},'OrderResource.list: total time drops from 100 samples to 25 samples!');
        shape(svg,'rect',{x:40,y:125,width:50,height:35,rx:4,fill:'#fed7aa'});
        shape(svg,'text',{x:100,y:148,fill:'#172033','font-size':12},'Socket.read: shrunk from 52% to 4%! Database query returns in 2ms.');
        status.textContent='Optimized profile: Adding index eliminates sequential table scan. Socket.read shrinks to 4% of total time. Latency drops 75%.';
      }
    }
    viewSel.onchange=draw;
    draw();
  }

  // PERF 3: EXPLAIN Plan Tree
  const perfExplain=mount('The plan as a tree. The root, Nested Loop, estimated 10 rows and produced 4,980','Analyze EXPLAIN ANALYZE plan tree and spot estimator divergence','<label>Execution plan <select data-plan><option>Unindexed: Nested Loop with Sequential Scan filter (412 ms)</option><option>Indexed: Index Scan on orders (status, customer_id) (3.2 ms)</option></select></label>');
  if(perfExplain){
    const {root,svg,status}=perfExplain;
    const planSel=root.querySelector('[data-plan]');
    function draw(){
      svg.replaceChildren();
      const p=planSel.selectedIndex;
      if(p===0){
        text(svg,40,30,'Plan Tree: Rows flow upward. Spot where actual and estimated rows diverge!');
        shape(svg,'rect',{x:300,y:50,width:300,height:55,rx:8,fill:'#fed7aa',stroke:'#ea580c','stroke-width':2});
        shape(svg,'text',{x:450,y:74,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'Nested Loop (412 ms)');
        shape(svg,'text',{x:450,y:94,'text-anchor':'middle',fill:'#475569','font-size':11},'Est: 10 rows | Actual: 4,980 rows');
        shape(svg,'rect',{x:60,y:140,width:340,height:75,rx:8,fill:'#fecaca',stroke:'#dc2626','stroke-width':2});
        shape(svg,'text',{x:230,y:164,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold'},'Seq Scan on orders (382 ms)');
        shape(svg,'text',{x:230,y:184,'text-anchor':'middle',fill:'#172033','font-size':11},'Est: 10 rows | Actual: 4,980 rows (DIVERGENCE!)');
        shape(svg,'text',{x:230,y:202,'text-anchor':'middle',fill:'#dc2626','font-size':11},'Rows Removed by Filter: 995,020');
        shape(svg,'rect',{x:480,y:140,width:340,height:75,rx:8,fill:'#e2e8f0',stroke:'#64748b'});
        shape(svg,'text',{x:650,y:164,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'Index Scan on customer_pk (25 ms)');
        shape(svg,'text',{x:650,y:184,'text-anchor':'middle',fill:'#475569','font-size':11},'Loops: 4,980 | Returns: 1 row per loop');
        shape(svg,'text',{x:650,y:202,'text-anchor':'middle',fill:'#475569','font-size':11},'Fast index lookup repeated 4,980 times');
        shape(svg,'line',{x1:230,y1:140,x2:380,y2:105,stroke:'#dc2626','stroke-width':2});
        shape(svg,'line',{x1:650,y1:140,x2:520,y2:105,stroke:'#64748b','stroke-width':2});
        status.textContent='Unindexed plan: Sequential scan takes 382ms and discards 995,020 rows by filter! Estimator guessed 10 rows vs actual 4,980. Lowest divergent node reveals the fix.';
      } else {
        text(svg,40,30,'Indexed Plan Tree: Bitmap Index Scan eliminates table scan.');
        shape(svg,'rect',{x:300,y:60,width:300,height:60,rx:8,fill:'#bbf7d0',stroke:'#16a34a','stroke-width':2});
        shape(svg,'text',{x:450,y:85,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'Index Scan on orders_idx (2.1 ms)');
        shape(svg,'text',{x:450,y:105,'text-anchor':'middle',fill:'#16a34a','font-size':11},'Reads exactly 4,980 rows directly. 0 rows filtered!');
        shape(svg,'rect',{x:40,y:160,width:820,height:60,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
        shape(svg,'text',{x:60,y:195,fill:'#172033','font-weight':'bold','font-size':13},'Performance: Total runtime drops from 412 ms to 3.2 ms (128× faster!). Zero full-table disk reads.');
        status.textContent='Indexed plan: Index directly seeks pending orders. Total query time is 3.2ms. Estimator and actual rows match.';
      }
    }
    planSel.onchange=draw;
    draw();
  }

  // PERF 4: N+1 Queries vs JOIN Fetch
  const perfNPlusOne=mount('Two sequence diagrams. Left: lazy loading. The application sends SELECT orders','Compare N+1 queries vs JOIN fetch round trips','<label>Query pattern <select data-pattern><option>N+1 Lazy Loading: 1 initial SELECT + 50 child SELECTs (51 round trips)</option><option>JOIN FETCH: 1 single SQL query with join (1 round trip)</option><option>Batch fetch: 1 initial SELECT + 1 WHERE id IN (...) (2 round trips)</option></select></label>');
  if(perfNPlusOne){
    const {root,svg,status}=perfNPlusOne;
    const patSel=root.querySelector('[data-pattern]');
    function draw(){
      svg.replaceChildren();
      const p=patSel.selectedIndex;
      if(p===0){
        text(svg,40,35,'N+1 Lazy Loading: 51 separate database network round trips!');
        shape(svg,'rect',{x:40,y:55,width:380,height:32,rx:4,fill:'#fed7aa',stroke:'#ea580c'});
        shape(svg,'text',{x:55,y:76,fill:'#172033','font-size':12},'1. SELECT * FROM orders LIMIT 50 (1 ms)');
        for(let i=0;i<5;i++){
          const y=95+i*28;
          shape(svg,'rect',{x:40,y,width:380,height:24,rx:4,fill:'#fecaca',stroke:'#dc2626'});
          shape(svg,'text',{x:55,y:112,fill:'#dc2626','font-size':11},`2.${i+1} SELECT * FROM items WHERE order_id = ${i+1}`);
        }
        text(svg,60,250,'... 45 more individual queries executed sequentially ...');
        shape(svg,'rect',{x:470,y:55,width:390,height:180,rx:8,fill:'#f8fafc',stroke:'#64748b'});
        shape(svg,'text',{x:490,y:85,fill:'#172033','font-weight':'bold','font-size':13},'Network Round Trip Arithmetic:');
        shape(svg,'text',{x:490,y:115,fill:'#dc2626','font-size':12},'• 1 initial query + 50 item queries = 51 round trips');
        shape(svg,'text',{x:490,y:140,fill:'#475569','font-size':12},'• At 1 ms ping time per round trip = 51 ms latency');
        shape(svg,'text',{x:490,y:165,fill:'#475569','font-size':12},'• High connection pool acquisition churn');
        shape(svg,'text',{x:490,y:195,fill:'#dc2626','font-weight':'bold','font-size':12},'Classic ORM trap: accessing lazy collection in loop.');
        status.textContent='N+1 Problem: 50 orders trigger 51 network round trips! 51ms wasted in connection ping-pong before any data processing.';
      } else if(p===1){
        text(svg,40,35,'JOIN FETCH: 1 single database round trip returns orders and items together!');
        shape(svg,'rect',{x:40,y:60,width:820,height:55,rx:6,fill:'#bbf7d0',stroke:'#16a34a','stroke-width':2});
        shape(svg,'text',{x:60,y:94,fill:'#172033','font-weight':'bold','font-size':13},'SELECT o.*, i.* FROM orders o JOIN order_items i ON o.id = i.order_id LIMIT 50;');
        shape(svg,'rect',{x:40,y:135,width:820,height:80,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
        shape(svg,'text',{x:60,y:165,fill:'#172033','font-weight':'bold','font-size':13},'Benefits of JOIN FETCH:');
        shape(svg,'text',{x:60,y:192,fill:'#16a34a','font-size':12},'• Exactly 1 round trip (1.2 ms total). 42× faster than N+1 queries!');
        status.textContent='JOIN FETCH: Single SQL query joins parent and child tables. 1 network round trip replaces 51 queries.';
      } else {
        text(svg,40,35,'Batch Fetch (@BatchSize / Hibernate in_clause): 2 round trips!');
        shape(svg,'rect',{x:40,y:60,width:820,height:38,rx:4,fill:'#fed7aa',stroke:'#ea580c'});
        shape(svg,'text',{x:55,y:84,fill:'#172033','font-size':12},'1. SELECT * FROM orders LIMIT 50;');
        shape(svg,'rect',{x:40,y:105,width:820,height:38,rx:4,fill:'#bbf7d0',stroke:'#16a34a'});
        shape(svg,'text',{x:55,y:129,fill:'#172033','font-size':12},'2. SELECT * FROM order_items WHERE order_id IN (1, 2, ..., 50);');
        shape(svg,'rect',{x:40,y:160,width:820,height:60,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
        shape(svg,'text',{x:60,y:195,fill:'#172033','font-size':12},'Batch fetch reduces 51 queries down to 2 without Cartesian product duplicate rows on multiple children.');
        status.textContent='Batch fetch: Executes 1 parent query and 1 child IN query. 2 round trips solve N+1 without massive cartesian joins.';
      }
    }
    patSel.onchange=draw;
    draw();
  }

  // PERF 5: Row Lock Contention & Long Transactions
  const perfLock=mount('Trace waterfall of one slow request, 2,380 milliseconds in total.','Diagnose transaction row lock contention and lock holding anti-patterns','<label>Transaction design <select data-lock><option>Flawed: External HTTP call inside transaction holding row lock</option><option>Fixed: Move HTTP call outside transaction boundary</option></select></label><button data-step>Step</button><button data-reset>Reset</button>');
  if(perfLock){
    const {root,svg,status}=perfLock;
    const lockSel=root.querySelector('[data-lock]');
    const stepBtn=root.querySelector('[data-step]');
    const resetBtn=root.querySelector('[data-reset]');
    let step=0;
    const flawedSteps=[
      {t:'0–6 ms',state:'Auth',msg:'1. Auth filter verifies JWT (6 ms).'},
      {t:'6–2,146 ms',state:'LOCK WAIT',msg:'2. Transaction starts: UPDATE customers SET last_seen_at = now() WHERE id = 42. BLOCKED for 2,140 ms waiting for another request’s row lock!'},
      {t:'2,146–2,174 ms',state:'SELECT',msg:'3. Acquires row lock. Runs SELECT orders (28 ms) while holding row lock.'},
      {t:'2,174–2,342 ms',state:'LOCK HELD (HTTP CALL)',msg:'4. CRITICAL ANTI-PATTERN: Calls external Pricing Service HTTP POST (168 ms) WHILE STILL HOLDING CUSTOMER ROW LOCK! Stalls all other requests on customer 42.'},
      {t:'2,342–2,358 ms',state:'COMMIT',msg:'5. COMMIT releases customer row lock (16 ms).'},
      {t:'2,358–2,380 ms',state:'JSON Write',msg:'6. Serializes JSON and returns 200 OK (8 ms). Total time: 2,380 ms.'}
    ];
    const fixedSteps=[
      {t:'0–6 ms',state:'Auth',msg:'1. Auth filter verifies JWT (6 ms).'},
      {t:'6–174 ms',state:'External HTTP (No Lock)',msg:'2. FIX: Call Pricing Service HTTP POST FIRST outside any database transaction! Zero database locks held during network I/O.'},
      {t:'174–180 ms',state:'Quick Tx',msg:'3. Short database transaction: UPDATE last_seen_at and COMMIT in 6 ms flat.'},
      {t:'180–188 ms',state:'Done',msg:'4. Request finishes in 188 ms (vs 2,380 ms!). Zero lock contention for concurrent users.'}
    ];
    function draw(){
      svg.replaceChildren();
      const isFixed=lockSel.selectedIndex===1;
      const list=isFixed?fixedSteps:flawedSteps;
      const cur=list[Math.min(step,list.length-1)];
      const maxT=isFixed?200:2400;
      const toX=t=>40+(t/maxT)*780;
      shape(svg,'rect',{x:40,y:40,width:820,height:80,rx:8,fill:'#f8fafc',stroke:'#64748b'});
      if(!isFixed){
        shape(svg,'rect',{x:toX(6),y:50,width:toX(2140)-toX(0),height:60,rx:4,fill:'#fee2e2',stroke:'#ef4444'});
        shape(svg,'text',{x:toX(1070),y:85,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold','font-size':13},'Row Lock Wait: 2,140 ms (Blocked)');
        shape(svg,'rect',{x:toX(2146),y:50,width:toX(212)-toX(0),height:60,rx:4,fill:'#fed7aa',stroke:'#ea580c'});
        shape(svg,'text',{x:toX(2250),y:85,'text-anchor':'middle',fill:'#172033','font-size':11},'Holding Lock');
      } else {
        shape(svg,'rect',{x:toX(6),y:50,width:toX(168)-toX(0),height:60,rx:4,fill:'#bbf7d0',stroke:'#16a34a'});
        shape(svg,'text',{x:toX(90),y:85,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'External HTTP: 168 ms (No DB Lock)');
      }
      shape(svg,'rect',{x:40,y:140,width:820,height:80,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
      shape(svg,'text',{x:60,y:168,fill:'#172033','font-weight':'bold','font-size':13},`Phase: ${cur.state} (${cur.t})`);
      shape(svg,'text',{x:60,y:198,fill:'#334155','font-size':12},cur.msg);
      status.textContent=cur.msg;
      stepBtn.disabled=step>=list.length-1;
    }
    stepBtn.onclick=()=>{step++;draw();};
    resetBtn.onclick=()=>{step=0;draw();};
    lockSel.onchange=()=>{step=0;draw();};
    draw();
  }
  const wip=mount('Two Kanban boards with','Explore work in progress and lead time','<label>Work in progress (stories) <input data-wip type="range" min="1" max="20" value="10"></label><label>Throughput (stories/day) <input data-rate type="range" min="0.1" max="2" step="0.1" value="0.9"></label>');
  if(wip){const {root,svg,status}=wip;function draw(){svg.replaceChildren();const n=+root.querySelector('[data-wip]').value,rate=+root.querySelector('[data-rate]').value;for(let i=0;i<n;i++){const x=20+(i%10)*85,y=60+Math.floor(i/10)*75;shape(svg,'rect',{x,y,width:70,height:55,rx:6,fill:'#bfdbfe',stroke:'#64748b'});shape(svg,'text',{x:x+10,y:y+33,fill:'#172033'},`S${i+1}`);}text(svg,20,235,`Average lead time = WIP / throughput = ${n} / ${rate.toFixed(1)}`);text(svg,20,275,`≈ ${(n/rate).toFixed(2)} days`);status.textContent='Little’s Law relates long-run averages in a stable system with consistent boundaries. Holding throughput fixed, less WIP means less time in the system. A WIP limit alone does not guarantee unchanged throughput; too little parallel work can starve the team.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const canary=mount('Canary decision flow.','Run a canary rollout gate','<label>Canary error rate (%) <input data-error type="range" min="0" max="5" step="0.1" value="1"></label><button data-observe>Observe 100 requests</button><button data-reset>Reset rollout</button>');
  if(canary){const {root,svg,status}=canary;const slices=[5,25,50,100];let stage=0,samples=0,aborted=false,complete=false;function draw(message){svg.replaceChildren();slices.forEach((slice,i)=>{const x=20+i*220;shape(svg,'rect',{x,y:80,width:195,height:75,rx:8,fill:i===stage?(aborted?'#fecaca':'#bfdbfe'):i<stage?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+20,y:125,fill:'#172033'},`${slice}% traffic`);});text(svg,20,35,'Baseline errors: 1%; abort above 1.5%; minimum 300 samples per stage');text(svg,20,220,`Stage samples: ${samples}; ${aborted?'rolled back to baseline':complete?'rollout complete':'observing canary'}`);status.textContent=message+' Illustrative fixed-rate gate, not a statistical significance test. Production gates also need uncertainty, latency, saturation and business signals.';root.querySelector('[data-observe]').disabled=aborted||complete;}root.querySelector('[data-observe]').onclick=()=>{samples+=100;const rate=+root.querySelector('input').value;if(rate>1.5){aborted=true;draw(`Abort: ${rate.toFixed(1)}% exceeds 1.5%. Restore baseline traffic.`);}else if(samples<300)draw('Within error threshold, but too few samples. Keep observing.');else if(stage===3){complete=true;draw('Final stage passes its sample gate. Rollout complete.');}else{stage++;samples=0;draw('Gate passes. Promote to the next traffic slice and collect a new sample.');}};root.querySelector('[data-reset]').onclick=()=>{stage=samples=0;aborted=complete=false;draw('Start at 5% traffic.');};root.querySelector('input').oninput=()=>draw('New rate will be evaluated on the next observed batch.');draw('Start at 5% traffic.');}
  const cone=mount('The cone of uncertainty:','Narrow an estimate through decisions','<label>Milestone <select><option>Initial concept</option><option>Approved definition</option><option>Requirements complete</option><option>UI design complete</option><option>Detailed design complete</option><option>Software complete</option></select></label><label>Reference estimate (days) <input type="range" min="5" max="100" step="5" value="20"></label>');
  if(cone){const {root,svg,status}=cone;const ranges=[[.25,4],[.5,2],[2/3,1.5],[.8,1.25],[.9,1.1],[1,1]];function draw(){svg.replaceChildren();const index=root.querySelector('select').selectedIndex,days=+root.querySelector('input').value;const x=v=>70+v/4*750;for(let i=0;i<6;i++){const [low,high]=ranges[i],y=35+i*43;shape(svg,'line',{x1:x(low),y1:y,x2:x(high),y2:y,stroke:i===index?'#2563eb':'#cbd5e1','stroke-width':i===index?12:5});shape(svg,'circle',{cx:x(1),cy:y,r:5,fill:'#64748b'});}const [low,high]=ranges[index];text(svg,20,310,`Illustrative range: ${(low*days).toFixed(1)}–${(high*days).toFixed(1)} days`);status.textContent=`${root.querySelector('select').value}: ${low.toFixed(2)}×–${high.toFixed(2)}× the reference estimate. These are the chapter’s schematic ranges, not calibrated confidence intervals. Uncertainty shrinks when evidence and decisions remove unknowns, not merely because time passes.`;}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const outbox=mount('Top: dual write.','Crash between a database write and event publication','<label>Design <select><option>Direct dual write</option><option>Transactional outbox</option></select></label><button data-commit>Commit order</button><button data-publish>Publish event</button><button data-crash>Crash / restart</button><button data-ack>Mark sent</button><button data-reset>Reset</button>');
  if(outbox){const {root,svg,status}=outbox;let order=false,pending=false,volatileIntent=false,deliveries=0,effects=0,seen=false;function draw(message){svg.replaceChildren();const labels=[`Order: ${order?'committed':'absent'}`,`Outbox: ${pending?'pending':'empty'}`,`Deliveries: ${deliveries}`,`Effects: ${effects}`];labels.forEach((label,i)=>{const x=20+(i%2)*440,y=70+Math.floor(i/2)*100;shape(svg,'rect',{x,y,width:410,height:70,rx:8,fill:'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+15,y:y+40,fill:'#172033'},label);});status.textContent=message;const box=root.querySelector('select').selectedIndex===1;root.querySelector('[data-commit]').disabled=order;root.querySelector('[data-publish]').disabled=!(box?pending:volatileIntent);root.querySelector('[data-ack]').disabled=!box||!pending||deliveries===0;}root.querySelector('[data-commit]').onclick=()=>{order=true;volatileIntent=true;pending=root.querySelector('select').selectedIndex===1;draw(pending?'Order and outbox row commit atomically. The relay can recover publication after a crash.':'Order committed. Publication intent exists only in this process in the naive dual-write design.');};root.querySelector('[data-publish]').onclick=()=>{deliveries++;if(!seen){effects++;seen=true;}volatileIntent=false;draw('Event delivered with stable event ID. Consumer deduplicates repeated deliveries. The relay has not yet marked the outbox row sent.');};root.querySelector('[data-crash]').onclick=()=>{volatileIntent=false;draw(pending?'Restart: durable outbox is still pending. Publishing again may duplicate delivery; consumer deduplication prevents another effect.':order&&deliveries===0?'Restart: order exists but no durable publication intent. The event is lost in this naive dual-write flow.':'Restart: committed data and consumer deduplication state survive.');};root.querySelector('[data-ack]').onclick=()=>{pending=false;draw('Relay marks sent after confirmed publication. Outbox entry no longer needs delivery.');};function reset(){order=pending=volatileIntent=seen=false;deliveries=effects=0;draw('Commit, then crash before publishing. Compare the two designs. This models durable deduplication coupled to the consumer effect.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const feedback=mount('Feedback loops ordered by','Match a mistake to its earliest useful feedback loop','<label>Mistake <select><option>Syntax error</option><option>Wrong pure-function result</option><option>Service contract mismatch</option><option>Misunderstood customer workflow</option></select></label><label>Check at <select data-loop><option>Compiler</option><option>Unit test</option><option>CI contract test</option><option>Customer demo</option></select></label>');
  if(feedback){const {root,svg,status}=feedback;const names=['Compiler','Unit test','CI contract test','Customer demo'],times=['seconds','about a minute','minutes','days or weeks'];function draw(){svg.replaceChildren();const selects=root.querySelectorAll('select'),mistake=selects[0].selectedIndex,chosen=selects[1].selectedIndex;names.forEach((name,i)=>{const x=20+i*220;shape(svg,'rect',{x,y:85,width:200,height:80,rx:8,fill:i===chosen?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+10,y:115,fill:'#172033'},name);shape(svg,'text',{x:x+10,y:145,fill:'#172033'},times[i]);});text(svg,20,35,'Move checks earlier when they can answer the actual question.');status.textContent=chosen===mistake?'Good match for this simplified example: the check targets the failure mechanism without waiting for a later loop.':chosen<mistake?'This check alone cannot resolve the stated mistake. Faster feedback is useful only when the check observes the relevant behavior.':'The mistake may surface here, but a more targeted earlier check could catch it sooner. Later feedback remains useful for other questions.';status.textContent+=' These mappings and timings are illustrative; a workflow hypothesis may also be tested early with a prototype.';}root.querySelectorAll('select').forEach(e=>e.onchange=draw);draw();}
  const timeouts=mount('Two timeout configurations','Fit retries inside an end-to-end deadline','<label>Per-attempt timeout (seconds) <input data-attempt type="range" min="1" max="6" value="2"></label><label>Attempts <input data-count type="range" min="1" max="4" value="2"></label><label>Backoff (seconds) <input data-backoff type="range" min="0" max="2" step="0.5" value="0.5"></label>');
  if(timeouts){const {root,svg,status}=timeouts;function draw(){svg.replaceChildren();const t=+root.querySelector('[data-attempt]').value,n=+root.querySelector('[data-count]').value,b=+root.querySelector('[data-backoff]').value,total=n*t+(n-1)*b;const scale=22;[['Client deadline',10,50],['Function deadline',9,100],['Handler budget',8,150]].forEach(([name,seconds,y])=>{text(svg,10,y+20,name);shape(svg,'rect',{x:190,y,width:seconds*scale,height:30,fill:'#e2e8f0',stroke:'#64748b'});text(svg,200+seconds*scale,y+20,`${seconds}s`);});for(let i=0;i<n;i++)shape(svg,'rect',{x:190+i*(t+b)*scale,y:215,width:t*scale,height:35,fill:total<8?'#bbf7d0':'#fecaca',stroke:'#64748b'});shape(svg,'line',{x1:190+8*scale,y1:195,x2:190+8*scale,y2:265,stroke:'#dc2626','stroke-width':3});text(svg,20,300,`Worst-case attempts + backoff: ${total}s; handler budget: 8s`);status.textContent=total<8?`Fits with ${8-total}s for overhead. Propagate the remaining deadline and stop retrying when it cannot cover another attempt.`:total===8?'No overhead margin remains. Serialization, scheduling and cleanup can push this plan past the deadline.':'Retry plan exceeds the handler deadline. Bound each call by remaining time; do not allow downstream work to outlive its caller. This assumes serial attempts and fixed backoff.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const saga=mount("Top: a saga's forward steps",'Recover a saga in reverse order','<label>Scenario <select><option>Courier booking fails</option><option>Payment fails</option><option>All steps succeed</option><option>Refund temporarily fails</option></select></label><button data-next>Next event</button><button data-reset>Reset</button>');
  if(saga){const {root,svg,status}=saga;let step=0;function events(){const mode=root.querySelector('select').selectedIndex;const list=[['available','uncharged','unbooked','Start with no effects.'],['reserved','uncharged','unbooked','Stock reserved.']];if(mode===1)return [...list,['reserved','failed','unbooked','Payment fails; only stock needs compensation.'],['released','failed','unbooked','Release stock. Saga compensated.']];list.push(['reserved','charged','unbooked','Payment charged.']);if(mode===2)return [...list,['reserved','charged','booked','Courier booked. Saga succeeds.']];list.push(['reserved','charged','failed','Courier fails. Compensate completed steps in reverse order.']);if(mode===3)list.push(['reserved','refund pending','failed','Refund failed transiently. Persist recovery state; retry the refund before claiming compensation complete.']);return [...list,['reserved','refunded','failed','Refund succeeded. Now release stock.'],['released','refunded','failed','Stock released. Saga compensated; compensation is a business action, not an atomic rollback.']];}function draw(){svg.replaceChildren();const states=events(),s=states[step];['Stock','Payment','Courier'].forEach((name,i)=>{const x=20+i*290;shape(svg,'rect',{x,y:80,width:260,height:100,rx:8,fill:'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+15,y:115,fill:'#172033'},name);shape(svg,'text',{x:x+15,y:155,fill:'#172033'},s[i]);});status.textContent=s[3];root.querySelector('[data-next]').disabled=step===states.length-1;}root.querySelector('[data-next]').onclick=()=>{step++;draw();};function reset(){step=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const uncertain=mount('Sequence diagram. The client sends a charge','Separate a timeout from the actual outcome','<label>Network event <select><option>Request lost</option><option>Reply lost after charge</option><option>Server slow beyond timeout</option></select></label><button data-timeout>Reach client timeout</button><button data-reveal>Reveal server outcome</button><button data-reset>Reset</button>');
  if(uncertain){const {root,svg,status}=uncertain;let timed=false,revealed=false;function draw(){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex;text(svg,20,60,`Client: ${timed?'timeout at 2 seconds':'waiting for response'}`);text(svg,20,130,`Server: ${revealed?['request never arrived; no charge','charge succeeded; reply was lost','request is still pending at timeout'][mode]:'outcome unknown to the client'}`);text(svg,20,220,'No response is an observation, not proof that nothing happened.');root.querySelector('[data-timeout]').disabled=timed;root.querySelector('[data-reveal]').disabled=!timed||revealed;status.textContent=revealed?'Use an operation ID and a status query or idempotent retry to resolve uncertainty. Blindly retrying a charge can duplicate its effect.':timed?'All three scenarios look identical to this client: no response by its deadline.':'Choose a scenario, then let the deadline expire.';}root.querySelector('[data-timeout]').onclick=()=>{timed=true;draw();};root.querySelector('[data-reveal]').onclick=()=>{revealed=true;draw();};function reset(){timed=revealed=false;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const fencing=mount('Timeline with four lanes:','Reject a stale writer with a fencing token','<label><input type="checkbox" checked> Storage enforces fencing tokens</label><button data-next>Next event</button><button data-reset>Reset</button>');
  if(fencing){const {root,svg,status}=fencing;let step=0;function draw(){svg.replaceChildren();const enforced=root.querySelector('input').checked,events=['Client 1 acquires lease with token 34.','Client 1 pauses. Lease expires at 10 seconds.','Client 2 acquires token 35 and writes new data.','Client 1 wakes at 15 seconds and submits its stale write with token 34.'];const value=step<2?'original':step===3&&!enforced?'stale client-1 data':'new client-2 data';text(svg,20,55,`Event ${step+1}/4: ${['Lease 34','Lease expires','Write with 35','Late write with 34'][step]}`);text(svg,20,125,`Stored value: ${value}`);text(svg,20,180,`Highest accepted token: ${step>=2?'35':'none'}`);text(svg,20,250,enforced?'Check: incoming token must not be older than accepted token.':'No token enforcement: the expired client can still write.');status.textContent=events[step]+(step===3?(enforced?' Storage rejects 34 < 35, preserving the newer data.':' Storage accepts the stale write: the lease alone did not protect the resource.'):'');root.querySelector('[data-next]').disabled=step===3;}root.querySelector('[data-next]').onclick=()=>{step++;draw();};function reset(){step=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('input').onchange=reset;draw();}
  const raft=mount('Raft logs on five servers.','Replicate a current-term Raft entry','<label>Entry term <select><option>Current leader term 3</option><option>Older term 2</option></select></label><label><input data-server="2" type="checkbox" checked> S2 acknowledges</label><label><input data-server="3" type="checkbox" checked> S3 acknowledges</label><label><input data-server="4" type="checkbox"> S4 acknowledges</label><label><input data-server="5" type="checkbox"> S5 acknowledges</label>');
  if(raft){const {root,svg,status}=raft;function draw(){svg.replaceChildren();const acks=[true,...[...root.querySelectorAll('input')].map(e=>e.checked)],term=root.querySelector('select').selectedIndex===0?3:2,total=acks.filter(Boolean).length;acks.forEach((ack,i)=>{text(svg,15,45+i*48,`S${i+1}`);for(let j=0;j<6;j++){shape(svg,'rect',{x:80+j*100,y:20+i*48,width:90,height:36,rx:4,fill:j===5?(ack?'#bbf7d0':'#e2e8f0'):'#bfdbfe',stroke:'#64748b'});shape(svg,'text',{x:112+j*100,y:44+i*48,fill:'#172033'},j===5?(ack?term:'—'):j<2?1:2);}});text(svg,20,300,`Entry 6 copies: ${total}/5; majority requires 3`);status.textContent=total<3?'No majority: this entry cannot be committed by counting replicas yet.':term===3?'A majority has replicated this current-term entry. Under Raft’s matching-log assumptions, the leader may advance commitIndex to 6.':'A majority stores this older-term entry, but Raft does not advance commitIndex by counting replicas for it alone. Commit a current-term entry first, which also commits its preceding log prefix.';status.textContent+=' This is a replication snapshot, not a full election or network simulator.';}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const reliability=mount('Series: a request through auth','Compare series and parallel availability','<label>Component availability (%) <input data-p type="range" min="90" max="99.99" step="0.01" value="99"></label><label>Components <input data-n type="range" min="1" max="5" value="3"></label><label><input data-shared type="checkbox"> Failures perfectly correlated</label>');
  if(reliability){const {root,svg,status}=reliability;function draw(){svg.replaceChildren();const p=+root.querySelector('[data-p]').value/100,n=+root.querySelector('[data-n]').value,shared=root.querySelector('[data-shared]').checked,series=shared?p:p**n,parallel=shared?p:1-(1-p)**n;for(let i=0;i<n;i++){const x=40+i*160;shape(svg,'rect',{x,y:50,width:130,height:55,rx:6,fill:'#bfdbfe',stroke:'#64748b'});shape(svg,'text',{x:x+10,y:85,fill:'#172033'},`${(p*100).toFixed(2)}%`);}text(svg,20,155,`Series (all required): ${(series*100).toFixed(6)}%`);text(svg,20,205,`Parallel (one enough): ${(parallel*100).toFixed(6)}%`);status.textContent=shared?'All components fail together: redundancy gives no availability improvement in this extreme model.':'Independent failures: series availability is p^n; parallel availability is 1−(1−p)^n. Shared power, software and dependencies can invalidate independence. Both models omit routing and recovery failures.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const choices=mount('Bar chart of the share of servers by load','Compare one random choice with two choices','<label>Requests per server <input type="range" min="1" max="10" value="1"></label><button data-rerun>New reproducible trial</button>');
  if(choices){const {root,svg,status}=choices;let trial=1;function draw(){svg.replaceChildren();const servers=200,requests=servers*+root.querySelector('input').value,one=Array(servers).fill(0),two=Array(servers).fill(0);let seed=12345+trial;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<requests;i++){const a=Math.floor(random()*servers),b=Math.floor(random()*servers);one[a]++;two[two[a]<=two[b]?a:b]++;}const max=Math.max(...one,...two);for(let load=0;load<=max;load++){const a=one.filter(v=>v===load).length,b=two.filter(v=>v===load).length,x=35+load*800/(max+1),width=800/(max+1)/3;shape(svg,'rect',{x,y:235-a/servers*180,width,height:a/servers*180,fill:'#93c5fd','data-strategy':'one','data-count':a,'data-load':load});shape(svg,'rect',{x:x+width,y:235-b/servers*180,width,height:b/servers*180,fill:'#fdba74','data-strategy':'two','data-count':b,'data-load':load});text(svg,x,260,load);}text(svg,20,30,'Server-count histogram · Blue: one choice · Orange: less loaded of two');status.textContent=`Trial ${trial}: ${requests} requests, ${servers} servers. Maximum load: one=${Math.max(...one)}, two=${Math.max(...two)}. Each request compares two uniformly sampled servers using current load, then goes to the less loaded. These are finite simulated outcomes, not a guarantee for every sample; stale load information changes the model.`;}root.querySelector('input').oninput=draw;root.querySelector('button').onclick=()=>{trial++;draw();};draw();}
  const conditional=mount('Left: 100 people with regions for cough','Condition by changing the denominator','<label>Cough-and-flu overlap <input type="range" min="0" max="20" value="15"></label><label><input type="checkbox"> Keep only people with flu</label>');
  if(conditional){const {root,svg,status}=conditional;function draw(){svg.replaceChildren();const overlap=+root.querySelector('input[type=range]').value,given=root.querySelector('input[type=checkbox]').checked;for(let i=0;i<100;i++){const flu=i<25,cough=flu?i<overlap:i<25+20-overlap;shape(svg,'circle',{cx:30+(i%20)*42,cy:55+Math.floor(i/20)*37,r:11,fill:cough?'#fdba74':'#cbd5e1',stroke:flu?'#2563eb':'#94a3b8','stroke-width':flu?3:1,opacity:given && !flu ? .12 : 1});}text(svg,20,255,`Cough: 20; flu: 25; both: ${overlap}; denominator: ${given?25:100}`);status.textContent=given?`P(cough | flu) = ${overlap}/25 = ${(overlap/25*100).toFixed(0)}%. Blue outlines mark the conditioning group; orange marks cough.`:`P(cough) = 20/100 = 20%. P(flu | cough) = ${overlap}/20 = ${(overlap/20*100).toFixed(0)}%. Switching the condition changes the denominator.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const decorators=mount('A decorator chain.','Trace calls through cache and retry decorators','<label>Scenario <select><option>Cache miss, remote succeeds</option><option>Cache hit</option><option>Cache miss, first remote attempt fails</option></select></label><button data-next>Next call or return</button><button data-reset>Reset</button>');
  if(decorators){const {root,svg,status}=decorators;let index=0;function events(){const mode=root.querySelector('select').selectedIndex;if(mode===1)return [['Caller → Cache','Caller invokes rate().'],['Cache hit','Cache returns a stored result; retry and remote layers are never invoked.'],['Cache → Caller','Caller receives the cached result.']];return [['Caller → Cache','Caller invokes rate().'],['Cache → Retry','Cache miss delegates to its wrapped object.'],['Retry → Remote','Retry decorator makes attempt 1.'],...(mode===2?[['Remote → Retry: failure','Transient failure: the retry decorator makes one bounded retry.'],['Retry → Remote: attempt 2','Second attempt succeeds. Retry safety and deadlines must be checked.']]:[]),['Remote → Retry: result','Remote returns a successful result.'],['Retry → Cache: result','Retry returns through the same decorator chain.'],['Cache → Caller: result','Cache stores the result and returns it to the caller.']];}function draw(){svg.replaceChildren();const list=events();text(svg,20,45,'Caller → Caching → Retrying → Remote API');text(svg,20,120,list[index][0]);text(svg,20,205,`Trace event ${index+1}/${list.length}`);status.textContent=list[index][1];root.querySelector('[data-next]').disabled=index===list.length-1;}root.querySelector('[data-next]').onclick=()=>{index++;draw();};function reset(){index=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const middleware=mount('A middleware chain.','Short-circuit a middleware request','<label><input data-auth type="checkbox" checked> Valid authorization</label><label><input data-valid type="checkbox" checked> Valid payment body</label><button data-next>Next stage</button><button data-reset>Reset</button>');
  if(middleware){const {root,svg,status}=middleware;let index=0;function stages(){const auth=root.querySelector('[data-auth]').checked,valid=root.querySelector('[data-valid]').checked;return [['Timing enters','Start measuring request duration.'],['Auth checks',auth?'Authorization passes; call next().':'Missing or invalid token: return 401 without calling validation or endpoint.'],...(auth?[['Validation checks',valid?'Body is valid; call next().':'Body invalid: return 400 without calling endpoint.'],...(valid?[['create_payment','Endpoint runs; return 201 through validation and auth.']]:[])]:[]),['Timing returns',`Response ${!auth?401:!valid?400:201} returns through the outer timing layer, which records duration.`]];}function draw(){svg.replaceChildren();const list=stages();text(svg,20,45,'Timing → Auth → Validate → Endpoint');text(svg,20,115,list[index][0]);text(svg,20,205,`Stage ${index+1}/${list.length}`);status.textContent=list[index][1];root.querySelector('[data-next]').disabled=index===list.length-1;}root.querySelector('[data-next]').onclick=()=>{index++;draw();};function reset(){index=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelectorAll('input').forEach(e=>e.oninput=reset);draw();}
  const strategyState=mount('Strategy versus State.','Compare caller-selected strategy and event-driven state','<label>Ranking strategy <select><option>Cheapest first</option><option>Freshest first</option></select></label><button data-pay>Pay order</button><button data-ship>Ship order</button><button data-reset>Reset</button>');
  if(strategyState){const {root,svg,status}=strategyState;let state='CREATED';function draw(message){svg.replaceChildren();const cheap=root.querySelector('select').selectedIndex===0;const items=[{id:'A',price:10,age:3},{id:'B',price:30,age:1},{id:'C',price:20,age:2}].sort((a,b)=>cheap?a.price-b.price:a.age-b.age);text(svg,20,45,`Ranking: ${items.map(i=>i.id).join(' → ')}`);text(svg,20,95,'Items: A price 10, age 3; B price 30, age 1; C price 20, age 2');text(svg,20,170,`Order state: ${state}`);status.textContent=(message?message+' ':'')+'The caller selects a ranking algorithm without moving an order state. Order events are interpreted by the current state and may cause transitions.';}root.querySelector('select').onchange=()=>draw('Ranking algorithm changed.');root.querySelector('[data-pay]').onclick=()=>{if(state==='CREATED'){state='PAID';draw('Pay accepted.');}else draw('Pay rejected in '+state+'.');};root.querySelector('[data-ship]').onclick=()=>{if(state==='PAID'){state='SHIPPED';draw('Ship accepted.');}else draw('Ship rejected in '+state+'.');};root.querySelector('[data-reset]').onclick=()=>{state='CREATED';draw('Order reset.');};draw();}
  const migration=mount('Expand-contract in five steps:','Step through an expand-contract migration','<button data-next>Next migration step</button><button data-old>Try previous app version</button><button data-reset>Reset</button>');
  if(migration){const {root,svg,status}=migration;let stage=0;const labels=['Original schema','Add new column','Dual write','Backfill','Switch reads','Drop old column'];function draw(message){svg.replaceChildren();text(svg,20,40,`Step ${stage}: ${labels[stage]}`);text(svg,20,100,`Old column: ${stage<5?'present':'dropped'}`);text(svg,20,150,`New column: ${stage===0?'absent':stage<3?'partly populated':'backfilled'}`);text(svg,20,200,`Reads: ${stage<4?'old column':'new column'}`);status.textContent=message||['Start with the existing app and schema.','Add a compatible nullable column without removing the old one.','Deploy dual writes so future changes populate both representations.','Backfill old rows and reconcile concurrent updates before switching.','Read the new representation while keeping old writes compatible for rollback.','Contract only after old app versions and rollback requirements have expired.'][stage];root.querySelector('[data-next]').disabled=stage===5;}root.querySelector('[data-next]').onclick=()=>{stage++;draw();};root.querySelector('[data-old]').onclick=()=>draw(stage===5?'Old app fails: its required column was dropped. Redeploying alone cannot restore lost data; recovery needs a separate plan.':'The old-column contract is still present. The previous app can read it in this simplified model; verify schema and write compatibility in a real migration.');root.querySelector('[data-reset]').onclick=()=>{stage=0;draw();};draw();}
  const starsBars=mount('Stars and bars diagram:','Move dividers between identical objects','<label>Stars <input data-n type="range" min="0" max="12" value="7"></label><label>First divider after star <input data-first type="range" min="0" max="7" value="2"></label><label>Second divider after star <input data-second type="range" min="0" max="7" value="5"></label>');
  if(starsBars){const {root,svg,status}=starsBars;function draw(){svg.replaceChildren();const n=+root.querySelector('[data-n]').value;for(const e of root.querySelectorAll('[data-first],[data-second]')){e.max=n;if(+e.value>n)e.value=n;}const a=Math.min(+root.querySelector('[data-first]').value,+root.querySelector('[data-second]').value),b=Math.max(+root.querySelector('[data-first]').value,+root.querySelector('[data-second]').value),groups=[a,b-a,n-b];let tokens=[],color=0;for(let i=0;i<=n;i++){if(i===a){tokens.push(['|',color]);color++;}if(i===b){tokens.push(['|',color]);color++;}if(i<n)tokens.push(['★',color]);}tokens.forEach(([label,c],i)=>shape(svg,'text',{x:25+i*55,y:115,fill:label==='|'?'currentColor':['#2563eb','#c2410c','#15803d'][c],'font-size':30},label));text(svg,20,185,`Group sizes: ${groups.join(' + ')} = ${n}`);text(svg,20,245,`Nonnegative solutions x₁+x₂+x₃=${n}: C(${n+2},2) = ${(n+2)*(n+1)/2}`);status.textContent='Dividers may be adjacent or at the ends, allowing empty groups. Each divider placement corresponds to one ordered triple. The three bins are distinct; the stars are identical. Crossing slider positions are read in sorted order.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const latency=mount('Histogram of a right-skewed latency distribution:','Change tail spread while holding median latency fixed','<label>Log-space spread σ <input type="range" min="0.1" max="1" step="0.1" value="0.6"></label>');
  if(latency){const {root,svg,status}=latency;function draw(){svg.replaceChildren();const sigma=+root.querySelector('input').value,median=100,mean=100*Math.exp(sigma*sigma/2),p99=100*Math.exp(2.326347874*sigma),maxX=Math.max(500,p99*1.25),pdf=x=>Math.exp(-(Math.log(x/100)**2)/(2*sigma*sigma))/(x*sigma*Math.sqrt(2*Math.PI)),densities=Array.from({length:40},(_,i)=>pdf((i+.5)*maxX/40)),maxY=Math.max(...densities);densities.forEach((d,i)=>shape(svg,'rect',{x:45+i*20,y:225-d/maxY*150,width:18,height:d/maxY*150,fill:'#bfdbfe'}));for(const [value,color,label] of [[median,'#15803d','median'],[mean,'#c2410c','mean'],[p99,'#9333ea','p99']]){const x=45+value/maxX*800;shape(svg,'line',{x1:x,y1:60,x2:x,y2:230,stroke:color,'stroke-width':2});}text(svg,20,30,`Median ${median}ms · mean ${mean.toFixed(1)}ms · p99 ${p99.toFixed(1)}ms`);text(svg,45,265,'0 ms');text(svg,730,265,`${maxX.toFixed(0)} ms`);status.textContent='Analytic lognormal density: green median, orange mean, purple p99. Increasing spread keeps half of requests below 100ms while the mean and p99 rise. The model illustrates skew; it is not a fitted latency measurement. The horizontal scale adjusts to retain the p99 marker.';}root.querySelector('input').oninput=draw;draw();}
  const trapMap=mount('Map of thinking traps by SOLVED step.','Choose a check against a thinking trap','<label>Stage <select><option>State</option><option>Organise</option><option>Look</option><option>Venture</option><option>Examine</option><option>Deliver</option><option>After outcome</option></select></label>');
  if(trapMap){const {root,svg,status}=trapMap;const traps=['XY problem; proxy goals','WYSIATI; fixed representation','Availability; streetlight bias','Anchoring; sunk cost','Confirmation; premature closure','Curse of knowledge; groupthink','Hindsight; outcome bias'],checks=['Ask what outcome the proposed solution is meant to achieve.','List missing information and draw an alternative model.','Seek an extreme case and evidence outside the easiest source.','Write a competing approach and ignore irrecoverable past cost.','Specify a prediction that could disprove the favorite explanation.','Ask the reader to explain the decision in their own words; invite dissent.','Judge the decision using what was knowable at the time, then update from results.'];function draw(){svg.replaceChildren();const i=root.querySelector('select').selectedIndex;text(svg,20,65,`Stage: ${root.querySelector('select').value}`);text(svg,20,135,`Watch for: ${traps[i]}`);status.textContent=checks[i]+' This is a reflection prompt, not a diagnosis of another person.';}root.querySelector('select').onchange=draw;draw();}
  const falsify=mount('Two debugging loops. Left, the confirmation loop:','Compare confirming evidence with a discriminating test','<label>Action <select><option>Find another matching anecdote</option><option>Test a prediction that could fail</option></select></label><label>Controlled result <select data-result><option>Prediction fails</option><option>Prediction survives</option></select></label><button data-next>Use evidence</button><button data-reset>Reset</button>');
  if(falsify){const {root,svg,status}=falsify;let matching=0,tests=0,ruledOut=false;function draw(message){svg.replaceChildren();text(svg,20,55,'Hypothesis: the cache is the only cause of stale records.');text(svg,20,115,`Matching anecdotes: ${matching}; discriminating tests: ${tests}`);text(svg,20,185,`Hypothesis: ${ruledOut?'contradicted by a failed prediction':'still under consideration'}`);status.textContent=message;}root.querySelector('[data-next]').onclick=()=>{if(root.querySelector('select').selectedIndex===0){matching++;draw('Another matching anecdote can be consistent with several explanations. Ask what it rules out before increasing confidence.');}else{tests++;if(root.querySelector('[data-result]').selectedIndex===0){ruledOut=true;draw('The source database is stale too: the cache-only prediction failed. Revise the hypothesis; this is progress.');}else draw(ruledOut?'A later supporting result does not erase the earlier counterexample; explain the discrepancy.':'Prediction survives this controlled test. Support increased, but one successful prediction is not proof.');}};function reset(){matching=tests=0;ruledOut=false;draw('Prediction: direct database reads should be fresh while cache reads are stale.');}root.querySelector('[data-reset]').onclick=reset;draw('Compare actions by the alternatives they can eliminate.');}
  const bloomBits=mount('A 16-bit Bloom filter','Set and query the bits of a Bloom filter','<button data-add="cat">Add cat</button><button data-add="dog">Add dog</button><label>Query <select><option>fox</option><option>emu</option><option>cat</option><option>dog</option></select></label><button data-query>Query</button><button data-reset>Reset</button>');
  if(bloomBits){const {root,svg,status}=bloomBits,hashes={cat:[1,5,11],dog:[3,5,14],fox:[1,11,14],emu:[3,8,14]};let bits=Array(16).fill(0),added=new Set(),query=null;function draw(message){svg.replaceChildren();for(let i=0;i<16;i++){const x=20+i*54;shape(svg,'rect',{x,y:85,width:47,height:60,rx:4,fill:query&&hashes[query].includes(i)?'#fed7aa':bits[i]?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+18,y:120,fill:'#172033'},bits[i]);text(svg,x+12,175,i);}text(svg,20,35,`Inserted: ${[...added].join(', ')||'none'}; 16 bits; 3 supplied hash positions per word`);status.textContent=message;}root.querySelectorAll('[data-add]').forEach(button=>button.onclick=()=>{const word=button.dataset.add;added.add(word);hashes[word].forEach(i=>bits[i]=1);query=null;draw(`Added ${word}: set bits ${hashes[word].join(', ')}. Shared bits are not cleared.`);});root.querySelector('[data-query]').onclick=()=>{query=root.querySelector('select').value;const maybe=hashes[query].every(i=>bits[i]);draw(maybe?(added.has(query)?'All queried bits are set: possibly present (this word was inserted).':'All queried bits are set: false positive in this example; the word was not inserted.'):'At least one queried bit is zero: definitely absent under the insert-only model.');};root.querySelector('[data-reset]').onclick=()=>{bits=Array(16).fill(0);added=new Set();query=null;draw('Reset. Add cat and dog, then compare fox and emu.');};draw('Add cat and dog, then compare fox and emu. Hash positions are fixed teaching examples.');}
  const bplusRange=mount('A B+ tree. The root holds','Scan a B+ tree range through linked leaves','<label>Endpoint A <input data-low type="range" min="0" max="90" step="5" value="25"></label><label>Endpoint B <input data-high type="range" min="0" max="90" step="5" value="65"></label>');
  if(bplusRange){const {root,svg,status}=bplusRange,leaves=[[5,10],[20,30],[40,50],[60,70],[80,90]];function draw(){svg.replaceChildren();const a=+root.querySelector('[data-low]').value,b=+root.querySelector('[data-high]').value,lo=Math.min(a,b),hi=Math.max(a,b),start=lo<20?0:lo<40?1:lo<60?2:lo<80?3:4,visited=[],found=[];let stopped=false;for(let i=start;i<5&&!stopped;i++){visited.push(i);for(const key of leaves[i])if(key>hi){stopped=true;break;}else if(key>=lo)found.push(key);}text(svg,20,35,`Range [${lo}, ${hi}] · seek via root separator 40, then inner separators`);leaves.forEach((leaf,i)=>{const x=20+i*175;shape(svg,'rect',{x,y:85,width:150,height:75,rx:7,fill:visited.includes(i)?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+10,y:130,fill:'#172033'},`[${leaf.join(', ')}]`);if(i<4)text(svg,x+154,130,'→');});text(svg,20,215,`Result: ${found.join(', ')||'empty'}`);text(svg,20,265,`Leaves visited: ${visited.map(i=>i+1).join(' → ')}`);status.textContent='Seek the leaf that could contain the lower bound, then follow right leaf links. Stop at the first key above the upper bound. Internal separators guide navigation; leaf keys hold the records. Endpoint sliders are interpreted in sorted order.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const snowflake=mount('Snowflake 64-bit ID layout:','Pack and unpack a 64-bit identifier','<label>Timestamp offset (ms) <input data-ts type="number" min="0" max="2199023255551" value="1"></label><label>Machine <input data-machine type="number" min="0" max="1023" value="7"></label><label>Sequence <input data-seq type="number" min="0" max="4095" value="2"></label>');
  if(snowflake){const {root,svg,status}=snowflake;const output=document.createElement('pre');output.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';root.append(output);function draw(){const fields=[...root.querySelectorAll('input')];if(fields.some(e=>!/^\d+$/.test(e.value)||!e.checkValidity())){status.textContent='Enter whole numbers within the displayed field limits. No packed value is produced for invalid fields.';svg.replaceChildren();output.textContent='';return;}const [ts,machine,seq]=fields.map(e=>BigInt(e.value)),id=(ts<<22n)|(machine<<12n)|seq;svg.replaceChildren();text(svg,20,50,'1 sign bit | 41 timestamp bits | 10 machine bits | 12 sequence bits');text(svg,20,115,`Decimal ID: ${id}`);text(svg,20,180,`Unpacked: timestamp ${id>>22n}; machine ${(id>>12n)&1023n}; sequence ${id&4095n}`);output.textContent='Bits: '+id.toString(2).padStart(64,'0');status.textContent='BigInt preserves all bits. The timestamp is an offset from a chosen epoch. Uniqueness also requires unique machine IDs, bounded sequence allocation and a policy for clock rollback; field packing alone does not guarantee it.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const hllRegister=mount('HyperLogLog update.','Update one HyperLogLog register monotonically','<label>Remaining hash prefix <select><option>0001 (rank 4)</option><option>01 (rank 2)</option><option>000001 (rank 6)</option></select></label><button data-update>Apply hash</button><button data-reset>Reset</button>');
  if(hllRegister){const {root,svg,status}=hllRegister;let register=3;function draw(message){svg.replaceChildren();for(let i=0;i<16;i++){const x=20+i*54;shape(svg,'rect',{x,y:85,width:47,height:65,rx:5,fill:i===11?'#fed7aa':'#e2e8f0',stroke:'#64748b'});shape(svg,'text',{x:x+15,y:125,fill:'#172033'},i===11?register:0);text(svg,x+10,185,i);}text(svg,20,35,'Hash prefix 1011 selects register 11 in this 16-register teaching model');text(svg,20,255,`Register 11 = ${register}`);status.textContent=message+' Rank is leading-zero count plus one. Register updates use max, so duplicates and weaker ranks cannot lower it. A single register is not a cardinality estimate; HLL combines all registers with corrections.';}root.querySelector('[data-update]').onclick=()=>{const rank=[4,2,6][root.querySelector('select').selectedIndex],before=register;register=Math.max(register,rank);draw(`max(${before}, ${rank}) = ${register}.`);};root.querySelector('[data-reset]').onclick=()=>{register=3;draw('Reset register 11 to 3.');};draw('Choose a suffix and apply its rank.');}
  const writePaths=mount('Side-by-side write paths.','Write, flush and compact a tiny storage model','<label>Key <select><option>A</option><option>B</option><option>C</option></select></label><label>Value <input type="number" min="0" max="999" value="1"></label><button data-write>Write both models</button><button data-flush>Flush memtable</button><button data-compact>Compact runs</button><button data-reset>Reset</button>');
  if(writePaths){const {root,svg,status}=writePaths;const runOutput=document.createElement('pre');runOutput.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';root.append(runOutput);let wal=[],tree=new Map(),mem=new Map(),runs=[];const fmt=m=>[...m].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>k+'='+v).join(', ')||'empty';function draw(message){svg.replaceChildren();text(svg,20,40,`Each model’s WAL: ${wal.length} appended records`);text(svg,20,100,`B-tree leaf contents: ${fmt(tree)}`);text(svg,20,155,`LSM memtable: ${fmt(mem)}`);text(svg,20,210,`Immutable sorted runs: ${runs.length}`);runOutput.textContent=runs.map((r,i)=>'Run '+(i+1)+': '+fmt(r)).join('\n');text(svg,20,265,'Newest values across both models: '+fmt(tree));status.textContent=message+' This small model demonstrates data flow; it omits page splitting, real durability, tombstones and I/O costs.';root.querySelector('[data-flush]').disabled=!mem.size;root.querySelector('[data-compact]').disabled=runs.length<2;}root.querySelector('[data-write]').onclick=()=>{const input=root.querySelector('input');if(!input.checkValidity()||input.value===''){draw('Enter a whole value from 0 to 999.');return;}const key=root.querySelector('select').value,value=input.value;wal.push([key,value]);tree.set(key,value);mem.set(key,value);draw('Append each model’s WAL. B-tree updates a leaf; LSM updates its memtable. Rewriting a key replaces its in-memory value.');};root.querySelector('[data-flush]').onclick=()=>{runs.push(new Map(mem));mem.clear();draw('Flush sorted memtable to a new immutable run; previous runs remain.');};root.querySelector('[data-compact]').onclick=()=>{const merged=new Map();for(const run of runs)for(const [k,v] of run)merged.set(k,v);runs=[merged];draw('Merge older to newer runs; newest version wins. Memtable remains separate and newer than persisted runs.');};root.querySelector('[data-reset]').onclick=()=>{wal=[];tree=new Map();mem=new Map();runs=[];draw('Reset.');};draw('Write a key, flush, overwrite it, then flush and compact.');}
  const hashRing=mount('Two hash rings.','Add a node and inspect consistent-hash ownership','<label><input data-add type="checkbox"> Add node D with three virtual nodes</label><label>Key position <input data-key type="range" min="0" max="359" value="30"></label>');
  if(hashRing){const {root,svg,status}=hashRing;const base=[[10,'A'],[50,'B'],[90,'C'],[130,'A'],[170,'B'],[210,'C'],[250,'A'],[290,'B'],[330,'C']],extra=[[35,'D'],[155,'D'],[275,'D']];function owner(points,key){return (points.find(([angle])=>angle>=key)||points[0])[1];}function draw(){svg.replaceChildren();const added=root.querySelector('[data-add]').checked,key=+root.querySelector('[data-key]').value,points=[...base,...(added?extra:[])].sort((a,b)=>a[0]-b[0]),old=owner(base,key),current=owner(points,key),colors={A:'#2563eb',B:'#c2410c',C:'#15803d',D:'#9333ea'},xy=angle=>[215+120*Math.sin(angle*Math.PI/180),160-120*Math.cos(angle*Math.PI/180)];shape(svg,'circle',{cx:215,cy:160,r:120,fill:'none',stroke:'#94a3b8','stroke-width':3});points.forEach(([angle,name])=>{const [x,y]=xy(angle);shape(svg,'circle',{cx:x,cy:y,r:7,fill:colors[name]});shape(svg,'text',{x:x+10,y:y+5,fill:'currentColor'},name);});const [kx,ky]=xy(key);shape(svg,'line',{x1:215,y1:160,x2:kx,y2:ky,stroke:'#172033','stroke-width':2});text(svg,420,90,`Key angle: ${key}° clockwise from top`);text(svg,420,140,`Before: ${old}; now: ${current}`);let moved=0;for(let k=0;k<360;k++)if(owner(base,k)!==owner(points,k))moved++;text(svg,420,195,`Moved sample positions: ${moved}/360`);status.textContent='A key belongs to the first virtual-node point clockwise, wrapping at the end. New D points take only their preceding intervals; other ownership stays unchanged. Positions are illustrative, and uniform angles do not imply real keys are uniformly distributed.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const storeChooser=mount('Store chooser:','Walk from an access pattern to a storage family','<button data-yes>Yes</button><button data-no>No</button><button data-reset>Reset</button>');
  if(storeChooser){const {root,svg,status}=storeChooser;let question=0,result=null;const questions=['Known-key lookups at high/spiky rate with few query shapes?','Hot repeated reads whose data can be rebuilt if lost?','Free-text relevance, typo tolerance or facets?','Append-only measurements queried by time range?','Relationships followed many hops deep?','Large files, exports or payloads?','Very high partitioned write rate across regions?','Large scans and aggregates?'],answers=['Key-value / document','Cache in front','Search index','Time-series','Graph','Object storage + pointer','Wide-column','Columnar analytics'];function draw(){svg.replaceChildren();text(svg,20,45,'Begin with access shape, rate, latency and allowed staleness.');text(svg,20,115,result?'Candidate: '+result:`Question ${question+1}/8: ${questions[question]}`);status.textContent=result?'Treat this as a candidate family to evaluate, often alongside a relational source of truth. Check invariants, transactions, operations and cost against actual access patterns; one yes does not settle the whole architecture.':'Answer for the dominant access pattern. Different patterns can justify different projections of the same source data.';root.querySelector('[data-yes]').disabled=root.querySelector('[data-no]').disabled=!!result;}root.querySelector('[data-yes]').onclick=()=>{result=answers[question];draw();};root.querySelector('[data-no]').onclick=()=>{question++;if(question===8)result='Relational database';draw();};root.querySelector('[data-reset]').onclick=()=>{question=0;result=null;draw();};draw();}
  const columns=mount('The same four events stored two ways.','Select columns and inspect the work avoided','<label><input data-column="0" type="checkbox"> timestamp</label><label><input data-column="1" type="checkbox" checked> matchId</label><label><input data-column="2" type="checkbox"> player</label><label><input data-column="3" type="checkbox" checked> points</label>');
  if(columns){const {root,svg,status}=columns;const fields=['timestamp','matchId','player','points'],rows=[['01','SM101','A',2],['02','SM101','B',1],['03','SM101','A',3],['04','SM102','C',2]];function draw(){svg.replaceChildren();const selected=[...root.querySelectorAll('input')].map(e=>e.checked);for(let c=0;c<4;c++){const x=30+c*215;text(svg,x,35,fields[c]);for(let r=0;r<4;r++){shape(svg,'rect',{x,y:55+r*40,width:195,height:35,fill:selected[c]?'#bfdbfe':'#e2e8f0',stroke:'#94a3b8'});shape(svg,'text',{x:x+10,y:80+r*40,fill:'#172033'},rows[r][c]);}}const count=selected.filter(Boolean).length;text(svg,20,270,`Projected cells: ${4*count}/16; selected columns: ${count}/4`);status.textContent='Blue columns are needed by the projection. A columnar reader can skip other column chunks; a row scan still encounters fields stored together. Cell counts are illustrative, not bytes or query-time estimates. The match dictionary is {SM101:0, SM102:1}; its codes compress as 0×3, 1×1.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const formatPick=mount('Format chooser.','Choose a format from its reader and access pattern','<label>Reader <select><option>People, browsers and partners</option><option>Spreadsheet users</option><option>Internal RPC services</option><option>Event-stream consumers</option><option>Analytics engines</option><option>Small devices without a shared schema</option></select></label>');
  if(formatPick){const {root,svg,status}=formatPick;const formats=['JSON with an explicit API contract','CSV or spreadsheet workbook','Schema-based binary messages (e.g. Protobuf)','Schema-based records with evolution rules','Columnar files (e.g. Parquet or ORC)','Compact self-describing binary values'],tradeoffs=['Readable and interoperable; define identifiers, exact numeric representation and compatibility.','Define encoding, quoting, headers and types; validate imports and spreadsheet interpretation.','Coordinate schema evolution and preserve field identities; readability requires tooling.','Keep writer/reader schemas compatible; preserve old records and their meaning.','Projection, compression and row-group statistics suit scans; small point updates are awkward.','Trade compactness against tooling and type conventions; still validate untrusted values.'];function draw(){svg.replaceChildren();const i=root.querySelector('select').selectedIndex;text(svg,20,55,'Candidate format:');text(svg,20,115,formats[i]);status.textContent=tradeoffs[i]+' Reader needs and compatibility decide the contract; a format name alone does not define safe handling.';}root.querySelector('select').onchange=draw;draw();}
  const compression=mount('Illustrative chart of compression ratio','Compare compression CPU cost with transfer savings','<label>Compression ratio <input data-ratio type="range" min="1" max="6" step="0.5" value="3"></label><label>Compression speed (MB/s) <input data-cpu type="range" min="10" max="1000" step="10" value="200"></label><label>Network speed (MB/s) <input data-network type="range" min="10" max="1000" step="10" value="100"></label>');
  if(compression){const {root,svg,status}=compression;function draw(){svg.replaceChildren();const ratio=+root.querySelector('[data-ratio]').value,cpu=+root.querySelector('[data-cpu]').value,network=+root.querySelector('[data-network]').value,size=100,raw=size/network,encode=size/cpu,transfer=size/ratio/network,total=encode+transfer,max=Math.max(raw,total),scale=700/max;shape(svg,'rect',{x:140,y:80,width:raw*scale,height:45,fill:'#bfdbfe'});shape(svg,'rect',{x:140,y:170,width:encode*scale,height:45,fill:'#fed7aa'});shape(svg,'rect',{x:140+encode*scale,y:170,width:transfer*scale,height:45,fill:'#bfdbfe'});text(svg,10,110,'Raw');text(svg,10,200,'Compressed');text(svg,20,35,`100 MB input → ${(size/ratio).toFixed(1)} MB compressed`);text(svg,20,275,`Raw ${raw.toFixed(3)}s; encode + send ${total.toFixed(3)}s`);status.textContent=`${total<raw?'Compression reduces':'Compression does not reduce'} total time in this serial model. Orange = encoding, blue = network transfer. Values are user-supplied assumptions, not codec benchmarks. Decode cost, streaming overlap, headers and data-dependent ratios are omitted; measure the complete path.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
})();
