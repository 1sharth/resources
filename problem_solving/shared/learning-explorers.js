/* Interactive learning models for communication, study, and concurrency. */
(() => {
  'use strict';
  const style=document.createElement('style');style.textContent='.learning-lab{padding:20px;border:1px solid #8491a0;border-radius:12px;margin:24px 0}.learning-lab button,.learning-lab select,.learning-lab input{font:inherit;padding:8px;margin:5px;max-width:100%;box-sizing:border-box}.learning-lab label{display:inline-block;margin:8px;max-width:100%}.learning-lab svg{display:block;width:100%;height:auto}.learning-lab :focus-visible{outline:3px solid #d97706;outline-offset:3px}';document.head.append(style);
  function el(svg,tag,attrs,value){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(value!==undefined)n.textContent=value;svg.append(n);return n;}
  function text(svg,x,y,value){el(svg,'text',{x,y,fill:'currentColor','font-size':18},value);}
  function mount(prefix,title,controls){const figure=(prefix.startsWith('#')||prefix.includes('#')||prefix.startsWith('body'))?document.querySelector(prefix):[...document.querySelectorAll('svg[aria-label]')].find(e=>e.getAttribute('aria-label').startsWith(prefix))?.closest('figure');if(!figure)return;const root=document.createElement('section');root.className='learning-lab';root.innerHTML=`<h3>${title}</h3>${controls}<svg viewBox="0 0 900 280" role="img" aria-label="${title}"></svg><p role="status" aria-live="polite"></p>`;figure.before(root);return {root,svg:root.querySelector('svg'),status:root.querySelector('[role=status]')};}
  function boxes(svg,labels,selected){svg.replaceChildren();labels.forEach((label,i)=>{const x=20+i*860/labels.length;el(svg,'rect',{x,y:85,width:840/labels.length-8,height:70,rx:8,fill:i===selected?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+12,y:125,fill:'#172033','font-size':18},label);});}
  const audience=mount('One event, scores frozen','Choose the reader, then shape the message','<label>Reader <select><option>Senior engineer</option><option>Executive</option><option>Engineering manager</option><option>Nontechnical client</option></select></label>');
  if(audience){const {root,svg,status}=audience;const questions=['What caused it? What did we rule out?','Who was affected? Can it happen again?','Who owns recovery? Does the date move?','What did users see? What should I tell them?'];const messages=['Lead with the mechanism and evidence. Separate the confirmed cause from hypotheses, then explain the fix and verification.','Lead with the 18-minute customer impact. State what is known about scope, the recovery status and the prevention decision; quantify costs only when measured.','Lead with the recovery owner and next checkpoint. State dependencies and whether the release plan needs to change.','Lead with what users experienced: scores stopped refreshing for 18 minutes. Give a plain-language status and the next update time.'];function draw(){const i=root.querySelector('select').selectedIndex;svg.replaceChildren();text(svg,20,45,'Same confirmed fact: scores were frozen for 18 minutes.');text(svg,20,115,'Reader’s first question:');text(svg,20,160,questions[i]);text(svg,20,235,'Change the emphasis; keep the facts and uncertainty consistent.');status.textContent=messages[i];}root.querySelector('select').onchange=draw;draw();}
  const leitner=mount('Leitner boxes.','Practice a Leitner review schedule','<button data-correct>Recall correctly</button><button data-miss>Miss the card</button><button data-review>Advance to next review</button><button data-reset>Reset</button>');
  if(leitner){const {root,svg,status}=leitner;const intervals=[1,3,7,16,35];let box=0,day=0,due=0;function draw(message){boxes(svg,intervals.map((n,i)=>`Box ${i+1}: ${n}d`),box);text(svg,20,40,`Today: day ${day} · Due: day ${due}`);text(svg,20,220,'Correct → next box (up to 5); miss → box 1.');status.textContent=message;root.querySelector('[data-correct]').disabled=root.querySelector('[data-miss]').disabled=day<due;root.querySelector('[data-review]').disabled=day>=due;}function answer(correct){box=correct?Math.min(4,box+1):0;due=day+intervals[box];draw(`Card moves to box ${box+1}. Next review is day ${due}, after ${intervals[box]} days. These intervals are an example schedule.`);}root.querySelector('[data-correct]').onclick=()=>answer(true);root.querySelector('[data-miss]').onclick=()=>answer(false);root.querySelector('[data-review]').onclick=()=>{day=due;draw('Review is due. Try recalling before revealing the answer.');};root.querySelector('[data-reset]').onclick=()=>{box=0;day=due=0;draw('A new card starts in box 1 and is ready for review.');};draw('A new card starts in box 1 and is ready for review.');}
  const queue=mount('Producers call put','Operate a bounded producer–consumer queue','<button data-put>Producer: put</button><button data-take>Consumer: take</button><button data-reset>Reset</button>');
  if(queue){const {root,svg,status}=queue;let items=[1,2,3],next=4,waitingPut=false,waitingTake=false;function draw(message){boxes(svg,Array.from({length:4},(_,i)=>items[i]===undefined?'empty':`item ${items[i]}`),-1);text(svg,20,40,`Occupancy ${items.length}/4 · FIFO: take from the left`);text(svg,20,220,`Producer: ${waitingPut?'waiting on not_full':'ready'} · Consumer: ${waitingTake?'waiting on not_empty':'ready'}`);status.textContent=message;}root.querySelector('[data-put]').onclick=()=>{if(waitingPut){draw('Producer is already waiting; take an item to signal not_full.');return;}if(items.length===4){waitingPut=true;draw('Queue full: producer waits and releases the lock. No item is overwritten.');return;}items.push(next++);let message='Put one item under the lock; signal not_empty.';if(waitingTake){waitingTake=false;message+=` Waiting consumer wakes, reacquires the lock, rechecks the condition and takes item ${items.shift()}.`;}draw(message);};root.querySelector('[data-take]').onclick=()=>{if(waitingTake){draw('Consumer is already waiting; put an item to signal not_empty.');return;}if(!items.length){waitingTake=true;draw('Queue empty: consumer waits and releases the lock.');return;}let message=`Took item ${items.shift()}; signal not_full.`;if(waitingPut){waitingPut=false;items.push(next++);message+=' Waiting producer wakes, reacquires the lock, rechecks space and completes its pending put.';}draw(message);};root.querySelector('[data-reset]').onclick=()=>{items=[1,2,3];next=4;waitingPut=waitingTake=false;draw('Reset: capacity 4, three items. One producer and one consumer are simulated.');};draw('Try filling the queue, then putting again. A take will wake the waiting producer.');}
  const optimistic=mount('Optimistic concurrency timeline.','Race two version-checked updates','<button data-read="A">A: read</button><button data-write="A">A: increment</button><button data-read="B">B: read</button><button data-write="B">B: increment</button><button data-reset>Reset</button>');
  if(optimistic){const {root,svg,status}=optimistic;let version=7,value=41,reads={A:{version:7,value:41},B:{version:7,value:41}};function draw(message){svg.replaceChildren();text(svg,20,45,`Stored counter = ${value}; version = ${version}`);['A','B'].forEach((name,i)=>{const x=20+i*440;el(svg,'rect',{x,y:85,width:415,height:90,rx:8,fill:'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+15,y:120,fill:'#172033'},`Client ${name}: read version ${reads[name].version}`);el(svg,'text',{x:x+15,y:150,fill:'#172033'},`Proposed value: ${reads[name].value+1}`);});text(svg,20,235,'Accept only if expected version equals the current stored version.');status.textContent=message;}root.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>{reads[b.dataset.read]={version,value};draw(`Client ${b.dataset.read} reads the current value and version.`);});root.querySelectorAll('[data-write]').forEach(b=>b.onclick=()=>{const name=b.dataset.write;if(reads[name].version!==version){draw(`Client ${name} rejected: stale version ${reads[name].version}. Re-read, recompute, then retry.`);return;}value=reads[name].value+1;version++;draw(`Client ${name} accepted atomically. Counter ${value}; version ${version}.`);});root.querySelector('[data-reset]').onclick=()=>{version=7;value=41;reads={A:{version:7,value:41},B:{version:7,value:41}};draw('Both clients have read version 7. Choose which writes first.');};draw('Both clients have read version 7. Choose which writes first.');}
  const encoding=mount('The word café passes','Inspect text, UTF-8, and Base64','<label>Text <input data-text value="café" maxlength="40"></label>');
  if(encoding){const {root,svg,status}=encoding;const details=document.createElement('pre');details.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';root.append(details);function draw(){const value=root.querySelector('input').value,bytes=new TextEncoder().encode(value),base64=btoa(String.fromCharCode(...bytes)),json=JSON.stringify(base64),points=Array.from(value),hex=Array.from(bytes,b=>b.toString(16).toUpperCase().padStart(2,'0'));svg.replaceChildren();const rows=[`Unicode code points: ${points.length}`,`UTF-16 code units (JavaScript length): ${value.length}`,`UTF-8 bytes: ${bytes.length}`,`Base64 characters: ${base64.length}`,`JSON-wrapped Base64 bytes: ${new TextEncoder().encode(json).length}`];rows.forEach((line,i)=>text(svg,20,40+i*48,line));details.textContent=`Code points: ${points.map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' ')}\nUTF-8: ${hex.join(' ')}\nBase64: ${base64}\nJSON: ${json}`;status.textContent='Every layer here is reversible without a key. Encoding is not encryption. Code points can differ from visible characters: try an emoji or a combining accent.';}root.querySelector('input').oninput=draw;draw();}
  const replica=mount('Timeline: Asha writes','Observe replication lag and read-your-writes','<label>Read time (seconds) <input data-time type="range" min="9" max="14" step="0.1" value="10.1"></label><label>Read from <select><option>Replica</option><option>Primary</option></select></label>');
  if(replica){const {root,svg,status}=replica;function draw(){const time=+root.querySelector('input').value,primary=root.querySelector('select').selectedIndex===1,newValue=time>=(primary?10:12);svg.replaceChildren();text(svg,20,35,'Write commits on primary at 10s; replica applies it at 12s.');const x=t=>80+(t-9)*145;for(const [label,y,at] of [['Primary',100,10],['Replica',190,12]]){text(svg,5,y-25,label);el(svg,'line',{x1:80,y1:y,x2:805,y2:y,stroke:'#64748b','stroke-width':3});el(svg,'line',{x1:x(at),y1:y,x2:805,y2:y,stroke:'#16a34a','stroke-width':8});text(svg,x(at)-20,y+35,`${at}s: new`);}el(svg,'line',{x1:x(time),y1:65,x2:x(time),y2:240,stroke:'#2563eb','stroke-width':3});text(svg,20,270,`Read at ${time.toFixed(1)}s → ${newValue?'new name':'old name'}`);status.textContent=`${primary?'Primary':'Replica'} returns the ${newValue?'new':'old'} name. ${time>=10&&!newValue?'The write is committed but has not reached this replica. Routing this read to the primary would see it.':'This illustrates a fixed two-second replication lag; actual lag varies.'}`;}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const hanoi=mount('#Hanoi','Solve Towers of Hanoi','<label>Disks <select><option>3</option><option>4</option><option>5</option></select></label><label>From <select data-from><option>0</option><option>1</option><option>2</option></select></label><label>To <select data-to><option>2</option><option>1</option><option>0</option></select></label><button data-move>Move top disk</button><button data-step>Next optimal move</button><button data-reset>Reset</button>');
  if(hanoi){const {root,svg,status}=hanoi;let pegs,moves,plan,index,manual;const size=root.querySelector('select');function draw(message){svg.replaceChildren();pegs.forEach((peg,i)=>{const x=150+i*300;el(svg,'line',{x1:x,y1:40,x2:x,y2:235,stroke:'#64748b','stroke-width':6});el(svg,'line',{x1:x-110,y1:235,x2:x+110,y2:235,stroke:'#64748b','stroke-width':5});peg.forEach((disk,j)=>{el(svg,'rect',{x:x-disk*19,y:210-j*29,width:disk*38,height:25,rx:5,fill:['#bfdbfe','#fed7aa','#bbf7d0','#ddd6fe','#fbcfe8'][disk-1],stroke:'#475569'});el(svg,'text',{x,y:228-j*29,'text-anchor':'middle',fill:'#172033'},disk);});text(svg,x-25,270,`Peg ${i}`);});root.querySelector('[data-step]').disabled=manual||index>=plan.length;status.textContent=message+` Moves: ${moves}. Minimum from the starting state: ${2**+size.value-1}.`;}function reset(){pegs=[Array.from({length:+size.value},(_,i)=>+size.value-i),[],[]];moves=0;index=0;manual=false;plan=[];function solve(n,a,b,c){if(!n)return;solve(n-1,a,c,b);plan.push([a,b]);solve(n-1,c,b,a);}solve(+size.value,0,2,1);draw('Move every disk from peg 0 to peg 2; never place a larger disk on a smaller disk.');}function move(a,b){const disk=pegs[a].at(-1);if(a===b||disk===undefined||(pegs[b].length&&pegs[b].at(-1)<disk)){draw('Illegal move; the pegs are unchanged.');return false;}pegs[a].pop();pegs[b].push(disk);moves++;draw(pegs[2].length===+size.value?'Solved!':`Moved disk ${disk} from ${a} to ${b}.`);return true;}root.querySelector('[data-step]').onclick=()=>{const [a,b]=plan[index++];move(a,b);};root.querySelector('[data-move]').onclick=()=>{const a=+root.querySelector('[data-from]').value,b=+root.querySelector('[data-to]').value;if(move(a,b)){manual=true;root.querySelector('[data-step]').disabled=true;status.textContent+=' Reset to restart the optimal demonstration.';}};root.querySelector('[data-reset]').onclick=reset;size.onchange=reset;reset();}

  const pyramid=mount('A three-level pyramid. The governing thought,','Explore the Minto Pyramid structure','<label>Level <select data-level><option>Level 1: Governing claim (The Answer)</option><option>Level 2: Mutually exclusive reasons (Why?)</option><option>Level 3: Supporting evidence (Prove it)</option></select></label><label>Branch <select data-branch><option>All branches (MECE overview)</option><option>Branch 1: Fixes throttling</option><option>Branch 2: Costs 3 dev-days</option><option>Branch 3: Easy to roll back</option></select></label>');
  if(pyramid){const {root,svg,status}=pyramid;const lvlSel=root.querySelector('[data-level]'),brSel=root.querySelector('[data-branch]');function draw(){svg.replaceChildren();const lvl=lvlSel.selectedIndex,br=brSel.selectedIndex;el(svg,'rect',{x:260,y:25,width:380,height:50,rx:8,fill:lvl===0?'#bfdbfe':'#e2e8f0',stroke:lvl===0?'#2563eb':'#64748b','stroke-width':lvl===0?3:1});el(svg,'text',{x:450,y:55,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':15},'Batch DynamoDB writes before the sale');text(svg,30,55,'L1: Answer');const reasons=['Fixes throttling','Costs 3 dev-days','Easy to roll back'];reasons.forEach((r,i)=>{const x=40+i*290;const active=(lvl===1)||(br===i+1);el(svg,'line',{x1:450,y1:75,x2:x+135,y2:115,stroke:'#64748b','stroke-width':2});el(svg,'rect',{x,y:115,width:270,height:45,rx:8,fill:active?'#bbf7d0':'#e2e8f0',stroke:active?'#16a34a':'#64748b','stroke-width':active?3:1});el(svg,'text',{x:x+135,y:143,'text-anchor':'middle',fill:'#172033','font-size':14},r);});text(svg,30,143,'L2: Why?');const ev=[['4,100 throttles/hr','0 at 3× load'],['1 Lambda change','no new services'],['feature flag','old path live']];ev.forEach((pair,i)=>{pair.forEach((item,j)=>{const x=40+i*290+j*138;const active=(lvl===2)||(br===i+1);el(svg,'line',{x1:40+i*290+135,y1:160,x2:x+65,y2:190,stroke:'#94a3b8'});el(svg,'rect',{x,y:190,width:130,height:40,rx:6,fill:active?'#fed7aa':'#f1f5f9',stroke:active?'#ea580c':'#94a3b8','stroke-width':active?2:1});el(svg,'text',{x:x+65,y:215,'text-anchor':'middle',fill:'#172033','font-size':12},item);});});text(svg,30,215,'L3: Evidence');const messages=['Governing thought: A single falsifiable claim at the top. Answers the reader’s question immediately and provokes the question “Why?”.','Level 2 (Reasons): Mutually exclusive, collectively exhaustive (MECE). One kind of idea (reasons, not risks or details). Provokes “Prove it”.','Level 3 (Evidence): Concrete verifiable facts, test metrics, and safeguards supporting each reason directly.'];status.textContent=messages[lvl]+(br>0?` Showing branch ${br}: ${reasons[br-1]}.`:'');}lvlSel.onchange=draw;brSel.onchange=draw;draw();}

  const ladder=mount('A ladder with six rungs for one fact.','Climb the ladder of abstraction','<label>Rung <input data-rung type="range" min="1" max="6" value="3"></label><label>Audience <select data-aud><option>Match audience to rung</option><option>Executive / Sponsor</option><option>Product Manager</option><option>Tech Lead / Architect</option><option>On-call Debugger</option></select></label>');
  if(ladder){const {root,svg,status}=ladder;const rungs=[{text:'1. Customer experience is at risk',aud:'Too vague for anyone to act on',best:'None',note:'Vague slogan. Does not identify what broke, how bad it is, or what to do.'},{text:'2. Live scores are sometimes late',aud:'VP or client sponsor',best:'Executive / Sponsor',note:'Executive summary. Communicates customer-facing symptom without technical jargon.'},{text:'3. Updates lag up to 95s in peak matches',aud:'Manager or product owner',best:'Product Manager',note:'Operational metric. Quantifies the severity and the conditions under which it occurs.'},{text:'4. Kinesis consumer falls behind at peak',aud:'Architect or tech lead',best:'Tech Lead / Architect',note:'System mechanism. Locates the component causing the bottleneck.'},{text:'5. IteratorAge peaks at 95s above 1,200 rec/s',aud:'Engineers fixing the issue',best:'Tech Lead / Architect',note:'Engineering threshold. Gives the exact tipping point and telemetry metric.'},{text:'6. Shard 3 at 19:42 BST IteratorAge 95,112 ms',aud:'Whoever is actively debugging',best:'On-call Debugger',note:'Forensic event log. Pinpoints the exact partition, timestamp, and measurement.'}];function draw(){svg.replaceChildren();const idx=+root.querySelector('[data-rung]').value-1;const targetAud=root.querySelector('[data-aud]').selectedIndex;const cur=rungs[idx];rungs.forEach((r,i)=>{const y=235-i*40;const active=i===idx;el(svg,'rect',{x:50,y,width:520,height:32,rx:6,fill:active?'#bfdbfe':'#e2e8f0',stroke:active?'#2563eb':'#64748b','stroke-width':active?2:1});el(svg,'text',{x:65,y:y+21,fill:'#172033','font-size':13,'font-weight':active?'bold':'normal'},r.text);el(svg,'text',{x:590,y:y+21,fill:active?'#1e40af':'#64748b','font-size':13},`→ ${r.aud}`);});let matchText='';if(targetAud>0){const audNames=['','Executive / Sponsor','Product Manager','Tech Lead / Architect','On-call Debugger'];const chosen=audNames[targetAud];const isMatch=cur.best===chosen;matchText=isMatch?` Perfect match for ${chosen}.`:` Mismatch: ${chosen} needs a different level of detail (ideal: ${cur.best}).`;}status.textContent=`Rung ${idx+1} (${cur.text}): ${cur.note}${matchText}`;}root.querySelector('[data-rung]').oninput=draw;root.querySelector('[data-aud]').onchange=draw;draw();}

  const chat=mount('A chat message split into four labelled blocks:','Assemble a four-part action message','<label><input data-b0 type="checkbox" checked> 1. Ask + deadline</label><label><input data-b1 type="checkbox" checked> 2. Minimum context</label><label><input data-b2 type="checkbox" checked> 3. Options + rec</label><label><input data-b3 type="checkbox" checked> 4. Default action</label>');
  if(chat){const {root,svg,status}=chat;const blocks=[{title:'1. THE ASK',text:'@Mark need a yes/no by 15:00 GMT (20:30 IST) today: can we pause backfill during live matches?',bg:'#bfdbfe',h:48},{title:'2. CONTEXT',text:'Why: sale starts at 18:00; backfill consumes 40% of DynamoDB write throughput.',bg:'#e2e8f0',h:42},{title:'3. OPTIONS',text:'Options: (A) pause backfill [Recommended: 0 risk, resumes midnight]; (B) increase provisioned WCU [+$420/mo].',bg:'#bbf7d0',h:48},{title:'4. DEFAULT',text:'If no reply by 15:00 GMT: pausing backfill as recommended to ensure checkout availability.',bg:'#fed7aa',h:42}];function draw(){svg.replaceChildren();const active=[0,1,2,3].map(i=>root.querySelector(`[data-b${i}]`).checked);let curY=25;blocks.forEach((b,i)=>{if(active[i]){el(svg,'rect',{x:40,y:curY,width:820,height:b.h,rx:6,fill:b.bg,stroke:'#64748b'});el(svg,'text',{x:55,y:curY+18,fill:'#475569','font-size':11,'font-weight':'bold'},b.title);el(svg,'text',{x:55,y:curY+36,fill:'#172033','font-size':13},b.text);curY+=b.h+10;}});if(!active[0]){status.textContent='Missing Ask + Deadline: Without a specific question and reader-local deadline, message is treated as FYI and ignored.';}else if(!active[3]){status.textContent='Missing Default Action: If the reader does not reply in time, the sender is blocked and delivery stalls.';}else if(!active[1]||!active[2]){status.textContent='Missing Context/Options: The reader cannot decide without context and clear options with costs.';}else{status.textContent='All 4 blocks present: Specific ask with timezone, minimum context to decide, clear recommendation with trade-offs, and an unblocking default action.';}}root.querySelectorAll('input').forEach(e=>e.onchange=draw);draw();}

  const watermelon=mount('Six weekly status reports. The reported colour','Watermelon reporting vs early amber','<label>Week <input data-week type="range" min="1" max="6" value="3"></label><label>Style <select data-style><option>Watermelon reporting (green until cliff)</option><option>Honest leading indicators (early amber)</option></select></label>');
  if(watermelon){const {root,svg,status}=watermelon;const weeks=[{w:1,fact:'On plan: initial scaffolding complete',risk:'Low (10%)'},{w:2,fact:'1 task late: auth token parsing edge cases',risk:'Low-Med (25%)'},{w:3,fact:'Partner API slips: sandbox endpoint unavailable',risk:'Med-High (50%)'},{w:4,fact:'Test environment down for 2 days',risk:'High (70%)'},{w:5,fact:'3 tasks late: downstream integration failing',risk:'Critical (85%)'},{w:6,fact:'Deadline missed: release aborted',risk:'Failed (100%)'}];function draw(){svg.replaceChildren();const wk=+root.querySelector('[data-week]').value;const honest=root.querySelector('[data-style]').selectedIndex===1;text(svg,30,30,honest?'Honest reporting: leading indicators trigger cheap early amber':'Watermelon reporting: green on the outside, red on the inside');weeks.forEach((w,i)=>{const x=40+i*140;const selected=w.w===wk;let color='#86efac';if(!honest){color=w.w===6?'#fca5a5':'#86efac';}else{color=w.w<=2?'#86efac':w.w<=5?'#fde047':'#fca5a5';}el(svg,'rect',{x,y:60,width:125,height:80,rx:8,fill:color,stroke:selected?'#2563eb':'#64748b','stroke-width':selected?3:1});el(svg,'text',{x:x+62,y:95,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},`Week ${w.w}`);el(svg,'text',{x:x+62,y:125,'text-anchor':'middle',fill:'#172033','font-size':13},!honest?(w.w===6?'RED':'GREEN'):(w.w<=2?'GREEN':w.w<=5?'AMBER':'RED'));el(svg,'rect',{x,y:155,width:125,height:80,rx:6,fill:'#f1f5f9',stroke:'#94a3b8'});el(svg,'text',{x:x+10,y:180,fill:'#475569','font-size':11},`Risk: ${w.risk}`);const words=w.fact.split(' ');el(svg,'text',{x:x+10,y:205,fill:'#172033','font-size':11},words.slice(0,3).join(' '));el(svg,'text',{x:x+10,y:222,fill:'#172033','font-size':11},words.slice(3).join(' '));});const cur=weeks[wk-1];if(!honest){status.textContent=`Week ${wk} (Watermelon): Reported ${wk===6?'RED (cliff!)':'GREEN'}. Fact: ${cur.fact}. Real risk is ${cur.risk}. Hiding delays eliminates time to recover.`;}else{status.textContent=`Week ${wk} (Honest): Reported ${wk<=2?'GREEN':wk<=5?'AMBER':'RED'}. Fact: ${cur.fact}. ${wk>=3&&wk<=5?'Early amber gives leadership options: re-prioritize, descope non-essentials, or adjust partner deadlines before date is missed.':'Controlled visibility.'}`;}}root.querySelector('[data-week]').oninput=draw;root.querySelector('[data-style]').onchange=draw;draw();}

  const cone=mount('The cone of uncertainty. At initial concept,','Narrowing the cone of uncertainty','<label>Phase <select data-phase><option>1. Initial concept (0.25× to 4.0×)</option><option>2. Approved definition (0.5× to 2.0×)</option><option>3. Requirements complete (0.67× to 1.5×)</option><option>4. UI & Architecture complete (0.8× to 1.25×)</option><option>5. Detailed design complete (0.9× to 1.1×)</option><option>6. Software complete (1.0× exact)</option></select></label><label>Estimated weeks <input data-est type="range" min="4" max="20" step="2" value="10"></label>');
  if(cone){const {root,svg,status}=cone;const phases=[{low:0.25,high:4.0,name:'Initial concept',decision:'Idea proposed, no scope or tech stack defined.'},{low:0.5,high:2.0,name:'Approved definition',decision:'Target user, core use case, and business goals agreed.'},{low:0.67,high:1.5,name:'Requirements complete',decision:'Functional requirements and exclusions signed off.'},{low:0.8,high:1.25,name:'UI & Architecture design',decision:'Component interfaces, third-party APIs, and UX wireframes frozen.'},{low:0.9,high:1.1,name:'Detailed design complete',decision:'Data schemas, algorithms, and deployment topology resolved.'},{low:1.0,high:1.0,name:'Software complete',decision:'Code written, tested, and ready for release.'}];function draw(){svg.replaceChildren();const pIdx=root.querySelector('[data-phase]').selectedIndex;const est=+root.querySelector('[data-est]').value;const cur=phases[pIdx];const minWk=(est*cur.low).toFixed(1),maxWk=(est*cur.high).toFixed(1);const pts='50,20 200,60 350,90 500,110 650,125 800,135 800,145 650,155 500,170 350,190 200,220 50,260';el(svg,'polygon',{points:pts,fill:'#e0f2fe',stroke:'#38bdf8','stroke-width':2});el(svg,'line',{x1:50,y1:140,x2:800,y2:140,stroke:'#64748b','stroke-dasharray':'4,4'});const curX=50+pIdx*150;el(svg,'line',{x1:curX,y1:20,x2:curX,y2:260,stroke:'#dc2626','stroke-width':3});text(svg,30,25,`Nominal estimate: ${est} weeks · Uncertainty range: ${minWk} to ${maxWk} weeks (Spread: ${(maxWk-minWk).toFixed(1)} weeks)`);status.textContent=`Phase ${pIdx+1} (${cur.name}): Actual effort can vary from ${cur.low}× (${minWk} wks) to ${cur.high}× (${maxWk} wks). Decision removing uncertainty: ${cur.decision}`;}root.querySelector('[data-phase]').onchange=draw;root.querySelector('[data-est]').oninput=draw;draw();}

  const escalation=mount('An escalation ladder of five rising steps:','Navigate the 5-step escalation ladder','<label>Step <input data-step type="range" min="1" max="5" value="1"></label><label><input data-tried type="checkbox"> Prior step had fair chance & clear date</label>');
  if(escalation){const {root,svg,status}=escalation;const steps=[{num:1,title:'1. Ask owner directly',who:'Peer to peer',script:'"Can you confirm delivery of the auth schema by Thursday 15:00?"',fair:'Direct, specific ask with an exact deadline in reader time zone.'},{num:2,title:'2. Remind with impact',who:'Direct reminder',script:'"Our integration is blocked without this by Friday 12:00. Let me know if that deadline works."',fair:'State operational impact and consequences without accusatory tone.'},{num:3,title:'3. Involve your manager',who:'Your manager',script:'"Brief manager with timeline of asks, facts, impact on sprint, and options explored."',fair:'Factual escalation to align priorities within your management chain.'},{num:4,title:'4. Involve their manager',who:'Cross-team managers',script:'"Notify owner first: looping in Sarah so we can align team priorities; no surprise."',fair:'Always inform owner before escalating across team boundaries.'},{num:5,title:'5. Formal project routes',who:'Steering group / risk log',script:'"Logged as critical dependency risk #14 on project steering committee agenda."',fair:'Formal program governance when cross-team operational routes cannot resolve.'}];function draw(){svg.replaceChildren();const sIdx=+root.querySelector('[data-step]').value-1;const tried=root.querySelector('[data-tried]').checked;const cur=steps[sIdx];steps.forEach((s,i)=>{const x=40+i*165,y=230-i*42,h=42+i*42;const active=i===sIdx;el(svg,'rect',{x,y,width:150,height:h,rx:6,fill:active?'#bfdbfe':'#e2e8f0',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});el(svg,'text',{x:x+75,y:y+26,'text-anchor':'middle',fill:'#172033','font-size':13,'font-weight':'bold'},`Step ${s.num}`);el(svg,'text',{x:x+75,y:y+44,'text-anchor':'middle',fill:'#475569','font-size':11},s.who);});const valid=sIdx===0||tried;if(!valid){status.textContent=`Premature escalation warning: Jumping to Step ${sIdx+1} without giving Step ${sIdx} a fair chance and specific deadline breeds resentment and damages team trust.`;}else{status.textContent=`${cur.title}: ${cur.fair} Script: ${cur.script}`;}}root.querySelector('[data-step]').oninput=draw;root.querySelector('[data-tried]').onchange=draw;draw();}

  const loop=mount('A typical loop: recruiter call,','Filter requirements across the interview loop','<label>Stage <select data-stage><option>1. Recruiter screen</option><option>2. Online Assessment (OA)</option><option>3. Technical phone screen</option><option>4. Onsite DSA / Problem solving</option><option>5. System Design (HLD/LLD)</option><option>6. Hiring Manager & Behavioral</option></select></label>');
  if(loop){const {root,svg,status}=loop;const stages=[{name:'Recruiter screen',filter:'Basic alignment',focus:'Resume veracity, communication clarity, visa/location, comp expectation',duration:'20–30 min'},{name:'Online Assessment',filter:'Working code',focus:'Algorithmic correctness, edge cases, time complexity constraints, syntax fluency',duration:'60–90 min'},{name:'Technical screen',filter:'Live problem solving',focus:'Think aloud, clarifying questions, clean baseline implementation, receptive to hints',duration:'45–60 min'},{name:'DSA rounds (1–2)',filter:'Depth & rigor',focus:'Invariant proofs, optimal data structures, zero off-by-one errors, thorough self-testing',duration:'45 min each'},{name:'System Design',filter:'Engineering trade-offs',focus:'Requirements breakdown, bottleneck identification, push vs pull, failure resilience',duration:'45–60 min'},{name:'Behavioral / HM',filter:'Culture & ownership',focus:'Conflict resolution, learning from failure, mentorship, cross-functional empathy',duration:'45 min'}];function draw(){svg.replaceChildren();const sIdx=root.querySelector('[data-stage]').selectedIndex;const cur=stages[sIdx];stages.forEach((s,i)=>{const x=30+i*140;const active=i===sIdx;el(svg,'rect',{x,y:60,width:125,height:120,rx:8,fill:active?'#bfdbfe':'#e2e8f0',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});el(svg,'text',{x:x+62,y:90,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':13},`Stage ${i+1}`);el(svg,'text',{x:x+62,y:115,'text-anchor':'middle',fill:'#1e40af','font-size':11},s.filter);el(svg,'text',{x:x+62,y:145,'text-anchor':'middle',fill:'#475569','font-size':11},s.duration);});text(svg,30,35,`Stage ${sIdx+1}: ${cur.name} · Primary filter: ${cur.filter}`);status.textContent=`${cur.name} (${cur.duration}): Evaluates ${cur.focus}. Each round in the loop filters for a distinct dimension.`;}root.querySelector('[data-stage]').onchange=draw;draw();}

  const roundTimeline=mount('A 45-minute round as a timeline:','Manage time in a 45-minute technical round','<label>Elapsed minute <input data-min type="range" min="0" max="45" value="15"></label><button data-adv>+5 min</button><button data-reset>Reset</button>');
  if(roundTimeline){const {root,svg,status}=roundTimeline;const slices=[{start:0,end:3,name:'Introductions',action:'Brief 60s summary of recent impact; establish rapport.'},{start:3,end:7,name:'Clarifying',action:'Ask constraints: data types, array size, duplicates, mutability.'},{start:7,end:10,name:'Examples',action:'Walk 2 concrete examples (one standard, one edge case) by hand.'},{start:10,end:13,name:'Brute force',action:'State naive O(N^2) solution first; never jump to coding.'},{start:13,end:19,name:'Optimizing',action:'Agree approach with interviewer before typing code.'},{start:19,end:33,name:'Coding',action:'Write modular, readable code. Speak thoughts continuously.'},{start:33,end:39,name:'Testing',action:'Dry run line-by-line with edge case; find bugs before interviewer does.'},{start:39,end:41,name:'Complexity',action:'State exact Big-O time and auxiliary space.'},{start:41,end:45,name:'Questions',action:'Ask thoughtful questions about engineering culture and problems.'}];function draw(){svg.replaceChildren();const m=+root.querySelector('[data-min]').value;const cur=slices.find(s=>m>=s.start&&m<s.end)||slices.at(-1);slices.forEach(s=>{const x=40+(s.start/45)*820,w=((s.end-s.start)/45)*820;const active=m>=s.start&&m<s.end;el(svg,'rect',{x,y:80,width:w,height:50,fill:active?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});if(w>40)el(svg,'text',{x:x+w/2,y:110,'text-anchor':'middle',fill:'#172033','font-size':11},s.name);});const needleX=40+(m/45)*820;el(svg,'line',{x1:needleX,y1:60,x2:needleX,y2:150,stroke:'#dc2626','stroke-width':3});text(svg,30,40,`Minute ${m} of 45: Phase "${cur.name}" (${cur.start}–${cur.end} min)`);status.textContent=`Minute ${m}: ${cur.name} (${cur.start}–${cur.end} min). ${cur.action}`;}root.querySelector('[data-min]').oninput=draw;root.querySelector('[data-adv]').onclick=()=>{const inp=root.querySelector('[data-min]');inp.value=Math.min(45,+inp.value+5);draw();};root.querySelector('[data-reset]').onclick=()=>{root.querySelector('[data-min]').value=0;draw();};draw();}

  const zopa=mount('A horizontal axis of annual total compensation.','Explore the negotiation zone (ZOPA)','<label>Current CTC <input data-ctc type="range" min="15" max="35" value="25"></label><label>Walk-away threshold <input data-walk type="range" min="20" max="50" value="35"></label><label>Company ceiling <input data-ceil type="range" min="25" max="65" value="50"></label>');
  if(zopa){const {root,svg,status}=zopa;function draw(){svg.replaceChildren();const ctc=+root.querySelector('[data-ctc]').value;const walk=+root.querySelector('[data-walk]').value;const ceil=+root.querySelector('[data-ceil]').value;const minX=10,maxX=70;const toX=val=>40+((val-minX)/(maxX-minX))*820;el(svg,'line',{x1:40,y1:140,x2:860,y2:140,stroke:'#64748b','stroke-width':3});el(svg,'circle',{cx:toX(ctc),cy:140,r:7,fill:'#94a3b8'});el(svg,'text',{x:toX(ctc),y:170,'text-anchor':'middle',fill:'#64748b','font-size':12},`Current: ${ctc}L`);const hasZopa=ceil>=walk;if(hasZopa){const w=toX(ceil)-toX(walk);el(svg,'rect',{x:toX(walk),y:115,width:w,height:50,rx:6,fill:'#bbf7d0',opacity:0.6});el(svg,'text',{x:toX(walk)+w/2,y:105,'text-anchor':'middle',fill:'#16a34a','font-weight':'bold','font-size':14},`ZOPA (${walk}L – ${ceil}L)`);}el(svg,'line',{x1:toX(walk),y1:90,x2:toX(walk),y2:190,stroke:'#dc2626','stroke-width':2});el(svg,'text',{x:toX(walk),y:80,'text-anchor':'middle',fill:'#dc2626','font-size':12},`Walk-away: ${walk}L`);el(svg,'line',{x1:toX(ceil),y1:90,x2:toX(ceil),y2:190,stroke:'#2563eb','stroke-width':2});el(svg,'text',{x:toX(ceil),y:80,'text-anchor':'middle',fill:'#2563eb','font-size':12},`Company max: ${ceil}L`);text(svg,30,35,hasZopa?`ZOPA width: ${ceil-walk}L · First offer usually lands near ${walk}L; counter high near ${ceil}L.`:'No ZOPA: Company ceiling is below your walk-away point.');status.textContent=hasZopa?`Zone of Possible Agreement exists between ${walk}L and ${ceil}L. Your current CTC (${ctc}L) is a weak historical anchor; your walk-away point (${walk}L) is set by your best alternative.`:'Company ceiling is lower than your walk-away threshold. No mutually beneficial agreement is possible on base salary alone; consider other levers (equity, title, flexibility) or walk away.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}

  const slots=mount('Same four working-memory slots,','Compare working memory load: novice vs expert','<label>Programmer level <select data-lvl><option>Novice programmer</option><option>Expert programmer</option></select></label>');
  if(slots){const {root,svg,status}=slots;function draw(){svg.replaceChildren();const exp=root.querySelector('[data-lvl]').selectedIndex===1;const noviceSlots=['1. Syntax & keywords','2. Off-by-one indices','3. Tracking loop vars','4. Language boilerplate'];const expertSlots=['1. Pattern: Two-pointer','2. Invariant: Shrink window','3. Standard edge cases','4. [FREE] Novel problem twist'];const items=exp?expertSlots:noviceSlots;items.forEach((item,i)=>{const x=40+i*210;const isFree=exp&&i===3;el(svg,'rect',{x,y:80,width:195,height:100,rx:8,fill:isFree?'#bbf7d0':'#bfdbfe',stroke:isFree?'#16a34a':'#2563eb','stroke-width':2});el(svg,'text',{x:x+97,y:125,'text-anchor':'middle',fill:'#172033','font-size':13,'font-weight':'bold'},`Slot ${i+1}`);el(svg,'text',{x:x+97,y:150,'text-anchor':'middle',fill:isFree?'#16a34a':'#475569','font-size':12},item.slice(3));});text(svg,30,40,exp?'Expert: Chunked schemas free up working memory for novel reasoning':'Novice: Low-level syntax fills all 4 slots, leaving zero capacity for correctness');status.textContent=exp?'Expert programmer: Prior knowledge chunks syntax and standard patterns into 3 slots, leaving 1 slot free to reason about problem-specific twists.':'Novice programmer: Syntax, indexing, and mechanics occupy all 4 slots. Cognitive overload prevents seeing the higher-level invariant.';}root.querySelector('[data-lvl]').onchange=draw;draw();}

  const transfer=mount('Transfer gradient.','Inspect the transfer gradient','<label>Transfer distance <select data-dist><option>Trained task (e.g. practicing Two Sum)</option><option>Near transfer (Same two-pointer pattern on 3Sum)</option><option>Far transfer (General reasoning & logic tests)</option><option>Everyday work (Designing microservices)</option></select></label>');
  if(transfer){const {root,svg,status}=transfer;const stages=[{name:'Trained task',strength:95,color:'#22c55e',desc:'Strong, reliable benefit. Repeated retrieval and deliberate practice master the specific exercise.'},{name:'Near transfer',strength:60,color:'#84cc16',desc:'Moderate benefit. Applies if the learner abstracted the underlying principle, not just memorized code.'},{name:'Far transfer',strength:15,color:'#f97316',desc:'Little to no benefit. Evidence shows brain games and algorithmic drills do not increase general intelligence.'},{name:'Everyday work',strength:25,color:'#ef4444',desc:'Weak transfer. Real-world engineering requires trade-offs, debugging, and collaboration not tested in competitive drills.'}];function draw(){svg.replaceChildren();const idx=root.querySelector('[data-dist]').selectedIndex;const cur=stages[idx];el(svg,'rect',{x:40,y:80,width:820,height:35,rx:6,fill:'#e2e8f0'});el(svg,'rect',{x:40,y:80,width:(cur.strength/100)*820,height:35,rx:6,fill:cur.color});text(svg,30,40,`Transfer strength: ${cur.strength}% · Category: ${cur.name}`);text(svg,40,150,`Empirical evidence: ${cur.desc}`);status.textContent=`${cur.name}: ${cur.desc}`;}root.querySelector('[data-dist]').onchange=draw;draw();}

  const forgetting=mount('Schematic forgetting curve.','Simulate spaced retrieval vs massed cramming','<label>Strategy <select data-strat><option>Spaced retrieval (1d, 3d, 7d, 16d, 35d)</option><option>No review (Forgetting curve)</option></select></label><label>Day <input data-day type="range" min="0" max="40" value="10"></label>');
  if(forgetting){const {root,svg,status}=forgetting;function draw(){svg.replaceChildren();const spaced=root.querySelector('[data-strat]').selectedIndex===0;const day=+root.querySelector('[data-day]').value;el(svg,'line',{x1:50,y1:220,x2:850,y2:220,stroke:'#64748b','stroke-width':2});el(svg,'line',{x1:50,y1:50,x2:50,y2:220,stroke:'#64748b','stroke-width':2});text(svg,10,60,'100%');text(svg,20,220,'0%');text(svg,850,235,'40d');let points=[];for(let d=0;d<=40;d++){let ret=0;if(!spaced){ret=Math.exp(-d/5);}else{if(d<=1)ret=Math.exp(-d/3);else if(d<=3)ret=0.7+0.3*Math.exp(-(d-1)/5);else if(d<=7)ret=0.75+0.25*Math.exp(-(d-3)/10);else if(d<=16)ret=0.8+0.2*Math.exp(-(d-7)/20);else ret=0.85+0.15*Math.exp(-(d-16)/40);}const x=50+(d/40)*800;const y=220-ret*160;points.push(`${x.toFixed(1)},${y.toFixed(1)}`);}el(svg,'polyline',{points:points.join(' '),fill:'none',stroke:spaced?'#16a34a':'#dc2626','stroke-width':3});const curX=50+(day/40)*800;el(svg,'line',{x1:curX,y1:50,x2:curX,y2:220,stroke:'#2563eb','stroke-width':2});let curRet=spaced?(day<=1?Math.exp(-day/3):day<=3?0.7+0.3*Math.exp(-(day-1)/5):day<=7?0.75+0.25*Math.exp(-(day-3)/10):day<=16?0.8+0.2*Math.exp(-(day-7)/20):0.85+0.15*Math.exp(-(day-16)/40)):Math.exp(-day/5);text(svg,30,35,`Day ${day}: Estimated retention ${(curRet*100).toFixed(0)}% with ${spaced?'Spaced Retrieval':'No Review'}`);status.textContent=spaced?`Day ${day}: Spaced reviews restore recall and flatten the subsequent decay curve. Retrieval effort consolidates memory.`:`Day ${day}: Without review, recall drops precipitously within days. Cramming does not produce durable long-term retention.`;}root.querySelector('[data-strat]').onchange=draw;root.querySelector('[data-day]').oninput=draw;draw();}

  const interleaved=mount('Blocked practice feels better during practice','Compare blocked vs interleaved practice','<label>Testing time <select data-time><option>During practice session</option><option>One week later</option></select></label>');
  if(interleaved){const {root,svg,status}=interleaved;function draw(){svg.replaceChildren();const later=root.querySelector('[data-time]').selectedIndex===1;const blockedScore=later?40:90,interScore=later?80:65;el(svg,'rect',{x:100,y:70,width:(blockedScore/100)*600,height:45,rx:6,fill:later?'#fca5a5':'#86efac'});text(svg,100,60,`Blocked practice (AAAA BBBB CCCC): ${blockedScore}% accuracy`);el(svg,'rect',{x:100,y:155,width:(interScore/100)*600,height:45,rx:6,fill:later?'#86efac':'#fed7aa'});text(svg,100,145,`Interleaved practice (ABAC BCAB CABC): ${interScore}% accuracy`);text(svg,30,30,later?'One week later: Interleaved practice yields 2× better retention and diagnosis':'During practice: Blocked feels easier, but creates deceptive fluency');status.textContent=later?'One week later: Interleaved practice wins decisively (80% vs 40%). Learners practiced choosing the right algorithm, not just executing an already-chosen formula.':'During practice: Blocked practice feels fluent (90% accuracy) because the method is pre-selected. Interleaving feels frustrating (65%) but forces active categorization.';}root.querySelector('[data-time]').onchange=draw;draw();}

  const prodLoop=mount('Two loops side by side. The services loop','Compare the services loop vs the product loop','<label>Model <select data-model><option>Services loop (closes at sign-off / acceptance)</option><option>Product loop (closes at business / user metric)</option></select></label><button data-step>Next stage</button><button data-reset>Reset</button>');
  if(prodLoop){const {root,svg,status}=prodLoop;const servStages=[{name:'1. Requirement',desc:'Client supplies specifications. Focus is on delivering requested features on time.'},{name:'2. Build',desc:'Engineer builds to spec. Work is estimated in hours/days.'},{name:'3. Test',desc:'QA checks implementation against original requirements document.'},{name:'4. UAT Sign-off',desc:'Client verifies acceptance criteria. The milestone is met.'},{name:'5. Release',desc:'Deployed to client environment.'},{name:'6. Change request',desc:'Loop closes at acceptance. Whether the software moved client business metrics is often unmeasured.'}];const prodStages=[{name:'1. Problem',desc:'Identify user pain from quantitative telemetry and user research.'},{name:'2. Hypothesis',desc:'State falsifiable hypothesis: "If we simplify checkout, conversion increases 2%."'},{name:'3. Build',desc:'Minimal viable implementation behind a feature flag.'},{name:'4. Ship behind flag',desc:'A/B test against control group with gradual percentage rollout.'},{name:'5. Measure',desc:'Measure user behavior. Kohavi’s rule: ~2/3 of tested product ideas fail to move the target metric.'},{name:'6. Learn & iterate',desc:'Loop closes at the metric: keep if positive; roll back or re-examine hypothesis if flat/negative.'}];let step=0;function draw(){svg.replaceChildren();const isProd=root.querySelector('[data-model]').selectedIndex===1;const stages=isProd?prodStages:servStages;stages.forEach((s,i)=>{const x=30+i*140;const active=i===step;el(svg,'rect',{x,y:75,width:125,height:80,rx:8,fill:active?'#bfdbfe':i<step?'#bbf7d0':'#e2e8f0',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});el(svg,'text',{x:x+62,y:110,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':12},s.name);el(svg,'text',{x:x+62,y:135,'text-anchor':'middle',fill:active?'#1e40af':'#475569','font-size':11},active?'ACTIVE':i<step?'DONE':'PENDING');});text(svg,30,40,isProd?'Product loop: Ship behind flag → Measure → Learn (Closes at the metric)':'Services loop: Requirement → Build → Test → Sign-off (Closes at acceptance)');root.querySelector('[data-step]').disabled=step===5;status.textContent=`${stages[step].name}: ${stages[step].desc} ${isProd?'Shipping without measuring means you cannot tell which 2/3 of work did nothing.':'Success is defined by fulfilling the contract, not metric movement.'}`;}root.querySelector('[data-step]').onclick=()=>{if(step<5){step++;draw();}};root.querySelector('[data-reset]').onclick=()=>{step=0;draw();};root.querySelector('[data-model]').onchange=()=>{step=0;draw();};draw();}

  const scopeExp=mount('Four nested rectangles growing from the bottom-left:','Inspect engineering scope growth','<label>Scope level <select data-lvl><option>1. Task (Entry level / L3)</option><option>2. Feature (Mid-level / L4)</option><option>3. System (Senior / L5)</option><option>4. Multiple teams (Staff+ / L6+)</option></select></label>');
  if(scopeExp){const {root,svg,status}=scopeExp;const levels=[{name:'Task',who:'Entry level (L3)',time:'Hours to days',ambiguity:'Low',align:'Self',doc:'PR description',cost:'Hours to revert',w:160,h:70,fill:'#bfdbfe'},{name:'Feature',who:'Mid-level (L4)',time:'Weeks',ambiguity:'Moderate',align:'2–3 peers + PM',doc:'API spec / RFC',cost:'Sprint delay',w:300,h:130,fill:'#bbf7d0'},{name:'System',who:'Senior (L5)',time:'Quarters',ambiguity:'High',align:'Whole team + clients',doc:'Architecture design doc',cost:'Quarter re-write',w:460,h:190,fill:'#fed7aa'},{name:'Multiple teams',who:'Staff+ (L6+)',time:'1+ years',ambiguity:'Very high',align:'Cross-team org & directors',doc:'Strategic principles & roadmap',cost:'Multi-team stranded effort',w:620,h:240,fill:'#fbcfe8'}];function draw(){svg.replaceChildren();const idx=root.querySelector('[data-lvl]').selectedIndex;for(let i=3;i>=0;i--){const lvl=levels[i];const active=i===idx;el(svg,'rect',{x:40,y:260-lvl.h,width:lvl.w,height:lvl.h,rx:8,fill:active?lvl.fill:'#f1f5f9',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});el(svg,'text',{x:55,y:280-lvl.h,fill:'#172033','font-weight':'bold','font-size':13},`${lvl.name} (${lvl.who})`);}const cur=levels[idx];el(svg,'rect',{x:680,y:30,width:190,height:220,rx:8,fill:'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:695,y:55,fill:'#172033','font-weight':'bold','font-size':13},cur.name);el(svg,'text',{x:695,y:85,fill:'#475569','font-size':11},`Horizon: ${cur.time}`);el(svg,'text',{x:695,y:115,fill:'#475569','font-size':11},`Ambiguity: ${cur.ambiguity}`);el(svg,'text',{x:695,y:145,fill:'#475569','font-size':11},`Alignment: ${cur.align}`);el(svg,'text',{x:695,y:175,fill:'#475569','font-size':11},`Writing: ${cur.doc}`);el(svg,'text',{x:695,y:205,fill:'#dc2626','font-size':11},`Blast radius: ${cur.cost}`);text(svg,40,25,'Scope expands outward: Each level encompasses the technical and organizational skills of the levels below.');status.textContent=`${cur.name} (${cur.who}): Horizon is ${cur.time}. Ambiguity is ${cur.ambiguity}. Alignment required: ${cur.align}. As scope grows, writing and alignment become primary engineering leverage points.`;}root.querySelector('[data-lvl]').onchange=draw;draw();}

  const first90Days=mount('Three phases of the first 90 days.','Navigate the first 90 days plan','<label>Day <input data-day type="range" min="1" max="90" value="10"></label><label>Phase <select data-phase><option>Phase 1: Land (Days 1–14)</option><option>Phase 2: Learn terrain (Days 15–45)</option><option>Phase 3: Own something (Days 46–90)</option></select></label>');
  if(first90Days){const {root,svg,status}=first90Days;const dayInp=root.querySelector('[data-day]'),phaseSel=root.querySelector('[data-phase]');const phases=[{name:'Land',start:1,end:14,goal:'Dev setup, deploy small change to prod, draw system map, 1-on-1s with peers & PM.',trap:'Acting before understanding: criticizing legacy systems before learning why they exist.'},{name:'Learn the terrain',start:15,end:45,goal:'Shadow on-call, review others’ PRs daily, uncover unwritten rules, agree on 90-day goal.',trap:'Staying silent in meetings or hesitating to ask basic architecture questions.'},{name:'Own something',start:46,end:90,goal:'Deliver small project end-to-end, write first design doc, join on-call, solicit feedback.',trap:'Understanding so long that you never produce a tangible result.'}];function draw(){svg.replaceChildren();const day=+dayInp.value;const pIdx=day<=14?0:day<=45?1:2;phaseSel.selectedIndex=pIdx;phases.forEach((p,i)=>{const x=40+((p.start-1)/90)*820,w=((p.end-p.start+1)/90)*820;const active=i===pIdx;el(svg,'rect',{x,y:80,width:w,height:50,fill:active?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+w/2,y:110,'text-anchor':'middle',fill:'#172033','font-size':12,'font-weight':'bold'},`Days ${p.start}–${p.end}: ${p.name}`);});const needleX=40+((day-1)/90)*820;el(svg,'line',{x1:needleX,y1:60,x2:needleX,y2:150,stroke:'#dc2626','stroke-width':3});text(svg,40,40,`Day ${day} of 90: ${phases[pIdx].name} (Days ${phases[pIdx].start}–${phases[pIdx].end})`);status.textContent=`Day ${day} (${phases[pIdx].name}): Focus: ${phases[pIdx].goal} Pitfall to avoid: ${phases[pIdx].trap}`;}dayInp.oninput=draw;phaseSel.onchange=()=>{const p=phases[phaseSel.selectedIndex];dayInp.value=p.start;draw();};draw();}

  const glueExp=mount('A two-by-two grid. Vertical axis: value to the team.','Turn glue work into visible promotable impact','<label>Quadrant <select data-quad><option>Top-Left: Glue work (High value, low visibility)</option><option>Top-Right: Promotable impact (High value, high visibility)</option><option>Bottom-Left: Busywork (Low value, low visibility)</option><option>Bottom-Right: Preening (Low value, high visibility)</option></select></label><button data-convert>Make glue visible</button>');
  if(glueExp){const {root,svg,status}=glueExp;const quadSel=root.querySelector('[data-quad]');let madeVisible=false;const quads=[{title:'Glue work',val:'High',vis:'Low',examples:'Onboarding newcomers, fixing flaky CI, unblocking PRs, release triage',fill:'#bfdbfe'},{title:'Promotable impact',val:'High',vis:'High',examples:'Core system delivery, published architecture docs, quantified team velocity',fill:'#bbf7d0'},{title:'Busywork',val:'Low',vis:'Low',examples:'Endless code re-formatting, bikeshedding variable names, unnecessary re-writes',fill:'#e2e8f0'},{title:'Preening',val:'Low',vis:'High',examples:'Loud presentations without substance, resume-driven buzzword architecture',fill:'#fed7aa'}];function draw(){svg.replaceChildren();const qIdx=quadSel.selectedIndex;const positions=[{x:60,y:40},{x:460,y:40},{x:60,y:140},{x:460,y:140}];quads.forEach((q,i)=>{const p=positions[i];const active=i===qIdx;el(svg,'rect',{x:p.x,y:p.y,width:380,height:85,rx:8,fill:active?q.fill:'#f8fafc',stroke:active?'#2563eb':'#64748b','stroke-width':active?3:1});el(svg,'text',{x:p.x+15,y:p.y+28,fill:'#172033','font-weight':'bold','font-size':14},q.title);el(svg,'text',{x:p.x+15,y:p.y+50,fill:'#475569','font-size':11},`Value: ${q.val} · Visibility: ${q.vis}`);el(svg,'text',{x:p.x+15,y:p.y+70,fill:'#172033','font-size':11},q.examples);});if(madeVisible||qIdx===0){el(svg,'line',{x1:440,y1:82,x2:455,y2:82,stroke:'#16a34a','stroke-width':4});text(svg,140,250,'Tanya Reilly’s rule: Make glue work visible by tying it directly to business & operational outcomes.');}const cur=quads[qIdx];status.textContent=madeVisible&&qIdx===0?'Tanya Reilly’s strategy: Do not stop doing essential glue work; make it visible and legible to promotion committees. Quantify outcomes: "Reduced new engineer ramp-up from 3 weeks to 4 days", "Fixed 12 flaky tests, saving 15 engineering hours/week".':`${cur.title}: Value to team is ${cur.val}; visibility to leadership is ${cur.vis}. Examples: ${cur.examples}.`;}quadSel.onchange=()=>{madeVisible=false;draw();};root.querySelector('[data-convert]').onclick=()=>{madeVisible=true;quadSel.selectedIndex=0;draw();};draw();}
  const reversibility=mount('Reversibility by impact.','Choose a decision process','<label>Impact <select data-impact><option>Low</option><option>High</option></select></label><label>Reversibility <select data-reverse><option>Easy to reverse</option><option>Hard to reverse</option></select></label>');
  if(reversibility){const {root,svg,status}=reversibility;function draw(){svg.replaceChildren();const impact=root.querySelector('[data-impact]').selectedIndex,reverse=root.querySelector('[data-reverse]').selectedIndex,labels=[['Just decide','Use a checklist'],['Test small; plan rollback','Pre-mortem; ADR; review']];for(let row=0;row<2;row++)for(let col=0;col<2;col++){const x=60+col*400,y=35+(1-row)*105;el(svg,'rect',{x,y,width:380,height:90,rx:8,fill:row===impact&&col===reverse?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+14,y:y+50,fill:'#172033'},labels[row][col]);}text(svg,60,265,'Easy to reverse → harder to reverse; impact rises upward');status.textContent=[['Low impact and reversible: act with a small feedback loop; avoid spending more on the decision than its consequences.','Low impact but hard to reverse: use a checklist to catch avoidable mistakes before committing.'],['High impact but reversible: test on a small scale, define success and prepare a rollback plan.','High impact and hard to reverse: slow down, investigate failure scenarios, write the decision and seek review.']][impact][reverse]+' This is a planning heuristic; thresholds depend on context.';}root.querySelectorAll('select').forEach(e=>e.onchange=draw);draw();}
  const expected=mount('Decision tree. Ship Friday:','Find the decision’s probability break-even','<label>Incident probability (%) <input type="range" min="0" max="100" step="1" value="20"></label>');
  if(expected){const {root,svg,status}=expected;function draw(){svg.replaceChildren();const p=+root.querySelector('input').value/100,ship=10-40*p,test=-2-5*p;const x=p=>80+p*700,y=v=>60+(10-v)*4;el(svg,'line',{x1:80,y1:y(0),x2:780,y2:y(0),stroke:'#94a3b8'});el(svg,'line',{x1:x(0),y1:y(10),x2:x(1),y2:y(-30),stroke:'#2563eb','stroke-width':3});el(svg,'line',{x1:x(0),y1:y(-2),x2:x(1),y2:y(-7),stroke:'#c2410c','stroke-width':3});el(svg,'line',{x1:x(p),y1:40,x2:x(p),y2:230,stroke:'#64748b','stroke-dasharray':'5 5'});el(svg,'circle',{cx:x(p),cy:y(ship),r:6,fill:'#2563eb'});el(svg,'circle',{cx:x(p),cy:y(test),r:6,fill:'#c2410c'});text(svg,20,25,'Blue: ship now · Orange: load test first (utility points)'); for(const v of [10,0,-10,-20,-30])text(svg,25,y(v)+5,v); for(const q of [0,0.25,0.5,0.75,1])text(svg,x(q)-15,245,`${q*100}%`);text(svg,20,265,`p = ${(p*100).toFixed(0)}%; ship EV = ${ship.toFixed(2)}; test EV = ${test.toFixed(2)}`);status.textContent=`${ship>test?'Shipping now':test>ship?'Testing first':'Both options'} has ${ship===test?'equal':'higher'} expected value in this toy model. Break-even p = 12/35 ≈ 34.29%. It assumes testing removes the incident risk and uses the chapter’s fixed utility points. Change the assumptions before treating this as a real recommendation.`;}root.querySelector('input').oninput=draw;draw();}
  const bisect=mount('Bisecting sixteen commits.','Locate the first bad commit','<label>First bad commit <input type="range" min="1" max="16" value="11"></label><button data-step>Test midpoint</button><button data-reset>Reset</button>');
  if(bisect){const {root,svg,status}=bisect;let lo=1,hi=16,count=0;function draw(message){svg.replaceChildren();for(let i=1;i<=16;i++){const x=20+(i-1)*54;el(svg,'rect',{x,y:75,width:47,height:60,rx:5,fill:i<lo?'#bbf7d0':i>=hi?'#fecaca':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+23,y:110,'text-anchor':'middle',fill:'#172033'},i);}text(svg,20,40,`Candidate first-bad interval: [${lo}, ${hi}] · Tests: ${count}`);text(svg,20,180,lo===hi?`First bad commit: ${lo}`:`Next test: commit ${Math.floor((lo+hi)/2)}`);text(svg,20,235,'Known good before commit 1; commit 16 is known bad.');status.textContent=message+' Assumes a deterministic test and a monotone history: once bad, all later commits stay bad.';root.querySelector('[data-step]').disabled=lo===hi;}function reset(){lo=1;hi=16;count=0;draw('Predict whether the midpoint keeps the left or right half.');}root.querySelector('[data-step]').onclick=()=>{const mid=Math.floor((lo+hi)/2),bad=mid>=+root.querySelector('input').value;count++;if(bad)hi=mid;else lo=mid+1;draw(`Commit ${mid} is ${bad?'bad':'good'}; ${bad?'keep it as the upper bound':'exclude it and everything earlier'}.`);};root.querySelector('input').oninput=reset;root.querySelector('[data-reset]').onclick=reset;reset();}
  const shrink=mount('ddmin shrinking an eight-element','Discover a minimal failing input','<p>Toggle elements, then test. The illustrative failure requires both 2 and 6.</p><div data-elements></div><button data-test>Test selected input</button><button data-reset>Reset</button>');
  if(shrink){const {root,svg,status}=shrink;let tests=0;for(let i=1;i<=8;i++){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=true;input.value=i;label.append(input,` ${i}`);root.querySelector('[data-elements]').append(label);}function draw(tested=false){svg.replaceChildren();const selected=[...root.querySelectorAll('input:checked')].map(e=>+e.value),fails=selected.includes(2)&&selected.includes(6);selected.forEach((v,i)=>{el(svg,'rect',{x:25+i*100,y:80,width:80,height:60,rx:6,fill:tested&&fails&&[2,6].includes(v)?'#fecaca':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:60+i*100,y:118,fill:'#172033'},v);});text(svg,20,40,`Selected elements: ${selected.length}; tests run: ${tests}`);status.textContent=!tested?'Selection changed; run the reproducer before drawing a conclusion.':fails?(selected.length===2?'FAIL: {2,6} is 1-minimal: removing either element makes this reproducer pass.':'FAIL: both required elements remain. Try removing a chunk and test again.'):'PASS: the reduced input no longer reproduces the failure. Restore the needed element before shrinking further.';}root.querySelectorAll('input').forEach(e=>e.onchange=()=>draw());root.querySelector('[data-test]').onclick=()=>{tests++;draw(true);};root.querySelector('[data-reset]').onclick=()=>{tests=0;root.querySelectorAll('input').forEach(e=>e.checked=true);draw();};draw();}
  const debugLoop=mount('The debugging loop:','Test a debugging hypothesis','<label>Observed experiment result <select><option>Cache stale; database fresh</option><option>Both cache and database stale</option><option>Intermittent, inconsistent readings</option></select></label><button data-next>Next step</button><button data-reset>Reset</button>');
  if(debugLoop){const {root,svg,status}=debugLoop;let step=0;function draw(){const result=root.querySelector('select').selectedIndex;boxes(svg,['Observe','Hypothesise','Predict','Test','Conclude'],step);text(svg,20,40,'Case: users sometimes see stale scores.');const messages=['Observe the same record and timestamps; define exactly what “stale” means.','Hypothesis: the cache serves an old version while the source database is fresh.','Prediction: reading the same key through cache and directly from the database will give different versions.','Run the comparison under matched conditions. Record both versions and their read times.',result===0?'Prediction survives: evidence supports this cache hypothesis, but does not prove it. Verify the mechanism and test a targeted fix.':result===1?'Prediction failed: the database is stale too. Return to Hypothesise and investigate the upstream write path.':'Unexpected result: return to Observe. Capture timing and repeat controlled measurements before choosing a cause.'];status.textContent=messages[step];root.querySelector('[data-next]').textContent=step===4?(result===1?'Revise hypothesis':result===2?'Observe again':'Start another investigation'):'Next step';}root.querySelector('[data-next]').onclick=()=>{const result=root.querySelector('select').selectedIndex;step=step<4?step+1:result===1?1:0;draw();};function reset(){step=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const hypotheses=mount('A two-by-two map of hypotheses:','Prioritize a hypothesis test','<label>Likelihood <select data-likelihood><option>Likely</option><option>Unlikely</option></select></label><label>Test cost <select data-cost><option>Cheap</option><option>Expensive</option></select></label>');
  if(hypotheses){const {root,svg,status}=hypotheses;function draw(){svg.replaceChildren();const likely=root.querySelector('[data-likelihood]').selectedIndex===0,cheap=root.querySelector('[data-cost]').selectedIndex===0;const labels=[['1. Test first','3. Plan carefully'],['2. Cheap elimination','4. Park for now']];for(let row=0;row<2;row++)for(let col=0;col<2;col++){const x=50+col*410,y=30+row*100;el(svg,'rect',{x,y,width:390,height:85,rx:8,fill:(row===0)===likely&&(col===0)===cheap?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+15,y:y+47,fill:'#172033'},labels[row][col]);}text(svg,30,265,'Cheap → expensive; likely hypotheses are on the upper row.');status.textContent=likely&&cheap?'Run a cheap discriminating test first: what outcome would rule this explanation out?':!likely&&cheap?'A quick check can eliminate an alternative cheaply. Avoid collecting only confirming evidence.':likely?'Design the smallest safe test before paying the full investigation cost. Check for a cheaper discriminating measurement.':'Park this until stronger evidence or cheaper tests justify it. Low likelihood does not mean impossible.';status.textContent+=' This is a heuristic, not a probability calculation; test risk and information gain also matter.';}root.querySelectorAll('select').forEach(e=>e.onchange=draw);draw();}
  const correlation=mount('A correlation ID travelling through','Trace a correlation ID across boundaries','<label>Propagation failure <select><option>None</option><option>Ingest → stream</option><option>Stream → enricher</option><option>Enricher → database</option></select></label><button data-next>Next hop</button><button data-reset>Reset</button>');
  if(correlation){const {root,svg,status}=correlation;let hop=0;function draw(){svg.replaceChildren();const selected=root.querySelector('select').selectedIndex,breakAt=selected===0?Infinity:selected+1,names=['Gateway','Ingest','Stream','Enricher','Database'],carriers=['request header','Lambda context','record payload','consumer context','item field'];names.forEach((name,i)=>{const x=20+i*175;el(svg,'rect',{x,y:70,width:160,height:85,rx:7,fill:i>hop?'#e2e8f0':i>=breakAt?'#fecaca':'#bbf7d0',stroke:'#64748b'});el(svg,'text',{x:x+10,y:100,fill:'#172033'},name);el(svg,'text',{x:x+10,y:135,fill:'#172033'},i>hop?'not reached':i>=breakAt?'ID missing':'trace-42');});text(svg,20,205,`Current carrier: ${carriers[hop]}`);text(svg,20,245,`Logs found by trace-42: ${Math.min(hop+1,breakAt)} of ${hop+1} reached stages`);status.textContent=hop>=breakAt?'Propagation broke at a boundary. Work can still continue, but a query for the original correlation ID misses downstream logs. Preserve it explicitly in messages and stored records.':'The same correlation ID joins logs across different request and event boundaries. It identifies a workflow; it is not itself an idempotency key or a guarantee of causality.';root.querySelector('[data-next]').disabled=hop===4;}root.querySelector('[data-next]').onclick=()=>{hop++;draw();};function reset(){hop=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const solved=mount('The SOLVED loop:','Practice the SOLVED feedback loop','<button data-next>Complete this step</button><button data-counter>Counterexample</button><button data-model>Model was wrong</button><button data-stuck>Stuck: restate</button><button data-reset>Reset</button>');
  if(solved){const {root,svg,status}=solved;let stage=0;const names=['State','Organise','Look','Venture','Examine','Deliver'],outputs=['Write inputs, outputs, constraints and a checkable definition of done.','Name state, relationships and what can change. Make assumptions explicit.','Work through tiny, empty, extreme and counterintuitive cases.','Propose a baseline, then an improved approach and why it should work.','Try to break the approach. Check correctness, termination, cost and failure modes.','Present the result, tradeoffs, risks and next steps. Record what you learned.'];function draw(message=''){svg.replaceChildren();names.forEach((name,i)=>{const x=20+(i%3)*290,y=35+Math.floor(i/3)*95;el(svg,'rect',{x,y,width:265,height:70,rx:8,fill:i===stage?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+15,y:y+40,fill:'#172033'},`${i+1}. ${name}`);});status.textContent=(message?message+' ':'')+outputs[stage];root.querySelector('[data-counter]').disabled=root.querySelector('[data-model]').disabled=stage!==4;root.querySelector('[data-next]').disabled=stage===5;}root.querySelector('[data-next]').onclick=()=>{stage++;draw();};root.querySelector('[data-counter]').onclick=()=>{stage=3;draw('The approach failed a case; return to Venture.');};root.querySelector('[data-model]').onclick=()=>{stage=1;draw('The representation was wrong; return to Organise.');};root.querySelector('[data-stuck]').onclick=()=>{stage=0;draw('Restate the actual question and check assumptions.');};root.querySelector('[data-reset]').onclick=()=>{stage=0;draw();};draw();}
  const pressure=mount('The pressure ladder:','Climb the practice pressure ladder','<button data-success>Successful practice</button><button data-miss>Needs more practice</button><button data-down>Reduce pressure</button><button data-reset>Reset</button>');
  if(pressure){const {root,svg,status}=pressure;let level=0,streak=0;const levels=['Untimed alone','Timed alone','Talk aloud','Record yourself','Mock with a peer','Real interview'];function draw(message){svg.replaceChildren();levels.forEach((name,i)=>{const x=20+i*140,y=185-i*27;el(svg,'rect',{x,y,width:132,height:50,rx:5,fill:i===level?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+5,y:y+30,fill:'#172033','font-size':14},name);});text(svg,20,265,`Current: ${levels[level]}; successful practices in a row: ${streak}/2`);status.textContent=message+' The two-success rule is a practice heuristic, not a measure of personal worth or a guarantee of interview outcomes.';}root.querySelector('[data-success]').onclick=()=>{streak++;if(streak===2&&level<5){level++;streak=0;draw('Two successes: try the next pressure level.');}else if(level===5){streak=Math.min(streak,2);draw('Debrief the experience and choose what to practice next.');}else draw('One success: repeat at the same level before increasing pressure.');};root.querySelector('[data-miss]').onclick=()=>{streak=0;draw('Stay at this level and choose one specific skill to improve.');};root.querySelector('[data-down]').onclick=()=>{level=Math.max(0,level-1);streak=0;draw('Reduce pressure and rebuild consistency.');};root.querySelector('[data-reset]').onclick=()=>{level=streak=0;draw('Start with an untimed problem alone.');};draw('Start with an untimed problem alone.');}
  const daily=mount('The daily loop.','Allocate a daily deliberate-practice session','<label>Available minutes <input type="range" min="30" max="90" step="5" value="60"></label><button data-next>Complete phase</button><button data-reset>Start session</button>');
  if(daily){const {root,svg,status}=daily;let phase=0;function draw(){svg.replaceChildren();const total=+root.querySelector('input').value,minutes=[10,total-20,10],labels=['Retrieval','Deliberate practice','Debrief'],colors=['#bfdbfe','#bbf7d0','#fed7aa'];let x=20;labels.forEach((label,i)=>{const width=minutes[i]/total*840;el(svg,'rect',{x,y:80,width,height:75,fill:colors[i],stroke:phase===i?'#172033':'#94a3b8','stroke-width':phase===i?4:1});text(svg,x+5,185,`${minutes[i]}m`);x+=width;});text(svg,20,35,`${total} minutes: 10 retrieval + ${total-20} practice + 10 debrief`);const messages=['Retrieve from memory before checking answers; identify cards needing review.','Work on one problem using SOLVED. Target a specific weakness and test your reasoning.','Write a journal line and a small number of useful retrieval prompts for future review.','Session complete. New cards feed future retrieval; reflect on quality, not just time spent.'];status.textContent=messages[phase]+' The adjustable schedule is illustrative; shorter sessions may need a different allocation.';root.querySelector('[data-next]').disabled=phase===3;}root.querySelector('[data-next]').onclick=()=>{phase++;draw();};function reset(){phase=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('input').oninput=reset;draw();}
  const sticks=mount('Piles from 0 to 16 sticks','Find a winning move in the take-away game','<label>Starting pile <input type="range" min="1" max="16" value="7"></label><button data-take="1">Take 1</button><button data-take="2">Take 2</button><button data-take="3">Take 3</button><button data-reset>Reset pile</button>');
  if(sticks){const {root,svg,status}=sticks;let pile=7,turn=1;function draw(message){svg.replaceChildren();for(let n=0;n<=16;n++){const x=20+(n%9)*96,y=50+Math.floor(n/9)*90;el(svg,'rect',{x,y,width:85,height:65,rx:6,fill:n===pile?'#fed7aa':n%4===0?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+12,y:y+27,fill:'#172033'},`${n}: ${n%4===0?'P':'N'}`);}text(svg,20,255,`Pile ${pile}; ${pile?'player '+turn+' to move':'player '+(3-turn)+' took the last stick and wins'}`);status.textContent=message+' Normal play: taking the last stick wins. P means losing for the next player under optimal play; N means a winning move exists. Multiples of 4 are P because every allowed move reaches N.';root.querySelectorAll('[data-take]').forEach(b=>b.disabled=+b.dataset.take>pile);}root.querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{const take=+b.dataset.take;pile-=take;turn=3-turn;draw(pile&&pile%4!==0?`The next player can take ${pile%4} to reach a multiple of 4.`:'Every available reply leaves a multiple of 4.');});function reset(){pile=+root.querySelector('input').value;turn=1;draw('Predict a move before taking sticks.');}root.querySelector('input').oninput=reset;root.querySelector('[data-reset]').onclick=reset;draw('From 7, taking 3 leaves the opponent a P-position.');}
  const monty=mount('Probability tree for Monty Hall.','Enumerate Monty Hall outcomes','<label>Car location <select><option>Door 1</option><option>Door 2</option><option>Door 3</option></select></label><label>First pick <select data-pick><option>Door 1</option><option>Door 2</option><option>Door 3</option></select></label><button data-reveal>Host reveals a goat</button><button data-switch>Switch</button><button data-stay>Stay</button><button data-reset>Reset</button>');
  if(monty){const {root,svg,status}=monty;let revealed=false,choice=null;function draw(){svg.replaceChildren();const car=root.querySelector('select').selectedIndex,pick=root.querySelector('[data-pick]').selectedIndex,host=[0,1,2].find(i=>i!==car&&i!==pick),alternative=[0,1,2].find(i=>i!==pick&&i!==host);for(let i=0;i<3;i++){const x=40+i*280;el(svg,'rect',{x,y:65,width:240,height:95,rx:8,fill:i===choice?'#fed7aa':i===pick?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+15,y:100,fill:'#172033'},`Door ${i+1}${i===pick?' (first pick)':''}`);el(svg,'text',{x:x+15,y:135,fill:'#172033'},choice!==null?(i===car?'car':'goat'):revealed&&i===host?'goat revealed':'closed');}text(svg,20,225,'Exact enumeration over 3 equally likely car locations: stay wins 1, switch wins 2.');status.textContent=choice!==null?(choice===car?'You win the car.':'You chose a goat.')+' Repeated random games are not needed to establish the 1/3 versus 2/3 result.':revealed?`The informed host opens door ${host+1}. The remaining alternative is door ${alternative+1}.`:'The host knows the car location, always opens an unchosen goat door and always offers a switch. If two goats are available, this example picks the lower-numbered door.';root.querySelector('[data-reveal]').disabled=revealed;root.querySelector('[data-switch]').disabled=root.querySelector('[data-stay]').disabled=!revealed||choice!==null;}root.querySelector('[data-reveal]').onclick=()=>{revealed=true;draw();};root.querySelector('[data-switch]').onclick=()=>{const car=root.querySelector('select').selectedIndex,pick=root.querySelector('[data-pick]').selectedIndex,host=[0,1,2].find(i=>i!==car&&i!==pick);choice=[0,1,2].find(i=>i!==pick&&i!==host);draw();};root.querySelector('[data-stay]').onclick=()=>{choice=root.querySelector('[data-pick]').selectedIndex;draw();};function reset(){revealed=false;choice=null;draw();}root.querySelectorAll('select').forEach(e=>e.onchange=reset);root.querySelector('[data-reset]').onclick=reset;draw();}
  const buses=mount('A one-hour timeline with buses','Change bus bunching while preserving the average gap','<label>Short gap (minutes) <input type="range" min="1" max="10" value="2"></label>');
  if(buses){const {root,svg,status}=buses;function draw(){svg.replaceChildren();const a=+root.querySelector('input').value,b=20-a,wait=(a*a+b*b)/40;let time=0;for(let i=0;i<6;i++){const gap=i%2===0?a:b;el(svg,'rect',{x:25+time*13,y:80,width:gap*13,height:65,fill:i%2===0?'#bfdbfe':'#fed7aa',stroke:'#64748b'});text(svg,25+time*13,175,`${time}m`);time+=gap;}text(svg,20,35,`Gaps alternate ${a} and ${b} minutes; mean gap stays 10 minutes`);text(svg,20,225,`Random-time expected wait: (${a}² + ${b}²) / (2 × 20) = ${wait.toFixed(2)} minutes`);status.textContent=`A random arrival lands in a long gap with probability ${(b/20*100).toFixed(0)}%. Gap selection is length-biased; waiting within a selected gap averages half its length. Assumes independent uniform arrival times and a repeating schedule. Regular 10-minute service minimizes this mean wait at 5 minutes.`;}root.querySelector('input').oninput=draw;draw();}
  const prisoners=mount('Eight boxes whose contents','Follow a permutation cycle through boxes','<label>Prisoner <select><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option></select></label><button data-open>Open next box</button><button data-reset>Reset</button>');
  if(prisoners){const {root,svg,status}=prisoners,contents=[4,6,8,7,3,1,2,5];let opened=[],next=1,found=false;function draw(){svg.replaceChildren();const who=+root.querySelector('select').value;contents.forEach((value,i)=>{const x=20+i*108;el(svg,'rect',{x,y:75,width:95,height:80,rx:6,fill:opened.includes(i+1)?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+10,y:105,fill:'#172033'},`Box ${i+1}`);el(svg,'text',{x:x+10,y:138,fill:'#172033'},opened.includes(i+1)?`holds ${value}`:'closed');});text(svg,20,205,`Prisoner ${who}; opened ${opened.length}/4; path: ${opened.join(' → ')||'none'}`);status.textContent=found?'Found your number within the budget. Prisoners on the 3-cycle succeed.':opened.length===4?'Budget exhausted without your number. Prisoners on the 5-cycle need a fifth opening, so the group fails.':`Open box ${next} next: start with your own number, then follow the number found inside. The whole group succeeds exactly when every cycle length is at most 4.`;root.querySelector('[data-open]').disabled=found||opened.length===4;}root.querySelector('[data-open]').onclick=()=>{opened.push(next);const value=contents[next-1];found=value===+root.querySelector('select').value;next=value;draw();};function reset(){opened=[];next=+root.querySelector('select').value;found=false;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const tuners=mount('Decomposition tree for the number','Change the assumptions in a Fermi estimate','<label>Population (millions) <input data-pop type="range" min="1" max="5" step="0.1" value="2.7"></label><label>People per household <input data-house type="range" min="1" max="5" step="0.1" value="2.5"></label><label>Households with a piano (%) <input data-piano type="range" min="1" max="20" value="5"></label><label>Tunings per piano per year <input data-frequency type="range" min="0.5" max="3" step="0.5" value="1"></label><label>Tunings per tuner per day <input data-capacity type="range" min="1" max="8" value="4"></label>');
  if(tuners){const {root,svg,status}=tuners;function draw(){svg.replaceChildren();const get=k=>+root.querySelector(`[data-${k}]`).value,pop=get('pop')*1e6,house=get('house'),piano=get('piano')/100,freq=get('frequency'),capacity=get('capacity')*250,homes=pop/house,demand=homes*piano*freq,result=demand/capacity;text(svg,20,40,`Households: ${pop.toLocaleString()} people / ${house} ≈ ${Math.round(homes).toLocaleString()}`);text(svg,20,95,`Pianos: households × ${(piano*100).toFixed(0)}% ≈ ${Math.round(homes*piano).toLocaleString()}`);text(svg,20,150,`Annual demand: pianos × ${freq} ≈ ${Math.round(demand).toLocaleString()} tunings`);text(svg,20,205,`Annual capacity: ${get('capacity')} per day × 250 days = ${capacity}`);text(svg,20,260,`Estimated full-time tuners: demand / capacity ≈ ${result.toFixed(1)}`);status.textContent='These are the chapter’s illustrative assumptions, not a current city census. Doubling a numerator doubles the estimate; doubling household size or tuner capacity halves it. Improve the least certain, most influential assumption before refining arithmetic.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const retry=mount('The duplicate mechanism.','Compare producer retry policies','<label>Retry policy <select><option>Retry all; regenerate IDs</option><option>Retry all; preserve IDs</option><option>Retry failed records; preserve IDs</option></select></label><button data-next>Next attempt</button><button data-reset>Reset</button>');
  if(retry){const {root,svg,status}=retry;let attempt=0;function draw(){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex,counts=attempt===0?[0,0,0,0,0]:attempt===1?[1,1,0,1,1]:mode===0?[2,2,1,2,2]:[1,1,1,1,1],deliveries=attempt===0?0:attempt===1?4:mode===2?5:9;counts.forEach((n,i)=>{const x=20+i*175;el(svg,'rect',{x,y:75,width:155,height:90,rx:8,fill:n>1?'#fecaca':'#bfdbfe',stroke:'#64748b'});el(svg,'text',{x:x+15,y:110,fill:'#172033'},`Record ${'ABCDE'[i]}`);el(svg,'text',{x:x+15,y:145,fill:'#172033'},`effects: ${n}`);});text(svg,20,215,`Accepted deliveries: ${deliveries}; consumer effects: ${counts.reduce((a,b)=>a+b,0)}`);status.textContent=attempt===0?'Attempt 1 will send A–E. Only C is throttled.':attempt===1?'A, B, D and E succeeded; C failed. Predict the retry’s effect before stepping.':mode===0?'All records get fresh IDs: event-ID deduplication cannot recognize the same business records. Four effects are duplicated.':mode===1?'Stable IDs let a durable idempotent consumer suppress four redeliveries. Network and processing work are still wasted.':'Only C is retried, using its stable ID. All five records have one effect. This assumes accurate per-record results and atomic durable deduplication with the effect.';root.querySelector('[data-next]').disabled=attempt===2;}root.querySelector('[data-next]').onclick=()=>{attempt++;draw();};function reset(){attempt=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const investigation=mount('Four-day timeline of the investigation.','Follow the evidence through an investigation','<label>Day <input type="range" min="1" max="4" value="1"></label>');
  if(investigation){const {root,svg,status}=investigation;const facts=['Different event IDs mean event-ID deduplication cannot catch the repeated business records.','Testing app double-submit did not explain the symptom. Record the failed prediction and the remaining questions.','Throttling aligns with duplicate days. Inspect producer handling of per-record failures and ID regeneration.','Fix retry scope and stable IDs, add regression coverage, clean up duplicates and record the mechanism.'];function draw(){const day=+root.querySelector('input').value;boxes(svg,['Problem doc','Experiment log','Open questions','Decision record'],day-1);text(svg,20,40,`Day ${day}: preserve evidence and reasoning between sessions`);status.textContent=facts[day-1]+' A failed hypothesis narrows the search when its test and outcome are recorded.';}root.querySelector('input').oninput=draw;draw();}
  const maptrace=mount('Map then trace:','Trace one event through the system map','<button data-next>Next boundary</button><button data-reset>Reset</button>');
  if(maptrace){const {root,svg,status}=maptrace;let hop=0;const labels=['API','Producer','Stream','Consumer','Enriched table'],questions=['What request entered, and what business identity does it carry?','Where are event IDs assigned, and how are partial failures retried?','Which records were accepted, in what shard and sequence?','What is the deduplication key, and is its check atomic with the effect?','Which durable row proves the outcome, and how does it map back to the input?'];function draw(){boxes(svg,labels,hop);text(svg,20,40,`Boundary ${hop+1}/5: follow the same business event`);status.textContent=questions[hop]+' Trace identity, state and call semantics across this boundary; a system map alone does not establish what happened to one event.';root.querySelector('[data-next]').disabled=hop===4;}root.querySelector('[data-next]').onclick=()=>{hop++;draw();};root.querySelector('[data-reset]').onclick=()=>{hop=0;draw();};draw();}
  const errorProduct=mount('Error bars on a logarithmic scale.','Compare independent and shared estimation errors','<label>Factors <input type="range" min="1" max="10" value="6"></label><label>Error structure <select><option>Independent factors</option><option>Same error in every factor</option></select></label>');
  if(errorProduct){const {root,svg,status}=errorProduct;function draw(){svg.replaceChildren();const n=+root.querySelector('input').value,shared=root.querySelector('select').selectedIndex===1;let seed=246813579;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}const logs=[];for(let trial=0;trial<10000;trial++){let sum=0;if(shared)sum=n*(2*random()-1);else for(let i=0;i<n;i++)sum+=2*random()-1;logs.push(sum);}logs.sort((a,b)=>a-b);const abs=logs.map(Math.abs).sort((a,b)=>a-b),medianFold=2**abs[5000],centralFold=2**abs[9000],bins=Array(40).fill(0);for(const value of logs)bins[Math.min(39,Math.floor((value+n)/(2*n)*40))]++;const max=Math.max(...bins);bins.forEach((count,i)=>el(svg,'rect',{x:45+i*20,y:210-count/max*150,width:18,height:count/max*150,fill:shared?'#fed7aa':'#bfdbfe'}));text(svg,20,30,`${n} factors; 10,000 reproducible trials; each factor is log-uniform from 1/2 to 2`);for(const v of [-n,0,n])text(svg,45+(v+n)/(2*n)*800-10,240,`2^${v}`);status.textContent=`Median absolute error factor ≈ ${medianFold.toFixed(2)}×; 90% absolute error factor ≈ ${centralFold.toFixed(2)}×; worst-case bound ${2**n}×. ${shared?'Errors reinforce because they share one source.':'Independent signed log-errors can cancel.'} This distribution is an explicit model, not a confidence statement about an actual estimate.`;}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const ooda=mount('The OODA loop applied','Choose and re-evaluate an incident response','<label>After action <select><option>Backlog is draining</option><option>No improvement</option><option>New side effect appears</option></select></label><button data-next>Next phase</button><button data-reset>Reset</button>');
  if(ooda){const {root,svg,status}=ooda;let phase=0;function draw(){boxes(svg,['Observe','Orient','Decide','Act','Observe again'],phase);const result=root.querySelector('select').selectedIndex,messages=['Capture impact, error rate and backlog slope. Establish a timestamped baseline.','Compare symptoms with recent changes and the system model. Separate observations from guesses.','Pick the safest reversible mitigation and name its owner, expected signal and rollback criterion.','Apply one controlled change and announce it with the next checkpoint.',result===0?'Backlog is draining. Continue monitoring until recovery and customer impact are verified.':result===1?'No improvement: revise orientation and test another hypothesis; do not repeat the same action blindly.':'A new side effect appeared: assess reverting the action, then re-observe the system.'];status.textContent=messages[phase];root.querySelector('[data-next]').textContent=phase===4?'Re-orient':'Next phase';}root.querySelector('[data-next]').onclick=()=>{phase=phase===4?1:phase+1;draw();};function reset(){phase=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const incidentTime=mount('Timeline of the incident.','Move the rollback and inspect backlog recovery','<label>Rollback complete (minutes after 14:02) <input type="range" min="5" max="40" value="27"></label>');
  if(incidentTime){const {root,svg,status}=incidentTime;function draw(){svg.replaceChildren();const rollback=+root.querySelector('input').value,peak=.4*rollback,drain=peak/(10.8/22),end=rollback+drain,x=t=>50+t*11,y=v=>220-v*10;el(svg,'line',{x1:50,y1:220,x2:840,y2:220,stroke:'#94a3b8'});el(svg,'line',{x1:50,y1:y(5),x2:840,y2:y(5),stroke:'#c2410c','stroke-dasharray':'5 5'});el(svg,'path',{d:`M ${x(0)} ${y(0)} L ${x(rollback)} ${y(peak)} L ${x(end)} ${y(0)}`,fill:'none',stroke:'#2563eb','stroke-width':4});text(svg,20,30,`Rollback at +${rollback}m; peak iterator age ≈ ${peak.toFixed(1)}m`);text(svg,20,255,`Backlog clears at +${end.toFixed(1)}m; orange line = 5-minute alert threshold`);status.textContent=`Model: lag grows 0.4 minutes per elapsed minute until rollback, then drains at ${(10.8/22).toFixed(2)} lag-minutes/minute. Default reproduces ≈10.8m peak and +49m clearance (14:51). Earlier mitigation reduces both peak and recovery time. A zero backlog alone is not proof that all customer impact is resolved.`;}root.querySelector('input').oninput=draw;draw();}
  const defenses=mount('Swiss cheese model of the worked incident:','Close gaps in layered incident defences','<label><input data-layer="0" type="checkbox"> Review catches the retry bug</label><label><input data-layer="1" type="checkbox"> Staging exercises throttling</label><label><input data-layer="2" type="checkbox"> Canary catches the regression</label><label><input data-layer="3" type="checkbox"> Alert triggers prompt mitigation</label>');
  if(defenses){const {root,svg,status}=defenses;function draw(){svg.replaceChildren();const checked=[...root.querySelectorAll('input')].map(e=>e.checked),first=checked.indexOf(true),names=['Review','Staging','Canary','Alert'];names.forEach((name,i)=>{const x=90+i*200;el(svg,'rect',{x,y:65,width:100,height:145,rx:7,fill:checked[i]?'#bbf7d0':'#fed7aa',stroke:'#64748b'});if(!checked[i])el(svg,'circle',{cx:x+50,cy:135,r:22,fill:'#fff',stroke:'#64748b'});text(svg,x-10,245,name);});el(svg,'line',{x1:20,y1:135,x2:first===-1?850:140+first*200,y2:135,stroke:'#dc2626','stroke-width':4});status.textContent=first===-1?'All four gaps align: the defect reaches users and mitigation is delayed.':first===3?'Earlier defences miss the defect. Alerting limits duration after symptoms begin; it does not prevent the defect reaching production.':`${names[first]} detects the issue before broad impact in this simplified scenario. Keep independent layers: any individual defence can miss a different failure.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const flag=mount('Dutch national flag invariant:','Maintain the three-region partition invariant','<label>Input <select><option>1,2,0</option><option>2,0,2,1,1,0</option><option>2,2,2</option><option>0,0,0</option></select></label><button data-next>Inspect mid</button><button data-reset>Reset</button>');
  if(flag){const {root,svg,status}=flag;let a,lo,mid,hi;function draw(message){svg.replaceChildren();a.forEach((v,i)=>{const x=20+i*130;el(svg,'rect',{x,y:75,width:110,height:65,rx:7,fill:i<lo?'#bfdbfe':i<mid?'#bbf7d0':i>hi?'#fed7aa':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+50,y:115,fill:'#172033'},v);text(svg,x+35,170,`i=${i}`);});text(svg,20,35,`lo=${lo}; mid=${mid}; hi=${hi}`);text(svg,20,220,'[0,lo): 0s · [lo,mid): 1s · [mid,hi]: unknown · (hi,n): 2s');status.textContent=message;root.querySelector('[data-next]').disabled=mid>hi;}function reset(){a=root.querySelector('select').value.split(',').map(Number);lo=mid=0;hi=a.length-1;draw('The unknown region is the only part that needs inspection.');}root.querySelector('[data-next]').onclick=()=>{const value=a[mid];if(value===0){[a[lo],a[mid]]=[a[mid],a[lo]];lo++;mid++;draw('0: swap with lo, then advance lo and mid. The known regions remain valid.');}else if(value===1){mid++;draw('1: extend the known-1 region by advancing mid.');}else{[a[mid],a[hi]]=[a[hi],a[mid]];hi--;draw('2: swap with hi and decrease hi. Keep mid fixed: its incoming value has not been inspected.');}if(mid>hi)status.textContent+=' Finished: the unknown region is empty.';};root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const domino=mount('An 8 by 8 chessboard','Test the chessboard color invariant','<label>Removed squares <select><option>Opposite corners (two dark)</option><option>Adjacent corners (opposite colors)</option><option>No squares removed</option></select></label>');
  if(domino){const {root,svg,status}=domino;function draw(){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex,removed=mode===0?[0,63]:mode===1?[0,7]:[],counts=[0,0];for(let r=0;r<8;r++)for(let c=0;c<8;c++){const id=r*8+c,color=(r+c)%2,missing=removed.includes(id);if(!missing)counts[color]++;el(svg,'rect',{x:40+c*27,y:25+r*27,width:27,height:27,fill:missing?'none':color?'#e2e8f0':'#475569',stroke:'#94a3b8'});if(missing)el(svg,'path',{d:`M ${43+c*27} ${28+r*27} l21 21 m0 -21 l-21 21`,stroke:'#dc2626','stroke-width':2});}text(svg,310,80,`Dark: ${counts[0]}; light: ${counts[1]}`);text(svg,310,130,'Every domino covers one of each color.');text(svg,310,180,`Squares left: ${counts[0]+counts[1]}`);status.textContent=counts[0]!==counts[1]?'Impossible: unequal color counts cannot be covered by dominoes, regardless of placement.':mode===1?'Color counts match. This necessary test no longer proves impossibility. In this particular board, tile each remaining column vertically: both shortened end columns have six cells.':'The intact board is tileable, for example by horizontal dominoes. Equal color counts alone do not prove tileability for arbitrary shapes.';}root.querySelector('select').onchange=draw;draw();}
  const lockOrder=mount('Left: three threads form a wait-for cycle,','Break a circular wait with a global lock order','<label><input type="checkbox"> Enforce increasing lock rank</label><button data-next>Next request</button><button data-reset>Reset</button>');
  if(lockOrder){const {root,svg,status}=lockOrder;let step=0;function draw(){svg.replaceChildren();const ordered=root.querySelector('input').checked,names=['T1: holds A','T2: holds B','T3: holds C'];names.forEach((name,i)=>{const x=30+i*290;el(svg,'rect',{x,y:75,width:260,height:70,rx:8,fill:'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+10,y:115,fill:'#172033'},name);if(step>i)text(svg,x+10,190,i===0?'requests B':i===1?'requests C':ordered?'request A forbidden':'requests A');});status.textContent=step<3?'Each thread holds one resource. Step through the pending acquisitions.':ordered?'The C→A acquisition violates increasing order and is rejected before it waits. The program must release/retry safely or acquire all locks in order; rejection alone does not complete its work.':'All three hold a lock and wait for the next: T1→T2→T3→T1. With exclusive non-preemptible locks, this is deadlock.';root.querySelector('[data-next]').disabled=step===3;}root.querySelector('[data-next]').onclick=()=>{step++;draw();};function reset(){step=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('input').onchange=reset;draw();}
  const reverse=mount('Forward from (1,1)','Undo a branching search one move at a time','<label>Target <select><option>5,8</option><option>8,5</option><option>2,2</option><option>1,1</option></select></label><button data-next>Undo last move</button><button data-reset>Reset</button>');
  if(reverse){const {root,svg,status}=reverse;let a=5,b=8,path=[[5,8]];function draw(message){svg.replaceChildren();text(svg,20,45,`Current point: (${a}, ${b})`);text(svg,20,110,'Forward moves: (x,y) → (x+y,y) or (x,x+y)');text(svg,20,165,'Backward: subtract the smaller coordinate from the larger.');text(svg,20,225,path.map(p=>'('+p.join(',')+')').join(' → '));status.textContent=a===1&&b===1?'Reached (1,1). Reversing the chain gives a valid forward solution.':a===b?'Equal coordinates above 1: subtraction reaches zero, so this target is unreachable from (1,1).':message;root.querySelector('[data-next]').disabled=a===b;}root.querySelector('[data-next]').onclick=()=>{if(a>b)a-=b;else b-=a;path.push([a,b]);draw('For positive coordinates, the larger coordinate identifies the unique preceding move.');};function reset(){[a,b]=root.querySelector('select').value.split(',').map(Number);path=[[a,b]];draw('Predict the unique parent before undoing.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw('Start at the target instead of enumerating forward branches.');}
  const meetingSweep=mount('Five meetings A to E','Sweep meeting boundaries to count rooms','<label>Time <input type="range" min="0" max="11" step="0.5" value="3"></label>');
  if(meetingSweep){const {root,svg,status}=meetingSweep,meetings=[[1,4],[2,6],[3,5],[7,9],[8,10]];function draw(){svg.replaceChildren();const t=+root.querySelector('input').value,active=meetings.filter(([s,e])=>s<=t&&t<e).length;meetings.forEach(([s,e],i)=>{const y=30+i*38;el(svg,'rect',{x:70+s*65,y,width:(e-s)*65,height:28,rx:4,fill:s<=t&&t<e?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});text(svg,10,y+22,`${'ABCDE'[i]}`);});el(svg,'line',{x1:70+t*65,y1:20,x2:70+t*65,y2:225,stroke:'#dc2626','stroke-width':3});text(svg,20,260,`Time ${t}: ${active} active meetings; maximum over the schedule = 3`);status.textContent='Intervals are [start,end): a room is free exactly at the end time. Each start contributes +1 and each end −1; apply ends before starts at tied times. The peak running count is the minimum room count.';}root.querySelector('input').oninput=draw;draw();}
  const medianGrid=mount('A 3 by 5 grid with people','Move the meeting point and minimize total walking','<label>Meeting row <input data-row type="range" min="0" max="2" value="0"></label><label>Meeting column <input data-col type="range" min="0" max="4" value="2"></label>');
  if(medianGrid){const {root,svg,status}=medianGrid,people=[[0,0],[0,4],[2,2]];function draw(){svg.replaceChildren();const r=+root.querySelector('[data-row]').value,c=+root.querySelector('[data-col]').value,rows=people.reduce((a,p)=>a+Math.abs(p[0]-r),0),cols=people.reduce((a,p)=>a+Math.abs(p[1]-c),0);for(let i=0;i<3;i++)for(let j=0;j<5;j++){const person=people.some(p=>p[0]===i&&p[1]===j),meet=i===r&&j===c;el(svg,'rect',{x:30+j*70,y:30+i*65,width:65,height:60,fill:meet?'#fed7aa':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:45+j*70,y:65+i*65,fill:'#172033'},person?(meet?'P+M':'P'):meet?'M':'');}text(svg,410,90,`Row cost ${rows} + column cost ${cols}`);text(svg,410,140,`Total distance: ${rows+cols}`);text(svg,20,260,'Coordinate medians: row 0, column 2; minimum total = 6');status.textContent=rows+cols===6?'At the optimum. Manhattan distance separates into two independent one-dimensional sums, each minimized at a median.':'Move toward the median of each coordinate. This assumes unobstructed movement with Manhattan distance, not Euclidean distance or shortest paths around walls.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const batchSplit=mount(location.pathname.endsWith('sys-aws.html')?'A batch of eight records with record 6 poisoned.':'A batch of 8 records r1 to r8','Bisect a failed batch to isolate its poison record','<label>Poison record <select><option>6</option><option>1</option><option>4</option><option>8</option></select></label><button data-next>Test next sub-batch</button><button data-reset>Reset</button>');
  if(batchSplit){const {root,svg,status}=batchSplit;let queue=[[1,8]],tested=[],isolated=false;function draw(message){svg.replaceChildren();const last=tested.at(-1);for(let i=1;i<=8;i++){const inLast=last&&i>=last[0]&&i<=last[1];el(svg,'rect',{x:20+(i-1)*108,y:70,width:96,height:65,rx:6,fill:inLast?(last[2]?'#fecaca':'#bbf7d0'):'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:40+(i-1)*108,y:110,fill:'#172033'},`r${i}`);}text(svg,20,185,`Pending: ${queue.map(([a,b])=>a===b?'r'+a:`r${a}–r${b}`).join(', ')||'none'}`);text(svg,20,235,`Batch tests: ${tested.length}; poison isolated: ${isolated?'yes':'no'}`);text(svg,20,270,'Per-record attempts: '+Array.from({length:8},(_,i)=>tested.filter(([a,b])=>a<=i+1&&i+1<=b).length).join(', '));status.textContent=message;root.querySelector('[data-next]').disabled=!queue.length;}root.querySelector('[data-next]').onclick=()=>{const [a,b]=queue.shift(),poison=+root.querySelector('select').value,fail=a<=poison&&poison<=b;tested.push([a,b,fail]);if(fail){if(a===b)isolated=true;else{const m=Math.floor((a+b)/2);queue.unshift([a,m],[m+1,b]);}}draw(fail?(a===b?`r${a} is poison: isolate for failure handling.`:'Batch fails: split in half and test both children.'):'Batch succeeds: no need to split this part. Retries can repeat effects; handlers still need idempotency.');};function reset(){queue=[[1,8]];tested=[];isolated=false;draw('Test the whole batch, then split only failed batches.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const philosophers=mount('Five philosophers P0 to P4','Schedule philosophers one fork at a time','<label>Policy <select><option>Every philosopher takes left first</option><option>Always take lower-numbered fork first</option></select></label><div data-actors></div><button data-reset>Reset</button>');
  if(philosophers){const {root,svg,status}=philosophers;let owners=Array(5).fill(null),eaten=Array(5).fill(0);for(let i=0;i<5;i++){const b=document.createElement('button');b.textContent=`Advance P${i}`;b.onclick=()=>advance(i);root.querySelector('[data-actors]').append(b);}function forks(i){const f=[i,(i+1)%5];return root.querySelector('select').selectedIndex===1?f.sort((a,b)=>a-b):f;}function draw(message){svg.replaceChildren();for(let i=0;i<5;i++){const x=20+i*175;el(svg,'rect',{x,y:65,width:155,height:100,rx:7,fill:'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+10,y:95,fill:'#172033'},`F${i}: ${owners[i]===null?'free':'P'+owners[i]}`);el(svg,'text',{x:x+10,y:135,fill:'#172033'},`P${i} ate: ${eaten[i]}`);}const holding=owners.filter(v=>v!==null).length,deadlock=holding===5&&Array.from({length:5},(_,i)=>owners.filter(v=>v===i).length).every(n=>n===1);text(svg,20,225,deadlock?'Circular wait: all five hold one fork and cannot acquire the other.':'Advance a philosopher: acquire first, acquire second, then eat and release.');status.textContent=message+' Global lock order removes circular wait, but scheduling fairness is still needed to avoid starvation.';}function advance(i){const order=forks(i),held=order.filter(f=>owners[f]===i);if(held.length===2){order.forEach(f=>owners[f]=null);eaten[i]++;draw(`P${i} eats and releases both forks.`);return;}const wanted=order[held.length];if(owners[wanted]===null){owners[wanted]=i;draw(`P${i} acquires F${wanted}.`);}else draw(`P${i} waits for F${wanted}, held by P${owners[wanted]}.`);}function reset(){owners=Array(5).fill(null);eaten=Array(5).fill(0);draw('Choose the acquisition policy, then schedule steps.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw('With left-first, advance each philosopher once to create circular wait.');}
  const primitive=mount('Four columns. Mutual exclusion:','Choose a primitive from the required relationship','<label>Requirement <select><option>One at a time</option><option>B must wait for A</option><option>At most N at once</option><option>K parties meet before proceeding</option></select></label>');
  if(primitive){const {root,svg,status}=primitive;const labels=['Exclusion','Ordering','Capacity','Rendezvous'],answers=['Protect the shared invariant with a lock, atomic operation or suitable concurrent collection. A thread-safe container does not make a multi-step transaction atomic.','Represent completion with an event, future, latch or condition predicate. A condition wait must recheck its predicate in a loop.','Bound concurrent use with a semaphore or bounded pool. A rate limit controls arrivals over time and is a different constraint.','Use a barrier for repeated phases, a countdown latch for a one-shot count, or joins for completion. Handle cancellation so peers do not wait forever.'];function draw(){const i=root.querySelector('select').selectedIndex;boxes(svg,labels,i);status.textContent=answers[i];}root.querySelector('select').onchange=draw;draw();}
  const lostUpdate=mount('Timeline of a lost update.','Interleave two read-modify-write increments','<label>Schedule <select><option>Both reads before either write</option><option>Serialize complete increments</option></select></label><button data-next>Next operation</button><button data-reset>Reset</button>');
  if(lostUpdate){const {root,svg,status}=lostUpdate;let step=0,value=41,reads={};function sequence(){return root.querySelector('select').selectedIndex===0?['A read','B read','A write','B write']:['A read','A write','B read','B write'];}function draw(message){svg.replaceChildren();text(svg,20,50,`Shared value: ${value}`);text(svg,20,110,`A local: ${reads.A??'not read'}; B local: ${reads.B??'not read'}`);text(svg,20,175,`Executed: ${sequence().slice(0,step).join(' → ')||'none'}`);status.textContent=message+(step===4?` Two increments should produce 43; actual result is ${value}.`:'');root.querySelector('[data-next]').disabled=step===4;}root.querySelector('[data-next]').onclick=()=>{const [actor,operation]=sequence()[step++].split(' ');if(operation==='read')reads[actor]=value;else value=reads[actor]+1;draw(`${actor} ${operation}: ${operation==='read'?'capture the shared value locally':'write local + 1, not current shared + 1'}.`);};function reset(){step=0;value=41;reads={};draw('Individual reads/writes do not make the entire increment atomic.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const publication=mount('Happens-before chain.','Trace safe publication through a volatile flag','<label><input type="checkbox" checked> ready is volatile</label><button data-next>Next operation</button><button data-reset>Reset</button>');
  if(publication){const {root,svg,status}=publication;let step=0;function draw(){const safe=root.querySelector('input').checked;boxes(svg,['data = 42','ready = true','read ready','read data'],Math.max(0,step-1));const messages=['Thread A writes data, then publishes readiness; Thread B reads readiness before reading data.','A writes data = 42. Program order places this before its flag write.','A writes ready = true. A volatile write can publish preceding ordinary writes.','Assume B reads the true value written by A. With volatile, this synchronizes with A’s flag write.',safe?'B must see data = 42 along this happens-before chain. This does not make arbitrary compound operations atomic.':'Without synchronization there is a data race: this program has no guarantee B sees the new data or even observes readiness. This diagram does not predict a specific stale outcome.'];status.textContent=messages[step];root.querySelector('[data-next]').disabled=step===4;}root.querySelector('[data-next]').onclick=()=>{step++;draw();};function reset(){step=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('input').onchange=reset;draw();}
  const twoLocks=mount('Left: a deadlock cycle.','Schedule two threads acquiring two locks','<label>Policy <select><option>T1 takes A then B; T2 takes B then A</option><option>Both take A then B</option></select></label><button data-thread="1">Advance T1</button><button data-thread="2">Advance T2</button><button data-reset>Reset</button>');
  if(twoLocks){const {root,svg,status}=twoLocks;let held={A:null,B:null},done={1:false,2:false};function order(id){return id===1||root.querySelector('select').selectedIndex===1?['A','B']:['B','A'];}function draw(message){boxes(svg,[`A: ${held.A?'T'+held.A:'free'}`,`B: ${held.B?'T'+held.B:'free'}`],-1);text(svg,20,40,`T1: ${done[1]?'finished':'active'}; T2: ${done[2]?'finished':'active'}`);const dead=held.A===1&&held.B===2&&root.querySelector('select').selectedIndex===0;status.textContent=message+(dead?' Circular wait: T1 needs B and T2 needs A. Neither can finish.':'');root.querySelectorAll('[data-thread]').forEach(b=>b.disabled=done[b.dataset.thread]);}root.querySelectorAll('[data-thread]').forEach(b=>b.onclick=()=>{const id=+b.dataset.thread,locks=order(id),wanted=locks.find(k=>held[k]!==id);if(!wanted){locks.forEach(k=>held[k]=null);done[id]=true;draw(`T${id} finishes and releases both locks.`);}else if(held[wanted]===null){held[wanted]=id;draw(`T${id} acquires ${wanted}.`);}else draw(`T${id} waits for ${wanted} without acquiring it.`);});function reset(){held={A:null,B:null};done={1:false,2:false};draw('Choose which thread advances. Hold locks until its critical section finishes.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const cache=mount('LRU cache structure.','Operate an LRU cache with expiration','<label>Key <select><option>A</option><option>B</option><option>C</option><option>D</option></select></label><button data-put>Put / refresh (TTL 5)</button><button data-get>Get</button><button data-time>Advance time by 3</button><button data-reset>Reset</button>');
  if(cache){const {root,svg,status}=cache;let now=0,map=new Map(),heap=[];function expire(){heap.sort((a,b)=>a.expires-b.expires);while(heap.length&&heap[0].expires<=now){const e=heap.shift(),current=map.get(e.key);if(current&&current.generation===e.generation)map.delete(e.key);}}let generation=0;function draw(message){svg.replaceChildren();const keys=[...map.keys()].reverse();keys.forEach((key,i)=>{const x=30+i*280;el(svg,'rect',{x,y:65,width:250,height:75,rx:8,fill:'#bfdbfe',stroke:'#64748b'});el(svg,'text',{x:x+15,y:95,fill:'#172033'},`${key}: expires at ${map.get(key).expires}`);el(svg,'text',{x:x+15,y:125,fill:'#172033'},i===0?'most recent':'less recent');});text(svg,20,35,`Time ${now}; capacity 3; live entries ${map.size}`);text(svg,20,205,`Expiry records (including stale): ${heap.length}`);status.textContent=message+' Expiry uses generations so an old expiry record cannot delete a refreshed key.';}root.querySelector('[data-put]').onclick=()=>{expire();const key=root.querySelector('select').value;map.delete(key);const entry={expires:now+5,generation:++generation};map.set(key,entry);heap.push({key,...entry});let message=`Put ${key}.`;if(map.size>3){const oldest=map.keys().next().value;map.delete(oldest);message+=` Evict least-recent ${oldest}.`;}draw(message);};root.querySelector('[data-get]').onclick=()=>{expire();const key=root.querySelector('select').value,entry=map.get(key);if(entry){map.delete(key);map.set(key,entry);}draw(entry?`Hit ${key}; move to most-recent without extending TTL.`:`Miss ${key}.`);};root.querySelector('[data-time]').onclick=()=>{now+=3;expire();draw('Advanced time and removed expired current entries; stale records are ignored.');};root.querySelector('[data-reset]').onclick=()=>{now=generation=0;map=new Map();heap=[];draw('Empty cache.');};draw('Put keys, refresh one, and advance time to compare recency with expiration.');}
  const transactions=mount('After SET a 10, BEGIN','Explore nested transactions with undo logs','<label>Key <select><option>a</option><option>b</option></select></label><label>Value <input type="number" value="20" min="0" max="999"></label><button data-set>SET</button><button data-delete>DELETE</button><button data-begin>BEGIN</button><button data-rollback>ROLLBACK</button><button data-commit>COMMIT inner</button><button data-reset>Reset</button>');
  if(transactions){const {root,svg,status}=transactions;let map=new Map([['a','10']]),logs=[];function remember(key){const log=logs.at(-1);if(log&&!log.has(key))log.set(key,{present:map.has(key),value:map.get(key)});}function draw(message){svg.replaceChildren();text(svg,20,45,`Live map: ${[...map].map(([k,v])=>k+'='+v).join(', ')||'empty'}`);text(svg,20,100,`Open transaction levels: ${logs.length}`);logs.slice(-3).forEach((log,i)=>text(svg,20,150+i*40,`Undo level ${logs.length-Math.min(3,logs.length)+i+1}: ${[...log].map(([k,v])=>k+' was '+(v.present?v.value:'missing')).join('; ')||'empty'}`));status.textContent=message;root.querySelector('[data-rollback]').disabled=root.querySelector('[data-commit]').disabled=!logs.length;root.querySelector('[data-begin]').disabled=logs.length>=3;}root.querySelector('[data-set]').onclick=()=>{const key=root.querySelector('select').value;remember(key);map.set(key,root.querySelector('input').value);draw('SET records the first pre-change value at the current level.');};root.querySelector('[data-delete]').onclick=()=>{const key=root.querySelector('select').value;remember(key);map.delete(key);draw('DELETE retains the prior value in the current undo log.');};root.querySelector('[data-begin]').onclick=()=>{logs.push(new Map());draw('BEGIN adds an empty undo log (demo limit: three levels).');};root.querySelector('[data-rollback]').onclick=()=>{for(const [k,v] of logs.pop())if(v.present)map.set(k,v.value);else map.delete(k);draw('ROLLBACK restores this level’s original values.');};root.querySelector('[data-commit]').onclick=()=>{const inner=logs.pop(),parent=logs.at(-1);if(parent)for(const [k,v] of inner)if(!parent.has(k))parent.set(k,v);draw('Commit this level into its parent, preserving the earliest old value for outer rollback.');};root.querySelector('[data-reset]').onclick=()=>{map=new Map([['a','10']]);logs=[];draw('Reset: a=10, no transaction.');};draw('Start with a=10. This demo commits one nested level at a time.');}
  const parking=mount('Class diagram. ParkingLot','Swap parking allocation strategies','<label>Allocation <select><option>NearestFirst</option><option>HighestFloorFirst</option></select></label><button data-park>Park a car</button><button data-leave>Release oldest ticket</button><button data-reset>Reset</button>');
  if(parking){const {root,svg,status}=parking;let tickets=[],next=1;function draw(message){svg.replaceChildren();for(let floor=0;floor<2;floor++)for(let number=0;number<2;number++){const spot=floor*2+number,ticket=tickets.find(t=>t.spot===spot),x=70+number*350,y=40+(1-floor)*95;el(svg,'rect',{x,y,width:300,height:75,rx:7,fill:ticket?'#fed7aa':'#bbf7d0',stroke:'#64748b'});el(svg,'text',{x:x+10,y:y+30,fill:'#172033'},`Floor ${floor}, spot ${number}`);el(svg,'text',{x:x+10,y:y+60,fill:'#172033'},ticket?`Ticket ${ticket.id}`:'free');}text(svg,20,260,`Active tickets: ${tickets.length}/4 · Example uses four compatible car spots`);status.textContent=message;root.querySelector('[data-leave]').disabled=!tickets.length;}root.querySelector('[data-park]').onclick=()=>{const free=[0,1,2,3].filter(s=>!tickets.some(t=>t.spot===s));if(!free.length){draw('Lot full: allocation returns no spot and issues no ticket.');return;}if(root.querySelector('select').selectedIndex===1)free.sort((a,b)=>Math.floor(b/2)-Math.floor(a/2)||a%2-b%2);const spot=free[0];tickets.push({spot,id:next++});draw(`Allocated floor ${Math.floor(spot/2)}, spot ${spot%2}. Strategy changes selection while ticket ownership stays with the lot.`);};root.querySelector('[data-leave]').onclick=()=>{const ticket=tickets.shift();draw(`Ticket ${ticket.id} closed; its spot is free again. Pricing can be a separate strategy.`);};root.querySelector('[data-reset]').onclick=()=>{tickets=[];next=1;draw('Reset.');};root.querySelector('select').onchange=()=>draw('New strategy applies to future allocations; existing tickets keep their spots.');draw('Choose a strategy, then park cars.');}
  const rateModels=mount('Class diagram. A factory function create returns','Compare rate-limiter strategies at a time boundary','<label>Strategy <select><option>Fixed window</option><option>Sliding window log</option><option>Token bucket</option></select></label><button data-send>Send request</button><button data-time>Advance 0.1s</button><button data-boundary>Jump to next whole second</button><button data-reset>Reset</button>');
  if(rateModels){const {root,svg,status}=rateModels;let ticks=9,history=[],tokens=3,last=9,accepted=0,rejected=0;function refill(){tokens=Math.min(3,tokens+(ticks-last)*.3);last=ticks;}function draw(message){svg.replaceChildren();text(svg,20,45,`Time ${(ticks/10).toFixed(1)}s; accepted ${accepted}, rejected ${rejected}`);text(svg,20,105,'Limit 3 per second; bucket capacity 3, refill 3 tokens/second');text(svg,20,165,`Last admissions: ${history.slice(-10).map(t=>(t/10).toFixed(1)).join(', ')||'none'}`);text(svg,20,225,`Bucket tokens: ${tokens.toFixed(2)}`);status.textContent=message+' Reset before comparing strategies on the same schedule.';}root.querySelector('[data-send]').onclick=()=>{refill();const mode=root.querySelector('select').selectedIndex,count=mode===0?history.filter(t=>Math.floor(t/10)===Math.floor(ticks/10)).length:history.filter(t=>t>ticks-10).length,allow=mode===2?tokens>=1:count<3;if(allow){history.push(ticks);accepted++;if(mode===2)tokens--;}else rejected++;draw((allow?'Admitted. ':'Rejected. ')+['Fixed windows can admit a burst on both sides of a window boundary.','The sliding log excludes admissions exactly one second old.','The bucket allows bounded bursts and replenishes continuously.'][mode]);};root.querySelector('[data-time]').onclick=()=>{ticks++;refill();draw('Time advanced.');};root.querySelector('[data-boundary]').onclick=()=>{ticks=(Math.floor(ticks/10)+1)*10;refill();draw('Moved to the next fixed-window boundary.');};function reset(){ticks=last=9;tokens=3;history=[];accepted=rejected=0;draw('Start at 0.9s. Send three requests, cross 1.0s, then send another.');}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;reset();}
  const splitting=mount('Class diagram. ExpenseBook','Compare expense split strategies and settle balances','<label>Split of 120 paid by A <select><option>Equal: 40 / 40 / 40</option><option>Exact: 20 / 30 / 70</option><option>Percent: 50% / 25% / 25%</option></select></label><button data-settle>Settle balances</button><button data-reset>Reset</button>');
  if(splitting){const {root,svg,status}=splitting;let settled=false;function draw(){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex,shares=[[40,40,40],[20,30,70],[60,30,30]][mode],balances=[120-shares[0],-shares[1],-shares[2]];['A','B','C'].forEach((name,i)=>{const x=20+i*290;el(svg,'rect',{x,y:65,width:260,height:90,rx:7,fill:balances[i]>0?'#bbf7d0':'#fed7aa',stroke:'#64748b'});el(svg,'text',{x:x+15,y:100,fill:'#172033'},`${name}: share ${shares[i]}`);el(svg,'text',{x:x+15,y:135,fill:'#172033'},`Net ${settled?0:balances[i]}`);});text(svg,20,220,settled?`Transfers: B → A ${shares[1]}; C → A ${shares[2]}`:'Net positive = receives; net negative = owes');status.textContent='Shares total 120 and net balances sum to zero. Strategies determine obligations; settlement chooses transfers that clear them. This three-person example has one creditor and uses exact integer amounts.';root.querySelector('[data-settle]').disabled=settled;}root.querySelector('[data-settle]').onclick=()=>{settled=true;draw();};function reset(){settled=false;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const streamAge=mount('Three IteratorAge lines','Relate consumer throughput to backlog age','<label>Processed / arriving rate (%) <input type="range" min="0" max="200" value="70"></label><label>Initial age (minutes) <input data-age type="range" min="0" max="30" value="10"></label>');
  if(streamAge){const {root,svg,status}=streamAge;function draw(){svg.replaceChildren();const ratio=+root.querySelector('input').value/100,initial=+root.querySelector('[data-age]').value,slope=1-ratio,end=Math.max(0,initial+60*slope),x=t=>50+t*13,y=age=>240-age*2.5;let d='';for(let t=0;t<=60;t++)d+=`${t?' L':'M'} ${x(t)} ${y(Math.max(0,initial+t*slope))}`;el(svg,'path',{d,fill:'none',stroke:'#2563eb','stroke-width':4});el(svg,'line',{x1:50,y1:240,x2:830,y2:240,stroke:'#94a3b8'});text(svg,20,30,`Age slope: ${slope.toFixed(2)} minutes per elapsed minute`);text(svg,20,275,`At 60 minutes: age ${end.toFixed(1)}m`);status.textContent=ratio<1?'Consumer processes less than arrivals: backlog age grows.':ratio===1?'Processing matches arrivals: existing backlog does not shrink.':'Spare processing capacity drains backlog until age reaches zero.';status.textContent+=' This fluid approximation assumes steady arrival rate, ordered work and constant record cost. Actual iterator-age metrics are sampled and affected by batching.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const streamMap=mount('Producers write to a Kinesis stream','Locate a failure along a streaming pipeline','<label>Failure marker <select><option>1: Hot partition key</option><option>2: Consumer contention</option><option>3: Filtered record</option><option>4: Poison record</option><option>5: Replayed batch</option><option>6: Slow processing</option><option>7: Hot database item</option><option>8: Recovery destination</option></select></label>');
  if(streamMap){const {root,svg,status}=streamMap;const nodes=['Producer','Stream','Mapping','Function','Database'],where=[1,1,2,2,2,3,4,2],explanations=['Inspect per-key write distribution and producer partial failures. Adding shards does not split a single partition key.','Compare reader contention and per-shard read usage before adding consumers.','Check filter criteria against a concrete payload. A record excluded before invocation cannot produce function logs.','Inspect the repeatedly failing record and bounded retry/failure-handling policy; a checkpoint can remain behind it.','Compare business identities and stable event IDs on retries. Replayed good records need idempotent effects.','Measure duration, throttles and processing rate against arrivals; rising age identifies lag, not its cause.','Inspect key distribution and write pressure on the destination. More function concurrency may intensify the hot-key bottleneck.','Inspect the configured failure artifact and retained source data. Recovery must have enough information to reconstruct or locate the failed records.'];function draw(){const i=root.querySelector('select').selectedIndex;boxes(svg,nodes,where[i]);text(svg,20,40,`Marker ${i+1}: ${root.querySelector('select').value.split(': ')[1]}`);status.textContent=explanations[i]+' This explorer maps the chapter’s failure model; verify current service settings for a real deployment.';}root.querySelector('select').onchange=draw;draw();}
  const paymentFlow=mount('Sequence diagram of an illustrative UPI-style','Resolve a payment whose credit reply was lost','<button data-next>Next event</button><button data-status>Query same transaction ID</button><button data-reset>Reset</button>');
  if(paymentFlow){const {root,svg,status}=paymentFlow;let stage=0;const states=[['not debited','not credited','created'],['debited','not credited','processing'],['debited','credited','pending'],['debited','credited','success']];function draw(message){const s=states[stage];boxes(svg,[`Payer: ${s[0]}`,`Payee: ${s[1]}`,`Switch: ${s[2]}`],stage===2?2:-1);text(svg,20,40,'Illustrative transaction ID tx-42; all checks reuse this identity');status.textContent=message;root.querySelector('[data-next]').disabled=stage>=2;root.querySelector('[data-status]').disabled=stage<2;}root.querySelector('[data-next]').onclick=()=>{stage++;draw(stage===1?'Debit succeeds. Credit has not completed yet.':'Credit succeeds, but its reply is lost. The switch marks the transaction pending; timeout does not prove payment failure.');};root.querySelector('[data-status]').onclick=()=>{stage=3;draw('Status query finds the existing credit and resolves tx-42 to success, without another debit. Reconciliation compares ledgers when status remains uncertain. This is a model, not a description of every real payment system.');};root.querySelector('[data-reset]').onclick=()=>{stage=0;draw('Start one payment.');};draw('Start one payment.');}
  const seats=mount('Illustrative Tatkal-style booking design.','Reserve seats with expiring holds','<button data-hold>Create hold</button><button data-pay>Confirm oldest hold</button><button data-time>Advance 3 minutes</button><button data-reset>Reset</button>');
  if(seats){const {root,svg,status}=seats;let now=0,next=1,holds=[],confirmed=0;function expire(){holds=holds.filter(h=>h.expires>now);}function draw(message){svg.replaceChildren();text(svg,20,45,`Inventory: 3 seats; free ${3-holds.length-confirmed}; held ${holds.length}; confirmed ${confirmed}`);text(svg,20,110,`Clock: ${now} minutes; hold TTL: 5 minutes`);text(svg,20,175,`Holds: ${holds.map(h=>h.id+' expires '+h.expires).join('; ')||'none'}`);status.textContent=message;root.querySelector('[data-pay]').disabled=!holds.length;}root.querySelector('[data-hold]').onclick=()=>{expire();if(holds.length+confirmed===3){draw('No seats available: conditional decrement rejects the request, so no oversell.');return;}holds.push({id:next++,expires:now+5});draw('Atomic reservation creates one hold. A real admission gate should protect this inventory operation from overload.');};root.querySelector('[data-pay]').onclick=()=>{expire();if(holds.length){const h=holds.shift();confirmed++;draw(`Hold ${h.id} confirmed before expiry. Retried confirmations need idempotent handling.`);}else draw('No active hold; payment completion after expiry needs explicit recovery rather than silently taking a seat.');};root.querySelector('[data-time]').onclick=()=>{now+=3;const before=holds.length;expire();draw(`${before-holds.length} expired holds returned to inventory. Expiry and confirmation must be coordinated atomically.`);};root.querySelector('[data-reset]').onclick=()=>{now=confirmed=0;next=1;holds=[];draw('Reset to three free seats.');};draw('Create holds, confirm one, and let others expire.');}
  const playback=mount('Illustrative live streaming architecture.','Choose a streaming rendition within a bandwidth budget','<label>Available bandwidth (Mbps) <input type="range" min="0.5" max="12" step="0.5" value="5"></label><label><input data-adaptive type="checkbox" checked> Adapt bitrate</label>');
  if(playback){const {root,svg,status}=playback;function draw(){svg.replaceChildren();const bandwidth=+root.querySelector('input').value,adaptive=root.querySelector('[data-adaptive]').checked,ladder=[.5,1,2,4,8],chosen=adaptive?ladder.filter(v=>v<=bandwidth*.8).at(-1)??.5:8,download=chosen*2/bandwidth;boxes(svg,['Encode','Package','Origin','CDN','Player'],4);text(svg,20,40,`Bandwidth ${bandwidth} Mbps; rendition ${chosen} Mbps`);text(svg,20,225,`Download time for a 2-second segment: ${download.toFixed(2)} seconds`);status.textContent=download>2?'Segments arrive slower than playback consumes them; the buffer drains and stalls become likely.':'Segments can arrive faster than playback consumes them in this steady-bandwidth model.';status.textContent+=' The illustrative selector uses 20% headroom. Real adaptive playback also considers buffer, throughput variation, startup and switching cost; control-plane requests are separate.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const forecast=mount('Forecast concurrency over a seven-hour match','Plan capacity ahead of forecast demand','<label>Scaling lead time (hours) <input type="range" min="0" max="2" value="1"></label><label><input data-predict type="checkbox" checked> Plan ahead</label>');
  if(forecast){const {root,svg,status}=forecast,demand=[2,5,8,6,4,7,10,3];function draw(){svg.replaceChildren();const lead=+root.querySelector('input').value,predict=root.querySelector('[data-predict]').checked,capacity=demand.map((_,t)=>predict?Math.max(...demand.slice(t,Math.min(8,t+lead+1))):demand[Math.max(0,t-lead)]),short=demand.filter((v,i)=>v>capacity[i]).length;for(const [series,color] of [[demand,'#2563eb'],[capacity,'#c2410c']]){let d='';series.forEach((v,i)=>{const x=55+i*105,y=235-v*16;d+=i?` H ${x} V ${y}`:`M ${x} ${y}`;});el(svg,'path',{d,fill:'none',stroke:color,'stroke-width':3});}text(svg,20,30,'Blue: forecast demand · Orange: capacity plan (arbitrary concurrency units)');for(let hour=0;hour<8;hour++)text(svg,50+hour*105,255,`${hour}h`);text(svg,20,270,`Forecast samples below capacity: ${8-short}/8`);status.textContent=predict?'At each time, reserve capacity for the highest forecast demand within the next lead-time window. Assume the plan is prewarmed before the match.':'Reactive capacity follows demand with the selected delay, so a surge can outrun it.';status.textContent+=' This schematic forecast omits forecast error and headroom; observed demand still needs monitoring.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const latencyLadder=mount('Latency ladder on a log scale','Compare latency by orders of magnitude','<label>Operation A <select data-a></select></label><label>Operation B <select data-b></select></label>');
  if(latencyLadder){const {root,svg,status}=latencyLadder;const values=[['L1 cache',1],['DRAM',100],['Context switch',5000],['NVMe random read',50000],['Same-AZ round trip',300000],['Cross-AZ round trip',1000000],['Database point read',5000000],['Disk seek',10000000],['Intercontinental round trip',200000000]];for(const sel of root.querySelectorAll('select'))values.forEach(([name,ns],i)=>{const option=document.createElement('option');option.value=i;option.textContent=name;sel.append(option);});root.querySelector('[data-b]').value='8';function draw(){svg.replaceChildren();const a=values[+root.querySelector('[data-a]').value],b=values[+root.querySelector('[data-b]').value],x=v=>50+Math.log10(v)*85;el(svg,'line',{x1:50,y1:130,x2:815,y2:130,stroke:'#64748b'});for(let exponent=0;exponent<=9;exponent++){const xx=x(10**exponent);text(svg,xx-10,180,`10^${exponent}`);}for(const [item,color,y] of [[a,'#2563eb',85],[b,'#c2410c',115]]){el(svg,'circle',{cx:x(item[1]),cy:y,r:8,fill:color});}text(svg,20,35,'Log scale in nanoseconds; blue = A, orange = B');text(svg,20,240,`B / A = ${(b[1]/a[1]).toLocaleString(undefined,{maximumSignificantDigits:5})}×`);status.textContent='These are rounded teaching examples from the chapter, not benchmarks or current service guarantees. Compare orders of magnitude, then measure the real workload and environment.';}root.querySelectorAll('select').forEach(e=>e.onchange=draw);draw();}
  const little=mount("Little's Law: 5,000",'Relate throughput, time and concurrent work','<label>Throughput (requests/second) <input data-rate type="range" min="100" max="10000" step="100" value="5000"></label><label>Mean time in system (ms) <input data-time type="range" min="10" max="1000" step="10" value="200"></label>');
  if(little){const {root,svg,status}=little;function draw(){svg.replaceChildren();const rate=+root.querySelector('[data-rate]').value,ms=+root.querySelector('[data-time]').value,l=rate*ms/1000;text(svg,20,50,`λ = ${rate.toLocaleString()} completed requests/second`);text(svg,20,115,`W = ${ms} ms = ${(ms/1000).toFixed(2)} seconds in system`);text(svg,20,185,`L = λW = ${l.toLocaleString()} requests in system, on average`);status.textContent='Use consistent system boundaries and long-run averages in a stable system. Time in system includes waiting. L is average in-flight work, not necessarily active CPU threads or a safe pool-size setting.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const amplification=mount('A tree showing retry amplification.','Multiply retry attempts across service layers','<label>Attempts per tier (including first) <input data-attempts type="range" min="1" max="5" value="3"></label><label>Retrying tiers <input data-tiers type="range" min="1" max="4" value="3"></label>');
  if(amplification){const {root,svg,status}=amplification;function draw(){svg.replaceChildren();const attempts=+root.querySelector('[data-attempts]').value,tiers=+root.querySelector('[data-tiers]').value;for(let i=0;i<=tiers;i++){const count=attempts**i,y=40+i*48;el(svg,'rect',{x:25,y:y-22,width:Math.max(2,Math.log2(count+1)*65),height:30,fill:i?'#fed7aa':'#bfdbfe'});text(svg,660,y,i===0?'1 client request':`Tier ${i}: up to ${count} calls`);}status.textContent=`Worst-case leaf calls = ${attempts}^${tiers} = ${attempts**tiers}. This assumes every attempt at each tier re-executes downstream work. A successful early attempt stops amplification. Coordinate retries at one layer, propagate deadlines and bound retry budgets; idempotency addresses repeated effects but does not remove the load.`;}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const metastable=mount('Three states. Stable moves','Explore a self-sustaining overload state','<label>Offered load (capacity units) <input type="range" min="10" max="100" step="10" value="50"></label><button data-trigger>Inject brief disruption</button><button data-step>Evaluate recovery</button><button data-reset>Reset</button>');
  if(metastable){const {root,svg,status}=metastable;let bad=false;function draw(message){const load=+root.querySelector('input').value,state=bad?2:load>=70?1:0;boxes(svg,['Stable','Vulnerable','Metastable'],state);text(svg,20,40,`Offered load ${load}; model capacity 100; bad-state overhead ${bad?50:0}`);status.textContent=message+' Illustrative threshold model: the bad state adds 50 units of retries/cache-miss work. It clears only below 100 combined units; real recovery thresholds require measurement.';root.querySelector('[data-trigger]').disabled=bad;}root.querySelector('[data-trigger]').onclick=()=>{if(+root.querySelector('input').value>=70){bad=true;draw('Disruption pushes the vulnerable system into a self-sustaining bad state. The trigger has ended, but overhead remains.');}else draw('At this low load the illustrative disruption does not sustain overload.');};root.querySelector('[data-step]').onclick=()=>{if(bad&&+root.querySelector('input').value+50<100){bad=false;draw('Load cut leaves headroom for recovery; the feedback loop clears.');}else draw(bad?'Offered load plus bad-state overhead still meets or exceeds capacity; waiting alone does not recover it.':'No self-sustaining overload in the current state.');};root.querySelector('input').oninput=()=>draw('Load changed; evaluate recovery to see whether the bad-state loop clears.');root.querySelector('[data-reset]').onclick=()=>{bad=false;root.querySelector('input').value=50;draw('Reset.');};draw('Raise load, inject a trigger, then compare modest and deep load cuts.');}
  const fourNote=mount('The 4-box note:','Turn observations into a tested action','<label>Test result <select><option>Database accounts for the delay</option><option>Database is fast; hypothesis fails</option></select></label><button data-next>Next note box</button><button data-reset>Reset</button>');
  if(fourNote){const {root,svg,status}=fourNote;let phase=0;function draw(){boxes(svg,['Facts','Hypotheses','Tests','Actions'],phase);const result=root.querySelector('select').selectedIndex;status.textContent=['Fact: search p95 increased after a deploy. Separate this observation from its suspected cause.','Hypothesis: the new query scans too many rows. State what would disprove it.','Test: compare query timing and execution plan for the same request under matched conditions.',result===0?'Action: assign an owner to test a targeted query/index fix, measure the same percentile and load, and set a checkpoint. Its result becomes a new fact.':'The query was fast. Reject this explanation and collect timing for other request phases; do not optimize the database without evidence.'][phase];root.querySelector('[data-next]').textContent=phase===3?'Return to facts':'Next note box';}root.querySelector('[data-next]').onclick=()=>{phase=(phase+1)%4;draw();};function reset(){phase=0;draw();}root.querySelector('[data-reset]').onclick=reset;root.querySelector('select').onchange=reset;draw();}
  const answerShape=mount('The answer shape:','Reveal only the detail the listener needs','<button data-more>Add next block</button><button data-less>Use fewer blocks</button><button data-reset>Reset</button>');
  if(answerShape){const {root,svg,status}=answerShape;let depth=1;const labels=['Answer','Reason','Evidence','Next step'],messages=['Roll back the search release to restore response time.','The slowdown started with the release; rollback is a reversible mitigation.','Matched before/after timings and traces support the release correlation; the exact mechanism is still under investigation.','Release owner performs rollback, checks the same latency/error metrics, and reports at the agreed checkpoint.'];function draw(){svg.replaceChildren();labels.slice(0,depth).forEach((name,i)=>{text(svg,20,45+i*55,`${i+1}. ${name}`);});status.textContent=messages.slice(0,depth).join(' ');root.querySelector('[data-more]').disabled=depth===4;root.querySelector('[data-less]').disabled=depth===1;}root.querySelector('[data-more]').onclick=()=>{depth++;draw();};root.querySelector('[data-less]').onclick=()=>{depth--;draw();};root.querySelector('[data-reset]').onclick=()=>{depth=1;draw();};draw();}
  const crossing=mount('The eight states of the optimal wolf-goat-cabbage','Cross the river without leaving an unsafe bank','<label>Passenger <select><option>Alone</option><option>Wolf</option><option>Goat</option><option>Cabbage</option></select></label><button data-cross>Cross river</button><button data-back>Undo</button><button data-reset>Reset</button>');
  if(crossing){const {root,svg,status}=crossing;let state=[0,0,0,0],history=[];function draw(message){svg.replaceChildren();const names=['Farmer','Wolf','Goat','Cabbage'];text(svg,20,45,'Near bank: '+names.filter((_,i)=>state[i]===0).join(', '));text(svg,20,110,'Far bank: '+names.filter((_,i)=>state[i]===1).join(', '));text(svg,20,185,`Accepted crossings: ${history.length}`);status.textContent=state.every(v=>v===1)?'Solved: everyone reached the far bank safely. Seven crossings is optimal.':message;root.querySelector('[data-back]').disabled=!history.length;}root.querySelector('[data-cross]').onclick=()=>{const passenger=root.querySelector('select').selectedIndex;if(passenger&&state[passenger]!==state[0]){draw('Passenger is on the other bank; the boat cannot collect it from here.');return;}const candidate=[...state];candidate[0]^=1;if(passenger)candidate[passenger]^=1;const unsafe=(candidate[1]===candidate[2]&&candidate[0]!==candidate[1])||(candidate[2]===candidate[3]&&candidate[0]!==candidate[2]);if(unsafe){draw('Rejected: an unattended bank leaves wolf with goat or goat with cabbage.');return;}history.push([...state]);state=candidate;draw('Safe crossing. Sometimes taking the goat back is necessary.');};root.querySelector('[data-back]').onclick=()=>{state=history.pop();draw('Undid one crossing.');};root.querySelector('[data-reset]').onclick=()=>{state=[0,0,0,0];history=[];draw('Start on the near bank.');};draw('Try taking the goat first. The farmer can travel alone or with one passenger.');}
  const islanders=mount('Nested imagined worlds for three blue-eyed','Advance the common-knowledge induction by night','<label>Blue-eyed islanders <input type="range" min="1" max="5" value="3"></label><button data-night>Next night</button><button data-reset>Reset</button>');
  if(islanders){const {root,svg,status}=islanders;let night=0;function draw(){svg.replaceChildren();const n=+root.querySelector('input').value;text(svg,20,45,`Public announcement: at least one islander has blue eyes.`);for(let i=0;i<n;i++){el(svg,'circle',{cx:80+i*155,cy:120,r:25,fill:'#bfdbfe',stroke:'#475569'});el(svg,'text',{x:70+i*155,y:130,fill:'#172033'},String.fromCharCode(65+i));}text(svg,20,215,`Night ${night}; ${night<n?'no departures yet':n+' leave together'}`);status.textContent=night===0?'The public announcement makes the premise common knowledge. Each sees n−1 blue-eyed people and considers being non-blue.':night<n?`Nobody left on night ${night}. This rules out the corresponding smaller-count world under the shared reasoning assumptions.`:`On night ${n}, all ${n} infer their own blue eyes from the absence of earlier departures. Assumes perfect shared logic, public observations, the departure rule and no outside information.`;root.querySelector('[data-night]').disabled=night===n;}root.querySelector('[data-night]').onclick=()=>{night++;draw();};function reset(){night=0;draw();}root.querySelector('input').oninput=reset;root.querySelector('[data-reset]').onclick=reset;draw();}
  const probes=mount('Non-adaptive group testing for 8 services','Decode one faulty service from three probe bits','<label>Faulty service <select><option>5</option><option>0</option><option>1</option><option>2</option><option>3</option><option>4</option><option>6</option><option>7</option></select></label><label><input type="checkbox"> Also fault service 2</label>');
  if(probes){const {root,svg,status}=probes;function draw(){svg.replaceChildren();const fault=+root.querySelector('select').value,second=root.querySelector('input').checked,code=second?fault|2:fault;for(let bit=0;bit<3;bit++){text(svg,10,75+bit*55,`Probe ${bit+1}`);for(let service=0;service<8;service++){const included=!!(service&(1<<bit)),x=130+service*80;el(svg,'rect',{x,y:45+bit*55,width:65,height:40,fill:included?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+25,y:72+bit*55,fill:'#172033'},included?1:0);}text(svg,800,75+bit*55,code&(1<<bit)?'FAIL':'PASS');}for(let i=0;i<8;i++)text(svg,145+i*80,25,'S'+i);text(svg,20,255,`Read bits high-to-low: ${code.toString(2).padStart(3,'0')} → S${code}`);status.textContent=second&&fault!==2?'Two faults combine their bit patterns with OR, potentially blaming an innocent service. The one-fault decoder is not reliable here.':'With exactly one faulty service among S0–S7, three noiseless probes encode its label. S0 has code 000 and is absent from all probes; without the exactly-one assumption, it is indistinguishable from no fault.';}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const coins=mount('Decision tree for the 12-coin puzzle.','Identify the counterfeit coin by eliminating hypotheses','<label>Counterfeit coin <select data-coin>'+Array.from({length:12},(_,i)=>`<option>${i+1}</option>`).join('')+'</select></label><label>Weight <select data-weight><option value="1">Heavy</option><option value="-1">Light</option></select></label><button data-weigh>Perform next weighing</button><button data-reset>Reset</button>');
  if(coins){const {root,svg,status}=coins;let cases=[],history=[];function outcome(test,hypothesis){const [left,right]=test,[coin,direction]=hypothesis;return (left.includes(coin)?1:right.includes(coin)?-1:0)*direction;}function nextWeighing(){if(history.length===0)return [[1,2,3,4],[5,6,7,8]];if(history.length===1)return history[0].result===0?[[9,10,11],[1,2,3]]:[[1,2,5],[3,4,6]];for(let a=1;a<=12;a++)for(let b=a+1;b<=12;b++){const test=[[a],[b]],results=cases.map(c=>outcome(test,c));if(new Set(results).size===cases.length)return test;}return null;}function label(c){return c[0]+(c[1]===1?'H':'L');}function draw(message){svg.replaceChildren();for(let coin=1;coin<=12;coin++){const x=20+(coin-1)*72,possible=cases.filter(c=>c[0]===coin);el(svg,'rect',{x,y:65,width:64,height:75,rx:6,fill:possible.length?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});el(svg,'text',{x:x+22,y:95,fill:'#172033'},coin);el(svg,'text',{x:x+10,y:125,fill:'#172033'},possible.map(c=>c[1]===1?'H':'L').join('/')||'—');}text(svg,20,35,`Remaining hypotheses: ${cases.length}; weighings: ${history.length}/3`);if(cases.length>1){const test=nextWeighing();text(svg,20,190,test?`Next: [${test[0].join(',')}] versus [${test[1].join(',')}]`:'No separating weighing found.');}else text(svg,20,190,`Identified: coin ${cases[0][0]}, ${cases[0][1]===1?'heavy':'light'}`);text(svg,20,245,'Results: '+(history.map(h=>h.result===0?'balance':h.result===1?'left heavy':'right heavy').join(' → ')||'none'));status.textContent=message;root.querySelector('[data-weigh]').disabled=cases.length===1||history.length===3;}root.querySelector('[data-weigh]').onclick=()=>{const test=nextWeighing();if(!test){draw('No separating weighing exists for this candidate set.');return;}const truth=[+root.querySelector('[data-coin]').value,+root.querySelector('[data-weight]').value],result=outcome(test,truth);cases=cases.filter(c=>outcome(test,c)===result);history.push({test,result});draw(cases.length===1?`Only ${label(cases[0])} matches every result. Each weighing used equal numbers of coins on both pans.`:`Keep only hypotheses predicting this outcome. ${cases.length} remain. The final one-versus-one weighing is selected to give a different result for each remaining hypothesis.`);};function reset(){cases=Array.from({length:12},(_,i)=>[[i+1,1],[i+1,-1]]).flat();history=[];draw('Exactly one coin is counterfeit, heavier or lighter. The first two weighings follow the book’s strategy; the last compares two coins chosen to separate the remaining cases.');}root.querySelector('[data-reset]').onclick=reset;root.querySelectorAll('select').forEach(e=>e.onchange=reset);reset();}

  // Power-Interest 2x2 Grid (Mendelow's Matrix)
  const powerInterest = mount(
    'A two-by-two grid. Horizontal axis',
    'Filter and communicate across the Power–Interest grid',
    '<label>Stakeholder <select data-stakeholder><option value="all">Overview: All 4 Quadrants</option><option value="vp">Sarah the VP (High Power, High Interest)</option><option value="arch">Mark the Architect (High Power, High Interest)</option><option value="finance">Client Finance Head (High Power, Low Interest)</option><option value="support">Client Support Team (Low Power, High Interest)</option><option value="vendor">Vendor B Team (Low Power, Low Interest)</option></select></label><label>Context <select data-context><option value="weekly">Weekly Status Update</option><option value="incident">Production Incident Brief</option><option value="tech_debt">Refactoring Proposal</option></select></label>'
  );
  if (powerInterest) {
    const { root, svg, status } = powerInterest;
    const stSel = root.querySelector('[data-stakeholder]');
    const ctxSel = root.querySelector('[data-context]');

    const stakeholders = [
      { id: 'vp', name: 'Sarah (VP Eng)', quad: 'close', x: 380, y: 75, power: 'High', interest: 'High', need: 'Bottom line, risk mitigation, delivery confidence, timeline changes' },
      { id: 'arch', name: 'Mark (Architect)', quad: 'close', x: 320, y: 110, power: 'High', interest: 'High', need: 'Data flow, failure modes, invariants, schema contracts' },
      { id: 'finance', name: 'Finance Head', quad: 'satisfy', x: 140, y: 80, power: 'High', interest: 'Low', need: 'Budget delta, runway, zero surprise costs, no technical jargon' },
      { id: 'support', name: 'Support Lead', quad: 'inform', x: 350, y: 200, power: 'Low', interest: 'High', need: 'User-facing error copy, recovery ETA, workaround steps' },
      { id: 'vendor', name: 'Vendor B Team', quad: 'monitor', x: 130, y: 200, power: 'Low', interest: 'Low', need: 'API breaking changes, maintenance windows, public release notes' }
    ];

    const quadMeta = {
      close: { name: 'Manage Closely', fill: '#ecfdf5', stroke: '#10b981', header: '#065f46', desc: 'Co-design, frequent async touchpoints, active consultation.' },
      satisfy: { name: 'Keep Satisfied', fill: '#fef3c7', stroke: '#f59e0b', header: '#92400e', desc: 'High-level summaries, zero surprises, respect budget/risk boundaries.' },
      inform: { name: 'Keep Informed', fill: '#eff6ff', stroke: '#3b82f6', header: '#1e40af', desc: 'Detailed release notes, operational runbooks, early heads-up.' },
      monitor: { name: 'Monitor', fill: '#f8fafc', stroke: '#94a3b8', header: '#475569', desc: 'Low-effort public broadcast, watch for roadmap friction.' }
    };

    function draw() {
      svg.replaceChildren();
      const stVal = stSel.value;
      const ctx = ctxSel.value;
      const activeSt = stakeholders.find(s => s.id === stVal);

      const quads = [
        { k: 'satisfy', x: 50, y: 40, w: 210, h: 105 },
        { k: 'close', x: 260, y: 40, w: 210, h: 105 },
        { k: 'monitor', x: 50, y: 145, w: 210, h: 105 },
        { k: 'inform', x: 260, y: 145, w: 210, h: 105 }
      ];

      quads.forEach(q => {
        const m = quadMeta[q.k];
        const isQuadActive = !activeSt || activeSt.quad === q.k;
        el(svg, 'rect', {
          x: q.x, y: q.y, width: q.w, height: q.h,
          fill: isQuadActive ? m.fill : '#f1f5f9',
          stroke: isQuadActive ? m.stroke : '#cbd5e1',
          'stroke-width': isQuadActive ? 2 : 1
        });
        el(svg, 'text', { x: q.x + 10, y: q.y + 20, fill: isQuadActive ? m.header : '#94a3b8', 'font-weight': 'bold', 'font-size': 11 }, m.name);
      });

      el(svg, 'text', { x: 260, y: 270, 'text-anchor': 'middle', fill: '#475569', 'font-size': 12, 'font-weight': 'bold' }, 'Interest in your work →');
      el(svg, 'text', { x: 20, y: 145, 'text-anchor': 'middle', fill: '#475569', 'font-size': 12, 'font-weight': 'bold', transform: 'rotate(-90 20 145)' }, 'Power over work →');

      stakeholders.forEach(s => {
        const isSelected = activeSt && activeSt.id === s.id;
        const col = quadMeta[s.quad].stroke;
        el(svg, 'circle', {
          cx: s.x, cy: s.y, r: isSelected ? 9 : 6,
          fill: isSelected ? col : '#ffffff',
          stroke: col,
          'stroke-width': 2.5
        });
        el(svg, 'text', {
          x: s.x + 10, y: s.y + 4,
          fill: isSelected ? '#0f172a' : '#64748b',
          'font-weight': isSelected ? 'bold' : 'normal',
          'font-size': isSelected ? 12 : 10
        }, s.name);
      });

      el(svg, 'rect', { x: 500, y: 35, width: 380, height: 230, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      if (activeSt) {
        const qm = quadMeta[activeSt.quad];
        el(svg, 'text', { x: 520, y: 65, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 15 }, `${activeSt.name}`);
        el(svg, 'rect', { x: 520, y: 80, width: 340, height: 28, rx: 4, fill: qm.fill, stroke: qm.stroke });
        el(svg, 'text', { x: 530, y: 99, fill: qm.header, 'font-weight': 'bold', 'font-size': 12 }, `Quadrant: ${qm.name} (Power: ${activeSt.power}, Interest: ${activeSt.interest})`);

        el(svg, 'text', { x: 520, y: 135, fill: '#334155', 'font-size': 12, 'font-weight': 'bold' }, 'What they care about:');
        el(svg, 'text', { x: 520, y: 155, fill: '#475569', 'font-size': 11 }, activeSt.need);

        el(svg, 'text', { x: 520, y: 185, fill: '#1e40af', 'font-size': 12, 'font-weight': 'bold' }, `Communication Strategy (${ctx}):`);
        let strategyTip = '';
        if (activeSt.id === 'vp') strategyTip = 'Lead with customer impact and release dates. Put technical deep dives behind a link.';
        else if (activeSt.id === 'arch') strategyTip = 'Focus on boundaries, consistency guarantees, and operational failure scenarios.';
        else if (activeSt.id === 'finance') strategyTip = 'Translate infrastructure changes strictly into AWS spend, margin, and ROI.';
        else if (activeSt.id === 'support') strategyTip = 'Provide user-facing workarounds, exact recovery ETA, and FAQs.';
        else strategyTip = 'Broadcast via shared Slack channel or RFC. Do not mandate 1:1 attendance.';
        el(svg, 'text', { x: 520, y: 205, fill: '#334155', 'font-size': 11 }, strategyTip);
      } else {
        el(svg, 'text', { x: 520, y: 65, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 15 }, 'Mendelow\'s Matrix Rules');
        el(svg, 'text', { x: 520, y: 95, fill: '#065f46', 'font-weight': 'bold', 'font-size': 12 }, '1. High Power, High Interest (Top-Right):');
        el(svg, 'text', { x: 535, y: 115, fill: '#475569', 'font-size': 11 }, 'Manage closely. Engage before making irreversible architectural moves.');
        el(svg, 'text', { x: 520, y: 140, fill: '#92400e', 'font-weight': 'bold', 'font-size': 12 }, '2. High Power, Low Interest (Top-Left):');
        el(svg, 'text', { x: 535, y: 160, fill: '#475569', 'font-size': 11 }, 'Keep satisfied. Never surprise with budget overruns or audit flags.');
        el(svg, 'text', { x: 520, y: 185, fill: '#1e40af', 'font-weight': 'bold', 'font-size': 12 }, '3. Low Power, High Interest (Bottom-Right):');
        el(svg, 'text', { x: 535, y: 205, fill: '#475569', 'font-size': 11 }, 'Keep informed. They are your allies in the trenches (support, operations).');
        el(svg, 'text', { x: 520, y: 230, fill: '#64748b', 'font-size': 11 }, '4. Low Power, Low Interest: Minimal effort monitoring.');
      }

      status.textContent = activeSt ?
        `${activeSt.name} belongs to '${quadMeta[activeSt.quad].name}'. Prioritize: ${activeSt.need}. Never waste their attention on details outside their quadrant.` :
        'Mendelow\'s Power-Interest grid: Map each stakeholder by power and interest to tailor the document depth, cadence, and vocabulary.';
    }

    stSel.onchange = draw;
    ctxSel.onchange = draw;
    draw();
  }

  // Causal Chain of Metrics
  const causalChain = mount(
    'A chain of five boxes',
    'Trace technical facts to business impact (Causal Chain)',
    '<label>p95 latency spike <input data-latency type="range" min="0" max="3000" step="100" value="1200"> <span data-lat-val>+1.2s</span></label><label>Weekly baseline GMV <select data-gmv><option value="500000">$500k/week (mid-market)</option><option value="2000000" selected>$2.0M/week (enterprise)</option></select></label>'
  );
  if (causalChain) {
    const { root, svg, status } = causalChain;
    const latInp = root.querySelector('[data-latency]');
    const latVal = root.querySelector('[data-lat-val]');
    const gmvSel = root.querySelector('[data-gmv]');

    function draw() {
      svg.replaceChildren();
      const ms = +latInp.value;
      const gmv = +gmvSel.value;
      latVal.textContent = `+${(ms / 1000).toFixed(1)}s`;

      const bounceDelta = (ms / 100) * 0.7;
      const convPctDrop = (ms / 100) * 0.65;
      const effectiveConv = Math.max(0.5, 3.2 * (1 - convPctDrop / 100));
      const weeklyOrdersLost = Math.round((gmv / 65) * (convPctDrop / 100));
      const weeklyLoss = Math.round(gmv * (convPctDrop / 100));

      const boxes = [
        { title: 'Tech Metric', val: `p95 +${(ms / 1000).toFixed(1)}s`, sub: 'APM / Datadog', col: '#ef4444' },
        { title: 'User Behavior', val: `+${bounceDelta.toFixed(1)}% bounce`, sub: 'Web Analytics', col: '#f97316' },
        { title: 'Product Metric', val: `${effectiveConv.toFixed(2)}% conv (-${convPctDrop.toFixed(1)}%)`, sub: 'Checkout Funnel', col: '#eab308' },
        { title: 'Business Metric', val: `-${weeklyOrdersLost.toLocaleString()} orders/wk`, sub: 'Order DB', col: '#3b82f6' },
        { title: 'Financial Impact', val: `-$${weeklyLoss.toLocaleString()}/wk`, sub: 'Stripe / ERP', col: '#dc2626' }
      ];

      const boxW = 150, boxH = 90, startX = 20, gap = 28;
      boxes.forEach((b, i) => {
        const x = startX + i * (boxW + gap);
        el(svg, 'rect', { x, y: 70, width: boxW, height: boxH, rx: 8, fill: '#f8fafc', stroke: b.col, 'stroke-width': 2 });
        el(svg, 'text', { x: x + boxW / 2, y: 92, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 11, 'font-weight': 'bold' }, b.title);
        el(svg, 'text', { x: x + boxW / 2, y: 120, 'text-anchor': 'middle', fill: b.col, 'font-weight': 'bold', 'font-size': 13 }, b.val);
        el(svg, 'text', { x: x + boxW / 2, y: 145, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 10 }, `Src: ${b.sub}`);

        if (i < 4) {
          const arrowX = x + boxW;
          el(svg, 'line', { x1: arrowX + 4, y1: 115, x2: arrowX + gap - 4, y2: 115, stroke: '#64748b', 'stroke-width': 2 });
          el(svg, 'polygon', { points: `${arrowX + gap - 4},111 ${arrowX + gap + 2},115 ${arrowX + gap - 4},119`, fill: '#64748b' });
        }
      });

      el(svg, 'rect', { x: 20, y: 190, width: 860, height: 75, rx: 6, fill: '#eff6ff', stroke: '#bfdbfe' });
      el(svg, 'text', { x: 40, y: 215, fill: '#1e40af', 'font-weight': 'bold', 'font-size': 13 }, 'The Causal Translation Invariant:');
      el(svg, 'text', { x: 40, y: 238, fill: '#334155', 'font-size': 12 }, `Every arrow is an empirical assumption! State technical metrics to engineers, but stop at revenue (-$${weeklyLoss.toLocaleString()}/wk) for executives.`);
      el(svg, 'text', { x: 40, y: 256, fill: '#64748b', 'font-size': 11 }, 'Never assert business dollar losses without citing the measured conversion drop elasticity.');

      status.textContent = `A technical latency spike of +${(ms / 1000).toFixed(1)}s propagates through the causal chain to reduce checkout conversion by ${convPctDrop.toFixed(1)}%, causing an estimated loss of -$${weeklyLoss.toLocaleString()}/week in revenue.`;
    }

    latInp.oninput = draw;
    gmvSel.onchange = draw;
    draw();
  }

  // 4 Steps for Hard & Hostile Questions
  const hardQuestions = mount(
    'Four steps for hard questions',
    'Structure answers to hard and hostile questions',
    '<label>Question scenario <select data-scenario><option value="hostile_delay">Hostile: "Why is this launch delayed AGAIN?"</option><option value="hard_scale">Hard: "Can this system handle 10x traffic on Friday?"</option><option value="trap_blame">Hostile Trap: "Whose fault was yesterday’s outage?"</option></select></label><label>Step walkthrough <select data-step><option value="all">Full Protocol Overview</option><option value="0">Step 0: Acknowledge (Hostile only)</option><option value="1">Step 1: Clarify the real question</option><option value="2">Step 2: Deliberate 2-second pause</option><option value="3">Step 3: Direct 1-sentence answer</option><option value="4">Step 4: Bridge to evidence & next steps</option></select></label>'
  );
  if (hardQuestions) {
    const { root, svg, status } = hardQuestions;
    const scenSel = root.querySelector('[data-scenario]');
    const stepSel = root.querySelector('[data-step]');

    const scripts = {
      hostile_delay: {
        isHostile: true,
        ack: '"I understand the team is frustrated by the date moving again, and it impacts marketing schedules."',
        clarify: '"To make sure we address the right concern: are you asking what blocked us, or what date we are committing to now?"',
        pause: '[Deliberate 2-second breathing pause. Do not rush into defensive excuses.]',
        answer: '"We are launching next Tuesday, October 24th, at 9 AM."',
        bridge: '"Here is why: the payment gateway integration test failed load checks on Thursday. We fixed the race condition today and run the final 48h soak test over the weekend."'
      },
      hard_scale: {
        isHostile: false,
        ack: '[Standard hard question — proceed straight to Clarify.]',
        clarify: '"Are we asking about 10x peak read traffic on the product catalog, or 10x writes on checkout and inventory?"',
        pause: '[2-second pause to collect exact telemetry numbers.]',
        answer: '"Reads will hold comfortably at 10x; checkout writes will bottleneck at 4x without sharding."',
        bridge: '"Our database replicas handle 15k QPS easily. But the primary database tops out at 3.5k checkout writes/sec. We have rate-limiting ready to preserve checkout stability."'
      },
      trap_blame: {
        isHostile: true,
        ack: '"I know how severe the customer downtime was and everyone wants accountability."',
        clarify: '"The critical question is what defect in our deployment pipeline allowed an untested config to hit production."',
        pause: '[Pause calmly. Refuse to name individuals or play the blame game.]',
        answer: '"The outage was caused by a missing validation check in our Kubernetes deployment manifest."',
        bridge: '"We have added automated schema linting in CI so invalid configs fail before deployment. The postmortem document with full timeline will be published by 4 PM today."'
      }
    };

    function draw() {
      svg.replaceChildren();
      const sKey = scenSel.value;
      const stepVal = stepSel.value;
      const data = scripts[sKey];

      const steps = [
        { num: '0', name: 'Acknowledge', tag: 'Hostile only', text: data.ack, col: data.isHostile ? '#dc2626' : '#94a3b8' },
        { num: '1', name: 'Clarify', tag: 'Reframe scope', text: data.clarify, col: '#f59e0b' },
        { num: '2', name: 'Pause', tag: '2 seconds', text: data.pause, col: '#3b82f6' },
        { num: '3', name: 'Direct Answer', tag: '1 crisp sentence', text: data.answer, col: '#10b981' },
        { num: '4', name: 'Bridge', tag: 'Evidence & next step', text: data.bridge, col: '#8b5cf6' }
      ];

      const cardW = 155, cardH = 95, startX = 20, gap = 18;
      steps.forEach((st, i) => {
        const x = startX + i * (cardW + gap);
        const isActive = stepVal === 'all' || stepVal === String(i);
        el(svg, 'rect', {
          x, y: 40, width: cardW, height: cardH, rx: 6,
          fill: isActive ? '#f8fafc' : '#f1f5f9',
          stroke: isActive ? st.col : '#cbd5e1',
          'stroke-width': isActive ? 2.5 : 1
        });
        el(svg, 'text', { x: x + 10, y: 62, fill: isActive ? st.col : '#94a3b8', 'font-weight': 'bold', 'font-size': 12 }, `Step ${st.num}: ${st.name}`);
        el(svg, 'text', { x: x + 10, y: 78, fill: '#64748b', 'font-size': 10 }, st.tag);

        if (i < 4) {
          const arrowX = x + cardW;
          el(svg, 'text', { x: arrowX + gap / 2, y: 92, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 14 }, '→');
        }
      });

      el(svg, 'rect', { x: 20, y: 155, width: 860, height: 110, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      if (stepVal === 'all') {
        el(svg, 'text', { x: 40, y: 180, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 13 }, 'Verbatim Senior Response Architecture:');
        el(svg, 'text', { x: 40, y: 205, fill: '#16a34a', 'font-weight': 'bold', 'font-size': 12 }, `Direct Answer: ${data.answer}`);
        el(svg, 'text', { x: 40, y: 228, fill: '#475569', 'font-size': 11 }, `Bridge: ${data.bridge}`);
        el(svg, 'text', { x: 40, y: 250, fill: '#64748b', 'font-size': 11 }, 'Invariant: Answer directly FIRST in one sentence before giving context, reasons, or caveats.');
      } else {
        const activeSt = steps[+stepVal];
        el(svg, 'text', { x: 40, y: 182, fill: activeSt.col, 'font-weight': 'bold', 'font-size': 14 }, `Step ${activeSt.num}: ${activeSt.name} (${activeSt.tag})`);
        el(svg, 'text', { x: 40, y: 215, fill: '#1e293b', 'font-size': 13 }, activeSt.text);
        el(svg, 'text', { x: 40, y: 245, fill: '#64748b', 'font-size': 11 }, 'Never begin with an apology or a rambling history of the problem. State the conclusion first.');
      }

      status.textContent = `Scenario "${scenSel.selectedOptions[0].text}": ${stepVal === 'all' ? 'Follow Step 0 (Acknowledge) -> Step 1 (Clarify) -> Step 2 (Pause) -> Step 3 (Direct Answer) -> Step 4 (Bridge).' : `Focus on Step ${stepVal}: ${steps[+stepVal].text}`}`;
    }

    scenSel.onchange = draw;
    stepSel.onchange = draw;
    draw();
  }

  // Turn-Taking with Call Delay & Packet Collision
  const callDelay = mount(
    'Turn-taking with call delay',
    'Network latency and conversational collision dynamics',
    '<label>One-way network delay (latency) <input data-rtt type="range" min="100" max="600" step="50" value="300"> <span data-rtt-val>300 ms</span></label><label>Turn-taking strategy <select data-strat><option value="natural">Natural gap (200 ms human rhythm - COLLISION)</option><option value="protocol">Deliberate pause protocol (700 ms - CLEAN TURNS)</option></select></label><button data-replay>Simulate Turn</button>'
  );
  if (callDelay) {
    const { root, svg, status } = callDelay;
    const rttInp = root.querySelector('[data-rtt]');
    const rttVal = root.querySelector('[data-rtt-val]');
    const stratSel = root.querySelector('[data-strat]');
    const repBtn = root.querySelector('[data-replay]');

    function draw() {
      svg.replaceChildren();
      const delay = +rttInp.value;
      const strat = stratSel.value;
      rttVal.textContent = `${delay} ms (RTT: ${delay * 2} ms)`;

      const isCollision = (strat === 'natural');

      const tMax = 1800;
      const toX = t => 120 + (t / tMax) * 730;

      el(svg, 'text', { x: 20, y: 75, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 13 }, 'You (Speaker A):');
      el(svg, 'text', { x: 20, y: 155, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 13 }, 'Client (Speaker B):');

      el(svg, 'line', { x1: 120, y1: 70, x2: 850, y2: 70, stroke: '#e2e8f0', 'stroke-width': 2 });
      el(svg, 'line', { x1: 120, y1: 150, x2: 850, y2: 150, stroke: '#e2e8f0', 'stroke-width': 2 });

      el(svg, 'rect', { x: toX(0), y: 55, width: toX(200) - toX(0), height: 30, rx: 4, fill: '#bfdbfe', stroke: '#2563eb' });
      el(svg, 'text', { x: (toX(0) + toX(200)) / 2, y: 74, 'text-anchor': 'middle', fill: '#1e40af', 'font-size': 11 }, 'You speak');

      const clientHearsEnd = 200 + delay;
      el(svg, 'path', {
        d: `M ${toX(200)} 85 L ${toX(clientHearsEnd)} 135`,
        fill: 'none', stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '4 4'
      });

      const clientStartsSpeaking = clientHearsEnd + 200;
      el(svg, 'rect', {
        x: toX(clientStartsSpeaking), y: 135, width: toX(clientStartsSpeaking + 400) - toX(clientStartsSpeaking), height: 30, rx: 4,
        fill: '#bbf7d0', stroke: '#16a34a'
      });
      el(svg, 'text', { x: (toX(clientStartsSpeaking) + toX(clientStartsSpeaking + 400)) / 2, y: 154, 'text-anchor': 'middle', fill: '#14532d', 'font-size': 11 }, 'Client replies');

      if (isCollision) {
        const youRestart = 200 + 250;
        el(svg, 'rect', {
          x: toX(youRestart), y: 55, width: toX(youRestart + 350) - toX(youRestart), height: 30, rx: 4,
          fill: '#fecaca', stroke: '#dc2626'
        });
        el(svg, 'text', { x: (toX(youRestart) + toX(youRestart + 350)) / 2, y: 74, 'text-anchor': 'middle', fill: '#991b1b', 'font-size': 11 }, 'You add point');

        const collisionT = Math.max(youRestart, clientStartsSpeaking) + delay;
        if (collisionT < tMax) {
          el(svg, 'rect', { x: toX(collisionT), y: 40, width: 80, height: 135, fill: '#dc2626', opacity: 0.15, rx: 4 });
          el(svg, 'text', { x: toX(collisionT) + 40, y: 110, 'text-anchor': 'middle', fill: '#dc2626', 'font-weight': 'bold', 'font-size': 12 }, 'TALK OVER');
        }
      } else {
        const packetArrivesAtYou = clientStartsSpeaking + delay;
        el(svg, 'path', {
          d: `M ${toX(clientStartsSpeaking)} 135 L ${toX(packetArrivesAtYou)} 85`,
          fill: 'none', stroke: '#16a34a', 'stroke-width': 2, 'stroke-dasharray': '4 4'
        });
        el(svg, 'text', { x: toX(packetArrivesAtYou), y: 48, 'text-anchor': 'middle', fill: '#16a34a', 'font-weight': 'bold', 'font-size': 11 }, 'Clean turn receipt');
      }

      [0, 400, 800, 1200, 1600].forEach(t => {
        el(svg, 'line', { x1: toX(t), y1: 175, x2: toX(t), y2: 185, stroke: '#94a3b8' });
        el(svg, 'text', { x: toX(t), y: 200, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 10 }, `${t}ms`);
      });

      el(svg, 'rect', { x: 20, y: 215, width: 860, height: 55, rx: 6, fill: isCollision ? '#fff1f2' : '#ecfdf5', stroke: isCollision ? '#f43f5e' : '#10b981' });
      el(svg, 'text', { x: 40, y: 236, fill: isCollision ? '#9f1239' : '#065f46', 'font-weight': 'bold', 'font-size': 12 },
        isCollision ? 'Conversational Race Condition (Collision):' : 'Deliberate Protocol Buffer (Clean Turn-Taking):'
      );
      el(svg, 'text', { x: 40, y: 254, fill: '#334155', 'font-size': 11 },
        isCollision ?
          `With ${delay}ms delay, the human 200ms natural turn gap causes both to speak at once. Both back off, creating awkward dead air.` :
          `Pausing 700ms after finishing speaking absorbs the ${delay}ms one-way latency, ensuring the client\'s reply is received before you speak again.`
      );

      status.textContent = isCollision ?
        `Collision occurred: Network latency of ${delay}ms exceeds the universal 200ms human conversational gap (Stivers et al. 2009). Both talk over each other.` :
        `Clean turn-taking achieved: A 700ms protocol pause absorbs the ${delay}ms one-way transit delay, eliminating voice packet collisions.`;
    }

    rttInp.oninput = draw;
    stratSel.onchange = draw;
    repBtn.onclick = draw;
    draw();
  }

  // Four Phases Lifecycle & Pass Gates
  const fourPhases = mount(
    'Four phases left to right',
    'Four-phase curriculum lifecycle and pass gates',
    '<label>Curriculum phase <select data-phase><option value="0">Phase 1: Foundations (Core principles)</option><option value="1">Phase 2: Training Grounds (Simulated reps)</option><option value="2">Phase 3: Real Life (Production engineering)</option><option value="3">Phase 4: Communication (Senior presence)</option></select></label><label><input data-loop type="checkbox" checked> Show Return Arc to Training Grounds</label>'
  );
  if (fourPhases) {
    const { root, svg, status } = fourPhases;
    const pSel = root.querySelector('[data-phase]');
    const loopCheck = root.querySelector('[data-loop]');

    const phases = [
      {
        num: '1', name: 'Foundations',
        scope: 'CS memory, syntax fluency, discrete math, pointer arithmetic',
        gate: 'Gate 1: Solve medium algorithmic problem cold in 25m without IDE hints; write correct pointer/bit arithmetic.'
      },
      {
        num: '2', name: 'Training Grounds',
        scope: 'DSA patterns, concurrency primitives, napkin math, LLD/HLD building blocks',
        gate: 'Gate 2: Mock interview pass rate ≥ 80%; napkin math estimates within 2x of real telemetry.'
      },
      {
        num: '3', name: 'Real Life',
        scope: 'Production debugging, incident command, RFC decision memos, AI agent workflows',
        gate: 'Gate 3: Author accepted system design doc; lead production postmortem; ship reliable distributed service.'
      },
      {
        num: '4', name: 'Communication',
        scope: 'Executive briefs, live pushback, cross-functional alignment, career narrative',
        gate: 'Gate 4: Senior/Staff promotion pitch secured; executive sponsor buy-in; successful salary negotiation.'
      }
    ];

    function draw() {
      svg.replaceChildren();
      const pIdx = +pSel.value;
      const showLoop = loopCheck.checked;

      el(svg, 'rect', { x: 30, y: 35, width: 840, height: 26, rx: 4, fill: '#f1f5f9', stroke: '#94a3b8', 'stroke-dasharray': '3 3' });
      el(svg, 'text', { x: 450, y: 52, 'text-anchor': 'middle', fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, 'Continuous Backbone: Daily Learning Journal & Communication Drills run across ALL phases');

      const cardW = 180, cardH = 110, startX = 30, gap = 40;
      phases.forEach((p, i) => {
        const x = startX + i * (cardW + gap);
        const isActive = (i === pIdx);
        el(svg, 'rect', {
          x, y: 80, width: cardW, height: cardH, rx: 8,
          fill: isActive ? '#eff6ff' : '#f8fafc',
          stroke: isActive ? '#2563eb' : '#cbd5e1',
          'stroke-width': isActive ? 2.5 : 1
        });
        el(svg, 'text', { x: x + 15, y: 105, fill: isActive ? '#1e40af' : '#1e293b', 'font-weight': 'bold', 'font-size': 13 }, `Phase ${p.num}: ${p.name}`);
        el(svg, 'text', { x: x + 15, y: 130, fill: '#64748b', 'font-size': 10 }, p.scope.split(',').slice(0, 2).join(','));
        el(svg, 'text', { x: x + 15, y: 150, fill: '#64748b', 'font-size': 10 }, p.scope.split(',').slice(2).join(','));

        if (i < 3) {
          const gx = x + cardW + gap / 2;
          el(svg, 'polygon', { points: `${gx},125 ${gx + 12},135 ${gx},145 ${gx - 12},135`, fill: '#fef3c7', stroke: '#f59e0b', 'stroke-width': 1.5 });
          el(svg, 'text', { x: gx, y: 139, 'text-anchor': 'middle', fill: '#92400e', 'font-size': 10, 'font-weight': 'bold' }, `G${i + 1}`);
        }
      });

      if (showLoop) {
        el(svg, 'path', {
          d: 'M 780 190 C 780 230 330 230 330 190',
          fill: 'none', stroke: '#10b981', 'stroke-width': 2.5, 'stroke-dasharray': '5 4'
        });
        el(svg, 'polygon', { points: '325,190 330,180 335,190', fill: '#10b981' });
        el(svg, 'text', { x: 550, y: 225, 'text-anchor': 'middle', fill: '#065f46', 'font-weight': 'bold', 'font-size': 11 }, 'Return Arc: Deeper specialization cycle back to Training Grounds');
      }

      const activePhase = phases[pIdx];
      el(svg, 'rect', { x: 30, y: 235, width: 840, height: 38, rx: 6, fill: '#fefce8', stroke: '#fde047' });
      el(svg, 'text', { x: 45, y: 258, fill: '#854d0e', 'font-size': 12, 'font-weight': 'bold' }, activePhase.gate);

      status.textContent = `Phase ${activePhase.num} (${activePhase.name}): ${activePhase.scope}. Advance only when passing ${activePhase.gate}. Never advance on calendar dates alone.`;
    }

    pSel.onchange = draw;
    loopCheck.onchange = draw;
    draw();
  }

  // Weekly Training Schedule (Stacked Bar Chart)
  const weeklySchedule = mount(
    'Stacked bar chart of a training-season week',
    'Training season weekly allocation (9-hour model)',
    '<label>Schedule day <select data-day><option value="all">Full Week (Mon–Sun Overview)</option><option value="mon">Monday (75m)</option><option value="tue">Tuesday (75m)</option><option value="wed">Wednesday (75m)</option><option value="thu">Thursday (75m)</option><option value="fri">Friday (60m)</option><option value="sat">Saturday Mock Block (180m)</option><option value="sun">Sunday (Rest: 0m)</option></select></label><label>Practice emphasis <input data-slider type="range" min="40" max="80" step="5" value="60"> <span data-pct>60% Practice</span></label>'
  );
  if (weeklySchedule) {
    const { root, svg, status } = weeklySchedule;
    const daySel = root.querySelector('[data-day]');
    const slider = root.querySelector('[data-slider]');
    const pctVal = root.querySelector('[data-pct]');

    const weekDays = [
      { name: 'Mon', total: 75, p: 45, r: 15, v: 15, a: 0 },
      { name: 'Tue', total: 75, p: 45, r: 15, v: 15, a: 0 },
      { name: 'Wed', total: 75, p: 45, r: 15, v: 15, a: 0 },
      { name: 'Thu', total: 75, p: 45, r: 15, v: 15, a: 0 },
      { name: 'Fri', total: 60, p: 30, r: 15, v: 15, a: 0 },
      { name: 'Sat', total: 180, p: 110, r: 20, v: 10, a: 40 },
      { name: 'Sun', total: 0, p: 0, r: 0, v: 0, a: 0 }
    ];

    function draw() {
      svg.replaceChildren();
      const pRatio = +slider.value / 100;
      pctVal.textContent = `${Math.round(pRatio * 100)}% Practice`;
      const dayVal = daySel.value;

      const cats = {
        p: { name: 'Practice', fill: '#3b82f6', text: 'Problems, drills, coding' },
        r: { name: 'Reading', fill: '#f59e0b', text: 'First principles concept study' },
        v: { name: 'Review', fill: '#10b981', text: 'Anki spaced repetition, error journal' },
        a: { name: 'Apply', fill: '#8b5cf6', text: 'Real repo inspection, napkin math' }
      };

      let legX = 30;
      Object.entries(cats).forEach(([k, c]) => {
        el(svg, 'rect', { x: legX, y: 35, width: 14, height: 14, rx: 3, fill: c.fill });
        el(svg, 'text', { x: legX + 20, y: 47, fill: '#334155', 'font-size': 11 }, c.name);
        legX += 130;
      });

      const chartX = 50, chartY = 70, chartW = 500, chartH = 150;
      const maxMin = 180;
      const barW = 50, gap = 20;

      let totalP = 0, totalR = 0, totalV = 0, totalA = 0;

      weekDays.forEach((d, i) => {
        const x = chartX + i * (barW + gap);
        const isHighlight = (dayVal === 'all' || dayVal === d.name.toLowerCase());
        const opacity = isHighlight ? 1 : 0.35;

        let dp = d.total > 0 ? Math.round(d.total * pRatio) : 0;
        let rem = d.total - dp;
        let dr = Math.round(rem * 0.45);
        let dv = Math.round(rem * 0.40);
        let da = rem - dr - dv;

        totalP += dp; totalR += dr; totalV += dv; totalA += da;

        if (d.total > 0) {
          let currY = chartY + chartH;
          if (da > 0) {
            const h = (da / maxMin) * chartH;
            currY -= h;
            el(svg, 'rect', { x, y: currY, width: barW, height: h, fill: cats.a.fill, opacity });
          }
          if (dv > 0) {
            const h = (dv / maxMin) * chartH;
            currY -= h;
            el(svg, 'rect', { x, y: currY, width: barW, height: h, fill: cats.v.fill, opacity });
          }
          if (dr > 0) {
            const h = (dr / maxMin) * chartH;
            currY -= h;
            el(svg, 'rect', { x, y: currY, width: barW, height: h, fill: cats.r.fill, opacity });
          }
          if (dp > 0) {
            const h = (dp / maxMin) * chartH;
            currY -= h;
            el(svg, 'rect', { x, y: currY, width: barW, height: h, fill: cats.p.fill, opacity });
          }
          el(svg, 'text', { x: x + barW / 2, y: currY - 6, 'text-anchor': 'middle', fill: '#1e293b', 'font-size': 11, 'font-weight': 'bold' }, `${d.total}m`);
        } else {
          el(svg, 'text', { x: x + barW / 2, y: chartY + chartH - 10, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 11 }, 'REST');
        }
        el(svg, 'text', { x: x + barW / 2, y: chartY + chartH + 20, 'text-anchor': 'middle', fill: '#475569', 'font-weight': 'bold', 'font-size': 12 }, d.name);
      });

      const totalWeek = totalP + totalR + totalV + totalA;
      el(svg, 'rect', { x: 580, y: 65, width: 290, height: 195, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 600, y: 92, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 14 }, `Week Total: ${totalWeek} min (9.0 hrs)`);

      el(svg, 'text', { x: 600, y: 120, fill: cats.p.fill, 'font-weight': 'bold', 'font-size': 12 }, `• Practice: ${totalP} min (${Math.round((totalP / totalWeek) * 100)}%)`);
      el(svg, 'text', { x: 600, y: 142, fill: cats.r.fill, 'font-size': 12 }, `• Reading: ${totalR} min (${Math.round((totalR / totalWeek) * 100)}%)`);
      el(svg, 'text', { x: 600, y: 164, fill: cats.v.fill, 'font-size': 12 }, `• Review: ${totalV} min (${Math.round((totalV / totalWeek) * 100)}%)`);
      el(svg, 'text', { x: 600, y: 186, fill: cats.a.fill, 'font-size': 12 }, `• Apply: ${totalA} min (${Math.round((totalA / totalWeek) * 100)}%)`);

      const isDominant = (totalP / totalWeek >= 0.5);
      el(svg, 'rect', { x: 600, y: 205, width: 250, height: 40, rx: 4, fill: isDominant ? '#ecfdf5' : '#fef2f2', stroke: isDominant ? '#10b981' : '#ef4444' });
      el(svg, 'text', { x: 610, y: 230, fill: isDominant ? '#065f46' : '#991b1b', 'font-weight': 'bold', 'font-size': 11 },
        isDominant ? '✓ Practice Dominance Invariant Met' : '⚠ Passive Reading Trap: Practice < 50%'
      );

      status.textContent = `Weekly model: ${totalWeek} minutes total. Practice accounts for ${totalP} min (${Math.round((totalP / totalWeek) * 100)}%). Deliberate practice must dominate passive reading to build retrieval fluency.`;
    }

    daySel.onchange = draw;
    slider.oninput = draw;
    draw();
  }

  // Map of the Guide: Curriculum Knowledge Graph
  const guideMap = mount(
    'Map of the guide',
    'Curriculum architecture and knowledge dependency graph',
    '<label>Curriculum Tier <select data-tier><option value="all">Full Guide Architecture</option><option value="method">Tier 1: The Method (SOLVED Loop, Moves, Traps)</option><option value="training">Tier 2: Training Grounds (DSA, Systems, Concurrency)</option><option value="reallife">Tier 3: Real Life (Incidents, AI, Debugging, Decisions)</option><option value="comm">Tier 4: Communication & Career</option></select></label><label>Node Inspector <select data-node></select></label>'
  );
  if (guideMap) {
    const { root, svg, status } = guideMap;
    const tierSel = root.querySelector('[data-tier]');
    const nodeSel = root.querySelector('[data-node]');

    const nodes = [
      { id: 'method', name: 'SOLVED Method', tier: 'method', x: 200, y: 55, pre: 'First principles', post: 'DSA & Systems', desc: 'Six-step problem-solving framework with 60s live call protocol and deep offline mode.' },
      { id: 'moves', name: 'Thinking Moves', tier: 'method', x: 380, y: 55, pre: 'SOLVED', post: 'Puzzles & DSA', desc: 'Certainty moves (invariants, induction) and discovery moves (extremes, parity, symmetries).' },
      { id: 'traps', name: 'Traps & Fallacies', tier: 'method', x: 560, y: 55, pre: 'Observation', post: 'Decisions', desc: 'Cognitive pitfalls: premature optimization, sunk cost, availability bias, local optima.' },

      { id: 'dsa', name: 'DSA & Ranges', tier: 'training', x: 140, y: 135, pre: 'Method', post: 'Production Perf', desc: 'Data structures, two-pointers, monotonicity, tree recursion, fenwick/segment trees.' },
      { id: 'conc', name: 'Concurrency', tier: 'training', x: 290, y: 135, pre: 'CS Memory', post: 'Distributed Sys', desc: 'Races, atomics, lock-free queues, memory barriers, deadlocks, Peterson/Lamport proofs.' },
      { id: 'sys', name: 'Systems & Napkin', tier: 'training', x: 440, y: 135, pre: 'Hardware Limits', post: 'Architecture RFCs', desc: 'Napkin math, IO throughput, storage tiers, sharding, consensus, fault resilience.' },
      { id: 'math', name: 'Math & Counting', tier: 'training', x: 590, y: 135, pre: 'Logic', post: 'Algorithmic Complexity', desc: 'Combinatorics, Pólya enumeration, probability, Markov chains, statistics from zero.' },

      { id: 'prod', name: 'Production & Debug', tier: 'reallife', x: 200, y: 215, pre: 'DSA & Systems', post: 'Incident Reviews', desc: 'Bisection debugging, memory leak analysis, flamegraphs, SQL indexing, postmortems.' },
      { id: 'ai', name: 'AI Engineering', tier: 'reallife', x: 380, y: 215, pre: 'Systems', post: 'Autonomous Agents', desc: 'Prompt architectures, retrieval verification, tool agents, multi-agent swarms.' },
      { id: 'decisions', name: 'Decision Memos', tier: 'reallife', x: 560, y: 215, pre: 'Traps & Sys', post: 'Executive Buy-in', desc: 'Writing RFCs, reversibility analysis, one-way vs two-way doors, trade-off matrix.' },

      { id: 'comm', name: 'Live & Audience Comm', tier: 'comm', x: 290, y: 290, pre: 'Technical Clarity', post: 'Leadership Impact', desc: '4-step question framework, call latency management, Mendelow power-interest matrix.' },
      { id: 'career', name: 'Career Strategy', tier: 'comm', x: 470, y: 290, pre: 'All Chapters', post: 'Senior / Staff Role', desc: 'Technical interviews, offer negotiation (ZOPA), portfolio presentation, leadership.' }
    ];

    function updateNodeOptions() {
      const t = tierSel.value;
      nodeSel.replaceChildren();
      const filtered = t === 'all' ? nodes : nodes.filter(n => n.tier === t);
      filtered.forEach(n => nodeSel.append(new Option(n.name, n.id)));
    }

    tierSel.onchange = () => {
      updateNodeOptions();
      draw();
    };
    nodeSel.onchange = draw;
    updateNodeOptions();

    function draw() {
      svg.replaceChildren();
      svg.setAttribute('viewBox', '0 0 900 350');
      const tVal = tierSel.value;
      const activeId = nodeSel.value;
      const activeNode = nodes.find(n => n.id === activeId) || nodes[0];

      const edges = [
        ['method', 'dsa'], ['method', 'conc'], ['moves', 'dsa'], ['moves', 'sys'], ['traps', 'decisions'],
        ['dsa', 'prod'], ['conc', 'prod'], ['sys', 'ai'], ['sys', 'decisions'],
        ['prod', 'comm'], ['decisions', 'comm'], ['comm', 'career']
      ];

      edges.forEach(([uId, vId]) => {
        const u = nodes.find(n => n.id === uId), v = nodes.find(n => n.id === vId);
        const isHighlight = (uId === activeId || vId === activeId);
        el(svg, 'line', {
          x1: u.x, y1: u.y, x2: v.x, y2: v.y,
          stroke: isHighlight ? '#2563eb' : '#cbd5e1',
          'stroke-width': isHighlight ? 2.5 : 1.2,
          'stroke-dasharray': isHighlight ? 'none' : '3 3'
        });
      });

      nodes.forEach(n => {
        const isSelected = (n.id === activeId);
        const inTier = (tVal === 'all' || n.tier === tVal);
        const w = 125, h = 34;
        el(svg, 'rect', {
          x: n.x - w / 2, y: n.y - h / 2, width: w, height: h, rx: 6,
          fill: isSelected ? '#eff6ff' : (inTier ? '#ffffff' : '#f8fafc'),
          stroke: isSelected ? '#2563eb' : (inTier ? '#94a3b8' : '#e2e8f0'),
          'stroke-width': isSelected ? 2.5 : 1
        });
        el(svg, 'text', {
          x: n.x, y: n.y + 4, 'text-anchor': 'middle',
          fill: isSelected ? '#1e40af' : (inTier ? '#1e293b' : '#94a3b8'),
          'font-weight': isSelected ? 'bold' : 'normal',
          'font-size': 11
        }, n.name);
      });

      el(svg, 'rect', { x: 670, y: 35, width: 215, height: 290, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 685, y: 65, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 14 }, activeNode.name);
      el(svg, 'text', { x: 685, y: 90, fill: '#64748b', 'font-size': 11, 'font-weight': 'bold' }, `Tier: ${activeNode.tier.toUpperCase()}`);

      el(svg, 'text', { x: 685, y: 120, fill: '#334155', 'font-size': 11, 'font-weight': 'bold' }, 'Prerequisites:');
      el(svg, 'text', { x: 685, y: 138, fill: '#475569', 'font-size': 11 }, activeNode.pre);

      el(svg, 'text', { x: 685, y: 168, fill: '#334155', 'font-size': 11, 'font-weight': 'bold' }, 'Feeds into:');
      el(svg, 'text', { x: 685, y: 186, fill: '#16a34a', 'font-size': 11, 'font-weight': 'bold' }, activeNode.post);

      el(svg, 'text', { x: 685, y: 216, fill: '#334155', 'font-size': 11, 'font-weight': 'bold' }, 'Core Concept:');
      const descWords = activeNode.desc.split(' ');
      el(svg, 'text', { x: 685, y: 236, fill: '#475569', 'font-size': 10 }, descWords.slice(0, 4).join(' '));
      el(svg, 'text', { x: 685, y: 252, fill: '#475569', 'font-size': 10 }, descWords.slice(4, 8).join(' '));
      el(svg, 'text', { x: 685, y: 268, fill: '#475569', 'font-size': 10 }, descWords.slice(8).join(' '));

      status.textContent = `${activeNode.name} (${activeNode.tier}): ${activeNode.desc}. Prerequisites: ${activeNode.pre} -> Feeds into: ${activeNode.post}.`;
    }

    tierSel.onchange = () => {
      updateNodeOptions();
      draw();
    };
    nodeSel.onchange = draw;
    draw();
  }

  // =========================================================================
  // Companion: Fallacies in Technical Discussions (fallacies.html)
  // =========================================================================
  const fallaciesLab = mount('body[data-page="fallacies"] #defusers', 'The meeting defuser & conversation trajectory simulator', '<label>Scenario: <select data-scen><option value="sunk">1. Sunk cost (Delivery manager: 4 months in rules engine)</option><option value="ign">2. Argument from ignorance (Architect: Nobody complained in UAT)</option><option value="auth">3. Appeal to authority (Account head: Company X uses Kafka)</option><option value="dilemma">4. False dilemma (Staff eng: Rewrite in Go or Black Friday crashes)</option></select></label><label>Response move: <select data-move><option value="defuse">Curious Question Defuser (Recommended)</option><option value="name">Aggressive Fallacy Naming</option></select></label><button data-reset>Reset</button>');
  if (fallaciesLab) {
    const { root, svg, status } = fallaciesLab;
    const scenSel = root.querySelector('[data-scen]');
    const moveSel = root.querySelector('[data-move]');
    const resetBtn = root.querySelector('[data-reset]');

    const data = {
      sunk: {
        speaker: 'Delivery Manager',
        quote: '“We’ve already put four months into the rules engine. Either we finish it, or we write off the whole quarter.”',
        flaw: 'Sunk cost fallacy & false dilemma',
        naming: {
          script: '“That’s a textbook sunk cost fallacy. The four months are gone regardless.”',
          friction: 85,
          exit: 10,
          outcome: 'Manager defends pride and budget optics. Discussion escalates to VP. Decision delayed 2 weeks.'
        },
        defusing: {
          script: '“What would we choose if we were starting today from scratch with no past code?”',
          friction: 15,
          exit: 95,
          outcome: 'Shifts focus to forward-looking return. Team compares 3-week SaaS setup vs 3-month ongoing maintenance.'
        }
      },
      ign: {
        speaker: 'Client Architect',
        quote: '“UAT has been running for three weeks and nobody reported a performance problem, so production will be fine.”',
        flaw: 'Argument from ignorance (silence ≠ evidence)',
        naming: {
          script: '“That’s an argument from ignorance. Silence doesn’t prove the system works under load.”',
          friction: 80,
          exit: 15,
          outcome: 'Architect bristles: “We tested thoroughly!” Meeting polarizes; telemetry audit refused.'
        },
        defusing: {
          script: '“Would we know if UAT load actually triggered the concurrent write path? Let’s check telemetry.”',
          friction: 10,
          exit: 90,
          outcome: 'Architect agrees to check telemetry. Discovers concurrent write path was unexercised. Load test scheduled.'
        }
      },
      auth: {
        speaker: 'Account Head',
        quote: '“Company X uses Kafka for all event streaming, so our microservices should too.”',
        flaw: 'Appeal to authority / popularity without workload match',
        naming: {
          script: '“That’s an appeal to authority. We aren’t Company X; their scale is completely different.”',
          friction: 75,
          exit: 20,
          outcome: 'Account head takes offence: “Are you calling Company X incompetent?” Architectural debate stalls.'
        },
        defusing: {
          script: '“Is that true for our volume (25 req/sec), or only at high-scale? Would a Postgres outbox save cluster overhead?”',
          friction: 15,
          exit: 95,
          outcome: 'Team runs napkin math: Postgres queue handles 200 req/sec comfortably. Saves 2 DevOps engineers.'
        }
      },
      dilemma: {
        speaker: 'Staff Engineer',
        quote: '“Either we rewrite the entire billing service in Go this sprint, or payments will fall over on Black Friday.”',
        flaw: 'False dilemma (binary trap)',
        naming: {
          script: '“That’s a false dilemma. A total rewrite isn’t the only alternative to crashing.”',
          friction: 70,
          exit: 20,
          outcome: 'Engineer feels dismissed: “Fine, when it crashes on Black Friday, it’s on you.” Team morale drops.'
        },
        defusing: {
          script: '“Are those the only two options? What if we profile the slowest query and cache the tax calculation first?”',
          friction: 15,
          exit: 90,
          outcome: 'Team profiles query, adds Redis cache to tax calculation (+4x throughput). Rewrite deferred to Q2.'
        }
      }
    };

    function draw() {
      svg.replaceChildren();
      const scenKey = scenSel.value;
      const moveKey = moveSel.value;
      const sc = data[scenKey];
      const res = moveKey === 'defuse' ? sc.defusing : sc.naming;

      el(svg, 'rect', { x: 20, y: 25, width: 430, height: 230, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 40, y: 55, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, `${sc.speaker} says:`);

      const quoteLines = [sc.quote.slice(0, 48), sc.quote.slice(48)];
      el(svg, 'text', { x: 40, y: 85, fill: '#334155', 'font-size': 12, 'font-style': 'italic' }, quoteLines[0]);
      if (quoteLines[1]) el(svg, 'text', { x: 40, y: 105, fill: '#334155', 'font-size': 12, 'font-style': 'italic' }, quoteLines[1]);

      el(svg, 'text', { x: 40, y: 135, fill: '#dc2626', 'font-size': 11, 'font-weight': 'bold' }, `Underlying Flaw: ${sc.flaw}`);

      el(svg, 'rect', { x: 40, y: 150, width: 390, height: 85, rx: 6, fill: moveKey === 'defuse' ? '#f0fdf4' : '#fef2f2', stroke: moveKey === 'defuse' ? '#16a34a' : '#dc2626' });
      el(svg, 'text', { x: 55, y: 175, fill: moveKey === 'defuse' ? '#16a34a' : '#dc2626', 'font-size': 12, 'font-weight': 'bold' }, moveKey === 'defuse' ? 'Defusing Response (Question):' : 'Aggressive Fallacy Callout:');
      const scriptWords = res.script.split(' ');
      el(svg, 'text', { x: 55, y: 198, fill: '#1e293b', 'font-size': 11 }, scriptWords.slice(0, 7).join(' '));
      el(svg, 'text', { x: 55, y: 218, fill: '#1e293b', 'font-size': 11 }, scriptWords.slice(7).join(' '));

      el(svg, 'rect', { x: 470, y: 25, width: 410, height: 230, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 490, y: 55, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'Interpersonal Meeting Dynamics:');

      el(svg, 'text', { x: 490, y: 88, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, `Defensive Resistance: ${res.friction}%`);
      el(svg, 'rect', { x: 490, y: 96, width: 370, height: 14, rx: 3, fill: '#f1f5f9' });
      el(svg, 'rect', { x: 490, y: 96, width: (res.friction / 100) * 370, height: 14, rx: 3, fill: res.friction > 50 ? '#dc2626' : '#16a34a' });

      el(svg, 'text', { x: 490, y: 138, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, `Face-Saving / Graceful Exit: ${res.exit}%`);
      el(svg, 'rect', { x: 490, y: 146, width: 370, height: 14, rx: 3, fill: '#f1f5f9' });
      el(svg, 'rect', { x: 490, y: 146, width: (res.exit / 100) * 370, height: 14, rx: 3, fill: res.exit > 50 ? '#16a34a' : '#d97706' });

      el(svg, 'text', { x: 490, y: 185, fill: '#1e293b', 'font-size': 11, 'font-weight': 'bold' }, 'Meeting Trajectory:');
      const outWords = res.outcome.split(' ');
      el(svg, 'text', { x: 490, y: 205, fill: moveKey === 'defuse' ? '#15803d' : '#b91c1c', 'font-size': 11 }, outWords.slice(0, 8).join(' '));
      el(svg, 'text', { x: 490, y: 225, fill: moveKey === 'defuse' ? '#15803d' : '#b91c1c', 'font-size': 11 }, outWords.slice(8).join(' '));

      status.textContent = `${moveKey === 'defuse' ? 'Question-shaped defuser' : 'Aggressive fallacy naming'} on ${sc.speaker}'s statement. Resistance: ${res.friction}%, Graceful Exit: ${res.exit}%. Outcome: ${res.outcome}`;
    }

    scenSel.onchange = draw;
    moveSel.onchange = draw;
    resetBtn.onclick = () => { scenSel.selectedIndex = 0; moveSel.selectedIndex = 0; draw(); };
    draw();
  }

  // =========================================================================
  // Companion: The Problem Ladder (dsa-ladder.html)
  // =========================================================================
  const ladderLab = mount('body[data-page="dsa-ladder"] #hints', 'The 5-rung hint ladder & spaced redo retention explorer', '<label>Hint Rung: <select data-rung><option value="1">Rung 1: Re-run SOLVED (5 min, unaided)</option><option value="2">Rung 2: Read click note (insight only)</option><option value="3">Rung 3: Read approach only (prose idea)</option><option value="4">Rung 4: Code from blank file</option><option value="5">Rung 5: Debrief & schedule redos (+3d, +10d)</option></select></label><label>Redo Schedule Day: <input data-day type="range" min="0" max="30" value="0"><span data-day-val>Day 0</span></label><label>Strategy: <select data-strat><option value="spaced">Engineer B (150 problems + Spaced Redos)</option><option value="volume">Engineer A (400 problems once, immediate answer)</option></select></label>');
  if (ladderLab) {
    const { root, svg, status } = ladderLab;
    const rungSel = root.querySelector('[data-rung]');
    const dayInput = root.querySelector('[data-day]');
    const dayVal = root.querySelector('[data-day-val]');
    const stratSel = root.querySelector('[data-strat]');

    const rungs = [
      { num: 1, name: 'Re-run SOLVED', time: '5 min', info: 'Zero external info', state: 'Clean Solve (Journal: Clean)', color: '#16a34a' },
      { num: 2, name: 'Read click note', time: '10 min', info: 'Key invariant named', state: 'Solved with hint', color: '#2563eb' },
      { num: 3, name: 'Read approach only', time: '15 min', info: 'Prose algorithm only', state: 'Queued for +3d & +10d Redo', color: '#d97706' },
      { num: 4, name: 'Code from blank file', time: '20 min', info: 'Syntax reproduction', state: 'Queued for +3d & +10d Redo', color: '#ea580c' },
      { num: 5, name: 'Debrief & Schedule', time: '25+ min', info: 'Full postmortem', state: 'Mandatory Spaced Redo Cycle', color: '#dc2626' }
    ];

    function draw() {
      svg.replaceChildren();
      const rIdx = +rungSel.value - 1;
      const day = +dayInput.value;
      const strat = stratSel.value;
      dayVal.textContent = `Day ${day}`;

      el(svg, 'rect', { x: 20, y: 25, width: 380, height: 230, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 40, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'The 5-Rung Hint Protocol:');

      rungs.forEach((r, i) => {
        const ry = 65 + i * 36;
        const active = (i === rIdx);
        el(svg, 'rect', { x: 40, y: ry, width: 340, height: 30, rx: 5, fill: active ? '#eff6ff' : '#ffffff', stroke: active ? r.color : '#e2e8f0', 'stroke-width': active ? 2.5 : 1 });
        el(svg, 'text', { x: 55, y: ry + 20, fill: active ? r.color : '#475569', 'font-size': 11, 'font-weight': 'bold' }, `Rung ${r.num}: ${r.name}`);
        el(svg, 'text', { x: 360, y: ry + 20, 'text-anchor': 'end', fill: '#64748b', 'font-size': 10 }, r.time);
      });

      const curRung = rungs[rIdx];

      el(svg, 'rect', { x: 420, y: 25, width: 460, height: 230, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 440, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'Retention on Unseen Problems at Day 30:');

      const ox = 460, oy = 210, pw = 390, ph = 130;
      el(svg, 'line', { x1: ox, y1: oy, x2: ox + pw, y2: oy, stroke: '#94a3b8' });
      el(svg, 'line', { x1: ox, y1: oy, x2: ox, y2: oy - ph, stroke: '#94a3b8' });

      let curveD = `M ${ox} ${oy - ph}`;
      for (let t = 0; t <= 30; t++) {
        const cx = ox + (t / 30) * pw;
        let ret = 0;
        if (strat === 'volume') {
          ret = Math.exp(-0.065 * t);
        } else {
          if (t < 3) ret = Math.exp(-0.04 * t);
          else if (t < 10) ret = 0.95 * Math.exp(-0.025 * (t - 3));
          else ret = 0.90 * Math.exp(-0.015 * (t - 10));
        }
        const cy = oy - ret * ph;
        curveD += ` L ${cx} ${cy}`;
      }

      el(svg, 'path', { d: curveD, fill: 'none', stroke: strat === 'spaced' ? '#16a34a' : '#dc2626', 'stroke-width': 2.5 });

      const curX = ox + (day / 30) * pw;
      let curRet = 0;
      if (strat === 'volume') {
        curRet = Math.exp(-0.065 * day);
      } else {
        if (day < 3) curRet = Math.exp(-0.04 * day);
        else if (day < 10) curRet = 0.95 * Math.exp(-0.025 * (day - 3));
        else curRet = 0.90 * Math.exp(-0.015 * (day - 10));
      }
      const curY = oy - curRet * ph;
      el(svg, 'circle', { cx: curX, cy: curY, r: 5, fill: strat === 'spaced' ? '#16a34a' : '#dc2626', stroke: '#ffffff', 'stroke-width': 2 });

      el(svg, 'text', { x: 440, y: 78, fill: strat === 'spaced' ? '#16a34a' : '#dc2626', 'font-size': 12, 'font-weight': 'bold' }, `${strat === 'spaced' ? 'Engineer B (150 problems + Spaced Redos)' : 'Engineer A (400 problems once, no redos)'}`);
      el(svg, 'text', { x: 440, y: 96, fill: '#475569', 'font-size': 11 }, `Day ${day} Retention: ${(curRet * 100).toFixed(1)}% · Day 30 Outcome: ${strat === 'spaced' ? '68.2%' : '18.1%'}`);

      status.textContent = `Rung ${curRung.num} (${curRung.name}): ${curRung.info}. Classification: ${curRung.state}. ${strat === 'spaced' ? 'Engineer B achieves 68.2% 30-day retention via +3d and +10d spaced redos.' : 'Engineer A achieves only 18.1% 30-day retention despite solving 400 problems, falling into the illusion of understanding.'}`;
    }

    rungSel.onchange = draw;
    dayInput.oninput = draw;
    stratSel.onchange = draw;
    draw();
  }

  // =========================================================================
  // Companion: Mixed Practice & Interleaving (practice-gym.html)
  // =========================================================================
  const gymLab = mount('body[data-page="practice-gym"] #why', 'Interleaved vs blocked practice retention model (Rohrer & Taylor 2007)', '<label>Phase: <select data-phase><option value="both" selected>Both Training & Delayed Test (+7d)</option><option value="train">Training Acquisition Session Only</option><option value="test">Delayed Test (+7 Days) Only</option></select></label><label>Sum Problem Cue: <select data-cue><option value="sub">1. Subarray sum = k (negatives allowed)</option><option value="two">2. Two sum in sorted array</option><option value="knap">3. Subset sum = k (arbitrary subset)</option></select></label>');
  if (gymLab) {
    const { root, svg, status } = gymLab;
    const phaseSel = root.querySelector('[data-phase]');
    const cueSel = root.querySelector('[data-cue]');

    const cues = {
      sub: { name: 'Subarray sum = k', clue: 'Contiguous subarray with negative numbers allowed', tool: 'Prefix Sums + Hash Map', complexity: 'O(n) time, O(n) space' },
      two: { name: 'Two sum in sorted array', clue: 'Pairs in monotonic array, sorted order guaranteed', tool: 'Two Pointers (L/R inward march)', complexity: 'O(n) time, O(1) space' },
      knap: { name: 'Subset sum = k', clue: 'Arbitrary subset selection (non-contiguous, combinatorial)', tool: '0/1 Knapsack Dynamic Programming', complexity: 'O(n · k) pseudo-polynomial' }
    };

    function draw() {
      svg.replaceChildren();
      const phase = phaseSel.value;
      const c = cues[cueSel.value];

      el(svg, 'rect', { x: 20, y: 25, width: 420, height: 230, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 40, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'Rohrer & Taylor (2007) / Kornell & Bjork (2008):');

      const showTrain = (phase === 'both' || phase === 'train');
      const showTest = (phase === 'both' || phase === 'test');

      const barBaseY = 205;
      const scaleH = 1.35;

      if (showTrain) {
        el(svg, 'rect', { x: 60, y: barBaseY - 85 * scaleH, width: 45, height: 85 * scaleH, rx: 4, fill: '#bfdbfe', stroke: '#2563eb' });
        el(svg, 'text', { x: 82, y: barBaseY - 85 * scaleH - 8, 'text-anchor': 'middle', fill: '#1e40af', 'font-size': 11, 'font-weight': 'bold' }, '85%');
        el(svg, 'text', { x: 82, y: barBaseY + 16, 'text-anchor': 'middle', fill: '#475569', 'font-size': 10 }, 'Blocked');
        el(svg, 'text', { x: 82, y: barBaseY + 30, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 9 }, '(Train)');

        el(svg, 'rect', { x: 125, y: barBaseY - 60 * scaleH, width: 45, height: 60 * scaleH, rx: 4, fill: '#fef08a', stroke: '#ca8a04' });
        el(svg, 'text', { x: 147, y: barBaseY - 60 * scaleH - 8, 'text-anchor': 'middle', fill: '#854d0e', 'font-size': 11, 'font-weight': 'bold' }, '60%');
        el(svg, 'text', { x: 147, y: barBaseY + 16, 'text-anchor': 'middle', fill: '#475569', 'font-size': 10 }, 'Mixed');
        el(svg, 'text', { x: 147, y: barBaseY + 30, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 9 }, '(Train)');
      }

      if (showTest) {
        el(svg, 'rect', { x: 250, y: barBaseY - 20 * scaleH, width: 45, height: 20 * scaleH, rx: 4, fill: '#fecaca', stroke: '#dc2626' });
        el(svg, 'text', { x: 272, y: barBaseY - 20 * scaleH - 8, 'text-anchor': 'middle', fill: '#991b1b', 'font-size': 11, 'font-weight': 'bold' }, '20%');
        el(svg, 'text', { x: 272, y: barBaseY + 16, 'text-anchor': 'middle', fill: '#475569', 'font-size': 10 }, 'Blocked');
        el(svg, 'text', { x: 272, y: barBaseY + 30, 'text-anchor': 'middle', fill: '#dc2626', 'font-size': 9, 'font-weight': 'bold' }, '(-76% crash)');

        el(svg, 'rect', { x: 315, y: barBaseY - 63 * scaleH, width: 45, height: 63 * scaleH, rx: 4, fill: '#bbf7d0', stroke: '#16a34a' });
        el(svg, 'text', { x: 337, y: barBaseY - 63 * scaleH - 8, 'text-anchor': 'middle', fill: '#14532d', 'font-size': 11, 'font-weight': 'bold' }, '63%');
        el(svg, 'text', { x: 337, y: barBaseY + 16, 'text-anchor': 'middle', fill: '#475569', 'font-size': 10 }, 'Mixed');
        el(svg, 'text', { x: 337, y: barBaseY + 30, 'text-anchor': 'middle', fill: '#16a34a', 'font-size': 9, 'font-weight': 'bold' }, '(3.15× higher!)');
      }

      el(svg, 'rect', { x: 460, y: 25, width: 420, height: 230, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 480, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, '10-Second Tool Selection Radar:');

      el(svg, 'text', { x: 480, y: 82, fill: '#2563eb', 'font-size': 12, 'font-weight': 'bold' }, c.name);
      el(svg, 'text', { x: 480, y: 108, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, 'Discriminating Cue:');
      el(svg, 'text', { x: 480, y: 126, fill: '#64748b', 'font-size': 11 }, c.clue);

      el(svg, 'text', { x: 480, y: 156, fill: '#15803d', 'font-size': 11, 'font-weight': 'bold' }, 'Selected Tool:');
      el(svg, 'text', { x: 480, y: 174, fill: '#15803d', 'font-size': 12, 'font-weight': 'bold' }, c.tool);

      el(svg, 'text', { x: 480, y: 204, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, 'Target Complexity:');
      el(svg, 'text', { x: 480, y: 222, fill: '#334155', 'font-size': 11 }, c.complexity);

      status.textContent = `Interleaved practice effect: During training, blocked practice appears superior (85% vs 60%) due to execution fluency. On a delayed test 1 week later, blocked practice collapses to 20% while interleaved practice retains 63% (3.15× advantage), training tool selection rather than routine typing.`;
    }

    phaseSel.onchange = draw;
    cueSel.onchange = draw;
    draw();
  }

  // =========================================================================
  // Companion: The 4 Dials of Written Tone (conv-writing.html)
  // =========================================================================
  const toneLab = mount('body[data-page="conv-writing"] #why', 'The 4 dials of written tone simulator', '<label>1. Order: <select data-order><option value="bluf">Ask First (BLUF)</option><option value="reason">Reason First (Defensive)</option></select></label><label>2. Ask Form: <select data-ask><option value="q">Question ("Could you...?")</option><option value="imp">Imperative ("Please send...")</option><option value="hedge">Anxious Hedge ("Sorry, if possible...")</option></select></label><label>3. Specificity: <select data-spec><option value="spec">Specific (4 pm UK, order logs)</option><option value="vague">Vague ("ASAP / at earliest")</option></select></label><label>4. Warmth: <select data-warmth><option value="bal">Balanced (Hi + 1 thanks + offer)</option><option value="cold">Cold (Zero warmth)</option><option value="anx">Excessive (3 apologies)</option></select></label>');
  if (toneLab) {
    const { root, svg, status } = toneLab;
    const orderSel = root.querySelector('[data-order]');
    const askSel = root.querySelector('[data-ask]');
    const specSel = root.querySelector('[data-spec]');
    const warmthSel = root.querySelector('[data-warmth]');

    function draw() {
      svg.replaceChildren();
      const order = orderSel.value;
      const ask = askSel.value;
      const spec = specSel.value;
      const warmth = warmthSel.value;

      let greeting = warmth === 'bal' ? 'Hi Sarah,' : warmth === 'anx' ? 'Hi Sarah, so sorry to bother you,' : '';
      let askText = '';
      if (ask === 'q') {
        askText = spec === 'spec' ? 'Could you send the order-sync logs by 4 pm UK?' : 'Could you send the logs ASAP?';
      } else if (ask === 'imp') {
        askText = spec === 'spec' ? 'Please send the order-sync logs by 4 pm UK.' : 'Please send the logs at the earliest.';
      } else {
        askText = spec === 'spec' ? 'I was wondering if it might be possible to get the order-sync logs around 4 pm UK if not too much trouble?' : 'I was wondering if you could send the logs at some point?';
      }

      let reasonText = spec === 'spec' ? 'I need them for the 5 pm client sync call.' : 'I need them for an upcoming call.';
      let signoff = warmth === 'bal' ? 'Thanks! Let me know if that deadline works.' : warmth === 'anx' ? 'Really sorry for the inconvenience, thanks so much!' : 'Thanks.';

      let finalLines = [];
      if (greeting) finalLines.push(greeting);
      if (order === 'bluf') {
        finalLines.push(askText);
        finalLines.push(reasonText);
      } else {
        finalLines.push(`Because ${reasonText.toLowerCase()}`);
        finalLines.push(askText);
      }
      finalLines.push(signoff);

      el(svg, 'rect', { x: 20, y: 25, width: 450, height: 230, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 40, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'Synthesized Message Preview:');

      finalLines.forEach((ln, i) => {
        el(svg, 'text', { x: 40, y: 85 + i * 28, fill: '#334155', 'font-size': 11.5, 'font-family': 'monospace' }, ln);
      });

      el(svg, 'rect', { x: 490, y: 25, width: 390, height: 230, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 510, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'International Reader Perception:');

      let usClarity = 50, ukPolite = 50, teamTrust = 50;
      if (order === 'bluf') usClarity += 25; else usClarity -= 20;
      if (spec === 'spec') { usClarity += 25; teamTrust += 20; } else { usClarity -= 25; teamTrust -= 20; }
      if (ask === 'q') { ukPolite += 30; teamTrust += 15; }
      else if (ask === 'imp') { ukPolite -= 25; usClarity += 10; }
      else { ukPolite += 10; usClarity -= 30; }

      if (warmth === 'bal') { ukPolite += 15; teamTrust += 15; }
      else if (warmth === 'cold') { ukPolite -= 30; teamTrust -= 20; }
      else { usClarity -= 20; ukPolite -= 10; }

      usClarity = Math.max(10, Math.min(100, usClarity));
      ukPolite = Math.max(10, Math.min(100, ukPolite));
      teamTrust = Math.max(10, Math.min(100, teamTrust));

      el(svg, 'text', { x: 510, y: 88, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, `US Reader Clarity (Actionable): ${usClarity}%`);
      el(svg, 'rect', { x: 510, y: 96, width: 350, height: 12, rx: 3, fill: '#f1f5f9' });
      el(svg, 'rect', { x: 510, y: 96, width: (usClarity / 100) * 350, height: 12, rx: 3, fill: usClarity > 65 ? '#16a34a' : '#d97706' });

      el(svg, 'text', { x: 510, y: 138, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, `UK Politeness (Non-demanding): ${ukPolite}%`);
      el(svg, 'rect', { x: 510, y: 146, width: 350, height: 12, rx: 3, fill: '#f1f5f9' });
      el(svg, 'rect', { x: 510, y: 146, width: (ukPolite / 100) * 350, height: 12, rx: 3, fill: ukPolite > 65 ? '#16a34a' : '#d97706' });

      el(svg, 'text', { x: 510, y: 188, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, `Team Relationship Trust: ${teamTrust}%`);
      el(svg, 'rect', { x: 510, y: 196, width: 350, height: 12, rx: 3, fill: '#f1f5f9' });
      el(svg, 'rect', { x: 510, y: 196, width: (teamTrust / 100) * 350, height: 12, rx: 3, fill: teamTrust > 65 ? '#16a34a' : '#dc2626' });

      status.textContent = `Written Tone: Order=${order.toUpperCase()}, Ask=${ask.toUpperCase()}, Specificity=${spec.toUpperCase()}, Warmth=${warmth.toUpperCase()}. US Clarity: ${usClarity}%, UK Politeness: ${ukPolite}%, Team Trust: ${teamTrust}%. Core Rule: Be direct about the content, warm about the person.`;
    }

    orderSel.onchange = draw;
    askSel.onchange = draw;
    specSel.onchange = draw;
    warmthSel.onchange = draw;
    draw();
  }

  // =========================================================================
  // Companion: Stakeholder Estimates & Pushback (conv-stakeholders.html)
  // =========================================================================
  const stakeLab = mount('body[data-page="conv-stakeholders"] #how', 'The high-stakes estimate & pushback negotiator', '<label>Strategy: <select data-strat><option value="pivot" selected>3. Anchored Range with Dependency Pivot (Recommended)</option><option value="low">1. The Low-End Trap ("Probably 4 weeks!")</option><option value="waffle">2. The Defensive Waffle ("Hard to say, depends...")</option></select></label><label><input data-spike type="checkbox"> Spike confirms batch refund API works</label>');
  if (stakeLab) {
    const { root, svg, status } = stakeLab;
    const stratSel = root.querySelector('[data-strat]');
    const spikeCheck = root.querySelector('[data-spike]');

    const strats = {
      pivot: {
        title: 'Anchored Range + Dependency Pivot',
        script: '“4 to 8 weeks. 4 weeks if the payment API supports batch refunds; 8 weeks if we have to poll. We will know by Thursday 3 pm after the spike.”',
        trust: 92,
        risk: 'Controlled',
        outcome: 'Sets realistic bounds, establishes objective dependency, commits to precise decision date.'
      },
      low: {
        title: 'The Low-End Trap',
        script: '“Probably 4 weeks!”',
        trust: 18,
        risk: 'Catastrophic',
        outcome: 'Client records 4 weeks as firm deadline. Batch API fails; team works 80h weeks; deadline missed anyway.'
      },
      waffle: {
        title: 'The Defensive Waffle',
        script: '“It’s really hard to say. Software has so many unknowns and edge cases...”',
        trust: 32,
        risk: 'High',
        outcome: 'Client VP perceives leadership vacuum. Overrides engineering and imposes arbitrary 3-week deadline.'
      }
    };

    function draw() {
      svg.replaceChildren();
      const st = strats[stratSel.value];
      const hasSpike = spikeCheck.checked;

      el(svg, 'rect', { x: 20, y: 25, width: 430, height: 230, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 40, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, st.title);

      const words = st.script.split(' ');
      el(svg, 'text', { x: 40, y: 82, fill: '#1e40af', 'font-size': 11, 'font-style': 'italic' }, words.slice(0, 8).join(' '));
      el(svg, 'text', { x: 40, y: 102, fill: '#1e40af', 'font-size': 11, 'font-style': 'italic' }, words.slice(8, 16).join(' '));
      if (words[16]) el(svg, 'text', { x: 40, y: 122, fill: '#1e40af', 'font-size': 11, 'font-style': 'italic' }, words.slice(16).join(' '));

      el(svg, 'text', { x: 40, y: 155, fill: '#334155', 'font-size': 11, 'font-weight': 'bold' }, 'Outcome:');
      const outWords = st.outcome.split(' ');
      el(svg, 'text', { x: 40, y: 175, fill: '#475569', 'font-size': 10.5 }, outWords.slice(0, 8).join(' '));
      el(svg, 'text', { x: 40, y: 195, fill: '#475569', 'font-size': 10.5 }, outWords.slice(8, 16).join(' '));
      if (outWords[16]) el(svg, 'text', { x: 40, y: 215, fill: '#475569', 'font-size': 10.5 }, outWords.slice(16).join(' '));

      el(svg, 'rect', { x: 470, y: 25, width: 410, height: 230, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 490, y: 52, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'Delivery Confidence Timeline:');

      const tx = 510, ty = 140, tw = 340;
      el(svg, 'line', { x1: tx, y1: ty, x2: tx + tw, y2: ty, stroke: '#94a3b8', 'stroke-width': 2 });

      [0, 2, 4, 6, 8, 10].forEach(wk => {
        const x = tx + (wk / 10) * tw;
        el(svg, 'line', { x1: x, y1: ty - 4, x2: x, y2: ty + 4, stroke: '#94a3b8' });
        el(svg, 'text', { x, y: ty + 18, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 10 }, `W${wk}`);
      });

      const x4 = tx + (4 / 10) * tw;
      const x8 = tx + (8 / 10) * tw;
      el(svg, 'rect', { x: x4, y: ty - 22, width: x8 - x4, height: 18, rx: 3, fill: '#dbeafe', stroke: '#3b82f6' });
      el(svg, 'text', { x: (x4 + x8) / 2, y: ty - 9, 'text-anchor': 'middle', fill: '#1e40af', 'font-size': 10, 'font-weight': 'bold' }, '4–8 Weeks Uncertainty');

      if (hasSpike) {
        el(svg, 'circle', { cx: x4, cy: ty, r: 7, fill: '#16a34a', stroke: '#ffffff', 'stroke-width': 2 });
        el(svg, 'text', { x: x4, y: ty - 30, 'text-anchor': 'middle', fill: '#16a34a', 'font-size': 10.5, 'font-weight': 'bold' }, 'Spike Confirmed: 4 Wks');
      }

      el(svg, 'text', { x: 490, y: 195, fill: '#475569', 'font-size': 11, 'font-weight': 'bold' }, `Stakeholder Trust & Credibility: ${st.trust}%`);
      el(svg, 'rect', { x: 490, y: 205, width: 370, height: 12, rx: 3, fill: '#f1f5f9' });
      el(svg, 'rect', { x: 490, y: 205, width: (st.trust / 100) * 370, height: 12, rx: 3, fill: st.trust > 60 ? '#16a34a' : '#dc2626' });

      status.textContent = `${st.title}: Trust score ${st.trust}%. ${st.script} Delivery risk: ${st.risk}. Outcome: ${st.outcome}`;
    }

    stratSel.onchange = draw;
    spikeCheck.onchange = draw;
    draw();
  }
})();
