/* Interactive companions to the original diagrams. No runtime dependencies. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const style=document.createElement('style');
  style.textContent='.algorithm-lab{padding:20px;border:1px solid #8895a7;border-radius:12px;margin:24px 0}.algorithm-lab svg{width:100%;height:auto;display:block}.algorithm-lab button,.algorithm-lab select,.algorithm-lab input{font:inherit;padding:7px;margin:5px;max-width:100%;box-sizing:border-box}.algorithm-lab label{display:inline-block;margin:8px;max-width:100%}.algorithm-lab :focus-visible{outline:3px solid #d97706;outline-offset:3px}';document.head.append(style);
  function node(svg,tag,attrs,text){const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text!==undefined)e.textContent=text;svg.append(e);return e;}
  function text(svg,x,y,value){return node(svg,'text',{x,y,fill:'currentColor','font-size':16},value);}
  function make(prefix,title,controls){const original=[...document.querySelectorAll('svg[aria-label]')].find(s=>s.getAttribute('aria-label').startsWith(prefix));if(!original)return null;const root=document.createElement('section');root.className='algorithm-lab';root.innerHTML=`<h3>${title}</h3>${controls}<div class="transport"><button data-prev>Back</button><button data-next>Step</button><button data-play>Play</button><button data-reset>Reset</button></div><svg viewBox="0 0 900 350" role="img" aria-label="${title}"></svg><p role="status" aria-live="polite"></p>`;original.closest('figure').before(root);return root;}
  function player(root,build,draw){let states=[],index=0,timer=null;const svg=root.querySelector('svg'),status=root.querySelector('[role=status]'),play=root.querySelector('[data-play]');function stop(){clearInterval(timer);timer=null;play.textContent='Play';}function render(){svg.replaceChildren();draw(svg,states[index],status);root.querySelector('[data-prev]').disabled=index===0;root.querySelector('[data-next]').disabled=index===states.length-1;play.disabled=index===states.length-1;if(index===states.length-1)stop();}function reset(){stop();states=build();index=0;render();}root.querySelector('[data-next]').onclick=()=>{stop();index=Math.min(index+1,states.length-1);render();};root.querySelector('[data-prev]').onclick=()=>{stop();index=Math.max(0,index-1);render();};root.querySelector('[data-reset]').onclick=reset;play.onclick=()=>{if(timer){stop();return;}play.textContent='Pause';timer=setInterval(()=>{index=Math.min(index+1,states.length-1);render();},1000);};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});root.querySelectorAll('select,input').forEach(e=>e.addEventListener('input',reset));reset();}
  const bfs=make('Word ladder from','Explore breadth-first search','<label>Start word <select><option>hit</option><option>cog</option><option>dot</option></select></label>');
  if(bfs){
    const words=['hit','hot','dot','lot','dog','log','cog'],points=[[70,160],[210,160],[390,85],[390,235],[590,85],[590,235],[780,160]];
    const adjacent=(a,b)=>[...a].filter((c,i)=>c!==b[i]).length===1;
    player(bfs,()=>{const start=bfs.querySelector('select').value,queue=[start],dist={[start]:0},done=[],parent={};const states=[];function save(message,active=null){states.push({queue:[...queue],dist:{...dist},done:[...done],parent:{...parent},message,active});}save(`Enqueue ${start} at distance 0. Mark discovered when enqueued.`);while(queue.length){const u=queue.shift(),fresh=[];for(const v of words)if(adjacent(u,v)&&dist[v]===undefined){dist[v]=dist[u]+1;parent[v]=u;queue.push(v);fresh.push(v);}done.push(u);save(`Expand ${u}; discover ${fresh.join(', ')||'no new words'}. Queue stays in nondecreasing distance order.`,u);}save('Finished. Each distance is the minimum number of single-letter changes.');return states;},(svg,s,status)=>{
      for(let i=0;i<words.length;i++)for(let j=i+1;j<words.length;j++)if(adjacent(words[i],words[j])){const tree=s.parent[words[i]]===words[j]||s.parent[words[j]]===words[i];node(svg,'line',{x1:points[i][0],y1:points[i][1],x2:points[j][0],y2:points[j][1],stroke:tree?'#2563eb':'#94a3b8','stroke-width':tree?4:1});}
      words.forEach((w,i)=>{const [x,y]=points[i];node(svg,'circle',{cx:x,cy:y,r:36,fill:s.active===w?'#fed7aa':s.done.includes(w)?'#bbf7d0':s.queue.includes(w)?'#bfdbfe':'#e2e8f0',stroke:'#475569'});node(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033'},w);text(svg,x-30,y+60,`d = ${s.dist[w]??'?'}`);});text(svg,20,315,`Queue (front → back): ${s.queue.join(' → ')||'empty'}`);status.textContent=s.message+' Blue = queued; green = expanded; orange = current. Thick edges show first discovery.';
    });
  }
  const lis=make('Patience sorting on','Build the longest increasing subsequence','<label>Sequence <select><option>10,9,2,5,3,7,101,18</option><option>2,2,2,2</option><option>1,3,2,4,3,5</option><option>5,4,3,2,1</option></select></label>');
  if(lis)player(lis,()=>{const values=lis.querySelector('select').value.split(',').map(Number),tails=[],states=[{values,tails:[],i:-1,j:-1,message:'Predict where the next value belongs. Each tail is the smallest ending value for its length.'}];values.forEach((v,i)=>{let j=tails.findIndex(t=>t>=v);if(j<0)j=tails.length;const append=j===tails.length;tails[j]=v;states.push({values,tails:[...tails],i,j,message:`Read ${v}: ${append?'append a new tail':'replace the first tail ≥ '+v}. LIS length so far = ${tails.length}. Tails need not themselves be a subsequence.`});});return states;},(svg,s,status)=>{text(svg,20,35,'Input (orange = current)');s.values.forEach((v,i)=>{node(svg,'rect',{x:20+i*100,y:55,width:85,height:50,rx:5,fill:i===s.i?'#fed7aa':i<s.i?'#bbf7d0':'#e2e8f0'});node(svg,'text',{x:42+i*100,y:85,fill:'#172033'},v);});text(svg,20,155,'Minimum tail for subsequence length:');s.tails.forEach((v,i)=>{node(svg,'rect',{x:20+i*100,y:175,width:85,height:50,rx:5,fill:i===s.j?'#bfdbfe':'#e2e8f0'});node(svg,'text',{x:42+i*100,y:205,fill:'#172033'},v);text(svg,40+i*100,255,`L=${i+1}`);});status.textContent=s.message;});
  const edit=make('The edit distance table','Fill the edit-distance table','<label>Words <select><option>horse → ros</option><option>cat → cut</option><option>abc → abc</option><option>a → empty</option></select></label>');
  if(edit)player(edit,()=>{let [a,b]=edit.querySelector('select').value.split(' → ');if(b==='empty')b='';const table=Array.from({length:a.length+1},()=>Array(b.length+1).fill(null)),states=[];function save(r,c,message){states.push({a,b,table:table.map(row=>[...row]),r,c,message});}for(let r=0;r<=a.length;r++)table[r][0]=r;for(let c=0;c<=b.length;c++)table[0][c]=c;save(0,0,'Base cases: converting to or from the empty prefix costs one edit per character.');for(let r=1;r<=a.length;r++)for(let c=1;c<=b.length;c++){const same=a[r-1]===b[c-1];table[r][c]=Math.min(table[r-1][c]+1,table[r][c-1]+1,table[r-1][c-1]+(same?0:1));save(r,c,`Prefixes “${a.slice(0,r)}” → “${b.slice(0,c)}”: min(delete ${table[r-1][c]+1}, insert ${table[r][c-1]+1}, ${same?'match':'replace'} ${table[r-1][c-1]+(same?0:1)}) = ${table[r][c]}.`);}save(a.length,b.length,`Finished: edit distance = ${table[a.length][b.length]}. Each cell uses only previously computed prefixes.`);return states;},(svg,s,status)=>{const size=40;text(svg,20,24,'Rows: source prefix · Columns: target prefix');['∅',...s.b].forEach((c,j)=>text(svg,88+j*size,55,c));['∅',...s.a].forEach((c,i)=>text(svg,40,85+i*size,c));s.table.forEach((row,r)=>row.forEach((v,c)=>{const active=r===s.r&&c===s.c,dep=s.r>0&&s.c>0&&((r===s.r-1&&c===s.c)||(r===s.r&&c===s.c-1)||(r===s.r-1&&c===s.c-1));node(svg,'rect',{x:75+c*size,y:65+r*size,width:38,height:38,fill:active?'#fed7aa':dep?'#bfdbfe':'#e2e8f0'});node(svg,'text',{x:88+c*size,y:90+r*size,fill:'#172033'},v??'·');}));text(svg,400,100,'Orange: cell being computed');text(svg,400,135,'Blue: dependency cells');status.textContent=s.message;});
  const neuron=make('Computation graph for one sigmoid','Trace one neuron: forward and backward','<label>Weight w <input type="range" min="-2" max="2" step="0.1" value="0"></label><label>Bias b <input type="range" min="-2" max="2" step="0.1" value="0"></label><label>Target y <select><option>1</option><option>0</option></select></label>');
  if(neuron)player(neuron,()=>{const inputs=neuron.querySelectorAll('input'),w=+inputs[0].value,b=+inputs[1].value,y=+neuron.querySelector('select').value,x=2,z=w*x+b,a=1/(1+Math.exp(-z)),loss=(a-y)**2,da=2*(a-y),dz=da*a*(1-a),dw=dz*x;return [
    'Start with x = 2. Step forward to compute the prediction and squared loss.',
    `Forward: z = w × x + b = ${z.toFixed(4)}.`,
    `Forward: a = sigmoid(z) = ${a.toFixed(4)}.`,
    `Forward: L = (a − y)² = ${loss.toFixed(4)}.`,
    `Backward: ∂L/∂a = 2(a − y) = ${da.toFixed(4)}.`,
    `Backward: ∂L/∂z = ∂L/∂a × a(1 − a) = ${dz.toFixed(4)}.`,
    `Backward: ∂L/∂w = ∂L/∂z × x = ${dw.toFixed(4)}; ∂L/∂b = ${dz.toFixed(4)}. A gradient-descent update subtracts these gradients times the learning rate.`
  ].map((message,stage)=>({w,b,y,x,z,a,loss,da,dz,dw,message,stage}));},(svg,s,status)=>{
    const boxes=[['x = 2',`w = ${s.w}; b = ${s.b}`],['z = wx + b',s.stage>=1?s.z.toFixed(4):'?'],['a = sigmoid(z)',s.stage>=2?s.a.toFixed(4):'?'],['L = (a − y)²',s.stage>=3?s.loss.toFixed(4):'?']];
    boxes.forEach(([label,value],i)=>{const x=15+220*i;if(i<3)text(svg,x+185,110,'→');node(svg,'rect',{x,y:65,width:180,height:95,rx:8,fill:s.stage===i?'#fed7aa':'#e2e8f0'});node(svg,'text',{x:x+10,y:95,fill:'#172033'},label);node(svg,'text',{x:x+10,y:130,fill:'#172033'},value);});
    text(svg,20,35,`Forward → prediction and loss (target y = ${s.y})`);
    if(s.stage>=4)text(svg,630,205,`∂L/∂a = ${s.da.toFixed(4)}`);
    if(s.stage>=5)text(svg,300,245,`← ∂L/∂z = ${s.dz.toFixed(4)}`);
    if(s.stage>=6){text(svg,20,285,`← ∂L/∂w = ${s.dw.toFixed(4)}`);text(svg,20,320,`← ∂L/∂b = ${s.dz.toFixed(4)}`);}
    status.textContent=s.message;
  });
  const union=make('Path compression. Before:','Compress a disjoint-set path','<label>Find root of <select><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label>');
  if(union)player(union,()=>{const start=+union.querySelector('select').value,parent=[0,2,3,4,4,4],states=[],path=[];function save(active,message){states.push({parent:[...parent],active,path:[...path],message});}save(start,`Find(${start}): follow parent pointers until a node is its own parent.`);let u=start;while(parent[u]!==u){path.push(u);u=parent[u];save(u,`Follow parent to ${u}. No pointers have changed yet.`);}save(u,`Root is ${u}. Now redirect each visited node to this root.`);for(const v of path){parent[v]=u;save(v,`Set parent[${v}] = ${u}. This preserves the component while shortening future searches.`);}save(u,`Finished: root ${u}. Future finds on this path need at most one parent hop.`);return states;},(svg,s,status)=>{const points={1:[80,100],2:[260,100],3:[440,100],4:[650,100],5:[650,270]};for(let v=1;v<=5;v++){const [x,y]=points[v],[tx,ty]=points[s.parent[v]];if(v!==s.parent[v]){const bend=40+v*18;node(svg,'path',{d:`M ${x} ${y} Q ${(x+tx)/2} ${Math.min(y,ty)-bend} ${tx} ${ty}`,stroke:'#64748b','stroke-width':2,fill:'none'});text(svg,(x+tx)/2,Math.min(y,ty)-bend/2-5,`${v} → ${s.parent[v]}`);}}for(let v=1;v<=5;v++){const [x,y]=points[v];node(svg,'circle',{cx:x,cy:y,r:28,fill:v===s.active?'#fed7aa':s.parent[v]===v?'#bbf7d0':'#bfdbfe',stroke:'#475569'});node(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033'},v);text(svg,x-55,y+53,`parent = ${s.parent[v]}`);}text(svg,20,335,`Parent array: [${s.parent.slice(1).join(', ')}]`);status.textContent=s.message;});
  const oranges=make('A three by three grid of oranges','Watch rot spread in BFS waves','<label>Grid <select><option>Single source</option><option>Two sources</option><option>Unreachable fresh orange</option><option>No fresh oranges</option></select></label>');
  if(oranges)player(oranges,()=>{const mode=oranges.querySelector('select').selectedIndex,grid=mode===2?[[2,0,1],[0,0,1],[1,1,1]]:mode===3?[[2,0,2],[0,0,0],[2,0,2]]:[[2,1,1],[1,1,0],[0,1,1]];if(mode===1)grid[2][2]=2;let frontier=[],minute=0;const states=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)if(grid[r][c]===2)frontier.push([r,c]);function save(message){states.push({grid:grid.map(row=>[...row]),frontier:frontier.map(p=>[...p]),minute,message});}save('Minute 0: all rotten oranges enter the initial frontier together. Predict which fresh neighbors rot next.');while(frontier.length){const next=[];for(const [r,c] of frontier)for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const nr=r+dr,nc=c+dc;if(grid[nr]?.[nc]===1){grid[nr][nc]=2;next.push([nr,nc]);}}if(!next.length)break;frontier=next;minute++;save(`Minute ${minute}: ${next.length} fresh oranges rot simultaneously. Only the previous wave spreads this minute.`);}const fresh=grid.flat().filter(v=>v===1).length;frontier=[];save(fresh?`Finished: ${fresh} fresh oranges are unreachable. Return −1.`:`Finished: all fresh oranges rotted in ${minute} minutes. Return ${minute}.`);return states;},(svg,s,status)=>{s.grid.forEach((row,r)=>row.forEach((v,c)=>{const x=40+c*95,y=35+r*95;node(svg,'rect',{x,y,width:85,height:85,rx:8,fill:v===0?'#e2e8f0':v===1?'#fed7aa':'#bbf7d0',stroke:s.frontier.some(([rr,cc])=>rr===r&&cc===c)?'#2563eb':'#64748b','stroke-width':3});node(svg,'text',{x:x+42,y:y+48,'text-anchor':'middle',fill:'#172033'},v===0?'empty':v===1?'fresh':'rotten');}));text(svg,370,70,`Elapsed: ${s.minute} minute(s)`);text(svg,370,115,'Blue border: newly rotten frontier');text(svg,370,155,'Rot spreads up/down/left/right.');text(svg,370,195,'Empty cells block the spread.');status.textContent=s.message;});
  // Directed edges use arrowheads and stop at the node boundary.
  function arrows(svg,id){const defs=node(svg,'defs',{}),marker=node(defs,'marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto'});node(marker,'path',{d:'M0 0 L10 5 L0 10 z',fill:'#64748b'});}
  const dfs=make('A directed graph mid-way','Trace DFS: active paths and back edges','<label>Graph <select><option>Cycle C → B</option><option>Acyclic (remove C → B)</option></select></label>');
  if(dfs)player(dfs,()=>{
    const cyclic=dfs.querySelector('select').selectedIndex===0,edges={A:['B','D'],B:['C'],C:cyclic?['D','B']:['D'],D:[]},color={A:0,B:0,C:0,D:0},stack=[],states=[];let found=false;
    function save(message,edge=null){states.push({color:{...color},stack:[...stack],edges,edge,message});}
    save('White = undiscovered; grey = active on the call stack; black = finished.');
    function visit(u){color[u]=1;stack.push(u);save(`Enter ${u}: mark grey and push onto the active path.`);for(const v of edges[u]){save(`Inspect ${u} → ${v}: ${v} is ${['white','grey','black'][color[v]]}.`,[u,v]);if(color[v]===1){found=true;save(`Back edge ${u} → ${v}: a grey ancestor proves a cycle.`,[u,v]);}else if(color[v]===0)visit(v);else save(`${v} is finished: this edge does not prove a cycle.`,[u,v]);}stack.pop();color[u]=2;save(`Exit ${u}: all outgoing edges examined; mark black.`);}
    visit('A');save(found?'Finished: cycle detected (B → C → B).':'Finished: no cycle. All nodes finished without an edge to a grey node.');return states;
  },(svg,s,status)=>{
    arrows(svg,'dfs-lab-arrow');const xs={A:110,B:330,C:550,D:770};
    for(const [u,neighbors] of Object.entries(s.edges))for(const v of neighbors){const active=s.edge?.[0]===u&&s.edge?.[1]===v;let d;if(u==='C'&&v==='B')d='M 535 125 C 500 45 380 45 345 125';else if(u==='A'&&v==='D')d='M 125 177 C 250 290 630 290 755 177';else d=`M ${xs[u]+30} 150 L ${xs[v]-30} 150`;node(svg,'path',{d,fill:'none',stroke:active?'#dc2626':'#64748b','stroke-width':active?4:2,'marker-end':'url(#dfs-lab-arrow)'});}
    for(const [u,x] of Object.entries(xs)){node(svg,'circle',{cx:x,cy:150,r:29,fill:['#fff','#94a3b8','#1e293b'][s.color[u]],stroke:'#64748b'});node(svg,'text',{x,y:155,'text-anchor':'middle',fill:s.color[u]===2?'#fff':'#172033'},u);text(svg,x-30,205,['white','grey','black'][s.color[u]]);}
    text(svg,20,30,'Red edge: currently inspected');text(svg,20,320,`Active call stack: ${s.stack.join(' → ')||'empty'}`);status.textContent=s.message;
  });
  const kahn=make('Six services arranged','Deploy services in topological waves','<label>Dependencies <select><option>Valid deployment DAG</option><option>Add gateway → auth cycle</option></select></label>');
  if(kahn)player(kahn,()=>{
    const names=['config','db','auth','payments','orders','gateway'],edges=[['config','auth'],['db','auth'],['db','orders'],['auth','payments'],['auth','orders'],['payments','gateway'],['orders','gateway']];if(kahn.querySelector('select').selectedIndex===1)edges.push(['gateway','auth']);
    const degree=Object.fromEntries(names.map(n=>[n,0])),done=[],states=[];for(const [,v] of edges)degree[v]++;let ready=names.filter(n=>degree[n]===0),wave=0;
    function save(message){states.push({edges,degree:{...degree},done:[...done],ready:[...ready],wave,message});}
    save('Only services with zero remaining prerequisites are ready. Predict which services become ready after this wave.');
    while(ready.length){const current=ready;done.push(...current);wave++;for(const u of current)for(const [from,v] of edges)if(from===u)degree[v]--;ready=names.filter(n=>!done.includes(n)&&degree[n]===0);save(`Wave ${wave}: deployed ${current.join(', ')}. Next ready: ${ready.join(', ')||'none'}.`);}
    save(done.length===names.length?`Finished: deployed all 6 services in ${wave} waves.`:`Finished: blocked after ${done.length} of 6 services. Remaining dependencies contain a cycle; no complete deployment order exists.`);return states;
  },(svg,s,status)=>{
    arrows(svg,'kahn-lab-arrow');const points={config:[90,95],db:[90,240],auth:[320,165],payments:[550,95],orders:[550,240],gateway:[790,165]};
    for(const [u,v] of s.edges){const [x,y]=points[u],[tx,ty]=points[v],back=x>tx;node(svg,'path',{d:back?`M ${x} ${y-25} C ${x} 0 ${tx} 0 ${tx} ${ty-25}`:`M ${x+65} ${y} L ${tx-65} ${ty}`,stroke:s.done.includes(u)?'#cbd5e1':'#64748b','stroke-width':2,fill:'none','marker-end':'url(#kahn-lab-arrow)'});}
    for(const [name,[x,y]] of Object.entries(points)){node(svg,'rect',{x:x-64,y:y-25,width:128,height:50,rx:7,fill:s.done.includes(name)?'#bbf7d0':s.ready.includes(name)?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});node(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033'},name);text(svg,x-50,y+50,s.done.includes(name)?'deployed':`waiting: ${s.degree[name]}`);}
    text(svg,20,325,`Waves completed: ${s.wave} · Blue = ready · Green = deployed`);status.textContent=s.message;
  });
  const dijkstra=make('Three nodes A, B and C.','See why Dijkstra requires nonnegative edges','<label>Cost C → B <select><option>-2</option><option>2</option></select></label>');
  if(dijkstra)player(dijkstra,()=>{
    const cost=+dijkstra.querySelector('select').value,dist={A:0,B:Infinity,C:Infinity},done=[],states=[];
    function save(message,edge=null){states.push({cost,dist:{...dist},done:[...done],message,edge});}
    save('Run the settled-node variant: once settled, a node is never updated. A starts at distance 0.');
    for(const u of ['A','B','C']){done.push(u);save(`Settle ${u}, the unsettled node with smallest tentative distance (${dist[u]}).`);for(const [v,w] of (u==='A'?[['B',1],['C',2]]:u==='C'?[['B',cost]]:[])){const candidate=dist[u]+w;if(done.includes(v))save(`Candidate via ${u} → ${v}: ${candidate}. ${v} is already settled, so this variant skips the update.`,[u,v]);else{dist[v]=Math.min(dist[v],candidate);save(`Relax ${u} → ${v}: tentative distance ${dist[v]}.`,[u,v]);}}}
    const truth=Math.min(1,2+cost);save(cost<0?`Finished: reported distance to B = ${dist.B}, but A → C → B costs ${truth}. Negative edges invalidate the settling guarantee.`:`Finished: distance to B = ${dist.B}, correctly beating the route through C (cost ${2+cost}). Nonnegative edges preserve the settling guarantee.`);return states;
  },(svg,s,status)=>{
    arrows(svg,'dijkstra-lab-arrow');const pts={A:[120,150],B:[730,75],C:[450,255]};
    for(const [u,v,w] of [['A','B',1],['A','C',2],['C','B',s.cost]]){const [x,y]=pts[u],[tx,ty]=pts[v],len=Math.hypot(tx-x,ty-y),dx=(tx-x)/len,dy=(ty-y)/len;node(svg,'line',{x1:x+dx*34,y1:y+dy*34,x2:tx-dx*34,y2:ty-dy*34,stroke:s.edge?.[0]===u&&s.edge?.[1]===v?'#dc2626':'#64748b','stroke-width':3,'marker-end':'url(#dijkstra-lab-arrow)'});text(svg,(x+tx)/2,(y+ty)/2-12,`cost ${w}`);}
    for(const [u,[x,y]] of Object.entries(pts)){node(svg,'circle',{cx:x,cy:y,r:32,fill:s.done.includes(u)?'#bbf7d0':'#bfdbfe',stroke:'#64748b'});node(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033'},u);text(svg,x-65,y+60,`distance: ${s.dist[u]===Infinity?'∞':s.dist[u]}`);}
    text(svg,20,30,`Settled order: ${s.done.join(' → ')||'none'} · Green = settled`);status.textContent=s.message;
  });
  const rotated=make('The rotated array 4, 5, 6, 7','Find the minimum in a rotated array','<label>Rotation <select><option>4,5,6,7,0,1,2</option><option>0,1,2,4,5,6,7</option><option>7,0,1,2,4,5,6</option><option>1,2,4,5,6,7,0</option></select></label>');
  if(rotated)player(rotated,()=>{
    const values=rotated.querySelector('select').value.split(',').map(Number),last=values.at(-1),states=[];let lo=0,hi=values.length;
    function save(message,probe=null){states.push({values,last,lo,hi,probe,message});}
    save('For this distinct-valued rotated sorted array, P(i) = value[i] ≤ last value is monotone: False then True. Search for its first True.');
    while(lo<hi){const mid=Math.floor((lo+hi)/2),yes=values[mid]<=last;save(`Probe index ${mid}: ${values[mid]} ≤ ${last} is ${yes?'True':'False'}. Predict which bound moves.`,mid);if(yes)hi=mid;else lo=mid+1;save(yes?`True: set hi = ${mid}. The first True can be mid or earlier.`:`False: set lo = ${mid+1}. All indices through mid are ruled out.`);}
    save(`Finished: first True at index ${lo}; minimum = ${values[lo]}. This predicate relies on distinct values.`);return states;
  },(svg,s,status)=>{
    const y=value=>255-value*25;
    node(svg,'line',{x1:20,y1:y(s.last),x2:860,y2:y(s.last),stroke:'#64748b','stroke-dasharray':'6 4'});
    s.values.forEach((v,i)=>{const x=35+i*115;node(svg,'rect',{x,y:y(v),width:75,height:Math.max(3,v*25),fill:i===s.probe?'#fed7aa':i<s.lo?'#fecaca':i>=s.hi?'#bfdbfe':'#e2e8f0',stroke:'#64748b'});text(svg,x+28,y(v)-10,v);text(svg,x+20,280,`i=${i}`);text(svg,x+25,305,v<=s.last?'T':'F');});
    text(svg,20,30,`lo = ${s.lo}; hi = ${s.hi}; last value = ${s.last} (dashed line)`);text(svg,20,340,'Orange = probe · Red = known False · Blue = known True');status.textContent=s.message;
  });

  // HEAPS 1: Dual View Min-Heap
  const heapDual=make('A min-heap of eight values drawn as a tree and as an array.','Explore min-heap dual representation and heapify','<label>Operation <select><option>Push 2 (sift up to root)</option><option>Pop minimum (sift down from root)</option><option>Static dual representation</option></select></label>');
  if(heapDual)player(heapDual,()=>{
    const mode=heapDual.querySelector('select').selectedIndex;
    const states=[];
    if(mode===0){
      let heap=[3,5,8,17,19,21,25];
      states.push({heap:[...heap],active:null,msg:'Initial min-heap of 7 elements. Next: append 2 at leaf index 7.'});
      heap.push(2);
      states.push({heap:[...heap],active:7,msg:'Appended 2 at index 7. Parent is index 3 (value 17). 2 < 17, so swap!'});
      heap[7]=17;heap[3]=2;
      states.push({heap:[...heap],active:3,msg:'2 is now at index 3. Parent is index 1 (value 5). 2 < 5, so swap!'});
      heap[3]=5;heap[1]=2;
      states.push({heap:[...heap],active:1,msg:'2 is now at index 1. Parent is root index 0 (value 3). 2 < 3, so swap!'});
      heap[1]=3;heap[0]=2;
      states.push({heap:[...heap],active:0,msg:'2 is at root index 0. Min-heap property satisfied! Height is 3; sift-up took 3 swaps = O(log n).'});
    } else if(mode===1){
      let heap=[3,5,8,17,19,21,25,30];
      states.push({heap:[...heap],active:0,msg:'Initial min-heap of 8 elements. Minimum element is at root index 0 (value 3).'});
      heap[0]=30;heap.pop();
      states.push({heap:[...heap],active:0,msg:'Popped 3. Moved last element (30 at index 7) to root index 0. Smallest child is 5 at index 1. 30 > 5, so swap!'});
      heap[0]=5;heap[1]=30;
      states.push({heap:[...heap],active:1,msg:'30 is at index 1. Children are index 3 (17) and 4 (19). Smallest child is 17. 30 > 17, so swap!'});
      heap[1]=17;heap[3]=30;
      states.push({heap:[...heap],active:3,msg:'30 is at index 3. Child index 2i+1 = 7 is beyond heap size 7. Sift-down complete! Heap restored.'});
    } else {
      const heap=[3,5,8,17,19,21,25,30];
      states.push({heap,active:null,msg:'Dual view: complete binary tree packed sequentially into array with no pointers. Children: 2i+1, 2i+2. Parent: (i-1)//2.'});
    }
    return states;
  },(svg,s,status)=>{
    const pts=[[450,55],[240,115],[660,115],[140,175],[340,175],[560,175],[760,175],[85,235]];
    for(let i=1;i<s.heap.length;i++){
      const p=Math.floor((i-1)/2);
      node(svg,'line',{x1:pts[p][0],y1:pts[p][1],x2:pts[i][0],y2:pts[i][1],stroke:'#64748b','stroke-width':2});
    }
    s.heap.forEach((v,i)=>{
      const [x,y]=pts[i];
      node(svg,'circle',{cx:x,cy:y,r:24,fill:i===s.active?'#fed7aa':'#bfdbfe',stroke:'#475569','stroke-width':i===s.active?3:1});
      node(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},v);
      node(svg,'text',{x:x+30,y:y+5,fill:'#64748b','font-size':11},`i=${i}`);
    });
    text(svg,30,285,'Array storage (level order = array indices 0..n-1):');
    s.heap.forEach((v,i)=>{
      const x=40+i*105;
      node(svg,'rect',{x,y:295,width:90,height:40,rx:6,fill:i===s.active?'#fed7aa':'#e2e8f0',stroke:i===s.active?'#ea580c':'#64748b','stroke-width':i===s.active?2:1});
      node(svg,'text',{x:x+45,y:320,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},v);
      node(svg,'text',{x:x+45,y:350,'text-anchor':'middle',fill:'#64748b','font-size':11},`[${i}]`);
    });
    status.textContent=s.msg;
  });

  // HEAPS 2: K-Way Merge
  const heapMerge=make('Three sorted lists with their current heads highlighted.','Trace k-way merge with a min-heap','<label>Lists <select><option>L0: [1,4,7], L1: [2,5,8], L2: [3,6,9]</option><option>Skewed: [1,2,3], [4], [5,6,7,8]</option></select></label>');
  if(heapMerge)player(heapMerge,()=>{
    const mode=heapMerge.querySelector('select').selectedIndex;
    const lists=mode===0?[[1,4,7],[2,5,8],[3,6,9]]:[[1,2,3],[4],[5,6,7,8]];
    const ptrs=[0,0,0],output=[];
    let heap=[];
    lists.forEach((l,i)=>{if(l.length)heap.push({val:l[0],listId:i});});
    heap.sort((a,b)=>a.val-b.val);
    const states=[{ptrs:[...ptrs],heap:heap.map(h=>({...h})),output:[...output],msg:'Initialize min-heap with head of each sorted list (size k=3). Smallest of all heads is the global next item.'}];
    while(heap.length){
      const min=heap.shift();
      output.push(min.val);
      ptrs[min.listId]++;
      let pushMsg='';
      if(ptrs[min.listId]<lists[min.listId].length){
        const nextVal=lists[min.listId][ptrs[min.listId]];
        heap.push({val:nextVal,listId:min.listId});
        heap.sort((a,b)=>a.val-b.val);
        pushMsg=` Pushed next element ${nextVal} from List ${min.listId}.`;
      } else {
        pushMsg=` List ${min.listId} is now exhausted.`;
      }
      states.push({ptrs:[...ptrs],heap:heap.map(h=>({...h})),output:[...output],popped:min.val,msg:`Popped minimum ${min.val} from List ${min.listId} → appended to output.${pushMsg}`});
    }
    states.push({ptrs:[...ptrs],heap:[],output:[...output],msg:`Finished! Merged all ${output.length} elements in O(N log k) comparisons.`});
    return states;
  },(svg,s,status)=>{
    const mode=heapMerge.querySelector('select').selectedIndex;
    const lists=mode===0?[[1,4,7],[2,5,8],[3,6,9]]:[[1,2,3],[4],[5,6,7,8]];
    lists.forEach((l,i)=>{
      const y=45+i*55;
      text(svg,30,y+24,`List ${i}:`);
      l.forEach((v,j)=>{
        const x=110+j*60;
        const isHead=j===s.ptrs[i];
        const isMerged=j<s.ptrs[i];
        node(svg,'rect',{x,y,width:50,height:36,rx:5,fill:isHead?'#fed7aa':isMerged?'#bbf7d0':'#e2e8f0',stroke:isHead?'#ea580c':'#94a3b8'});
        node(svg,'text',{x:x+25,y:y+23,'text-anchor':'middle',fill:'#172033'},v);
      });
    });
    node(svg,'rect',{x:460,y:40,width:400,height:150,rx:8,fill:'#f8fafc',stroke:'#64748b'});
    text(svg,475,65,'Min-heap (size ≤ k):');
    s.heap.forEach((h,i)=>{
      const x=480+i*110;
      node(svg,'rect',{x,y:85,width:95,height:50,rx:6,fill:'#bfdbfe',stroke:'#2563eb'});
      node(svg,'text',{x:x+47,y:115,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},h.val);
      node(svg,'text',{x:x+47,y:145,'text-anchor':'middle',fill:'#475569','font-size':11},`from L${h.listId}`);
    });
    text(svg,30,230,'Merged output:');
    node(svg,'rect',{x:30,y:245,width:840,height:50,rx:6,fill:'#e2e8f0',stroke:'#64748b'});
    s.output.forEach((v,i)=>{
      const x=40+i*55;
      node(svg,'rect',{x,y:252,width:45,height:36,rx:4,fill:'#bbf7d0'});
      node(svg,'text',{x:x+22,y:276,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},v);
    });
    status.textContent=s.msg;
  });

  // HEAPS 3: Two-Heap Running Median
  const heapMedian=make('Seen values in sorted order, split into a lower half','Track running median with two heaps','<label>Stream <select><option>5, 15, 1, 3, 6, 4, 8</option><option>1, 2, 3, 4, 5, 6</option><option>10, 20, 30, 5, 15</option></select></label>');
  if(heapMedian)player(heapMedian,()=>{
    const nums=heapMedian.querySelector('select').value.split(',').map(Number);
    let lower=[],upper=[];
    const states=[{lower:[],upper:[],val:null,median:null,msg:'Two heaps: Max-heap stores lower half; Min-heap stores upper half. Ready to stream numbers.'}];
    nums.forEach(x=>{
      if(!lower.length||x<=lower[0])lower.push(x);
      else upper.push(x);
      lower.sort((a,b)=>b-a);
      upper.sort((a,b)=>a-b);
      if(lower.length>upper.length+1){upper.push(lower.shift());upper.sort((a,b)=>a-b);}
      else if(upper.length>lower.length){lower.push(upper.shift());lower.sort((a,b)=>b-a);}
      let med=lower.length>upper.length?lower[0]:(lower[0]+upper[0])/2;
      states.push({lower:[...lower],upper:[...upper],val:x,median:med,msg:`Inserted ${x}. Lower size: ${lower.length}, Upper size: ${upper.length}. Current running median = ${med}.`});
    });
    return states;
  },(svg,s,status)=>{
    node(svg,'rect',{x:40,y:50,width:360,height:220,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
    text(svg,55,75,'Max-heap (Lower half, max at top):');
    s.lower.forEach((v,i)=>{
      const y=95+i*32;
      node(svg,'rect',{x:60,y,width:320,height:26,rx:4,fill:i===0?'#bfdbfe':'#ffffff',stroke:'#64748b'});
      node(svg,'text',{x:80,y:y+18,fill:'#172033','font-weight':i===0?'bold':'normal'},i===0?`Top: ${v}`:`${v}`);
    });
    node(svg,'rect',{x:500,y:50,width:360,height:220,rx:8,fill:'#f0fdf4',stroke:'#86efac'});
    text(svg,515,75,'Min-heap (Upper half, min at top):');
    s.upper.forEach((v,i)=>{
      const y=95+i*32;
      node(svg,'rect',{x:520,y,width:320,height:26,rx:4,fill:i===0?'#bbf7d0':'#ffffff',stroke:'#64748b'});
      node(svg,'text',{x:540,y:y+18,fill:'#172033','font-weight':i===0?'bold':'normal'},i===0?`Top: ${v}`:`${v}`);
    });
    node(svg,'rect',{x:340,y:290,width:220,height:45,rx:8,fill:'#fed7aa',stroke:'#ea580c','stroke-width':2});
    node(svg,'text',{x:450,y:319,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':17},s.median!==null?`Median: ${s.median}`:'Median: —');
    text(svg,40,30,s.val!==null?`Current stream item: ${s.val}`:'Starting stream');
    status.textContent=s.msg;
  });

  // HEAPS 4: Meeting Rooms Sweep Line
  const heapRooms=make('Five meetings drawn as bars on a time axis','Sweep line for concurrent meeting rooms','<label>Schedule <select><option>5 meetings (peak 3, tie at t=5)</option><option>Sequential meetings (peak 1)</option><option>4 concurrent meetings (peak 4)</option></select></label>');
  if(heapRooms)player(heapRooms,()=>{
    const mode=heapRooms.querySelector('select').selectedIndex;
    const meets=mode===0?[{name:'A',s:0,e:5},{name:'B',s:1,e:5},{name:'C',s:3,e:9},{name:'D',s:5,e:10},{name:'E',s:7,e:12}]:mode===1?[{name:'A',s:0,e:3},{name:'B',s:3,e:6},{name:'C',s:6,e:9}]:[{name:'A',s:1,e:8},{name:'B',s:2,e:9},{name:'C',s:3,e:10},{name:'D',s:4,e:11}];
    let events=[];
    meets.forEach(m=>{events.push({t:m.e,delta:-1,name:m.name,type:'end'});events.push({t:m.s,delta:1,name:m.name,type:'start'});});
    events.sort((a,b)=>a.t-b.t||a.delta-b.delta);
    let rooms=0,maxRooms=0;
    const states=[{meets,t:0,rooms:0,maxRooms:0,msg:'Ready to sweep time axis 0..12. Key invariant: process meeting ends before starts on ties so rooms can be reused.'}];
    events.forEach(ev=>{
      rooms+=ev.delta;
      maxRooms=Math.max(maxRooms,rooms);
      states.push({meets,t:ev.t,rooms,maxRooms,msg:`Time ${ev.t}: Meeting ${ev.name} ${ev.type} (${ev.delta>0?'+1 room':'-1 room'}). Current rooms in use: ${rooms}. Peak needed: ${maxRooms}.`});
    });
    states.push({meets,t:12,rooms:0,maxRooms,msg:`Finished sweep line. Maximum simultaneous rooms needed = ${maxRooms}. Complexity O(N log N) to sort events.`});
    return states;
  },(svg,s,status)=>{
    const toX=t=>100+(t/12)*720;
    node(svg,'line',{x1:100,y1:160,x2:840,y2:160,stroke:'#64748b','stroke-width':2});
    for(let t=0;t<=12;t++){
      node(svg,'line',{x1:toX(t),y1:155,x2:toX(t),y2:165,stroke:'#64748b'});
      node(svg,'text',{x:toX(t),y:180,'text-anchor':'middle',fill:'#64748b','font-size':11},t);
    }
    s.meets.forEach((m,i)=>{
      const y=35+i*23;
      const x1=toX(m.s),x2=toX(m.e);
      const active=s.t>=m.s&&s.t<m.e;
      node(svg,'rect',{x:x1,y,width:x2-x1,height:18,rx:4,fill:active?'#fed7aa':'#e2e8f0',stroke:active?'#ea580c':'#94a3b8'});
      node(svg,'text',{x:x1+8,y:y+13,fill:'#172033','font-size':11},`${m.name} [${m.s}..${m.e}]`);
    });
    node(svg,'line',{x1:toX(s.t),y1:25,x2:toX(s.t),y2:240,stroke:'#dc2626','stroke-width':2,'stroke-dasharray':'4 4'});
    text(svg,100,225,`Rooms in use at t=${s.t}: ${s.rooms}  (Peak rooms: ${s.maxRooms})`);
    node(svg,'rect',{x:100,y:240,width:s.rooms*80,height:25,rx:4,fill:'#bfdbfe'});
    status.textContent=s.msg;
  });

  // HEAPS 5: Hashed Timing Wheel
  const heapWheel=make('A hashed timing wheel with 8 slots','Simulate a hashed timing wheel','<label>Timer configuration <select><option>Timers at +3 and +11 ticks (both slot 5)</option><option>Timers at +1, +4, +8 ticks</option></select></label>');
  if(heapWheel)player(heapWheel,()=>{
    const mode=heapWheel.querySelector('select').selectedIndex;
    const initialTimers=mode===0?[{id:'T1',delay:3},{id:'T2',delay:11}]:[{id:'T1',delay:1},{id:'T2',delay:4},{id:'T3',delay:8}];
    let cursor=2;
    const slots=Array.from({length:8},()=>[]);
    initialTimers.forEach(t=>{
      const slot=(cursor+t.delay)%8;
      const rounds=Math.floor(t.delay/8);
      slots[slot].push({id:t.id,rounds});
    });
    const states=[{cursor,slots:slots.map(s=>s.map(t=>({...t}))),fired:[],msg:'Cursor at slot 2. Timers hashed into slots: slot = (cursor + delay) % 8, rounds = delay // 8.'}];
    for(let step=1;step<=12;step++){
      cursor=(cursor+1)%8;
      let fired=[],kept=[];
      slots[cursor].forEach(t=>{
        if(t.rounds===0)fired.push(t.id);
        else kept.push({id:t.id,rounds:t.rounds-1});
      });
      slots[cursor]=kept;
      states.push({cursor,slots:slots.map(s=>s.map(t=>({...t}))),fired,msg:`Tick ${step}: Cursor advances to slot ${cursor}. ${fired.length?`Timer(s) [${fired.join(', ')}] fired!`:`No timers expired this tick.`} Multi-round timers decremented.`});
    }
    return states;
  },(svg,s,status)=>{
    text(svg,30,40,`Current wheel cursor: Slot ${s.cursor} (8 slots total)`);
    for(let i=0;i<8;i++){
      const x=30+i*105;
      const active=i===s.cursor;
      node(svg,'rect',{x,y:60,width:95,height:160,rx:8,fill:active?'#fed7aa':'#f8fafc',stroke:active?'#ea580c':'#64748b','stroke-width':active?3:1});
      node(svg,'text',{x:x+47,y:85,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':15},`Slot ${i}`);
      s.slots[i].forEach((t,j)=>{
        const ty=105+j*30;
        node(svg,'rect',{x:x+8,y:ty,width:79,height:24,rx:4,fill:'#bfdbfe'});
        node(svg,'text',{x:x+47,y:ty+16,'text-anchor':'middle',fill:'#172033','font-size':11},`${t.id} (r:${t.rounds})`);
      });
    }
    if(s.fired.length){
      node(svg,'rect',{x:300,y:250,width:300,height:40,rx:6,fill:'#bbf7d0',stroke:'#16a34a'});
      node(svg,'text',{x:450,y:275,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},`FIRED: ${s.fired.join(', ')}`);
    }
    status.textContent=s.msg;
  });

  // TREES 1: Tree Diameter
  const treeDia=make('A ten-node tree. Each node returns its height','Compute tree diameter: return value vs global answer','<label>Tree <select><option>10 nodes (longest path bends at node 2)</option><option>Balanced 7 nodes (diameter at root)</option></select></label>');
  if(treeDia)player(treeDia,()=>{
    const mode=treeDia.querySelector('select').selectedIndex;
    const nodes=mode===0?[
      {id:9,l:null,r:null},{id:7,l:9,r:null},{id:4,l:7,r:null},
      {id:10,l:null,r:null},{id:8,l:null,r:10},{id:5,l:null,r:8},
      {id:2,l:4,r:5},{id:3,l:null,r:null},{id:1,l:2,r:3}
    ]:[
      {id:4,l:null,r:null},{id:5,l:null,r:null},{id:2,l:4,r:5},
      {id:6,l:null,r:null},{id:7,l:null,r:null},{id:3,l:6,r:7},
      {id:1,l:2,r:3}
    ];
    let maxDia=0,bestNode=null,heights={};
    const states=[{active:null,maxDia:0,bestNode:null,heights:{},msg:'Post-order traversal: each node returns height (longest downward arm) to parent, tracking diameter = left_h + right_h globally.'}];
    nodes.forEach(n=>{
      const lh=n.l?heights[n.l]:0;
      const rh=n.r?heights[n.r]:0;
      const h=1+Math.max(lh,rh);
      heights[n.id]=h;
      const dia=lh+rh;
      if(dia>maxDia){maxDia=dia;bestNode=n.id;}
      states.push({active:n.id,maxDia,bestNode,heights:{...heights},msg:`Node ${n.id}: left_h=${lh}, right_h=${rh}. Local candidate diameter = ${dia}. Returned height to parent = ${h}. Max diameter so far = ${maxDia}.`});
    });
    states.push({active:null,maxDia,bestNode,heights:{...heights},msg:`Finished! Global tree diameter is ${maxDia} edges, achieved at node ${bestNode} (not at root!).`});
    return states;
  },(svg,s,status)=>{
    const pts={1:[450,55],2:[300,115],3:[600,115],4:[200,175],5:[400,175],6:[540,175],7:[150,235],8:[450,235],9:[110,295],10:[490,295]};
    [[1,2],[1,3],[2,4],[2,5],[3,6],[4,7],[5,8],[7,9],[8,10]].forEach(([u,v])=>{
      if(pts[u]&&pts[v])node(svg,'line',{x1:pts[u][0],y1:pts[u][1],x2:pts[v][0],y2:pts[v][1],stroke:'#94a3b8','stroke-width':2});
    });
    Object.entries(pts).forEach(([id,[x,y]])=>{
      const nid=+id;
      if(!s.heights[nid]&&s.active!==nid)return;
      const active=nid===s.active;
      const isBest=nid===s.bestNode;
      node(svg,'circle',{cx:x,cy:y,r:20,fill:active?'#fed7aa':isBest?'#bbf7d0':'#e2e8f0',stroke:isBest?'#16a34a':'#64748b','stroke-width':isBest?3:1});
      node(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},id);
      if(s.heights[nid]!==undefined)node(svg,'text',{x:x+26,y:y+5,fill:'#2563eb','font-size':11},`h=${s.heights[nid]}`);
    });
    text(svg,30,35,`Global max diameter: ${s.maxDia} edges · Bends at: Node ${s.bestNode??'—'}`);
    status.textContent=s.msg;
  });

  // TREES 2: Four Tree Traversals
  const treeTrav=make('The same five-node tree shown four times,','Step through four binary tree traversals','<label>Order <select><option>Preorder (Root, Left, Right)</option><option>Inorder (Left, Root, Right)</option><option>Postorder (Left, Right, Root)</option><option>Level order (Breadth-first)</option></select></label>');
  if(treeTrav)player(treeTrav,()=>{
    const mode=treeTrav.querySelector('select').selectedIndex;
    const orders=[
      {name:'Preorder',seq:[1,2,4,5,3],desc:'Visit root before subtrees. Used to clone trees and serialize prefix expressions.'},
      {name:'Inorder',seq:[4,2,5,1,3],desc:'Visit left, root, then right. On a BST, visits keys in strictly sorted ascending order.'},
      {name:'Postorder',seq:[4,5,2,3,1],desc:'Visit subtrees before root. Used for bottom-up computation (height, diameter, deletion).'},
      {name:'Level order',seq:[1,2,3,4,5],desc:'Visit nodes level-by-level using a FIFO queue. Finds shortest unweighted paths.'}
    ];
    const cur=orders[mode];
    const states=[{visited:[],active:null,msg:`${cur.name}: ${cur.desc} Ready to begin visit.`}];
    for(let i=0;i<cur.seq.length;i++){
      states.push({visited:cur.seq.slice(0,i+1),active:cur.seq[i],msg:`Step ${i+1}: Visit node ${cur.seq[i]}. Output so far: [${cur.seq.slice(0,i+1).join(', ')}].`});
    }
    return states;
  },(svg,s,status)=>{
    const pts={1:[450,60],2:[300,130],3:[600,130],4:[220,200],5:[380,200]};
    [[1,2],[1,3],[2,4],[2,5]].forEach(([u,v])=>node(svg,'line',{x1:pts[u][0],y1:pts[u][1],x2:pts[v][0],y2:pts[v][1],stroke:'#64748b','stroke-width':2}));
    Object.entries(pts).forEach(([id,[x,y]])=>{
      const nid=+id;
      const active=nid===s.active;
      const visited=s.visited.includes(nid);
      node(svg,'circle',{cx:x,cy:y,r:24,fill:active?'#fed7aa':visited?'#bbf7d0':'#e2e8f0',stroke:active?'#ea580c':'#64748b','stroke-width':active?3:1});
      node(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},id);
    });
    text(svg,30,270,'Visited output sequence:');
    node(svg,'rect',{x:30,y:285,width:840,height:45,rx:6,fill:'#e2e8f0',stroke:'#64748b'});
    s.visited.forEach((v,i)=>{
      const x=50+i*60;
      node(svg,'rect',{x,y:292,width:48,height:32,rx:4,fill:'#bbf7d0'});
      node(svg,'text',{x:x+24,y:313,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},v);
    });
    status.textContent=s.msg;
  });

  // TREES 3: BST Invariant
  const treeBst=make('A five-node tree that passes a children-only check','Validate BST invariant with ancestor ranges','<label>Method <select><option>Ancestral range check (low, high)</option><option>Naive local parent-child check</option></select></label>');
  if(treeBst)player(treeBst,()=>{
    const mode=treeBst.querySelector('select').selectedIndex;
    if(mode===1){
      return [
        {active:null,invalid:null,ranges:{},msg:'Naive local check: inspect only parent and its immediate left/right children.'},
        {active:5,invalid:null,ranges:{5:'2 < 5 < 6'},msg:'Root 5: left child 2 < 5 (ok), right child 6 > 5 (ok). Local check passes.'},
        {active:6,invalid:null,ranges:{6:'3 < 6 < 7'},msg:'Node 6: left child 3 < 6 (ok), right child 7 > 6 (ok). Local check passes.'},
        {active:null,invalid:null,ranges:{},msg:'Naive check concludes VALID BST! But this is FALSE: 3 is in the right subtree of 5, violating the BST invariant!'}
      ];
    }
    return [
      {active:null,invalid:null,ranges:{},msg:'Ancestral range check: pass open interval (low, high) down from ancestors.'},
      {active:5,invalid:null,ranges:{5:'(-∞, +∞)'},msg:'Root 5: allowed interval is (-∞, +∞). 5 is valid.'},
      {active:2,invalid:null,ranges:{5:'(-∞, +∞)',2:'(-∞, 5)'},msg:'Left child 2: inherits upper bound 5. Allowed interval (-∞, 5). 2 is valid.'},
      {active:6,invalid:null,ranges:{5:'(-∞, +∞)',2:'(-∞, 5)',6:'(5, +∞)'},msg:'Right child 6: inherits lower bound 5. Allowed interval (5, +∞). 6 is valid.'},
      {active:3,invalid:3,ranges:{5:'(-∞, +∞)',2:'(-∞, 5)',6:'(5, +∞)',3:'(5, 6)'},msg:'Node 3 (left child of 6): inherits lower bound 5 from ancestor, upper bound 6 from parent. Allowed interval is (5, 6). 3 is NOT in (5,6)! BST INVARIANT VIOLATED!'}
    ];
  },(svg,s,status)=>{
    const pts={5:[450,60],2:[280,140],6:[620,140],3:[520,220],7:[720,220]};
    [[5,2],[5,6],[6,3],[6,7]].forEach(([u,v])=>node(svg,'line',{x1:pts[u][0],y1:pts[u][1],x2:pts[v][0],y2:pts[v][1],stroke:'#64748b','stroke-width':2}));
    Object.entries(pts).forEach(([id,[x,y]])=>{
      const nid=+id;
      const isInvalid=nid===s.invalid;
      const isActive=nid===s.active;
      node(svg,'circle',{cx:x,cy:y,r:26,fill:isInvalid?'#fecaca':isActive?'#fed7aa':'#e2e8f0',stroke:isInvalid?'#dc2626':isActive?'#ea580c':'#64748b','stroke-width':isInvalid?3:1});
      node(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},id);
      if(s.ranges[nid])node(svg,'text',{x:x+34,y:y+6,fill:isInvalid?'#dc2626':'#2563eb','font-size':13,'font-weight':'bold'},s.ranges[nid]);
    });
    status.textContent=s.msg;
  });

  // TREES 4: Trie Autocomplete
  const treeTrie=make('A trie storing car, cat, cart, do and dog.','Search and autocomplete in a prefix Trie','<label>Search prefix <select><option>ca (words: car, cart, cat)</option><option>car (words: car, cart)</option><option>do (words: do, dog)</option><option>z (not found)</option></select></label>');
  if(treeTrie)player(treeTrie,()=>{
    const mode=treeTrie.querySelector('select').selectedIndex;
    const queries=[
      {prefix:'ca',nodes:['c','a'],words:['car','cart','cat'],msg:'Prefix "ca": match root → c → a. Cached top completions at node "a": ["car", "cart", "cat"]. O(prefix length) lookup!'},
      {prefix:'car',nodes:['c','a','r'],words:['car','cart'],msg:'Prefix "car": match c → a → r. Node "r" is a terminal word AND has child "t". Completions: ["car", "cart"].'},
      {prefix:'do',nodes:['d','o'],words:['do','dog'],msg:'Prefix "do": match root → d → o. Node "o" is a terminal word. Completions: ["do", "dog"].'},
      {prefix:'z',nodes:[],words:[],msg:'Prefix "z": root has no child "z". Search terminates immediately in O(1); 0 matching completions.'}
    ];
    const q=queries[mode];
    return [
      {q,matched:[],msg:`Start at root for prefix "${q.prefix}".`},
      {q,matched:q.nodes,msg:q.msg}
    ];
  },(svg,s,status)=>{
    const pts={root:[450,45],c:[280,110],d:[620,110],a:[280,180],o:[620,180],r:[220,250],t_cat:[340,250],g:[620,250],t_cart:[220,315]};
    const edges=[['root','c','c'],['root','d','d'],['c','a','a'],['d','o','o'],['a','r','r'],['a','t_cat','t'],['o','g','g'],['r','t_cart','t']];
    edges.forEach(([u,v,label])=>{
      node(svg,'line',{x1:pts[u][0],y1:pts[u][1],x2:pts[v][0],y2:pts[v][1],stroke:'#64748b','stroke-width':2});
      node(svg,'text',{x:(pts[u][0]+pts[v][0])/2-12,y:(pts[u][1]+pts[v][1])/2+4,fill:'#2563eb','font-size':12,'font-weight':'bold'},label);
    });
    const terminals=['r','t_cat','t_cart','o','g'];
    Object.entries(pts).forEach(([key,[x,y]])=>{
      const isTerm=terminals.includes(key);
      const isMatched=s.matched.includes(key.charAt(0))||(key==='root');
      node(svg,'circle',{cx:x,cy:y,r:20,fill:isMatched?'#bfdbfe':'#e2e8f0',stroke:isTerm?'#16a34a':'#64748b','stroke-width':isTerm?3:1});
      node(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033','font-size':12},key.slice(0,4));
    });
    text(svg,30,30,`Trie query: "${s.q.prefix}" · Cached completions: [${s.q.words.join(', ')}]`);
    status.textContent=s.msg;
  });

  // TREES 5: Fenwick Tree
  const treeFenwick=make('A Fenwick tree over eight positions.','Trace Fenwick tree prefix sums and updates','<label>Operation <select><option>Prefix sum up to 7 (7 → 6 → 4)</option><option>Prefix sum up to 5 (5 → 4)</option><option>Point update at index 3 (3 → 4 → 8)</option></select></label>');
  if(treeFenwick)player(treeFenwick,()=>{
    const mode=treeFenwick.querySelector('select').selectedIndex;
    if(mode===0){
      return [
        {active:7,visited:[7],formula:'7 = 0111₂; lowbit = 1',msg:'Prefix sum(7): start at i = 7. Covers a[7..7]. Add tree[7]. Next: i -= lowbit(i) → 7 - 1 = 6.'},
        {active:6,visited:[7,6],formula:'6 = 0110₂; lowbit = 2',msg:'Hop to i = 6. Covers a[5..6]. Add tree[6]. Next: i -= lowbit(i) → 6 - 2 = 4.'},
        {active:4,visited:[7,6,4],formula:'4 = 0100₂; lowbit = 4',msg:'Hop to i = 4. Covers a[1..4]. Add tree[4]. Next: i -= lowbit(i) → 4 - 4 = 0.'},
        {active:0,visited:[7,6,4],formula:'Finished in 3 additions = O(log n)',msg:'Finished! Prefix sum(7) = tree[7] + tree[6] + tree[4] covers all elements a[1..7] exactly once.'}
      ];
    } else if(mode===1){
      return [
        {active:5,visited:[5],formula:'5 = 0101₂; lowbit = 1',msg:'Prefix sum(5): start at i = 5. Covers a[5..5]. Add tree[5]. Next: i -= lowbit(i) → 5 - 1 = 4.'},
        {active:4,visited:[5,4],formula:'4 = 0100₂; lowbit = 4',msg:'Hop to i = 4. Covers a[1..4]. Add tree[4]. Next: i -= lowbit(i) → 4 - 4 = 0.'},
        {active:0,visited:[5,4],formula:'Finished in 2 additions',msg:'Finished! Prefix sum(5) = tree[5] + tree[4] covers elements a[1..5] with only 2 lookups.'}
      ];
    } else {
      return [
        {active:3,visited:[3],formula:'3 = 0011₂; lowbit = 1',msg:'Point update at index 3: add delta to tree[3]. Next: i += lowbit(i) → 3 + 1 = 4.'},
        {active:4,visited:[3,4],formula:'4 = 0100₂; lowbit = 4',msg:'Hop forward to i = 4. tree[4] covers a[1..4], which includes a[3]. Add delta to tree[4]. Next: i += lowbit(i) → 4 + 4 = 8.'},
        {active:8,visited:[3,4,8],formula:'8 = 1000₂; lowbit = 8',msg:'Hop forward to i = 8. tree[8] covers a[1..8], which includes a[3]. Add delta to tree[8]. Next: i += 8 = 16 > 8.'},
        {active:0,visited:[3,4,8],formula:'Finished in 3 updates = O(log n)',msg:'Finished! Updating position 3 updated exactly 3 power-of-two covering blocks: tree[3], tree[4], tree[8].'}
      ];
    }
  },(svg,s,status)=>{
    const blocks=[
      {i:1,len:1,start:1,end:1,h:30,bin:'0001'},{i:2,len:2,start:1,end:2,h:60,bin:'0010'},
      {i:3,len:1,start:3,end:3,h:30,bin:'0011'},{i:4,len:4,start:1,end:4,h:100,bin:'0100'},
      {i:5,len:1,start:5,end:5,h:30,bin:'0101'},{i:6,len:2,start:5,end:6,h:60,bin:'0110'},
      {i:7,len:1,start:7,end:7,h:30,bin:'0111'},{i:8,len:8,start:1,end:8,h:150,bin:'1000'}
    ];
    blocks.forEach(b=>{
      const x=40+(b.i-1)*100;
      const y=230-b.h;
      const isVisited=s.visited.includes(b.i);
      const isActive=b.i===s.active;
      node(svg,'rect',{x,y,width:85,height:b.h,rx:6,fill:isActive?'#fed7aa':isVisited?'#bbf7d0':'#e2e8f0',stroke:isActive?'#ea580c':'#64748b','stroke-width':isActive?3:1});
      node(svg,'text',{x:x+42,y:y+20,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},`tree[${b.i}]`);
      node(svg,'text',{x:x+42,y:255,'text-anchor':'middle',fill:'#64748b','font-size':11},`i=${b.i}`);
      node(svg,'text',{x:x+42,y:272,'text-anchor':'middle',fill:'#2563eb','font-size':10},b.bin);
      node(svg,'text',{x:x+42,y:290,'text-anchor':'middle',fill:'#475569','font-size':10},`a[${b.start}..${b.end}]`);
    });
    text(svg,30,35,`Fenwick tree: lowbit(i) = i & (-i) · ${s.formula}`);
    status.textContent=s.msg;
  });

  // STACKS 1: Queue from Two Stacks
  const stackQueue=make('A queue built from two stacks. Push adds to the top of the inbox','Trace a FIFO Queue built from two LIFO Stacks','<label>Scenario <select><option>push(1), push(2), push(3), pop()=1, push(4), pop()=2</option><option>Pour inbox to outbox on empty outbox</option></select></label>');
  if(stackQueue)player(stackQueue,()=>{
    const mode=stackQueue.querySelector('select').selectedIndex;
    if(mode===0){
      return [
        {inbox:[],outbox:[],popped:null,action:'Initial state: Inbox and Outbox both empty.'},
        {inbox:[1],outbox:[],popped:null,action:'push(1): push to Inbox. Inbox: [1].'},
        {inbox:[1,2],outbox:[],popped:null,action:'push(2): push to Inbox. Inbox: [1, 2].'},
        {inbox:[1,2,3],outbox:[],popped:null,action:'push(3): push to Inbox. Inbox: [1, 2, 3].'},
        {inbox:[],outbox:[3,2,1],popped:null,action:'pop() called: Outbox is empty! Pour all elements from Inbox to Outbox (reverses order: [3, 2, 1], 1 at top!).'},
        {inbox:[],outbox:[3,2],popped:1,action:'Pop top of Outbox → returns 1! FIFO order preserved.'},
        {inbox:[4],outbox:[3,2],popped:null,action:'push(4): push to Inbox. Inbox: [4]. Outbox stays untouched.'},
        {inbox:[4],outbox:[3],popped:2,action:'pop() called: Outbox is NOT empty! Pop top of Outbox directly → returns 2! No pouring needed: O(1).'}
      ];
    }
    return [
      {inbox:[4,5,6],outbox:[],popped:null,action:'Inbox has [4, 5, 6] (6 at top). Outbox empty.'},
      {inbox:[4,5],outbox:[6],popped:null,action:'Pour 6 from Inbox to Outbox.'},
      {inbox:[4],outbox:[6,5],popped:null,action:'Pour 5 from Inbox to Outbox.'},
      {inbox:[],outbox:[6,5,4],popped:null,action:'Pour 4 from Inbox to Outbox. Reversal complete! 4 is at the top of Outbox, ready for O(1) pops.'}
    ];
  },(svg,s,status)=>{
    node(svg,'rect',{x:60,y:40,width:340,height:220,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
    text(svg,80,65,'Inbox Stack (Push target)');
    s.inbox.forEach((v,i)=>{
      const y=210-i*38;
      node(svg,'rect',{x:90,y,width:280,height:32,rx:4,fill:'#bfdbfe',stroke:'#2563eb'});
      node(svg,'text',{x:230,y:y+21,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},v);
    });
    node(svg,'rect',{x:500,y:40,width:340,height:220,rx:8,fill:'#f0fdf4',stroke:'#86efac'});
    text(svg,520,65,'Outbox Stack (Pop source)');
    s.outbox.forEach((v,i)=>{
      const y=210-i*38;
      node(svg,'rect',{x:530,y,width:280,height:32,rx:4,fill:'#bbf7d0',stroke:'#16a34a'});
      node(svg,'text',{x:670,y:y+21,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},v);
    });
    if(s.popped!==null){
      node(svg,'rect',{x:380,y:275,width:140,height:40,rx:6,fill:'#fed7aa',stroke:'#ea580c','stroke-width':2});
      node(svg,'text',{x:450,y:300,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},`Popped: ${s.popped}`);
    }
    status.textContent=s.action;
  });

  // STACKS 2: Daily Temperatures (Monotonic Stack)
  const monoDailyTemps=make('Daily temperatures 73, 74, 75, 71, 69, 72, 76, 73. Three stack snapshots.','Trace Daily Temperatures with a Monotonic Stack','<label>Series <select><option>[73, 74, 75, 71, 69, 72, 76, 73]</option><option>[80, 75, 70, 65] (Strictly decreasing)</option></select></label>');
  if(monoDailyTemps)player(monoDailyTemps,()=>{
    const mode=monoDailyTemps.querySelector('select').selectedIndex;
    const temps=mode===0?[73,74,75,71,69,72,76,73]:[80,75,70,65];
    const n=temps.length;
    const ans=new Array(n).fill(0);
    const stack=[];
    const states=[{i:-1,stack:[],ans:[...ans],msg:'Initialize empty stack. Ready to scan daily temperatures from left to right.'}];
    for(let i=0;i<n;i++){
      const t=temps[i];
      let popped=[];
      while(stack.length&&t>temps[stack[stack.length-1]]){
        const prevIdx=stack.pop();
        ans[prevIdx]=i-prevIdx;
        popped.push(prevIdx);
      }
      stack.push(i);
      states.push({i,stack:[...stack],ans:[...ans],popped,msg:`Day ${i} (${t}°): ${popped.length?`Warmer than day(s) [${popped.map(p=>`${p} (${temps[p]}°)`).join(', ')}]. Resolved wait time ${popped.map(p=>`ans[${p}]=${i-p}`).join(', ')}!`:'Not warmer than stack top.'} Push day ${i}. Stack indices: [${stack.join(', ')}].`});
    }
    states.push({i:n,stack:[...stack],ans:[...ans],popped:[],msg:`Finished scan! Remaining unpopped days [${stack.join(', ')}] have no warmer future day (ans = 0). Linear O(N) runtime.`});
    return states;
  },(svg,s,status)=>{
    const temps=monoDailyTemps.querySelector('select').selectedIndex===0?[73,74,75,71,69,72,76,73]:[80,75,70,65];
    temps.forEach((t,i)=>{
      const x=40+i*105;
      const isCur=i===s.i;
      const inStack=s.stack.includes(i);
      node(svg,'rect',{x,y:50,width:90,height:60,rx:6,fill:isCur?'#fed7aa':inStack?'#bfdbfe':'#f1f5f9',stroke:isCur?'#ea580c':'#64748b','stroke-width':isCur?3:1});
      node(svg,'text',{x:x+45,y:78,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':15},`${t}°`);
      node(svg,'text',{x:x+45,y:98,'text-anchor':'middle',fill:'#64748b','font-size':11},`i=${i}`);
      node(svg,'rect',{x,y:140,width:90,height:45,rx:6,fill:s.ans[i]>0?'#bbf7d0':'#e2e8f0',stroke:'#64748b'});
      node(svg,'text',{x:x+45,y:168,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},s.ans[i]?`+${s.ans[i]}d`:'0');
    });
    text(svg,40,35,'Temperatures & Days to wait for a warmer temperature:');
    text(svg,40,225,`Monotonic Stack (indices): [${s.stack.join(', ')}]`);
    status.textContent=s.msg;
  });

  // STACKS 3: Largest Rectangle in Histogram
  const monoHist=make('Histogram 2, 1, 5, 6, 2, 3 with the best rectangle','Find Largest Rectangle in Histogram with Monotonic Stack','<label>Histogram <select><option>[2, 1, 5, 6, 2, 3] (Max area = 10)</option><option>[2, 4] (Max area = 4)</option><option>[6, 2, 5, 4, 5, 1, 6] (Max area = 12)</option></select></label>');
  if(monoHist)player(monoHist,()=>{
    const mode=monoHist.querySelector('select').selectedIndex;
    const raw=mode===0?[2,1,5,6,2,3]:mode===1?[2,4]:[6,2,5,4,5,1,6];
    const heights=[...raw,0];
    const stack=[];
    let maxArea=0,bestRect=null;
    const states=[{i:-1,stack:[],maxArea:0,bestRect:null,msg:'Monotonic increasing stack stores bar indices. Sentinel 0 appended at end to flush stack.'}];
    for(let i=0;i<heights.length;i++){
      const curH=heights[i];
      while(stack.length&&curH<heights[stack[stack.length-1]]){
        const hIdx=stack.pop();
        const h=heights[hIdx];
        const w=stack.length===0?i:(i-stack[stack.length-1]-1);
        const area=h*w;
        if(area>maxArea){maxArea=area;bestRect={h,w,start:stack.length===0?0:stack[stack.length-1]+1,end:i-1};}
        states.push({i,stack:[...stack],curPop:hIdx,candArea:area,maxArea,bestRect:{...bestRect},msg:`i = ${i} (height ${curH}): Pops bar ${hIdx} (height ${h}). Width = ${w} (from ${stack.length===0?0:stack[stack.length-1]+1} to ${i-1}). Candidate area = ${h} × ${w} = ${area}. Max area = ${maxArea}.`});
      }
      stack.push(i);
      states.push({i,stack:[...stack],curPop:null,maxArea,bestRect:{...bestRect},msg:`Push bar ${i} (height ${curH}). Stack: [${stack.join(', ')}].`});
    }
    states.push({i:heights.length,stack:[],maxArea,bestRect,msg:`Finished! Global maximum rectangle area is ${maxArea} (height ${bestRect?.h} × width ${bestRect?.w}). Each bar pushed/popped once: O(N) total time.`});
    return states;
  },(svg,s,status)=>{
    const mode=monoHist.querySelector('select').selectedIndex;
    const raw=mode===0?[2,1,5,6,2,3]:mode===1?[2,4]:[6,2,5,4,5,1,6];
    const maxVal=Math.max(...raw);
    const toY=h=>230-(h/maxVal)*160;
    raw.forEach((h,i)=>{
      const x=50+i*110;
      const y=toY(h);
      const isBest=s.bestRect&&i>=s.bestRect.start&&i<=s.bestRect.end;
      node(svg,'rect',{x,y,width:90,height:230-y,rx:4,fill:isBest?'#bbf7d0':'#e2e8f0',stroke:isBest?'#16a34a':'#64748b','stroke-width':isBest?3:1});
      node(svg,'text',{x:x+45,y:y-10,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},h);
      node(svg,'text',{x:x+45,y:250,'text-anchor':'middle',fill:'#64748b','font-size':11},`i=${i}`);
    });
    text(svg,50,35,`Current Max Rectangle Area: ${s.maxArea}`);
    status.textContent=s.msg;
  });

  // STACKS 4: Sliding Window Maximum (Monotonic Deque)
  const monoWindow=make('Sliding window maximum on 5, 3, 4, 1, 2, 0 with k equal to 3.','Maintain Sliding Window Maximum using Monotonic Deque','<label>Array & Window k <select><option>[5, 3, 4, 1, 2, 0] with k = 3</option><option>[1, 3, -1, -3, 5, 3, 6, 7] with k = 3</option></select></label>');
  if(monoWindow)player(monoWindow,()=>{
    const mode=monoWindow.querySelector('select').selectedIndex;
    const nums=mode===0?[5,3,4,1,2,0]:[1,3,-1,-3,5,3,6,7];
    const k=3;
    const dq=[];
    const res=[];
    const states=[{i:-1,dq:[],res:[],msg:'Monotonic Deque maintains indices in decreasing value order. Front is always maximum of current window.'}];
    for(let i=0;i<nums.length;i++){
      let expired=null;
      if(dq.length&&dq[0]<=i-k){expired=dq.shift();}
      let evicted=[];
      while(dq.length&&nums[dq[dq.length-1]]<=nums[i]){evicted.push(dq.pop());}
      dq.push(i);
      if(i>=k-1){res.push(nums[dq[0]]);}
      states.push({i,dq:[...dq],res:[...res],expired,evicted,msg:`i = ${i} (value ${nums[i]}): ${expired!==null?`Index ${expired} expired from window. `:''}${evicted.length?`Evicted smaller back indices [${evicted.join(', ')}]. `:''}Pushed ${i}. Deque: [${dq.map(idx=>nums[idx]).join(', ')}]. ${i>=k-1?`Window [${i-k+1}..${i}] max = ${nums[dq[0]]}.`:''}`});
    }
    return states;
  },(svg,s,status)=>{
    const mode=monoWindow.querySelector('select').selectedIndex;
    const nums=mode===0?[5,3,4,1,2,0]:[1,3,-1,-3,5,3,6,7];
    const k=3;
    nums.forEach((v,i)=>{
      const x=40+i*95;
      const inWindow=s.i>=k-1&&i>s.i-k&&i<=s.i;
      const isMax=s.dq.length&&s.dq[0]===i&&inWindow;
      node(svg,'rect',{x,y:60,width:80,height:60,rx:6,fill:isMax?'#bbf7d0':inWindow?'#fed7aa':'#f8fafc',stroke:inWindow?'#ea580c':'#64748b','stroke-width':inWindow?2:1});
      node(svg,'text',{x:x+40,y:95,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},v);
      node(svg,'text',{x:x+40,y:140,'text-anchor':'middle',fill:'#64748b','font-size':11},`[${i}]`);
    });
    text(svg,40,35,`Sliding Window Maxima so far: [${s.res.join(', ')}]`);
    text(svg,40,185,`Monotonic Deque (values): [${s.dq.map(idx=>nums[idx]).join(' ≥ ')}]`);
    status.textContent=s.msg;
  });

  // ARRAYS 1: Prefix Sums
  const arrayPrefix=make('Prefix sums. The array 3, minus 1, 4, 1, minus 5, 9 sits above its prefix array','Query Range Sums in O(1) via Prefix Sum Array','<label>Subarray range [L..R] <select><option>[2..4]: elements 4, 1, -5 (sum = 0)</option><option>[0..2]: elements 3, -1, 4 (sum = 6)</option><option>[3..5]: elements 1, -5, 9 (sum = 5)</option><option>[0..5]: entire array (sum = 11)</option></select></label>');
  if(arrayPrefix)player(arrayPrefix,()=>{
    const mode=arrayPrefix.querySelector('select').selectedIndex;
    const A=[3,-1,4,1,-5,9];
    const P=[0,3,2,6,7,2,11];
    const queries=[{l:2,r:4},{l:0,r:2},{l:3,r:5},{l:0,r:5}];
    const q=queries[mode];
    const sub=A.slice(q.l,q.r+1);
    const sum=P[q.r+1]-P[q.l];
    return [
      {q,P,A,sub,step:0,msg:`Range query [${q.l}..${q.r}]: elements [${sub.join(', ')}]. By definition, sum = P[${q.r+1}] - P[${q.l}].`},
      {q,P,A,sub,step:1,msg:`P[${q.r+1}] = ${P[q.r+1]} (sum of first ${q.r+1} elements) and P[${q.l}] = ${P[q.l]} (sum of first ${q.l} elements).`},
      {q,P,A,sub,step:2,msg:`Subtract: ${P[q.r+1]} - ${P[q.l]} = ${sum}. O(1) time with zero iteration over elements!` }
    ];
  },(svg,s,status)=>{
    const A=s.A,P=s.P,q=s.q;
    text(svg,40,35,'Original Array A:');
    A.forEach((v,i)=>{
      const x=80+i*110;
      const inRange=i>=q.l&&i<=q.r;
      node(svg,'rect',{x,y:50,width:90,height:50,rx:6,fill:inRange?'#fed7aa':'#f8fafc',stroke:inRange?'#ea580c':'#64748b','stroke-width':inRange?3:1});
      node(svg,'text',{x:x+45,y:81,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},v);
      node(svg,'text',{x:x+45,y:120,'text-anchor':'middle',fill:'#64748b','font-size':11},`A[${i}]`);
    });
    text(svg,40,160,'Prefix Sum Array P (P[0] = 0):');
    P.forEach((v,i)=>{
      const x=35+i*110;
      const isRight=i===q.r+1;
      const isLeft=i===q.l;
      node(svg,'rect',{x,y:175,width:90,height:50,rx:6,fill:isRight?'#bbf7d0':isLeft?'#bfdbfe':'#f1f5f9',stroke:isRight?'#16a34a':isLeft?'#2563eb':'#64748b','stroke-width':isRight||isLeft?3:1});
      node(svg,'text',{x:x+45,y:206,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},v);
      node(svg,'text',{x:x+45,y:245,'text-anchor':'middle',fill:isRight?'#16a34a':isLeft?'#2563eb':'#64748b','font-size':11},`P[${i}]`);
    });
    text(svg,40,285,`Formula: sum(A[${q.l}..${q.r}]) = P[${q.r+1}] - P[${q.l}] = ${P[q.r+1]} - ${P[q.l]} = ${P[q.r+1]-P[q.l]}`);
    status.textContent=s.msg;
  });

  // ARRAYS 2: Container with Most Water
  const waterTwoPointers=make(location.pathname.endsWith('moves-proof.html')?'Container with most water on heights':'Left: the heights 1, 8, 6, 2, 5, 4, 8, 3, 7 as bars','Trace Two-Pointer Container with Most Water','<label>Heights <select><option>[1, 8, 6, 2, 5, 4, 8, 3, 7] (Best = 49)</option><option>[1, 1] (Best = 1)</option><option>[4, 3, 2, 1, 4] (Best = 16)</option></select></label>');
  if(waterTwoPointers)player(waterTwoPointers,()=>{
    const mode=waterTwoPointers.querySelector('select').selectedIndex;
    const H=mode===0?[1,8,6,2,5,4,8,3,7]:mode===1?[1,1]:[4,3,2,1,4];
    let l=0,r=H.length-1,best=0,bestPair=[0,0];
    const states=[];
    states.push({l,r,best:0,bestPair:[l,r],curArea:0,msg:'Start pointers at boundaries: Left = 0, Right = n - 1. Maximize area = min(H[L], H[R]) * (R - L).'});
    while(l<r){
      const h=Math.min(H[l],H[r]);
      const w=r-l;
      const area=h*w;
      if(area>best){best=area;bestPair=[l,r];}
      const movedLeft=H[l]<H[r];
      states.push({l,r,best,bestPair:[...bestPair],curArea:area,msg:`Pointers L=${l} (h=${H[l]}), R=${r} (h=${H[r]}). Width = ${w}. Area = min(${H[l]}, ${H[r]}) × ${w} = ${area}. Best so far = ${best}. Invariant: wall ${movedLeft?`L (${H[l]})`:`R (${H[r]})`} is shorter; cannot form larger area with any interior boundary, so advance it!`});
      if(movedLeft)l++;else r--;
    }
    states.push({l,r,best,bestPair,curArea:0,msg:`Finished in O(N) steps! Maximum water container area is ${best} formed between walls ${bestPair[0]} and ${bestPair[1]}.`});
    return states;
  },(svg,s,status)=>{
    const mode=waterTwoPointers.querySelector('select').selectedIndex;
    const H=mode===0?[1,8,6,2,5,4,8,3,7]:mode===1?[1,1]:[4,3,2,1,4];
    const maxH=Math.max(...H);
    const toY=h=>230-(h/maxH)*150;
    H.forEach((h,i)=>{
      const x=40+i*90;
      const y=toY(h);
      const isL=i===s.l;
      const isR=i===s.r;
      const isBestWall=i===s.bestPair[0]||i===s.bestPair[1];
      node(svg,'rect',{x,y,width:60,height:230-y,rx:4,fill:isL||isR?'#fed7aa':isBestWall?'#bbf7d0':'#e2e8f0',stroke:isL||isR?'#ea580c':isBestWall?'#16a34a':'#64748b','stroke-width':isL||isR?3:1});
      node(svg,'text',{x:x+30,y:y-10,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},h);
      node(svg,'text',{x:x+30,y:250,'text-anchor':'middle',fill:'#64748b','font-size':11},`i=${i}`);
    });
    text(svg,40,35,`Current Area: ${s.curArea} · Best Area: ${s.best}`);
    status.textContent=s.msg;
  });

  // ARRAYS 3: Floyd's Cycle Detection
  const floydCycle=make('A rho-shaped linked list: a tail of a steps from the head to the cycle entry','Verify Floyd\'s Cycle Detection (Tortoise and Hare Math)','<label>Geometry <select><option>Tail a = 3, Cycle c = 5 (Nodes: 0..7)</option><option>Tail a = 1, Cycle c = 4 (Nodes: 0..4)</option><option>Pure ring: a = 0, Cycle c = 6 (Nodes: 0..5)</option></select></label>');
  if(floydCycle)player(floydCycle,()=>{
    const mode=floydCycle.querySelector('select').selectedIndex;
    const a=mode===0?3:mode===1?1:0;
    const c=mode===0?5:mode===1?4:6;
    const next=i=>i<a+c-1?i+1:a;
    let slow=0,fast=0;
    const states=[{slow:0,fast:0,phase:1,msg:'Phase 1: Detect cycle. Slow moves 1 step per tick, Fast moves 2 steps per tick.'}];
    for(let step=1;step<=15;step++){
      slow=next(slow);
      fast=next(next(fast));
      states.push({slow,fast,phase:1,msg:`Step ${step}: Slow at node ${slow}, Fast at node ${fast}.`});
      if(slow===fast)break;
    }
    const meet=slow;
    states.push({slow:meet,fast:meet,phase:1,msg:`Collision! Slow and fast meet at node ${meet} inside the cycle. Math proves distance from head to entry equals distance from meeting point to entry: a = k*c - b.`});
    let p1=0,p2=meet;
    states.push({slow:p1,fast:p2,phase:2,msg:'Phase 2: Find cycle entry. Place Pointer 1 at head (0) and Pointer 2 at meeting point. Advance both 1 step per tick.'});
    while(p1!==p2){
      p1=next(p1);
      p2=next(p2);
      states.push({slow:p1,fast:p2,phase:2,msg:`Pointer 1 at node ${p1}, Pointer 2 at node ${p2}.`});
    }
    states.push({slow:p1,fast:p2,phase:2,entry:p1,msg:`COLLISION at node ${p1}! Cycle entry discovered in exactly a = ${a} steps! O(N) time and O(1) space.`});
    return states;
  },(svg,s,status)=>{
    text(svg,40,35,`Floyd's Algorithm: ${s.phase===1?'Phase 1 (Cycle Detection)':'Phase 2 (Cycle Entry Search)'}`);
    node(svg,'rect',{x:40,y:60,width:820,height:80,rx:8,fill:'#eff6ff',stroke:'#93c5fd'});
    node(svg,'text',{x:60,y:95,fill:'#172033','font-size':15},`Slow / Pointer 1: Node ${s.slow}`);
    node(svg,'text',{x:60,y:122,fill:'#172033','font-size':15},`Fast / Pointer 2: Node ${s.fast}`);
    if(s.entry!==undefined){
      node(svg,'rect',{x:400,y:75,width:260,height:50,rx:6,fill:'#bbf7d0',stroke:'#16a34a','stroke-width':2});
      node(svg,'text',{x:530,y:106,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},`Cycle Entry = Node ${s.entry}`);
    }
    status.textContent=s.msg;
  });

  // ARRAYS 4: Max Consecutive Ones III (Sliding Window)
  const windowConsec=make('Max consecutive ones with at most 2 zeros flipped, on the array 1 1 0 0 1 1 1 0 1. Five states.','Expand & Shrink Sliding Window (Max Consecutive Ones III)','<label>Max zeros flipped k <select><option>k = 2 zeros on [1, 1, 0, 0, 1, 1, 1, 0, 1]</option><option>k = 1 zero on [1, 1, 0, 0, 1, 1, 1, 0, 1]</option><option>k = 0 zeros (strict consecutive ones)</option></select></label>');
  if(windowConsec)player(windowConsec,()=>{
    const mode=windowConsec.querySelector('select').selectedIndex;
    const k=mode===0?2:mode===1?1:0;
    const A=[1,1,0,0,1,1,1,0,1];
    let l=0,zeros=0,best=0,bestWindow=[0,0];
    const states=[{l:0,r:-1,zeros:0,best:0,bestWindow:[0,0],msg:`Window [L..R]. Expand R rightward; if zero count exceeds k=${k}, shrink L rightward.`}];
    for(let r=0;r<A.length;r++){
      if(A[r]===0)zeros++;
      let shrunk=false;
      while(zeros>k){
        if(A[l]===0)zeros--;
        l++;
        shrunk=true;
      }
      const len=r-l+1;
      if(len>best){best=len;bestWindow=[l,r];}
      states.push({l,r,zeros,best,bestWindow:[...bestWindow],msg:`R = ${r} (value ${A[r]}): ${shrunk?`Zero count exceeded ${k}! Shrunk L to ${l}. `:''}Window [${l}..${r}] holds ${zeros} zeros (valid ≤ ${k}). Length = ${len}. Best = ${best}.`});
    }
    states.push({l,r:A.length-1,zeros,best,bestWindow,msg:`Finished scan! Maximum window with ≤ ${k} zeros has length ${best} (indices [${bestWindow[0]}..${bestWindow[1]}]). Each pointer visits each cell at most once: O(N).`});
    return states;
  },(svg,s,status)=>{
    const A=[1,1,0,0,1,1,1,0,1];
    A.forEach((v,i)=>{
      const x=40+i*90;
      const inWin=i>=s.l&&i<=s.r;
      const isBest=i>=s.bestWindow[0]&&i<=s.bestWindow[1];
      node(svg,'rect',{x,y:60,width:75,height:55,rx:6,fill:inWin?'#fed7aa':isBest?'#bbf7d0':'#f8fafc',stroke:inWin?'#ea580c':'#64748b','stroke-width':inWin?3:1});
      node(svg,'text',{x:x+37,y:95,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':17},v);
      node(svg,'text',{x:x+37,y:135,'text-anchor':'middle',fill:'#64748b','font-size':11},`i=${i}`);
    });
    text(svg,40,35,`Max window length: ${s.best} · Active window zeros: ${s.zeros}`);
    status.textContent=s.msg;
  });

  // GREEDY 1: Exchange Argument for Interval Scheduling
  const greedyExchange=make('Exchange argument for interval scheduling:','Explore the exchange argument for earliest-finish interval scheduling','<label>Schedule comparison <select data-mode><option>Earliest finish exchange: swap o₁ with g₁ (preserves validity & size)</option><option>Flawed pick: swap o₁ with late-finish interval (creates collision, reduces size)</option></select></label>');
  if(greedyExchange)player(greedyExchange,()=>{
    const mode=greedyExchange.querySelector('select').selectedIndex;
    if(mode===0){
      return [
        {step:0,msg:'Step 1/5: Suppose an optimal schedule O exists: o₁ [0, 5), o₂ [6, 9), o₃ [10, 13). Schedule size = 3 meetings.'},
        {step:1,msg:'Step 2/5: Identify greedy first choice g₁ [1, 4). By definition of greedy earliest-finish, g₁ finishes no later than o₁: finish(g₁) = 4 ≤ finish(o₁) = 5.'},
        {step:2,msg:'Step 3/5: Exchange: Replace o₁ with g₁ to form candidate schedule O\' = {g₁, o₂, o₃}.'},
        {step:3,msg:'Step 4/5: Verify compatibility: start(o₂) = 6 ≥ finish(o₁) = 5 ≥ finish(g₁) = 4. Since g₁ ends earlier, the gap before o₂ actually widens! No collisions.'},
        {step:4,msg:'Step 5/5: Q.E.D.: |O\'| = 3 = |O|, so O\' is also valid and optimal, and begins with the greedy choice. By induction on remaining intervals (starting ≥ 4), greedy is optimal!'}
      ];
    } else {
      return [
        {step:0,bad:true,msg:'Step 1/4: Suppose an optimal schedule O exists: o₁ [0, 5), o₂ [6, 9), o₃ [10, 13). Size = 3.'},
        {step:1,bad:true,msg:'Step 2/4: What if we picked a long / late-finishing interval x [0, 8) instead of earliest-finish?'},
        {step:2,bad:true,msg:'Step 3/4: Collision! x ends at t=8, while o₂ starts at t=6. Overlap of 2 hours! o₂ must be dropped.'},
        {step:3,bad:true,msg:'Step 4/4: Schedule size drops from 3 to 2! Illustrates why greedy requires earliest finish time: any later finish risks crowding out future meetings.'}
      ];
    }
  },(svg,s,status)=>{
    const toX=t=>180+t*45;
    node(svg,'line',{x1:toX(0),y1:75,x2:toX(14),y2:75,stroke:'#94a3b8'});
    for(let t=0;t<=14;t+=2){
      node(svg,'line',{x1:toX(t),y1:70,x2:toX(t),y2:80,stroke:'#94a3b8'});
      node(svg,'text',{x:toX(t),y:65,'text-anchor':'middle',fill:'#64748b','font-size':11},t);
    }
    node(svg,'text',{x:20,y:115,fill:'#172033','font-weight':'bold','font-size':13},'Optimal O:');
    node(svg,'text',{x:20,y:175,fill:'#172033','font-weight':'bold','font-size':13},s.bad?'Late pick x:':'Greedy pick g₁:');
    node(svg,'text',{x:20,y:235,fill:'#172033','font-weight':'bold','font-size':13},s.bad?'Flawed result:':'Swapped O\':');

    const o1W=toX(5)-toX(0),o2W=toX(9)-toX(6),o3W=toX(13)-toX(10);
    node(svg,'rect',{x:toX(0),y:95,width:o1W,height:30,rx:5,fill:s.step>=2?'#e2e8f0':'#bfdbfe',stroke:'#2563eb'});
    node(svg,'text',{x:toX(2.5),y:115,'text-anchor':'middle',fill:'#172033','font-size':12},'o₁ [0, 5)');
    node(svg,'rect',{x:toX(6),y:95,width:o2W,height:30,rx:5,fill:'#bfdbfe',stroke:'#2563eb'});
    node(svg,'text',{x:toX(7.5),y:115,'text-anchor':'middle',fill:'#172033','font-size':12},'o₂ [6, 9)');
    node(svg,'rect',{x:toX(10),y:95,width:o3W,height:30,rx:5,fill:'#bfdbfe',stroke:'#2563eb'});
    node(svg,'text',{x:toX(11.5),y:115,'text-anchor':'middle',fill:'#172033','font-size':12},'o₃ [10, 13)');

    if(!s.bad){
      const g1W=toX(4)-toX(1);
      node(svg,'rect',{x:toX(1),y:155,width:g1W,height:30,rx:5,fill:s.step>=1?'#fed7aa':'#f8fafc',stroke:'#ea580c','stroke-width':s.step>=1?2:1});
      node(svg,'text',{x:toX(2.5),y:175,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':12},'g₁ [1, 4)');
      if(s.step>=1){
        node(svg,'line',{x1:toX(4),y1:75,x2:toX(4),y2:260,stroke:'#ea580c','stroke-dasharray':'4,4'});
        node(svg,'line',{x1:toX(5),y1:75,x2:toX(5),y2:260,stroke:'#2563eb','stroke-dasharray':'4,4'});
        node(svg,'text',{x:toX(4),y:275,'text-anchor':'middle',fill:'#ea580c','font-size':11},'g₁ end: 4');
        node(svg,'text',{x:toX(5),y:275,'text-anchor':'middle',fill:'#2563eb','font-size':11},'o₁ end: 5');
      }
    } else {
      const xW=toX(8)-toX(0);
      node(svg,'rect',{x:toX(0),y:155,width:xW,height:30,rx:5,fill:s.step>=1?'#fee2e2':'#f8fafc',stroke:'#dc2626','stroke-width':2});
      node(svg,'text',{x:toX(4),y:175,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold','font-size':12},'x [0, 8) (Ends late)');
    }

    if(!s.bad&&s.step>=2){
      const g1W=toX(4)-toX(1);
      node(svg,'rect',{x:toX(1),y:215,width:g1W,height:30,rx:5,fill:'#bbf7d0',stroke:'#16a34a','stroke-width':2});
      node(svg,'text',{x:toX(2.5),y:235,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':12},'g₁ [1, 4)');
      node(svg,'rect',{x:toX(6),y:215,width:o2W,height:30,rx:5,fill:'#bfdbfe',stroke:'#2563eb'});
      node(svg,'text',{x:toX(7.5),y:235,'text-anchor':'middle',fill:'#172033','font-size':12},'o₂ [6, 9)');
      node(svg,'rect',{x:toX(10),y:215,width:o3W,height:30,rx:5,fill:'#bfdbfe',stroke:'#2563eb'});
      node(svg,'text',{x:toX(11.5),y:235,'text-anchor':'middle',fill:'#172033','font-size':12},'o₃ [10, 13)');
    } else if(s.bad&&s.step>=2){
      const xW=toX(8)-toX(0);
      node(svg,'rect',{x:toX(0),y:215,width:xW,height:30,rx:5,fill:'#fee2e2',stroke:'#dc2626'});
      node(svg,'text',{x:toX(4),y:235,'text-anchor':'middle',fill:'#dc2626','font-size':12},'x [0, 8)');
      node(svg,'rect',{x:toX(6),y:215,width:o2W,height:30,rx:5,fill:'#f1f5f9',stroke:'#94a3b8','stroke-dasharray':'3,3'});
      node(svg,'text',{x:toX(7.5),y:235,'text-anchor':'middle',fill:'#94a3b8','font-size':12},'o₂ DROPPED');
      node(svg,'rect',{x:toX(10),y:215,width:o3W,height:30,rx:5,fill:'#bfdbfe',stroke:'#2563eb'});
      node(svg,'text',{x:toX(11.5),y:235,'text-anchor':'middle',fill:'#172033','font-size':12},'o₃ [10, 13)');
    }
    status.textContent=s.msg;
  });

  // GREEDY 2: Earliest-Finish on Eight Intervals
  const greedyIntervals=make('Earliest-finish greedy on eight intervals sorted by end time:','Schedule intervals: earliest-finish vs naive heuristics','<label>Sorting heuristic <select data-mode><option>Earliest finish time (Greedy optimal: 3 taken)</option><option>Earliest start time (Naive: only 2 taken)</option><option>Shortest duration (Naive: only 2 taken)</option></select></label>');
  if(greedyIntervals)player(greedyIntervals,()=>{
    const mode=greedyIntervals.querySelector('select').selectedIndex;
    const raw=[
      {id:'B',s:1,e:4},
      {id:'C',s:3,e:5},
      {id:'A',s:0,e:6},
      {id:'D',s:4,e:7},
      {id:'E',s:5,e:9},
      {id:'F',s:6,e:10},
      {id:'G',s:8,e:11},
      {id:'H',s:10,e:12}
    ];
    let intervals;
    if(mode===0)intervals=[...raw].sort((a,b)=>a.e-b.e);
    else if(mode===1)intervals=[...raw].sort((a,b)=>a.s-b.s);
    else intervals=[...raw].sort((a,b)=>(a.e-a.s)-(b.e-b.s));
    const states=[{
      idx:-1,freeAt:0,taken:[],rejected:[],intervals,
      msg:`Start simulation with ${mode===0?'Earliest Finish Time':mode===1?'Earliest Start Time':'Shortest Duration'}. Room is initially free at t=0.`
    }];
    let freeAt=0;
    const taken=[],rejected=[];
    intervals.forEach((it,i)=>{
      if(it.s>=freeAt){
        taken.push(it.id);
        freeAt=it.e;
        states.push({
          idx:i,freeAt,taken:[...taken],rejected:[...rejected],intervals,
          msg:`Interval ${it.id} [${it.s}, ${it.e}): TAKE! Starts at ${it.s} ≥ room free time (${states[states.length-1].freeAt}). Room is now free at t=${freeAt}. Total taken: ${taken.length}.`
        });
      } else {
        rejected.push(it.id);
        states.push({
          idx:i,freeAt,taken:[...taken],rejected:[...rejected],intervals,
          msg:`Interval ${it.id} [${it.s}, ${it.e}): SKIP! Starts at ${it.s} < room free time (${freeAt}). Conflict!`
        });
      }
    });
    states.push({
      idx:intervals.length,freeAt,taken:[...taken],rejected:[...rejected],intervals,
      msg:`Finished! Strategy scheduled ${taken.length} intervals (${taken.join(', ')}). ${mode===0?'Provably optimal maximum schedule!':'Suboptimal! Earliest finish scheduling achieves 3.'}`
    });
    return states;
  },(svg,s,status)=>{
    const toX=t=>220+t*50;
    node(svg,'line',{x1:toX(0),y1:45,x2:toX(12),y2:45,stroke:'#94a3b8'});
    for(let t=0;t<=12;t+=2){
      node(svg,'line',{x1:toX(t),y1:40,x2:toX(t),y2:50,stroke:'#94a3b8'});
      node(svg,'text',{x:toX(t),y:35,'text-anchor':'middle',fill:'#64748b','font-size':11},t);
    }
    if(s.freeAt>0){
      node(svg,'line',{x1:toX(s.freeAt),y1:40,x2:toX(s.freeAt),y2:315,stroke:'#16a34a','stroke-width':2,'stroke-dasharray':'4,4'});
      node(svg,'text',{x:toX(s.freeAt),y:335,'text-anchor':'middle',fill:'#16a34a','font-size':11,'font-weight':'bold'},`free at ${s.freeAt}`);
    }
    s.intervals.forEach((it,i)=>{
      const y=58+i*31;
      const isCur=i===s.idx;
      const isTaken=s.taken.includes(it.id);
      const isRej=s.rejected.includes(it.id);
      const w=toX(it.e)-toX(it.s);
      node(svg,'text',{x:20,y:y+17,fill:'#172033','font-size':12},`${it.id} [${it.s}, ${it.e})`);
      node(svg,'rect',{
        x:toX(it.s),y,width:w,height:22,rx:4,
        fill:isTaken?'#bbf7d0':isRej?'#fee2e2':isCur?'#fed7aa':'#f1f5f9',
        stroke:isTaken?'#16a34a':isRej?'#ef4444':isCur?'#ea580c':'#94a3b8',
        'stroke-width':isCur?2:1
      });
      node(svg,'text',{x:toX(it.s)+8,y:y+16,fill:isTaken?'#16a34a':isRej?'#dc2626':'#172033','font-size':11,'font-weight':'bold'},it.id);
      const decision=isTaken?'TAKE':isRej?'SKIP':isCur?'EVAL':'';
      if(decision)node(svg,'text',{x:120,y:y+17,fill:isTaken?'#16a34a':isRej?'#dc2626':'#ea580c','font-weight':'bold','font-size':11},decision);
    });
    status.textContent=s.msg;
  });

  // GREEDY 3: Jump Game II (BFS Layers)
  const greedyJump=make('Jump Game II as breadth-first search in layers:','Trace Jump Game II: BFS layers as index ranges','<label>Sequence <select data-seq><option>[2, 3, 1, 1, 4] (BFS layers find min 2 jumps)</option><option>[2, 3, 0, 1, 4] (Zero cell bridged safely)</option><option>Naive greedy trap: jump to max landing index (3 jumps)</option></select></label>');
  if(greedyJump)player(greedyJump,()=>{
    const mode=greedyJump.querySelector('select').selectedIndex;
    const nums=mode===1?[2,3,0,1,4]:[2,3,1,1,4];
    const states=[];
    if(mode===2){
      states.push({mode:2,nums,path:[0],cur:0,jumps:0,msg:'Naive greedy rule: at each step, jump to the farthest reachable cell directly.'});
      let cur=0,jumps=0;
      const path=[0];
      while(cur<nums.length-1){
        const next=Math.min(nums.length-1,cur+nums[cur]);
        jumps++;
        cur=next;
        path.push(cur);
        states.push({mode:2,nums,path:[...path],cur,jumps,msg:`Jump ${jumps}: jumped from ${path[path.length-2]} to index ${cur} (value ${nums[cur]}).`});
      }
      states.push({mode:2,nums,path,cur,jumps,msg:`Naive greedy finished in ${jumps} jumps (path: 0 → 2 → 3 → 4). Suboptimal! Optimal BFS reaches the end in 2 jumps.`});
      return states;
    }
    let jumps=0,curEnd=0,farthest=0;
    states.push({nums,i:-1,jumps:0,curEnd:0,farthest:0,layer:0,layerRange:[0,0],msg:`Initialize: Layer 0 starts at index 0. Target is last index ${nums.length-1}.`});
    for(let i=0;i<nums.length-1;i++){
      const reach=i+nums[i];
      if(reach>farthest)farthest=reach;
      const atBoundary=i===curEnd;
      if(atBoundary){
        jumps++;
        const prevEnd=curEnd;
        curEnd=farthest;
        states.push({
          nums,i,jumps,curEnd,farthest,layer:jumps,
          layerRange:[prevEnd+1,Math.min(nums.length-1,curEnd)],
          atBoundary:true,
          msg:`Index ${i} (value ${nums[i]}): reaches ${reach}. Farthest reach = ${farthest}. Reached layer boundary! Increment jumps to ${jumps}. Layer ${jumps} window is [${prevEnd+1}..${Math.min(nums.length-1,curEnd)}].`
        });
      } else {
        states.push({
          nums,i,jumps,curEnd,farthest,layer:jumps,
          layerRange:[0,curEnd],
          atBoundary:false,
          msg:`Index ${i} (value ${nums[i]}): can reach ${reach}. Farthest reach so far is ${farthest}. Within active Layer ${jumps}.`
        });
      }
      if(curEnd>=nums.length-1)break;
    }
    states.push({
      nums,i:nums.length-1,jumps,curEnd,farthest,layer:jumps,
      layerRange:[0,nums.length-1],
      finished:true,
      msg:`Finished! Last index ${nums.length-1} lies within Layer ${jumps}. Minimum jumps needed = ${jumps}! Linear O(N) time with zero queue overhead.`
    });
    return states;
  },(svg,s,status)=>{
    text(svg,40,35,s.mode===2?'Naive Greedy Path (Jumps directly to farthest landing):':`Jump Game II BFS Layers: Active Layer ${s.layer} · Minimum Jumps = ${s.jumps}`);
    const nums=s.nums;
    nums.forEach((val,idx)=>{
      const x=60+idx*130;
      const isCur=s.mode===2?idx===s.cur:idx===s.i;
      const inPath=s.mode===2&&s.path?.includes(idx);
      const inCurLayer=s.mode!==2&&idx<=s.curEnd;
      node(svg,'rect',{
        x,y:80,width:100,height:70,rx:8,
        fill:isCur?'#fed7aa':inPath?'#bbf7d0':inCurLayer?'#e0f2fe':'#f8fafc',
        stroke:isCur?'#ea580c':inPath?'#16a34a':inCurLayer?'#0284c7':'#94a3b8',
        'stroke-width':isCur?3:1
      });
      node(svg,'text',{x:x+50,y:122,'text-anchor':'middle',fill:'#172033','font-size':20,'font-weight':'bold'},val);
      node(svg,'text',{x:x+50,y:175,'text-anchor':'middle',fill:'#64748b','font-size':12},`i = ${idx}`);
    });
    if(s.mode!==2){
      node(svg,'rect',{x:40,y:205,width:820,height:80,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
      node(svg,'text',{x:60,y:235,fill:'#172033','font-size':13,'font-weight':'bold'},`Current Layer End: index ${s.curEnd} | Farthest Reach: index ${s.farthest}`);
      node(svg,'text',{x:60,y:265,fill:'#0369a1','font-size':12},s.finished?`Target reached with ${s.jumps} jumps total.`:`Every index ≤ ${s.farthest} is reachable in at most ${s.jumps+1} jumps.`);
    } else {
      node(svg,'rect',{x:40,y:205,width:820,height:80,rx:8,fill:'#fee2e2',stroke:'#ef4444'});
      node(svg,'text',{x:60,y:235,fill:'#dc2626','font-size':13,'font-weight':'bold'},`Path: ${s.path.join(' → ')} (${s.jumps} jumps)`);
      node(svg,'text',{x:60,y:265,fill:'#7f1d1d','font-size':12},'Jumping as far as possible lands on a weak 1 rather than exploring high-value neighbors.');
    }
    status.textContent=s.msg;
  });

  // GREEDY 4: Gas Station Circular Tour (Lowest Point Proof)
  const greedyGas=make('Running fuel total starting from station 0 for diffs -2, -2, -2, 3, 3.','Analyze gas station circular circuit: lowest point proof','<label>Starting station <select data-start><option>Station 3: Starts after lowest point (SUCCESS: completes circuit)</option><option>Station 0: Runs dry after station 0 (FAIL: tank = -2)</option><option>Station 1: Runs dry after station 1 (FAIL: tank = -2)</option><option>Station 2: Lowest point (FAIL: runs dry immediately)</option><option>Station 4: Runs dry after station 1 (FAIL: tank = -1)</option><option>Impossible circuit: total gas < total cost (FAIL)</option></select></label>');
  if(greedyGas)player(greedyGas,()=>{
    const sel=greedyGas.querySelector('select').selectedIndex;
    if(sel===5){
      return [
        {sel,step:0,impossible:true,msg:'gas = [1, 2, 3], cost = [3, 4, 4]. Total gas (6) < total cost (11).'},
        {sel,step:1,impossible:true,msg:'Sum(gas) < Sum(cost): Deficit of -5 fuel around the ring. No starting station can ever complete the circuit! Return -1 immediately.'}
      ];
    }
    const startStn=sel===0?3:sel===1?0:sel===2?1:sel===3?2:4;
    const gas=[1,2,3,4,5],cost=[3,4,5,1,2];
    const diff=[-2,-2,-2,3,3];
    const n=5;
    const states=[];
    let tank=0;
    const history=[{stn:startStn,tank:0,leg:0}];
    states.push({
      startStn,step:0,tank:0,history:[...history],
      msg:`Start at Station ${startStn} with empty tank = 0. Total gas (15) = total cost (15), so a unique valid start exists!`
    });
    let failed=false;
    for(let leg=0;leg<n;leg++){
      const cur=(startStn+leg)%n;
      tank+=gas[cur]-cost[cur];
      const nextStn=(cur+1)%n;
      history.push({stn:nextStn,tank,leg:leg+1});
      if(tank<0&&!failed){
        failed=true;
        states.push({
          startStn,step:leg+1,tank,history:[...history],failed:true,failedLeg:leg,
          msg:`Leg ${leg+1} (Station ${cur} → ${nextStn}): Net ${diff[cur]>=0?'+':''}${diff[cur]}. Tank drops to ${tank} < 0! Car runs dry on the way to station ${nextStn}!`
        });
        break;
      } else {
        states.push({
          startStn,step:leg+1,tank,history:[...history],failed:false,
          msg:`Leg ${leg+1} (Station ${cur} → ${nextStn}): Net ${diff[cur]>=0?'+':''}${diff[cur]}. Tank fuel = ${tank} ≥ 0. Arrived at station ${nextStn} safely.`
        });
      }
    }
    if(!failed){
      states.push({
        startStn,step:n+1,tank,history:[...history],success:true,
        msg:`Circuit complete! Returned to station ${startStn} with tank = ${tank} ≥ 0. Station 3 is the unique valid start because it starts immediately after the global minimum prefix sum (station 2, -6).`
      });
    }
    return states;
  },(svg,s,status)=>{
    if(s.impossible){
      node(svg,'rect',{x:40,y:80,width:820,height:120,rx:8,fill:'#fee2e2',stroke:'#ef4444'});
      node(svg,'text',{x:60,y:130,fill:'#dc2626','font-size':18,'font-weight':'bold'},'Total Gas < Total Cost: Impossible Circuit');
      node(svg,'text',{x:60,y:165,fill:'#7f1d1d','font-size':14},'Sum of gas (6) is strictly less than sum of cost (11). Global deficit guarantees no solution exists.');
      status.textContent=s.msg;
      return;
    }
    text(svg,40,30,`Circulating starting at Station ${s.startStn} · Current Tank: ${s.tank} gal`);
    const zeroY=160;
    node(svg,'line',{x1:60,y1:zeroY,x2:820,y2:zeroY,stroke:'#94a3b8','stroke-width':1.5});
    node(svg,'text',{x:45,y:zeroY+4,'text-anchor':'end',fill:'#64748b','font-size':11},'0 (empty)');

    const minY=zeroY+6*15;
    node(svg,'line',{x1:60,y1:minY,x2:820,y2:minY,stroke:'#dc2626','stroke-dasharray':'3,3'});
    node(svg,'text',{x:45,y:minY+4,'text-anchor':'end',fill:'#dc2626','font-size':11},'-6 (min)');

    const pts=s.history.map((h,i)=>({x:80+i*130,y:zeroY-h.tank*15,...h}));
    for(let i=0;i<pts.length-1;i++){
      node(svg,'line',{
        x1:pts[i].x,y1:pts[i].y,x2:pts[i+1].x,y2:pts[i+1].y,
        stroke:s.failed?'#dc2626':'#2563eb','stroke-width':3
      });
    }
    pts.forEach(p=>{
      node(svg,'circle',{
        cx:p.x,cy:p.y,r:6,
        fill:p.tank<0?'#ef4444':'#10b981',stroke:'#1e293b','stroke-width':2
      });
      node(svg,'text',{x:p.x,y:p.y-12,'text-anchor':'middle',fill:p.tank<0?'#dc2626':'#16a34a','font-weight':'bold','font-size':12},p.tank);
      node(svg,'text',{x:p.x,y:zeroY+40,'text-anchor':'middle',fill:'#172033','font-size':11},`Stn ${p.stn}`);
    });
    status.textContent=s.msg;
  });

  // GREEDY 5: Huffman Coding Tree Construction
  const greedyHuffman=make('Huffman tree for frequencies a 45, b 13, c 12, d 16, e 9, f 5.','Construct optimal Huffman tree via min-priority queue','<label>Frequency distribution <select data-dist><option>Standard: a:45, b:13, c:12, d:16, e:9, f:5 (Total 224 bits vs 300)</option><option>Uniform: 4 symbols @ 25% each (Balanced 2-bit code: 200 bits)</option><option>Fibonacci: 1, 2, 3, 5, 8 (Maximally skewed tree)</option></select></label>');
  if(greedyHuffman)player(greedyHuffman,()=>{
    const dist=greedyHuffman.querySelector('select').selectedIndex;
    if(dist===1){
      return [
        {dist:1,step:0,msg:'Uniform distribution: A:25, B:25, C:25, D:25. All frequencies equal.'},
        {dist:1,step:1,msg:'Step 1/3: Merge A:25 + B:25 → 50.'},
        {dist:1,step:2,msg:'Step 2/3: Merge C:25 + D:25 → 50.'},
        {dist:1,step:3,msg:'Step 3/3: Merge 50 + 50 → 100 (Root). Every symbol has equal depth 2: A=00, B=01, C=10, D=11. Cost = 200 bits (exactly matches fixed 2-bit code).'}
      ];
    }
    if(dist===2){
      return [
        {dist:2,step:0,msg:'Fibonacci frequencies: A:1, B:2, C:3, D:5, E:8. Sum = 19.'},
        {dist:2,step:1,msg:'Merge 1 + 2 → 3. Remaining: [3, 3, 5, 8].'},
        {dist:2,step:2,msg:'Merge 3 + 3 → 6. Remaining: [5, 6, 8].'},
        {dist:2,step:3,msg:'Merge 5 + 6 → 11. Remaining: [8, 11].'},
        {dist:2,step:4,msg:'Merge 8 + 11 → 19 (Root). Maximally skewed tree: A gets 4 bits (0000), B gets 4 bits (0001), C gets 3 bits (001), D gets 2 bits (01), E gets 1 bit (1).'}
      ];
    }
    return [
      {step:0,queue:'f:5, e:9, c:12, b:13, d:16, a:45',msg:'Initial Min-Heap: 6 leaf nodes sorted by frequency: [f:5, e:9, c:12, b:13, d:16, a:45].'},
      {step:1,queue:'c:12, b:13, (fe):14, d:16, a:45',merged:'f:5 + e:9 → 14',msg:'Merge 1/5: Pop two smallest leaves f:5 and e:9. Merge into internal node (fe):14. Push 14 back to heap.'},
      {step:2,queue:'(fe):14, d:16, (cb):25, a:45',merged:'c:12 + b:13 → 25',msg:'Merge 2/5: Pop c:12 and b:13. Merge into internal node (cb):25. Push 25 back to heap.'},
      {step:3,queue:'(cb):25, ((fe)d):30, a:45',merged:'(fe):14 + d:16 → 30',msg:'Merge 3/5: Pop (fe):14 and d:16. Merge into ((fe)d):30. Push 30 back to heap.'},
      {step:4,queue:'a:45, ((cb)((fe)d)):55',merged:'(cb):25 + 30 → 55',msg:'Merge 4/5: Pop (cb):25 and 30. Merge into 55. Push 55 back to heap.'},
      {step:5,queue:'Root: 100',merged:'45 + 55 → 100',msg:'Merge 5/5: Pop a:45 and 55. Merge into root 100. Tree complete! One node left.'},
      {
        step:6,
        codes:{a:'0',c:'100',b:'101',d:'111',f:'1100',e:'1101'},
        msg:'Optimal Prefix Codes: a=0 (1b), c=100 (3b), b=101 (3b), d=111 (3b), f=1100 (4b), e=1101 (4b). Weighted total cost = 224 bits vs 300 bits fixed (25.3% savings)!'
      }
    ];
  },(svg,s,status)=>{
    text(svg,40,30,'Huffman Algorithm: Min-Priority Queue Merging');
    if(s.dist===1||s.dist===2){
      node(svg,'rect',{x:40,y:60,width:820,height:160,rx:8,fill:'#f8fafc',stroke:'#94a3b8'});
      node(svg,'text',{x:60,y:100,fill:'#172033','font-size':15,'font-weight':'bold'},`Distribution Profile: ${s.dist===1?'Uniform 25%':'Fibonacci'}`);
      node(svg,'text',{x:60,y:140,fill:'#2563eb','font-size':13},s.msg);
      status.textContent=s.msg;
      return;
    }
    node(svg,'rect',{x:40,y:55,width:820,height:50,rx:6,fill:'#f1f5f9',stroke:'#64748b'});
    node(svg,'text',{x:60,y:85,fill:'#172033','font-size':13,'font-weight':'bold'},`Heap Priority Queue: [ ${s.queue} ]`);

    if(s.step>=1&&s.merged){
      node(svg,'rect',{x:40,y:115,width:820,height:40,rx:6,fill:'#fed7aa',stroke:'#ea580c'});
      node(svg,'text',{x:60,y:140,fill:'#ea580c','font-size':13,'font-weight':'bold'},`Active Merge: ${s.merged}`);
    }

    if(s.step===6){
      node(svg,'rect',{x:40,y:165,width:820,height:120,rx:8,fill:'#bbf7d0',stroke:'#16a34a','stroke-width':2});
      node(svg,'text',{x:60,y:195,fill:'#16a34a','font-size':14,'font-weight':'bold'},'Prefix Code Assignment & Cost Calculation:');
      node(svg,'text',{x:60,y:225,fill:'#172033','font-size':12},'• a:45 × 1 bit (0) = 45 bits  |  c:12 × 3 bits (100) = 36 bits  |  b:13 × 3 bits (101) = 39 bits');
      node(svg,'text',{x:60,y:248,fill:'#172033','font-size':12},'• d:16 × 3 bits (111) = 48 bits  |  f:5 × 4 bits (1100) = 20 bits  |  e:9 × 4 bits (1101) = 36 bits');
      node(svg,'text',{x:60,y:272,fill:'#16a34a','font-size':13,'font-weight':'bold'},'Total Cost = 45 + 36 + 39 + 48 + 20 + 36 = 224 bits (vs 300 bits fixed 3-bit code).');
    } else {
      node(svg,'rect',{x:40,y:165,width:820,height:120,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
      node(svg,'text',{x:60,y:200,fill:'#172033','font-weight':'bold','font-size':13},`Tree Construction Progress (Merge ${s.step} of 5):`);
      node(svg,'text',{x:60,y:230,fill:'#475569','font-size':12},'At each step, popping the two smallest weights guarantees that rare symbols sink deepest.');
      node(svg,'text',{x:60,y:255,fill:'#475569','font-size':12},'Because every merge adds its sum to the code lengths of its descendants, greedy choice is optimal.');
    }
    status.textContent=s.msg;
  });

  // BACKTRACKING 1: Subsets II Duplicate Pruning
  const btSubsets=make('The subset tree for sorted input 1, 2, 2.','Prune duplicate branches in Subsets II ([1, 2, 2])','<label>Pruning <select data-mode><option>Pruned: skip if i > start && nums[i] == nums[i-1] (6 subsets)</option><option>Unpruned: duplicate branches entered (8 subsets)</option></select></label>');
  if(btSubsets)player(btSubsets,()=>{
    const mode=btSubsets.querySelector('select').selectedIndex;
    if(mode===0){
      return [
        {path:[],rem:[1,2,2],start:0,ans:'[]',msg:'Root: Record empty subset []. Next, loop i from start=0 to 2.'},
        {path:[1],rem:[2,2],start:1,ans:'[1]',msg:'Level 1: Choose i=0 (val 1). Record subset [1]. Recurse with start=1.'},
        {path:[1,2],rem:[2],start:2,ans:'[1, 2]',msg:'Level 2: Choose i=1 (val 2). Record subset [1, 2]. Recurse with start=2.'},
        {path:[1,2,2],rem:[],start:3,ans:'[1, 2, 2]',msg:'Level 3: Choose i=2 (val 2). Allowed because i == start (repeat deeper is new set). Record [1, 2, 2]. Recurse start=3 (done). Backtrack.'},
        {path:[1],pruned:true,i:2,msg:'Back at [1]: evaluate i=2 (val 2). i > start (2 > 1) and nums[2] == nums[1]! PRUNED! Sibling to left already branched on 2. Skip!'},
        {path:[2],rem:[2],start:2,ans:'[2]',msg:'Level 1: Choose i=1 (val 2). Record subset [2]. Recurse with start=2.'},
        {path:[2,2],rem:[],start:3,ans:'[2, 2]',msg:'Level 2: Choose i=2 (val 2). Allowed because i == start. Record [2, 2]. Recurse start=3 (done). Backtrack.'},
        {path:[],pruned:true,i:2,msg:'Back at root []: evaluate i=2 (val 2). i > start (2 > 0) and nums[2] == nums[1]! PRUNED! Sibling to left already branched on 2. Skip!'},
        {path:[],finished:true,count:6,msg:'Finished! Exactly 6 unique subsets: [], [1], [1, 2], [1, 2, 2], [2], [2, 2]. Pruning avoided all duplicate branches.'}
      ];
    } else {
      return [
        {path:[],ans:'[]',msg:'Unpruned search: without the i > start check, duplicate branches are entered.'},
        {path:[1],ans:'[1]',msg:'Branch 1: [1]'},
        {path:[1,2],ans:'[1, 2]',msg:'Branch 1 -> 2: [1, 2]'},
        {path:[1,2,2],ans:'[1, 2, 2]',msg:'Branch 1 -> 2 -> 2: [1, 2, 2]'},
        {path:[1,2],dup:true,ans:'[1, 2] (DUPLICATE)',msg:'DUPLICATE: [1] branching on second 2 creates duplicate [1, 2]!'},
        {path:[2],ans:'[2]',msg:'Branch 2: [2]'},
        {path:[2,2],ans:'[2, 2]',msg:'Branch 2 -> 2: [2, 2]'},
        {path:[2],dup:true,ans:'[2] (DUPLICATE)',msg:'DUPLICATE: root [] branching on second 2 creates duplicate [2]!'},
        {finished:true,count:8,msg:'Finished unpruned traversal: 8 subsets generated, containing 2 duplicates!'}
      ];
    }
  },(svg,s,status)=>{
    text(svg,40,30,`Subsets II on [1, 2, 2] — ${s.finished?'Search Complete':'Active Path: ['+(s.path||[]).join(', ')+']'}`);
    node(svg,'rect',{x:380,y:55,width:140,height:45,rx:6,fill:s.path?.length===0?'#fed7aa':'#bfdbfe',stroke:'#2563eb'});
    node(svg,'text',{x:450,y:82,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':14},'[ ] (root)');

    node(svg,'line',{x1:420,y1:100,x2:200,y2:135,stroke:'#94a3b8','stroke-width':2});
    node(svg,'line',{x1:450,y1:100,x2:450,y2:135,stroke:'#94a3b8','stroke-width':2});
    node(svg,'line',{x1:480,y1:100,x2:700,y2:135,stroke:'#ef4444','stroke-width':2,'stroke-dasharray':'4,4'});

    node(svg,'rect',{x:130,y:135,width:140,height:45,rx:6,fill:s.path?.[0]===1?'#fed7aa':'#e2e8f0',stroke:'#475569'});
    node(svg,'text',{x:200,y:162,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'[1]');

    node(svg,'rect',{x:380,y:135,width:140,height:45,rx:6,fill:s.path?.[0]===2&&s.path?.length===1?'#fed7aa':'#e2e8f0',stroke:'#475569'});
    node(svg,'text',{x:450,y:162,'text-anchor':'middle',fill:'#172033','font-weight':'bold'},'[2] (i=1)');

    node(svg,'rect',{x:630,y:135,width:140,height:45,rx:6,fill:s.dup?'#fecaca':'#fee2e2',stroke:'#dc2626','stroke-dasharray':'4,4'});
    node(svg,'text',{x:700,y:162,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold','font-size':12},s.dup?'[2] (DUP)':'Skip i=2 (Val 2)');

    node(svg,'rect',{x:40,y:220,width:820,height:100,rx:8,fill:s.dup?'#fef2f2':s.pruned?'#fff7ed':'#f0fdf4',stroke:s.dup?'#ef4444':s.pruned?'#ea580c':'#16a34a'});
    node(svg,'text',{x:60,y:250,fill:'#172033','font-weight':'bold','font-size':14},s.pruned?'Pruning Rule Fired: Sibling Duplicate':s.dup?'Unpruned Duplicate Detected!':s.finished?`Total Subsets Found: ${s.count}`:`Current Subset Recorded: ${s.ans}`);
    node(svg,'text',{x:60,y:280,fill:'#334155','font-size':13},s.msg);

    status.textContent=s.msg;
  });

  // BACKTRACKING 2: Combination Sum Sorted Loop Break
  const btComboSum=make('The combination sum search tree for candidates 2, 3, 6, 7 and target 7.','Trace Combination Sum search tree with sorted loop break','<label>Candidates & Target <select data-mode><option>Candidates [2, 3, 6, 7], target 7 (sorted break kills dead branches)</option><option>Target 8 with [2, 3, 5] (solutions: [2,2,2,2], [2,3,3], [3,5])</option></select></label>');
  if(btComboSum)player(btComboSum,()=>{
    const mode=btComboSum.querySelector('select').selectedIndex;
    if(mode===0){
      return [
        {path:[],rem:7,msg:'Root: candidates [2, 3, 6, 7], target 7. Sorted order allows breaking early.'},
        {path:[2],rem:5,msg:'Pick 2: remaining = 7 - 2 = 5. Recurse start=0 (reuse allowed).'},
        {path:[2,2],rem:3,msg:'Pick 2: remaining = 5 - 2 = 3. Recurse start=0.'},
        {path:[2,2,2],rem:1,msg:'Pick 2: remaining = 3 - 2 = 1. Recurse start=0.'},
        {path:[2,2,2],pruned:true,val:2,rem:1,msg:'Try candidate 2: 2 > remaining (1)! BREAK loop! Candidates [2, 3, 6, 7] are sorted, so all later siblings are also > 1. Backtrack.'},
        {path:[2,2,3],rem:0,sol:true,msg:'From [2, 2], pick 3: remaining = 3 - 3 = 0. SOLUTION FOUND: [2, 2, 3]! Next candidate 6 > 0 -> BREAK. Backtrack.'},
        {path:[2,3],rem:2,msg:'From [2], pick 3: remaining = 5 - 3 = 2. Recurse start=1 (cannot pick 2 again to prevent duplicate permutations).'},
        {path:[2,3],pruned:true,val:3,rem:2,msg:'Try candidate 3: 3 > remaining (2)! BREAK loop! Candidates [3, 6, 7] skipped. Backtrack.'},
        {path:[3],rem:4,msg:'From root, pick 3: remaining = 7 - 3 = 4. Recurse start=1.'},
        {path:[3,3],rem:1,msg:'Pick 3: remaining = 4 - 3 = 1. Try 3: 3 > 1 -> BREAK! Candidates [3, 6, 7] skipped. Backtrack.'},
        {path:[6],rem:1,msg:'From root, pick 6: remaining = 7 - 6 = 1. Try 6: 6 > 1 -> BREAK! Backtrack.'},
        {path:[7],rem:0,sol:true,msg:'From root, pick 7: remaining = 7 - 7 = 0. SOLUTION FOUND: [7]!'},
        {finished:true,sols:['[2, 2, 3]','[7]'],msg:'Finished! 2 answers: [2, 2, 3] and [7]. Only 10 nodes explored; sorted loop breaks pruned 7 whole branches!'}
      ];
    } else {
      return [
        {path:[],rem:8,msg:'Target 8 with sorted candidates [2, 3, 5].'},
        {path:[2,2,2,2],rem:0,sol:true,msg:'Path [2, 2, 2, 2]: remaining 0. SOLUTION 1: [2, 2, 2, 2]!'},
        {path:[2,3,3],rem:0,sol:true,msg:'Path [2, 3, 3]: remaining 0. SOLUTION 2: [2, 3, 3]!'},
        {path:[3,5],rem:0,sol:true,msg:'Path [3, 5]: remaining 0. SOLUTION 3: [3, 5]!'},
        {finished:true,sols:['[2, 2, 2, 2]','[2, 3, 3]','[3, 5]'],msg:'Finished! 3 valid combinations found.'}
      ];
    }
  },(svg,s,status)=>{
    text(svg,40,30,`Combination Sum — ${s.finished?'Search Completed':'Path: ['+(s.path||[]).join(', ')+'] (Rem: '+s.rem+')'}`);
    node(svg,'rect',{x:40,y:55,width:820,height:60,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:60,y:90,fill:'#172033','font-size':15,'font-weight':'bold'},`Current Node Path: [ ${(s.path||[]).join(' → ')||'empty root'} ]`);
    node(svg,'text',{x:650,y:90,fill:s.rem===0?'#16a34a':'#ea580c','font-size':15,'font-weight':'bold'},`Remaining: ${s.rem}`);

    const cands=[2,3,6,7];
    cands.forEach((c,idx)=>{
      const x=60+idx*200;
      const isExceeded=s.rem!==undefined&&c>s.rem;
      const isChosen=s.path&&s.path[s.path.length-1]===c;
      node(svg,'rect',{
        x,y:135,width:170,height:65,rx:6,
        fill:isChosen?'#bbf7d0':isExceeded?'#fee2e2':'#eff6ff',
        stroke:isChosen?'#16a34a':isExceeded?'#ef4444':'#3b82f6',
        'stroke-width':isChosen?2.5:1,
        'stroke-dasharray':isExceeded?'4,4':'none'
      });
      node(svg,'text',{x:x+85,y:165,'text-anchor':'middle',fill:'#172033','font-size':16,'font-weight':'bold'},`Candidate: ${c}`);
      node(svg,'text',{x:x+85,y:188,'text-anchor':'middle',fill:isExceeded?'#dc2626':'#2563eb','font-size':11},isExceeded?`${c} > ${s.rem} (BREAK)`:`${s.rem} - ${c} = ${s.rem-c}`);
    });

    node(svg,'rect',{x:40,y:220,width:820,height:95,rx:8,fill:s.sol?'#f0fdf4':s.pruned?'#fff7ed':'#f8fafc',stroke:s.sol?'#16a34a':s.pruned?'#ea580c':'#94a3b8'});
    node(svg,'text',{x:60,y:250,fill:s.sol?'#15803d':'#172033','font-weight':'bold','font-size':14},s.sol?'Target Reached! Solution Added':s.pruned?'Pruning Invariant Fired: Break Loop':'Backtracking State:');
    node(svg,'text',{x:60,y:280,fill:'#334155','font-size':13},s.msg);

    status.textContent=s.msg;
  });

  // BACKTRACKING 3: N-Queens Constraint Propagation
  const btNQueens=make('Three 4 by 4 grids label every square with its column, its r minus c value and its r plus c value.','Explore N-Queens O(1) constraint propagation (cols, r − c, r + c)','<label>Scenario <select data-scene><option>Queen at (0, 1): attacks col 1, diag r-c = -1, anti-diag r+c = 1</option><option>Solution 1: Queens at [1, 3, 0, 2] (Zero conflicts)</option><option>Solution 2: Queens at [2, 0, 3, 1] (Zero conflicts)</option><option>Conflict case: Queens at (0, 1) and (1, 2) on same diagonal r-c = -1</option></select></label>');
  if(btNQueens)player(btNQueens,()=>{
    const scene=btNQueens.querySelector('select').selectedIndex;
    if(scene===0){
      return [{
        queens:[[0,1]],
        claimedCol:1,
        claimedDiag1:-1,
        claimedDiag2:1,
        msg:'Queen at row 0, column 1 claims column 1, main diagonal r - c = -1, and anti-diagonal r + c = 1. Any future queen on these lines is attacked in O(1).'
      }];
    }
    if(scene===1){
      return [{
        queens:[[0,1],[1,3],[2,0],[3,2]],
        solved:true,
        msg:'Valid Solution 1: Queens at columns [1, 3, 0, 2]. All 4 columns, 4 main diagonals, and 4 anti-diagonals are pairwise distinct. Zero attacks!'
      }];
    }
    if(scene===2){
      return [{
        queens:[[0,2],[1,0],[2,3],[3,1]],
        solved:true,
        msg:'Valid Solution 2: Queens at columns [2, 0, 3, 1]. The mirror reflection of Solution 1. Zero conflicts.'
      }];
    }
    return [{
      queens:[[0,1],[1,2]],
      conflict:true,
      msg:'Conflict! Queen at (0, 1) has r - c = -1; candidate at (1, 2) also has r - c = 1 - 2 = -1! Diagonal collision detected in O(1). Candidate rejected.'
    }];
  },(svg,s,status)=>{
    const panels=[
      {name:'Columns (c)',calc:(r,c)=>c,match:(r,c)=>s.claimedCol===c},
      {name:'Main Diag (r − c)',calc:(r,c)=>r-c,match:(r,c)=>s.claimedDiag1===r-c},
      {name:'Anti-Diag (r + c)',calc:(r,c)=>r+c,match:(r,c)=>s.claimedDiag2===r+c},
      {name:s.solved?'Valid Solution':s.conflict?'Collision Check':'Board View',calc:(r,c)=>'',isBoard:true}
    ];

    panels.forEach((p,pIdx)=>{
      const pX=30+pIdx*210;
      node(svg,'text',{x:pX+75,y:45,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':13},p.name);
      for(let r=0;r<4;r++){
        for(let c=0;c<4;c++){
          const x=pX+c*38;
          const y=60+r*38;
          const val=p.calc(r,c);
          const hasQueen=s.queens.some(([qr,qc])=>qr===r&&qc===c);
          const isAttacked=p.match&&p.match(r,c);
          let fill='#f8fafc',stroke='#94a3b8';
          if(p.isBoard){
            if(hasQueen){
              fill=s.conflict?'#fee2e2':'#bbf7d0';
              stroke=s.conflict?'#ef4444':'#16a34a';
            } else if(s.claimedCol!==undefined&&(c===s.claimedCol||r-c===s.claimedDiag1||r+c===s.claimedDiag2)){
              fill='#fee2e2';stroke='#fca5a5';
            }
          } else if(isAttacked){
            fill='#fed7aa';stroke='#ea580c';
          }
          node(svg,'rect',{x,y,width:36,height:36,rx:4,fill,stroke});
          if(p.isBoard&&hasQueen){
            node(svg,'text',{x:x+18,y:y+24,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},'♕');
          } else if(!p.isBoard){
            node(svg,'text',{x:x+18,y:y+23,'text-anchor':'middle',fill:'#475569','font-size':12},val);
          }
        }
      }
    });

    node(svg,'rect',{x:30,y:230,width:840,height:85,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:50,y:260,fill:'#172033','font-weight':'bold','font-size':14},'N-Queens Invariant:');
    node(svg,'text',{x:50,y:290,fill:'#334155','font-size':13},s.msg);

    status.textContent=s.msg;
  });

  // BACKTRACKING 4: Binary Bit Mechanics (Lowest Set Bit)
  const btLowbit=make('Eight-bit rows for x equals 88, x minus 1, x and x minus 1, minus x, and x and minus x.','Inspect binary bit mechanics: Brian Kernighan vs Isolated Lowbit','<label>Input value x <select data-val><option>x = 88 (01011000: lowest set bit = bit 3)</option><option>x = 12 (00001100: lowest set bit = bit 2)</option><option>x = 64 (01000000: power of 2, lowest bit = bit 6)</option><option>x = 127 (01111111: odd number, lowest bit = bit 0)</option></select></label>');
  if(btLowbit)player(btLowbit,()=>{
    const sel=btLowbit.querySelector('select').selectedIndex;
    const x=sel===0?88:sel===1?12:sel===2?64:127;
    const toB=v=>(v&0xff).toString(2).padStart(8,'0').split('');
    const lowbit=x&(-x);
    const lowbitIdx=Math.log2(lowbit);
    const kernighan=x&(x-1);

    return [{
      x,
      rows:[
        {label:'x',val:x,bits:toB(x),desc:`Original integer x = ${x}`},
        {label:'x − 1',val:x-1,bits:toB(x-1),desc:`Subtract 1: flips lowest set bit (bit ${lowbitIdx}) to 0 and all trailing zeros to 1`},
        {label:'x & (x − 1)',val:kernighan,bits:toB(kernighan),desc:`Brian Kernighan: clears lowest set bit! x becomes ${kernighan}. Powers fast popcount`},
        {label:'−x (two\'s comp)',val:-x&0xff,bits:toB(-x),desc:`Negative −x (~x + 1): inverts all bits above bit ${lowbitIdx}, preserves lowest bit`},
        {label:'x & (−x)',val:lowbit,bits:toB(lowbit),desc:`Isolated lowbit: ${lowbit} (2^${lowbitIdx}). Powers Fenwick tree (BIT) point updates`}
      ],
      lowbitIdx,
      msg:`For x = ${x}, lowest set bit is bit ${lowbitIdx} (weight ${lowbit}). x & (x - 1) clears it (${kernighan}); x & (-x) isolates it (${lowbit}).`
    }];
  },(svg,s,status)=>{
    text(svg,40,30,`Binary Lowbit Mechanics for x = ${s.x}`);
    for(let b=7;b>=0;b--){
      const x=240+(7-b)*44;
      const isLow=b===s.lowbitIdx;
      node(svg,'text',{x:x+20,y:55,'text-anchor':'middle',fill:isLow?'#ea580c':'#64748b','font-weight':isLow?'bold':'normal','font-size':12},`b${b}`);
    }

    s.rows.forEach((r,idx)=>{
      const y=68+idx*46;
      node(svg,'text',{x:40,y:y+25,fill:'#172033','font-weight':'bold','font-size':13},r.label);
      r.bits.forEach((bit,bIdx)=>{
        const x=240+bIdx*44;
        const bitNum=7-bIdx;
        const isLow=bitNum===s.lowbitIdx;
        const isFlipped=(idx===1||idx===3)&&bitNum<=s.lowbitIdx;
        let fill='#f8fafc',stroke='#94a3b8';
        if(isLow&&bit==='1'){fill='#fed7aa';stroke='#ea580c';}
        else if(isFlipped){fill='#fee2e2';stroke='#fca5a5';}
        else if(idx===4&&isLow){fill='#bbf7d0';stroke='#16a34a';}
        node(svg,'rect',{x,y,width:40,height:36,rx:4,fill,stroke});
        node(svg,'text',{x:x+20,y:y+23,'text-anchor':'middle',fill:'#172033','font-weight':bit==='1'?'bold':'normal','font-size':14},bit);
      });
      node(svg,'text',{x:610,y:y+23,fill:'#475569','font-size':12},`= ${r.val}  (${r.desc})`);
    });

    node(svg,'rect',{x:40,y:300,width:820,height:40,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:55,y:325,fill:'#172033','font-size':12},s.msg);

    status.textContent=s.msg;
  });

  // BACKTRACKING 5: Shuffle Fairness (Naive vs Fisher-Yates)
  const btShuffle=make('Bar charts of the probability of each ordering of A, B, C.','Analyze shuffle fairness: Naive (27 paths, biased) vs Fisher–Yates (6 paths, uniform)','<label>Experiment <select data-mode><option>Theoretical distribution: Naive (5/27 vs 4/27) vs Fisher-Yates (1/6)</option><option>Simulate 1,200 runs: empirical convergence</option></select></label>');
  if(btShuffle)player(btShuffle,()=>{
    const mode=btShuffle.querySelector('select').selectedIndex;
    const perms=['ABC','ACB','BAC','BCA','CAB','CBA'];
    if(mode===0){
      return [{
        mode:0,perms,
        naiveTheory:[4/27,5/27,5/27,5/27,4/27,4/27],
        fyTheory:[1/6,1/6,1/6,1/6,1/6,1/6],
        msg:'Mathematical proof: for n=3, naive swap chooses j in [0..2] three times = 3^3 = 27 execution paths. 27 does not divide evenly by 3! = 6 (27 % 6 = 3). ACB, BAC, BCA get 5/27 (18.5%), while others get 4/27 (14.8%). Biased! Fisher-Yates has 3 * 2 * 1 = 6 paths = exactly 1/6 each.'
      }];
    }
    const naiveCounts=[0,0,0,0,0,0];
    const fyCounts=[0,0,0,0,0,0];
    const trials=1200;
    for(let t=0;t<trials;t++){
      const a=['A','B','C'];
      for(let i=0;i<3;i++){
        const j=Math.floor(Math.random()*3);
        const tmp=a[i];a[i]=a[j];a[j]=tmp;
      }
      naiveCounts[perms.indexOf(a.join(''))]++;
      const b=['A','B','C'];
      for(let i=2;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        const tmp=b[i];b[i]=b[j];b[j]=tmp;
      }
      fyCounts[perms.indexOf(b.join(''))]++;
    }
    return [{
      mode:1,perms,trials,naiveCounts,fyCounts,
      msg:`Monte Carlo simulation (${trials} runs): Naive shuffle clusters near 5/27 (~${(5/27*100).toFixed(1)}%) for ACB, BAC, BCA. Fisher-Yates hovers uniformly around fair share 1/6 (16.7%).`
    }];
  },(svg,s,status)=>{
    text(svg,40,30,'Probability Distribution for Permutations of [A, B, C]');
    node(svg,'text',{x:220,y:65,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold','font-size':13},'Naive Shuffle: 3³ = 27 paths (Biased)');
    node(svg,'line',{x1:50,y1:230,x2:400,y2:230,stroke:'#64748b','stroke-width':1.5});
    node(svg,'line',{x1:50,y1:130,x2:400,y2:130,stroke:'#ea580c','stroke-dasharray':3});
    node(svg,'text',{x:410,y:134,fill:'#ea580c','font-size':11},'1/6 fair');

    s.perms.forEach((p,idx)=>{
      const x=60+idx*56;
      const prob=s.mode===0?s.naiveTheory[idx]:s.naiveCounts[idx]/s.trials;
      const h=prob*600;
      const isHigh=s.mode===0?s.naiveTheory[idx]>1/6:prob>1/6;
      node(svg,'rect',{x,y:230-h,width:44,height:h,rx:4,fill:isHigh?'#fed7aa':'#e2e8f0',stroke:isHigh?'#ea580c':'#94a3b8'});
      node(svg,'text',{x:x+22,y:248,'text-anchor':'middle',fill:'#172033','font-size':11,'font-weight':'bold'},p);
      node(svg,'text',{x:x+22,y:265,'text-anchor':'middle',fill:'#64748b','font-size':10},s.mode===0?(isHigh?'5/27':'4/27'):`${(prob*100).toFixed(1)}%`);
    });

    node(svg,'text',{x:670,y:65,'text-anchor':'middle',fill:'#16a34a','font-weight':'bold','font-size':13},'Fisher–Yates: 3! = 6 paths (Uniformly Fair)');
    node(svg,'line',{x1:500,y1:230,x2:850,y2:230,stroke:'#64748b','stroke-width':1.5});
    node(svg,'line',{x1:500,y1:130,x2:850,y2:130,stroke:'#16a34a','stroke-dasharray':3});
    node(svg,'text',{x:860,y:134,fill:'#16a34a','font-size':11},'1/6 fair');

    s.perms.forEach((p,idx)=>{
      const x=510+idx*56;
      const prob=s.mode===0?s.fyTheory[idx]:s.fyCounts[idx]/s.trials;
      const h=prob*600;
      node(svg,'rect',{x,y:230-h,width:44,height:h,rx:4,fill:'#bbf7d0',stroke:'#16a34a'});
      node(svg,'text',{x:x+22,y:248,'text-anchor':'middle',fill:'#172033','font-size':11,'font-weight':'bold'},p);
      node(svg,'text',{x:x+22,y:265,'text-anchor':'middle',fill:'#64748b','font-size':10},s.mode===0?'1/6':`${(prob*100).toFixed(1)}%`);
    });

    node(svg,'rect',{x:40,y:285,width:820,height:50,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:55,y:315,fill:'#172033','font-size':12},s.msg);

    status.textContent=s.msg;
  });

  // STRINGS 1: Anagram Window
  const strAnagrams=make('Sliding a window of length 3 over cbaebabacd','Anagram Window: O(1) Sliding Update with diff and off Counter','<label>Scenario <select data-scene><option>cbaebabacd, p = abc (Matches at 0, 6)</option><option>abab, p = ab (Matches at 0, 1, 2 — Overlap)</option><option>aaacb, p = abc (Match at 2)</option><option>abc, p = abcd (p longer than s)</option></select></label>');
  if(strAnagrams)player(strAnagrams,()=>{
    const mode=strAnagrams.querySelector('select').selectedIndex;
    const pairs=[
      {s:'cbaebabacd',p:'abc'},
      {s:'abab',p:'ab'},
      {s:'aaacb',p:'abc'},
      {s:'abc',p:'abcd'}
    ];
    const {s,p}=pairs[mode];
    const m=p.length,n=s.length;
    if(m>n){
      return [{
        s,p,m,n,right:-1,diff:new Array(26).fill(0),off:0,matches:[],isMatch:false,
        msg:`Pattern length m = ${m} > text length n = ${n}. An anagram window cannot fit. Return [] immediately in O(1).`
      }];
    }
    const diff=new Array(26).fill(0);
    let off=0;
    function bump(ch,delta){
      const i=ch.charCodeAt(0)-97;
      if(diff[i]===0)off++;
      diff[i]+=delta;
      if(diff[i]===0)off--;
    }
    for(let ch of p)bump(ch,-1);
    const states=[];
    const matches=[];
    states.push({
      s,p,m,n,right:-1,chIn:null,chOut:null,diff:[...diff],off,matches:[],isMatch:false,
      msg:`Initialize diff array: pattern "${p}" decrements counts for ${[...p].join(', ')}. off = ${off} (number of unbalanced letter counts). Next, slide right pointer from 0 to ${n-1}.`
    });

    for(let right=0;right<n;right++){
      const chIn=s[right];
      bump(chIn,1);
      let chOut=null;
      if(right>=m){
        chOut=s[right-m];
        bump(chOut,-1);
      }
      const isMatch=(right>=m-1&&off===0);
      if(isMatch)matches.push(right-m+1);
      let stepMsg=`Right = ${right} (in: '${chIn}'`;
      if(chOut)stepMsg+=`, out: '${chOut}'`;
      stepMsg+=`). off = ${off}. `;
      if(isMatch)stepMsg+=`MATCH AT START INDEX ${right-m+1}! Window "${s.slice(right-m+1,right+1)}" is an anagram of "${p}".`;
      else if(right>=m-1)stepMsg+=`Window "${s.slice(right-m+1,right+1)}" is unbalanced (${off} letters differ from pattern).`;
      else stepMsg+=`Filling initial window [0..${right}] (${right+1}/${m} chars).`;

      states.push({
        s,p,m,n,right,chIn,chOut,diff:[...diff],off,matches:[...matches],isMatch,msg:stepMsg
      });
    }

    states.push({
      s,p,m,n,right:n,chIn:null,chOut:null,diff:[...diff],off,matches:[...matches],isMatch:false,
      msg:`Scan complete: Checked all ${n} positions in O(n) time and O(1) space. Found ${matches.length} matches at indices [${matches.join(', ')}]. Never recounted full window!`
    });
    return states;
  },(svg,s,status)=>{
    text(svg,30,28,`Anagram Window: s = "${s.s}", p = "${s.p}" (m = ${s.m})`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'Invariant: off = count of non-zero entries in diff. Window is an anagram exactly when off == 0.');

    const startX=40,cellW=48,cellH=42;
    for(let i=0;i<s.n;i++){
      const x=startX+i*(cellW+6);
      const inWindow=(s.right>=0&&s.right<s.n&&i>=(s.right-s.m+1)&&i<=s.right);
      const isPast=(s.right>=0&&(i<s.right-s.m+1||s.right>=s.n));
      const fill=inWindow?(s.isMatch?'#bbf7d0':'#fed7aa'):(isPast?'#f1f5f9':'#e2e8f0');
      const stroke=inWindow?(s.isMatch?'#16a34a':'#ea580c'):(isPast?'#cbd5e1':'#94a3b8');
      const textFill=isPast?'#94a3b8':'#172033';

      node(svg,'text',{x:x+cellW/2,y:72,'text-anchor':'middle',fill:'#64748b','font-size':11},i);
      node(svg,'rect',{x,y:78,width:cellW,height:cellH,rx:6,fill,stroke,'stroke-width':inWindow?2.5:1});
      node(svg,'text',{x:x+cellW/2,y:105,'text-anchor':'middle',fill:textFill,'font-weight':'bold','font-size':16},s.s[i]);
    }

    // Invariant card on right
    node(svg,'rect',{x:620,y:60,width:250,height:95,rx:8,fill:s.off===0&&s.right>=s.m-1?'#dcfce7':'#f8fafc',stroke:s.off===0&&s.right>=s.m-1?'#16a34a':'#cbd5e1','stroke-width':2});
    node(svg,'text',{x:745,y:85,'text-anchor':'middle',fill:s.off===0&&s.right>=s.m-1?'#16a34a':'#ea580c','font-weight':'bold','font-size':16},`off counter = ${s.off}`);
    node(svg,'text',{x:745,y:110,'text-anchor':'middle',fill:'#172033','font-size':13},s.off===0&&s.right>=s.m-1?'✓ ALL COUNTS BALANCED':'Unbalanced letter counts');
    node(svg,'text',{x:745,y:135,'text-anchor':'middle',fill:'#475569','font-size':12},`Matches found: [${s.matches.join(', ')}]`);

    // In/Out transitions
    if(s.chIn!==null||s.chOut!==null){
      node(svg,'rect',{x:40,y:140,width:560,height:45,rx:6,fill:'#f1f5f9',stroke:'#cbd5e1'});
      if(s.chIn)node(svg,'text',{x:55,y:167,fill:'#16a34a','font-size':13,'font-weight':'bold'},`Entering on right: +1 for '${s.chIn}'`);
      if(s.chOut)node(svg,'text',{x:320,y:167,fill:'#dc2626','font-size':13,'font-weight':'bold'},`Leaving on left: -1 for '${s.chOut}'`);
    }

    // Letter diff breakdown
    text(svg,40,210,'Non-zero Letter Discrepancies (diff[c] = window[c] - pattern[c]):');
    const nonZeros=[];
    for(let i=0;i<26;i++){
      if(s.diff[i]!==0)nonZeros.push({ch:String.fromCharCode(97+i),val:s.diff[i]});
    }
    if(nonZeros.length===0){
      node(svg,'rect',{x:40,y:220,width:560,height:40,rx:6,fill:'#bbf7d0',stroke:'#16a34a'});
      node(svg,'text',{x:55,y:245,fill:'#166534','font-weight':'bold','font-size':13},'All 26 character counts exactly equal the pattern! diff = [0, 0, ..., 0]');
    } else {
      nonZeros.forEach((item,idx)=>{
        const bx=40+idx*120;
        node(svg,'rect',{x:bx,y:220,width:110,height:40,rx:5,fill:item.val>0?'#fed7aa':'#fecaca',stroke:item.val>0?'#ea580c':'#dc2626'});
        node(svg,'text',{x:bx+55,y:245,'text-anchor':'middle',fill:'#172033','font-size':12,'font-weight':'bold'},`'${item.ch}': ${item.val>0?'+'+item.val:item.val} ${item.val>0?'(extra)':'(lacks)'}`);
      });
    }

    // Status explanation
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Cost: exactly 2 letter bumps per slide. O(1) time per window regardless of alphabet size.');

    status.textContent=s.msg;
  });

  // STRINGS 2: Palindromes Expand Around 2n - 1 Centres
  const strPalindromes=make('Expanding around a centre','Palindromes: Expand Around 2n − 1 Centres (O(n²) Time, O(1) Space)','<label>String <select data-str><option>racecar (Odd length 7, center at e)</option><option>cabbad (Even length 4 abba, center between b and b)</option><option>babad (Ties: bab vs aba)</option><option>aaa (All 6 substrings are palindromes)</option></select></label><label>Filter <select data-filter><option>All 2n − 1 Centers</option><option>Odd Centers Only (on letters)</option><option>Even Centers Only (gaps between letters)</option></select></label>');
  if(strPalindromes)player(strPalindromes,()=>{
    const mode=strPalindromes.querySelectorAll('select')[0].selectedIndex;
    const filter=strPalindromes.querySelectorAll('select')[1].selectedIndex;
    const strList=['racecar','cabbad','babad','aaa'];
    const s=strList[mode];
    const n=s.length;
    const centers=[];
    for(let c=0;c<n;c++){
      if(filter!==2)centers.push({lo:c,hi:c,type:'odd',desc:`letter '${s[c]}' at index ${c}`});
      if(c<n-1&&filter!==1)centers.push({lo:c,hi:c+1,type:'even',desc:`gap between s[${c}]='${s[c]}' and s[${c+1}]='${s[c+1]}'`});
    }
    const states=[];
    const allPals=[];
    let longest="";

    states.push({
      s,n,center:null,centerNum:0,totalCenters:centers.length,lo:-1,hi:-1,palsFound:[],longest:"",matched:false,
      msg:`String "${s}" (length ${n}) has ${centers.length} centers in this view (n odd letter centers + n-1 even gap centers). Expand outward on both sides while s[lo] == s[hi].`
    });

    for(let ci=0;ci<centers.length;ci++){
      const ctr=centers[ci];
      let lo=ctr.lo,hi=ctr.hi;
      while(lo>=0&&hi<n&&s[lo]===s[hi]){
        const sub=s.slice(lo,hi+1);
        allPals.push(sub);
        if(sub.length>longest.length)longest=sub;
        states.push({
          s,n,center:ctr,centerNum:ci+1,totalCenters:centers.length,lo,hi,palsFound:[...allPals],longest,matched:true,
          msg:`Center ${ci+1}/${centers.length} (${ctr.type}: ${ctr.desc}): Match s[${lo}]=='${s[lo]}' == s[${hi}]=='${s[hi]}'. Palindrome found: "${sub}" (len ${sub.length}).`
        });
        lo--;
        hi++;
      }
      let stopReason=(lo<0||hi>=n)?'Hit string boundary.':`Mismatch: s[${lo}]='${s[lo]}' != s[${hi}]='${s[hi]}'.`;
      states.push({
        s,n,center:ctr,centerNum:ci+1,totalCenters:centers.length,lo,hi,palsFound:[...allPals],longest,matched:false,
        msg:`Center ${ci+1}/${centers.length} (${ctr.type}: ${ctr.desc}): ${stopReason} Expansion terminates for this center.`
      });
    }

    states.push({
      s,n,center:null,centerNum:centers.length,totalCenters:centers.length,lo:-1,hi:-1,palsFound:[...allPals],longest,matched:false,
      msg:`Scan complete: Checked all ${centers.length} centers in O(n²) time with O(1) extra space! Total palindromes: ${allPals.length}. Longest: "${longest}" (len ${longest.length}).`
    });
    return states;
  },(svg,s,status)=>{
    text(svg,30,28,`Palindromes: Expand Around Centers on "${s.s}"`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'2n − 1 possible centers: n on letters (odd length), n − 1 between letters (even length). Beats O(n²) DP table in space!');

    const startX=50,cellW=55,cellH=48;
    for(let i=0;i<s.n;i++){
      const x=startX+i*(cellW+12);
      const isLo=(i===s.lo),isHi=(i===s.hi);
      const isInside=(s.lo>=0&&s.hi>=0&&i>=s.lo&&i<=s.hi&&s.matched);
      const fill=isInside?'#bbf7d0':((isLo||isHi)?'#fed7aa':'#f8fafc');
      const stroke=isInside?'#16a34a':((isLo||isHi)?'#ea580c':'#94a3b8');

      node(svg,'text',{x:x+cellW/2,y:72,'text-anchor':'middle',fill:'#64748b','font-size':11},i);
      node(svg,'rect',{x,y:78,width:cellW,height:cellH,rx:6,fill,stroke,'stroke-width':isInside?2.5:1});
      node(svg,'text',{x:x+cellW/2,y:108,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':18},s.s[i]);
    }

    // Draw active center marker
    if(s.center){
      if(s.center.type==='odd'){
        const cx=startX+s.center.lo*(cellW+12)+cellW/2;
        node(svg,'polygon',{points:`${cx},65 ${cx-7,50} ${cx+7,50}`,fill:'#ea580c'});
        node(svg,'text',{x:cx,y:45,'text-anchor':'middle',fill:'#ea580c','font-weight':'bold','font-size':11},'Center');
      } else {
        const cx=startX+s.center.lo*(cellW+12)+cellW+6;
        node(svg,'line',{x1:cx,y1:70,x2:cx,y2:135,stroke:'#ea580c','stroke-width':3,'stroke-dasharray':'4,3'});
        node(svg,'text',{x:cx,y:60,'text-anchor':'middle',fill:'#ea580c','font-weight':'bold','font-size':11},'Even Center');
      }
    }

    // Caliper arcs / pointers
    if(s.lo>=0&&s.hi>=0&&s.lo<s.n&&s.hi<s.n){
      const x1=startX+s.lo*(cellW+12)+cellW/2;
      const x2=startX+s.hi*(cellW+12)+cellW/2;
      const arcY=150+(s.hi-s.lo)*10;
      node(svg,'path',{d:`M ${x1} 132 C ${x1} ${arcY} ${x2} ${arcY} ${x2} 132`,fill:'none',stroke:s.matched?'#16a34a':'#dc2626','stroke-width':2.5,'stroke-dasharray':s.matched?'none':'4,3'});
      node(svg,'text',{x:(x1+x2)/2,y:arcY+15,'text-anchor':'middle',fill:s.matched?'#166534':'#dc2626','font-size':12,'font-weight':'bold'},s.matched?`"${s.s.slice(s.lo,s.hi+1)}" (len ${s.hi-s.lo+1})`:`${s.s[s.lo]} ≠ ${s.s[s.hi]}`);
    }

    // Summary stats
    node(svg,'rect',{x:540,y:70,width:330,height:120,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:555,y:95,fill:'#172033','font-weight':'bold','font-size':13},`Center ${s.centerNum}/${s.totalCenters}: ${s.center?s.center.desc:'None'}`);
    node(svg,'text',{x:555,y:125,fill:'#16a34a','font-weight':'bold','font-size':14},`Palindromic Substrings (LC 647): ${s.palsFound.length}`);
    node(svg,'text',{x:555,y:155,fill:'#2563eb','font-weight':'bold','font-size':14},`Longest Palindrome (LC 5): "${s.longest}" (${s.longest.length})`);
    node(svg,'text',{x:555,y:178,fill:'#64748b','font-size':11},'Space complexity: O(1) pointers lo, hi.');

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Tries every center: each expansion costs ≤ n/2 comparisons, guaranteeing O(n²) time total.');

    status.textContent=s.msg;
  });

  // STRINGS 3: KMP Prefix Function & Search
  const strKmp=make('The prefix function of ababaca is 0 0 1 2 3 0 1','KMP Prefix Function (π Array) & Non-Backtracking Search','<label>Scenario <select data-mode><option>Build π for ababaca</option><option>Search ababaca in abababaca</option><option>Search aaab in aaaaab (Fuel gauge vs Naive)</option><option>Repeated Substring abcabcabc (period = n - π[n-1])</option></select></label>');
  if(strKmp)player(strKmp,()=>{
    const mode=strKmp.querySelector('select').selectedIndex;
    function computePi(p){
      const pi=new Array(p.length).fill(0);
      let k=0;
      for(let i=1;i<p.length;i++){
        while(k>0&&p[i]!==p[k])k=pi[k-1];
        if(p[i]===p[k])k++;
        pi[i]=k;
      }
      return pi;
    }

    if(mode===0){
      // Build pi for ababaca
      const p='ababaca';
      const pi=new Array(p.length).fill(0);
      const states=[];
      states.push({
        mode:0,p,i:0,k:0,pi:[...pi],
        msg:`Build π table for "${p}". π[i] = length of the longest proper prefix of p[0..i] that is also a suffix. By definition π[0] = 0.`
      });
      let k=0;
      for(let i=1;i<p.length;i++){
        while(k>0&&p[i]!==p[k]){
          const oldK=k;
          k=pi[k-1];
          states.push({
            mode:0,p,i,k,pi:[...pi],fallback:true,
            msg:`i = ${i} ('${p[i]}'): Mismatch with p[${oldK}] ('${p[oldK]}'). Fallback to shorter border k = π[${oldK-1}] = ${k}.`
          });
        }
        if(p[i]===p[k])k++;
        pi[i]=k;
        states.push({
          mode:0,p,i,k,pi:[...pi],matched:true,
          msg:`i = ${i} ('${p[i]}'): p[${i}] matches p[${k-1}]. Border length k = ${k}. Set π[${i}] = ${k}. (Prefix "${p.slice(0,k)}" == Suffix "${p.slice(i-k+1,i+1)}").`
        });
      }
      states.push({
        mode:0,p,i:p.length,k,pi:[...pi],done:true,
        msg:`Prefix function π = [${pi.join(', ')}]. Built in O(m) amortized time: k increments at most m-1 times, so while loop runs at most m-1 times total.`
      });
      return states;
    } else {
      const scenarios=[
        null,
        {text:'abababaca',pat:'ababaca'},
        {text:'aaaaab',pat:'aaab'},
        {text:'abcabcabc',pat:'abc'}
      ];
      const {text,pat}=scenarios[mode];
      const pi=computePi(pat);
      const states=[];
      let k=0,kmpComps=0;
      const matches=[];

      states.push({
        mode,text,pat,pi,i:-1,k:0,kmpComps:0,matches:[],
        msg:`Search pattern "${pat}" (len ${pat.length}) in text "${text}" (len ${text.length}). KMP text pointer i NEVER retreats!`
      });

      for(let i=0;i<text.length;i++){
        kmpComps++;
        while(k>0&&text[i]!==pat[k]){
          const oldK=k;
          k=pi[k-1];
          states.push({
            mode,text,pat,pi,i,k,kmpComps,matches:[...matches],mismatch:true,
            msg:`Mismatch: text[${i}] = '${text[i]}' != pat[${oldK}] = '${pat[oldK]}'. KMP keeps border of length π[${oldK-1}] = ${k} ("${pat.slice(0,k)}"). Pointer i stays at ${i}!`
          });
        }
        if(text[i]===pat[k])k++;
        if(k===pat.length){
          matches.push(i-k+1);
          states.push({
            mode,text,pat,pi,i,k,kmpComps,matches:[...matches],matchFound:true,
            msg:`MATCH FOUND AT INDEX ${i-k+1}! Shift pattern by keeping longest border π[${k-1}] = ${pi[k-1]}.`
          });
          k=pi[k-1];
        } else {
          states.push({
            mode,text,pat,pi,i,k,kmpComps,matches:[...matches],advance:true,
            msg:`Compare text[${i}] ('${text[i]}') == pat[${k-1}] ('${pat[k-1]}'): Match! Matched prefix of length ${k} ("${pat.slice(0,k)}").`
          });
        }
      }

      let extraMsg=mode===3?` Repeated Substring Theorem: period = len - π[len-1] = 9 - 6 = 3 ('abc'). 9 % 3 == 0, so repeated 3 times!`:'';
      states.push({
        mode,text,pat,pi,i:text.length,k,kmpComps,matches:[...matches],done:true,
        msg:`Search finished! Found ${matches.length} matches at indices [${matches.join(', ')}]. Total KMP text comparisons: ${kmpComps}.${extraMsg}`
      });
      return states;
    }
  },(svg,s,status)=>{
    if(s.mode===0){
      text(svg,30,28,`KMP: Build Prefix Function π for "${s.p}"`);
      node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'π[i] = length of the longest proper prefix of p[0..i] that is also a suffix of it.');

      const startX=50,cellW=50,cellH=42;
      // Index labels
      for(let i=0;i<s.p.length;i++){
        const x=startX+i*(cellW+8);
        node(svg,'text',{x:x+cellW/2,y:72,'text-anchor':'middle',fill:'#64748b','font-size':11},i);
        // Pattern row
        const isI=(i===s.i);
        node(svg,'rect',{x,y:78,width:cellW,height:cellH,rx:6,fill:isI?'#fed7aa':'#f8fafc',stroke:isI?'#ea580c':'#94a3b8','stroke-width':isI?2.5:1});
        node(svg,'text',{x:x+cellW/2,y:105,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},s.p[i]);

        // Pi row
        const fillPi=i<=s.i?(s.pi[i]>0?'#bbf7d0':'#e2e8f0'):'#f1f5f9';
        const strokePi=i<=s.i?(s.pi[i]>0?'#16a34a':'#94a3b8'):'#cbd5e1';
        node(svg,'rect',{x,y:135,width:cellW,height:cellH,rx:6,fill:fillPi,stroke:strokePi});
        node(svg,'text',{x:x+cellW/2,y:162,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},i<=s.i?s.pi[i]:'·');
      }
      text(svg,startX+s.p.length*(cellW+8)+20,105,'pattern p');
      text(svg,startX+s.p.length*(cellW+8)+20,162,'π[i]');

      // Visual border explanation
      if(s.k>0&&s.i<s.p.length){
        node(svg,'rect',{x:50,y:195,width:500,height:65,rx:8,fill:'#eff6ff',stroke:'#3b82f6'});
        node(svg,'text',{x:65,y:220,fill:'#1e40af','font-weight':'bold','font-size':13},`Longest border for "${s.p.slice(0,s.i+1)}": "${s.p.slice(0,s.k)}" (length ${s.k})`);
        node(svg,'text',{x:65,y:245,fill:'#2563eb','font-size':12},`Prefix p[0..${s.k-1}] == Suffix p[${s.i-s.k+1}..${s.i}]`);
      }

      // Card on right
      node(svg,'rect',{x:580,y:78,width:290,height:180,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
      node(svg,'text',{x:595,y:105,fill:'#172033','font-weight':'bold','font-size':13},'Why KMP Preprocessing is O(m):');
      node(svg,'text',{x:595,y:130,fill:'#475569','font-size':12},'• k increases by at most 1 per letter p[i]');
      node(svg,'text',{x:595,y:155,fill:'#475569','font-size':12},'• Each fallback k = π[k-1] strictly decreases k');
      node(svg,'text',{x:595,y:180,fill:'#475569','font-size':12},'• k never drops below 0');
      node(svg,'text',{x:595,y:205,fill:'#16a34a','font-weight':'bold','font-size':12},'→ Total fallbacks ≤ Total increments ≤ m');
      node(svg,'text',{x:595,y:230,fill:'#64748b','font-size':11},'Amortized fuel-gauge proof (like monotonic stack)');

    } else {
      // Search mode
      text(svg,30,28,`KMP Search: text = "${s.text}", pattern = "${s.pat}"`);
      node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'Text pointer i ONLY moves forward. On mismatch, pattern shifts right by retaining longest border π[k-1].');

      const startX=50,cellW=45,cellH=40;
      // Text row
      text(svg,15,102,'text');
      for(let i=0;i<s.text.length;i++){
        const x=startX+i*(cellW+6);
        const isI=(i===s.i);
        const inMatchedPrefix=(s.i>=0&&i>=(s.i-s.k+1)&&i<=s.i&&!s.mismatch);
        const fill=isI?(s.mismatch?'#fecaca':'#fed7aa'):(inMatchedPrefix?'#bbf7d0':'#f8fafc');
        const stroke=isI?(s.mismatch?'#dc2626':'#ea580c'):(inMatchedPrefix?'#16a34a':'#94a3b8');

        node(svg,'text',{x:x+cellW/2,y:72,'text-anchor':'middle',fill:'#64748b','font-size':11},i);
        node(svg,'rect',{x,y:78,width:cellW,height:cellH,rx:6,fill,stroke,'stroke-width':isI?2.5:1});
        node(svg,'text',{x:x+cellW/2,y:105,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},s.text[i]);
      }

      // Pattern row aligned at offset (i - k + 1)
      const offset=Math.max(0,s.i-s.k+(s.mismatch?0:1));
      text(svg,15,162,'pat');
      for(let j=0;j<s.pat.length;j++){
        const targetTextIdx=offset+j;
        const x=startX+targetTextIdx*(cellW+6);
        const isMatched=(j<s.k);
        const isMismatchPoint=(s.mismatch&&j===s.k);
        const fill=isMismatchPoint?'#fecaca':(isMatched?'#bbf7d0':'#e2e8f0');
        const stroke=isMismatchPoint?'#dc2626':(isMatched?'#16a34a':'#94a3b8');

        node(svg,'rect',{x,y:135,width:cellW,height:cellH,rx:6,fill,stroke,'stroke-width':(isMatched||isMismatchPoint)?2:1});
        node(svg,'text',{x:x+cellW/2,y:162,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},s.pat[j]);
      }

      // Metrics & info box
      node(svg,'rect',{x:50,y:195,width:800,height:65,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
      node(svg,'text',{x:65,y:220,fill:'#172033','font-weight':'bold','font-size':13},`KMP Comparisons so far: ${s.kmpComps} · Matches found: [${s.matches.join(', ')}]`);
      node(svg,'text',{x:65,y:245,fill:'#2563eb','font-size':12},`π Table for "${s.pat}": [${s.pi.join(', ')}] · Retained prefix length k = ${s.k}`);
    }

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Knuth-Morris-Pratt: Total matching time is O(n + m), examining each text character a bounded number of times.');

    status.textContent=s.msg;
  });

  // STRINGS 4: Recursive Descent Parser
  const strParser=make('Parse tree for 2 + 3 * (4 - 1)','Recursive Descent Parser: Grammar Dictates Precedence & Tree Structure','<label>Expression <select data-expr><option>2 + 3 * (4 - 1)</option><option>2 - 3 - 4</option><option>2 + 3 * 4</option><option>-(2 + 3) * 2</option><option>7 / -2</option></select></label>');
  if(strParser)player(strParser,()=>{
    const mode=strParser.querySelector('select').selectedIndex;
    const exprList=[
      '2 + 3 * (4 - 1)',
      '2 - 3 - 4',
      '2 + 3 * 4',
      '-(2 + 3) * 2',
      '7 / -2'
    ];
    const src=exprList[mode];

    function tokenize(s){
      const re=/\s*(?:(\d+)|([+\-*/()]))/g;
      const toks=[];
      let m;
      while((m=re.exec(s))!==null){
        if(m[1])toks.push(m[1]);
        else if(m[2])toks.push(m[2]);
      }
      return toks;
    }

    const toks=tokenize(src);
    let pos=0;
    const states=[];
    const stack=[];
    let nodeIdGen=1;
    const nodes=[];

    function peek(){return pos<toks.length?toks[pos]:null;}
    function take(){const t=peek();pos++;return t;}

    function record(action,val=null){
      states.push({
        src,toks,pos,stack:[...stack],nodes:JSON.parse(JSON.stringify(nodes)),val,
        msg:`${stack.join(' → ')}: ${action}`
      });
    }

    function parseExpr(){
      stack.push('expr()');
      record('Enter expr(). Lowest precedence (+, -). Evaluating first term()...');
      let left=parseTerm();
      while(peek()==='+'||peek()==='-'){
        const op=take();
        record(`Saw operator '${op}'. Evaluating next term()...`);
        const right=parseTerm();
        const val=op==='+'?left.val+right.val:left.val-right.val;
        const opNode={id:nodeIdGen++,op,left,right,val};
        nodes.push(opNode);
        left=opNode;
        record(`expr() reduced: ${left.val} ${op} ${right.val} = ${val}`);
      }
      stack.pop();
      record(`Exit expr() with value ${left.val}`);
      return left;
    }

    function parseTerm(){
      stack.push('term()');
      record('Enter term(). Higher precedence (*, /). Evaluating first factor()...');
      let left=parseFactor();
      while(peek()==='*'||peek()==='/'){
        const op=take();
        record(`Saw operator '${op}'. Evaluating next factor()...`);
        const right=parseFactor();
        let val;
        if(op==='*')val=left.val*right.val;
        else {
          const q=Math.floor(Math.abs(left.val)/Math.abs(right.val));
          val=(left.val>=0)===(right.val>=0)?q:-q;
        }
        const opNode={id:nodeIdGen++,op,left,right,val};
        nodes.push(opNode);
        left=opNode;
        record(`term() reduced: ${left.val} ${op} ${right.val} = ${val}`);
      }
      stack.pop();
      record(`Exit term() with value ${left.val}`);
      return left;
    }

    function parseFactor(){
      stack.push('factor()');
      const t=peek();
      let res;
      if(t==='('){
        take();
        record("Saw '('. Recurse back to expr(). Parentheses reset precedence to root level!");
        res=parseExpr();
        take();
        record(`Consumed matching ')'. Subexpression value is ${res.val}.`);
      } else if(t==='-'){
        take();
        record("Saw unary '-'. Recurse on factor()...");
        const inner=parseFactor();
        res={id:nodeIdGen++,op:'~',left:inner,right:null,val:-inner.val};
        nodes.push(res);
        record(`Unary minus: -(${inner.val}) = ${res.val}`);
      } else {
        const n=parseInt(take(),10);
        res={id:nodeIdGen++,op:'num',val:n,left:null,right:null};
        nodes.push(res);
        record(`Leaf atom: integer ${n}`);
      }
      stack.pop();
      return res;
    }

    record(`Start parsing expression "${src}" with token stream [${toks.join(', ')}]`);
    const rootNode=parseExpr();

    let naiveVal='N/A';
    if(mode===0)naiveVal='15 (computed (2+3)*3)';
    else if(mode===1)naiveVal='3 (if right-assoc)';
    else if(mode===2)naiveVal='20 (computed (2+3)*4)';
    else if(mode===3)naiveVal='-10';
    else if(mode===4)naiveVal='-4 (if floor div)';

    states.push({
      src,toks,pos,stack:[],nodes:JSON.parse(JSON.stringify(nodes)),val:rootNode.val,naiveVal,
      msg:`Parsing complete! Root operator evaluated to ${rootNode.val}. Naive left-to-right gave: ${naiveVal}.`
    });

    return states;
  },(svg,s,status)=>{
    text(svg,30,28,`Recursive Descent Parser on "${s.src}"`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'Grammar: expr := term ((\'+\'|\'-\') term)* | term := factor ((\'*\'|\'/\') factor)* | factor := NUM | \'(\' expr \')\' | \'-\' factor');

    // Token Stream Bar
    text(svg,30,80,'Tokens:');
    const startX=90,cellW=42,cellH=32;
    s.toks.forEach((tok,idx)=>{
      const x=startX+idx*(cellW+8);
      const isCur=(idx===s.pos);
      const isPast=(idx<s.pos);
      const fill=isCur?'#fed7aa':(isPast?'#f1f5f9':'#e2e8f0');
      const stroke=isCur?'#ea580c':(isPast?'#cbd5e1':'#94a3b8');

      node(svg,'rect',{x,y:62,width:cellW,height:cellH,rx:5,fill,stroke,'stroke-width':isCur?2.5:1});
      node(svg,'text',{x:x+cellW/2,y:83,'text-anchor':'middle',fill:isPast?'#94a3b8':'#172033','font-weight':'bold','font-size':14},tok);
      if(isCur){
        node(svg,'polygon',{points:`${x+cellW/2},105 ${x+cellW/2-5,115} ${x+cellW/2+5,115}`,fill:'#ea580c'});
        node(svg,'text',{x:x+cellW/2,y:127,'text-anchor':'middle',fill:'#ea580c','font-size':10,'font-weight':'bold'},'peek()');
      }
    });

    // Call Stack Pane (Left side)
    node(svg,'rect',{x:30,y:135,width:240,height:130,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:158,fill:'#172033','font-weight':'bold','font-size':13},'Call Stack (Top → Active):');
    if(s.stack.length===0){
      node(svg,'text',{x:45,y:190,fill:'#64748b','font-size':12},'(empty: parser complete)');
    } else {
      s.stack.forEach((frame,idx)=>{
        const fy=180+idx*22;
        node(svg,'text',{x:45,y:fy,fill:idx===s.stack.length-1?'#ea580c':'#334155','font-weight':idx===s.stack.length-1?'bold':'normal','font-size':12},`Level ${idx}: ${frame}`);
      });
    }

    // AST / Parse Tree Pane (Right side)
    node(svg,'rect',{x:290,y:105,width:580,height:160,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:305,y:128,fill:'#172033','font-weight':'bold','font-size':13},'Grammar-Generated Parse Tree & Reductions:');

    // Layout nodes
    const nodeCoords={
      // generic mapping for classic 2 + 3 * (4 - 1)
      '+':{x:550,y:160},
      '2':{x:430,y:220},
      '*':{x:680,y:190},
      '3':{x:620,y:245},
      '-':{x:750,y:235},
      '4':{x:710,y:255},
      '1':{x:800,y:255}
    };

    s.nodes.forEach((nd,idx)=>{
      const nx=320+(idx%5)*110;
      const ny=165+Math.floor(idx/5)*45;
      node(svg,'circle',{cx:nx,cy:ny,r:18,fill:'#bbf7d0',stroke:'#16a34a','stroke-width':1.5});
      node(svg,'text',{x:nx,y:ny+5,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':13},nd.op==='num'?nd.val:nd.op);
      node(svg,'text',{x:nx,y:ny+22,'text-anchor':'middle',fill:'#166534','font-size':9},`=${nd.val}`);
    });

    // Comparison callout
    if(s.val!==null){
      node(svg,'text',{x:305,y:255,fill:'#16a34a','font-weight':'bold','font-size':13},`Grammar Value: ${s.val}`);
      if(s.naiveVal)node(svg,'text',{x:520,y:255,fill:'#dc2626','font-size':12},`Naive Left-to-Right: ${s.naiveVal}`);
    }

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'The grammar is the algorithm: each function consumes its tighter sub-expressions before forming outer operators.');

    status.textContent=s.msg;
  });

  // RANGES 1: Decision Tree Matrix
  const rangesDecision=make('Decision tree for range queries','Choose the Right Range Structure: Algebraic Prerequisites & Complexities','<label>Scenario <select data-scenario><option>Range Sum with Point Updates (Fenwick / BIT)</option><option>Range Minimum on Static Array (Sparse Table)</option><option>Range Addition with Range Sum Queries (Lazy Segment Tree)</option><option>General Associative Op with Point Updates (Segment Tree)</option><option>Sliding Window GCD (Two-Stack Queue)</option><option>Static Invertible Sum / XOR (Prefix Sums)</option><option>Offline Range Distinct Elements (Mo’s Algorithm)</option></select></label>');
  if(rangesDecision)player(rangesDecision,()=>{
    const mode=rangesDecision.querySelector('select').selectedIndex;
    const scenarios=[
      {
        name:'Range Sum with Point Updates',
        dynamic:true,updateType:'point',op:'sum',assoc:true,invert:true,idemp:false,
        choice:'Fenwick Tree (Binary Indexed Tree)',
        space:'O(n) inline array',build:'O(n)',query:'O(log n)',update:'O(log n)',
        msg:'Values change? Yes → Point update with invertible sum → Fenwick tree is optimal (O(log n) update/query, 1× overhead in memory).'
      },
      {
        name:'Range Minimum on Static Array',
        dynamic:false,updateType:'none',op:'min',assoc:true,invert:false,idemp:true,
        choice:'Sparse Table',
        space:'O(n log n)',build:'O(n log n)',query:'O(1) with 2 overlapping blocks',update:'N/A (static only)',
        msg:'Values change? No → min is idempotent (x ∘ x = x) → Sparse Table answers any range in O(1) using two overlapping power-of-two blocks.'
      },
      {
        name:'Range Addition with Range Sum Queries',
        dynamic:true,updateType:'range',op:'sum',assoc:true,invert:true,idemp:false,
        choice:'Segment Tree with Lazy Propagation',
        space:'4n tree nodes + lazy array',build:'O(n)',query:'O(log n)',update:'O(log n)',
        msg:'Values change? Yes → Range updates (add v to [l..r]) → Lazy Segment Tree defers child updates with lazy tags, keeping both update and query at O(log n).'
      },
      {
        name:'General Associative Op with Point Updates',
        dynamic:true,updateType:'point',op:'any associative (gcd, min, matrix mult)',assoc:true,invert:false,idemp:false,
        choice:'Segment Tree (Iterative / Recursive)',
        space:'2n or 4n',build:'O(n)',query:'O(log n)',update:'O(log n)',
        msg:'Values change? Yes → Non-invertible op (like gcd or matrix mult) with point updates → Segment Tree combines results along tree paths in O(log n).'
      },
      {
        name:'Sliding Window GCD',
        dynamic:false,updateType:'push/pop window',op:'gcd',assoc:true,invert:false,idemp:true,
        choice:'Two-Stack Queue (AggQueue)',
        space:'O(window size)',build:'O(1)',query:'O(1) amortised',update:'O(1) amortised',
        msg:'Window only slides forward? Yes → Monoid op without inverse (gcd) → Two-stack queue supports O(1) amortised window aggregates without undo.'
      },
      {
        name:'Static Invertible Sum / XOR',
        dynamic:false,updateType:'none',op:'sum / xor',assoc:true,invert:true,idemp:false,
        choice:'Prefix Sums / Prefix XOR Array',
        space:'O(n)',build:'O(n)',query:'O(1)',update:'N/A (O(n) per update)',
        msg:'Values change? No → Invertible operation (range sum = P[r+1] - P[l]) → Prefix sums array gives O(1) queries with minimal O(n) memory.'
      },
      {
        name:'Offline Range Distinct Elements',
        dynamic:false,updateType:'offline batch',op:'distinct count',assoc:false,invert:false,idemp:false,
        choice:'Mo’s Algorithm (Square Root Decomposition) or Sweep-Line + BIT',
        space:'O(n + q)',build:'O((n + q) log q)',query:'O((n + q)√n) total',update:'N/A',
        msg:'Queries known offline and op is neither invertible nor idempotent (distinct count) → Mo’s algorithm sorts queries by Hilbert / √n blocks for O((n+q)√n) total time.'
      }
    ];

    const cur=scenarios[mode];
    return [
      {step:0,sc:cur,msg:`Step 1: Inspect operation "${cur.op}". Associative: ${cur.assoc}, Invertible: ${cur.invert}, Idempotent: ${cur.idemp}.`},
      {step:1,sc:cur,msg:`Step 2: Do values change between queries? ${cur.dynamic?'YES (Dynamic updates)':'NO (Static array or offline queries)'}.`},
      {step:2,sc:cur,msg:`Step 3: Update granularity: ${cur.updateType}. Rules out inappropriate static or point-only structures.`},
      {step:3,sc:cur,msg:`Result: Reach for ${cur.choice}! Preprocessing: ${cur.build}, Query: ${cur.query}, Space: ${cur.space}. ${cur.msg}`}
    ];
  },(svg,s,status)=>{
    text(svg,30,28,`Range Query Decision Matrix: ${s.sc.name}`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'The four algebraic properties decide everything: Associativity, Invertibility, Idempotence, Commutativity.');

    // Step indicators
    const steps=['1. Algebraic Properties','2. Mutability (Static vs Dynamic)','3. Update Granularity','4. Optimal Structure'];
    steps.forEach((name,idx)=>{
      const sx=30+idx*215;
      const isCur=(idx===s.step);
      const isPast=(idx<s.step);
      node(svg,'rect',{x:sx,y:60,width:205,height:32,rx:6,fill:isCur?'#fed7aa':(isPast?'#bbf7d0':'#f1f5f9'),stroke:isCur?'#ea580c':(isPast?'#16a34a':'#cbd5e1'),'stroke-width':isCur?2:1});
      node(svg,'text',{x:sx+102,y:81,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':11},name);
    });

    // Main comparison grid
    node(svg,'rect',{x:30,y:105,width:840,height:155,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});

    // Left column: Problem traits
    node(svg,'text',{x:50,y:130,fill:'#1e293b','font-weight':'bold','font-size':13},'Problem Constraints & Properties:');
    node(svg,'text',{x:50,y:155,fill:'#475569','font-size':12},`• Mutability: ${s.sc.dynamic?'Dynamic (Updates arrive between queries)':'Static array'}`);
    node(svg,'text',{x:50,y:178,fill:'#475569','font-size':12},`• Update Type: ${s.sc.updateType}`);
    node(svg,'text',{x:50,y:201,fill:'#475569','font-size':12},`• Operation: ${s.sc.op}`);
    node(svg,'text',{x:50,y:224,fill:s.sc.idemp?'#16a34a':'#475569','font-size':12},`• Idempotent (x ∘ x = x): ${s.sc.idemp ? 'YES (allows overlapping blocks)' : 'NO'}`);
    node(svg,'text',{x:50,y:247,fill:s.sc.invert?'#2563eb':'#475569','font-size':12},`• Invertible (a ∘ a⁻¹ = e): ${s.sc.invert ? 'YES (allows prefix difference)' : 'NO'}`);

    // Right column: Recommended structure card
    node(svg,'rect',{x:460,y:115,width:395,height:135,rx:8,fill:s.step===3?'#dcfce7':'#f1f5f9',stroke:s.step===3?'#16a34a':'#94a3b8','stroke-width':s.step===3?2:1});
    node(svg,'text',{x:480,y:140,fill:s.step===3?'#166534':'#334155','font-weight':'bold','font-size':14},s.step===3?`✓ Selected: ${s.sc.choice}`:'Recommended Structure:');
    node(svg,'text',{x:480,y:168,fill:'#172033','font-size':13},`Query Complexity: ${s.sc.query}`);
    node(svg,'text',{x:480,y:193,fill:'#172033','font-size':13},`Update Complexity: ${s.sc.update}`);
    node(svg,'text',{x:480,y:218,fill:'#475569','font-size':12},`Space Overhead: ${s.sc.space} · Build: ${s.sc.build}`);

    // Status explanation
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Rule of thumb: Invertible → Prefix sums / BIT; Idempotent → Sparse table; General Monoid with updates → Segment tree.');

    status.textContent=s.msg;
  });

  // RANGES 2: Sparse Table Overlap vs Idempotence
  const rangesSparse=make('Array 5, 2, 8, 6, 3, 7, 9, 4, 1, 6 with the query range indices 1 to 7 highlighted','Sparse Table: Idempotent Overlap (min, gcd) vs Non-Idempotent Sum Trap','<label>Operation <select data-op><option>Minimum (min: x ∘ x = x — Idempotent)</option><option>Sum (sum: x + x = 2x — NOT Idempotent)</option><option>GCD (gcd: x ∘ x = x — Idempotent)</option></select></label><label>Query Range <select data-range><option>a[1..7] (len 7, k = 2: two blocks of 4)</option><option>a[2..6] (len 5, k = 2: two blocks of 4)</option><option>a[3..6] (len 4, k = 2: exact power of 2)</option><option>a[0..9] (len 10, k = 3: two blocks of 8)</option></select></label>');
  if(rangesSparse)player(rangesSparse,()=>{
    const opMode=rangesSparse.querySelectorAll('select')[0].selectedIndex;
    const rangeMode=rangesSparse.querySelectorAll('select')[1].selectedIndex;
    const a=[5,2,8,6,3,7,9,4,1,6];
    const ranges=[
      [1,7],
      [2,6],
      [3,6],
      [0,9]
    ];
    const [l,r]=ranges[rangeMode];
    const len=r-l+1;
    const k=Math.floor(Math.log2(len));
    const blockLen=1<<k;

    function gcd(x,y){while(y){const t=y;y=x%y;x=t;}return x;}

    let opFn,opName,isIdemp;
    if(opMode===0){opFn=Math.min;opName='min';isIdemp=true;}
    else if(opMode===1){opFn=(x,y)=>x+y;opName='sum';isIdemp=false;}
    else {opFn=gcd;opName='gcd';isIdemp=true;}

    // True answer
    const slice=a.slice(l,r+1);
    const trueAns=slice.reduce((acc,val)=>opFn(acc,val));

    // Two blocks
    const b1_slice=a.slice(l,l+blockLen);
    const b2_slice=a.slice(r-blockLen+1,r+1);
    const b1_val=b1_slice.reduce((acc,val)=>opFn(acc,val));
    const b2_val=b2_slice.reduce((acc,val)=>opFn(acc,val));
    const combinedVal=opFn(b1_val,b2_val);

    const overlapL=r-blockLen+1;
    const overlapR=l+blockLen-1;
    const hasOverlap=(overlapL<=overlapR);
    const overlapSlice=hasOverlap?a.slice(overlapL,overlapR+1):[];

    return [
      {
        a,l,r,len,k,blockLen,b1_val,b2_val,combinedVal,trueAns,opName,isIdemp,overlapL,overlapR,hasOverlap,overlapSlice,
        step:0,msg:`Query range a[${l}..${r}] (length ${len}). Largest power of two that fits is 2^${k} = ${blockLen} (k = ⌊log₂ ${len}⌋ = ${k}).`
      },
      {
        a,l,r,len,k,blockLen,b1_val,b2_val,combinedVal,trueAns,opName,isIdemp,overlapL,overlapR,hasOverlap,overlapSlice,
        step:1,msg:`Cover range with two precomputed length-${blockLen} blocks: Block 1 at a[${l}..${l+blockLen-1}] (${opName} = ${b1_val}) and Block 2 at a[${r-blockLen+1}..${r}] (${opName} = ${b2_val}).`
      },
      {
        a,l,r,len,k,blockLen,b1_val,b2_val,combinedVal,trueAns,opName,isIdemp,overlapL,overlapR,hasOverlap,overlapSlice,
        step:2,msg:hasOverlap?`Blocks overlap at indices [${overlapL}..${overlapR}] (values [${overlapSlice.join(', ')}]).`:'Blocks meet edge-to-edge with no overlap (exact power of 2).'
      },
      {
        a,l,r,len,k,blockLen,b1_val,b2_val,combinedVal,trueAns,opName,isIdemp,overlapL,overlapR,hasOverlap,overlapSlice,
        step:3,msg:isIdemp?
          `Result: ${opName}(${b1_val}, ${b2_val}) = ${combinedVal}. CORRECT! Double-counting the overlap is harmless because ${opName} is idempotent (${opName}(x, x) = x).`:
          `Result: ${b1_val} + ${b2_val} = ${combinedVal}. WRONG! True sum is ${trueAns}. Corrupted by ${combinedVal-trueAns} because overlap elements [${overlapSlice.join(', ')}] were counted twice!`
      }
    ];
  },(svg,s,status)=>{
    text(svg,30,28,`Sparse Table Overlap: ${s.opName.toUpperCase()} on a[${s.l}..${s.r}]`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},`Length = ${s.len}, k = ⌊log₂ ${s.len}⌋ = ${s.k} → Two blocks of size 2^${s.k} = ${s.blockLen}`);

    // Draw array
    const startX=40,cellW=48,cellH=42;
    for(let i=0;i<s.a.length;i++){
      const x=startX+i*(cellW+6);
      const inRange=(i>=s.l&&i<=s.r);
      const inOverlap=(s.hasOverlap&&i>=s.overlapL&&i<=s.overlapR);
      const fill=inOverlap?'#fecaca':(inRange?'#fed7aa':'#f8fafc');
      const stroke=inOverlap?'#dc2626':(inRange?'#ea580c':'#cbd5e1');

      node(svg,'text',{x:x+cellW/2,y:72,'text-anchor':'middle',fill:'#64748b','font-size':11},i);
      node(svg,'rect',{x,y:78,width:cellW,height:cellH,rx:6,fill,stroke,'stroke-width':inOverlap?2.5:(inRange?2:1)});
      node(svg,'text',{x:x+cellW/2,y:105,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':16},s.a[i]);
    }

    // Draw Block 1 bar
    const b1_x1=startX+s.l*(cellW+6);
    const b1_w=s.blockLen*(cellW+6)-6;
    node(svg,'rect',{x:b1_x1,y:135,width:b1_w,height:28,rx:5,fill:'#bfdbfe',stroke:'#2563eb'});
    node(svg,'text',{x:b1_x1+b1_w/2,y:154,'text-anchor':'middle',fill:'#1e40af','font-weight':'bold','font-size':12},`Block 1: a[${s.l}..${s.l+s.blockLen-1}] → ${s.opName} = ${s.b1_val}`);

    // Draw Block 2 bar
    const b2_x1=startX+(s.r-s.blockLen+1)*(cellW+6);
    const b2_w=s.blockLen*(cellW+6)-6;
    node(svg,'rect',{x:b2_x1,y:170,width:b2_w,height:28,rx:5,fill:'#dcfce7',stroke:'#16a34a'});
    node(svg,'text',{x:b2_x1+b2_w/2,y:189,'text-anchor':'middle',fill:'#166534','font-weight':'bold','font-size':12},`Block 2: a[${s.r-s.blockLen+1}..${s.r}] → ${s.opName} = ${s.b2_val}`);

    // Overlap highlight
    if(s.hasOverlap){
      const ov_x1=startX+s.overlapL*(cellW+6);
      const ov_w=(s.overlapR-s.overlapL+1)*(cellW+6)-6;
      node(svg,'rect',{x:ov_x1,y:205,width:ov_w,height:22,rx:4,fill:'#fee2e2',stroke:'#ef4444','stroke-dasharray':'3,3'});
      node(svg,'text',{x:ov_x1+ov_w/2,y:220,'text-anchor':'middle',fill:'#b91c1c','font-weight':'bold','font-size':11},`Overlap: ${s.overlapR-s.overlapL+1} element(s)`);
    }

    // Calculation Result Box (right side / bottom)
    node(svg,'rect',{x:580,y:70,width:290,height:130,rx:8,fill:s.isIdemp?'#dcfce7':'#fef2f2',stroke:s.isIdemp?'#16a34a':'#dc2626','stroke-width':2});
    node(svg,'text',{x:595,y:95,fill:s.isIdemp?'#166534':'#991b1b','font-weight':'bold','font-size':14},s.isIdemp?'✓ IDEMPOTENT OPERATION':'⚠ NON-IDEMPOTENT OPERATION');
    node(svg,'text',{x:595,y:120,fill:'#172033','font-size':13},`Combined blocks: ${s.combinedVal}`);
    node(svg,'text',{x:595,y:145,fill:'#172033','font-size':13},`True range ${s.opName}: ${s.trueAns}`);
    node(svg,'text',{x:595,y:175,fill:s.isIdemp?'#16a34a':'#dc2626','font-weight':'bold','font-size':13},s.isIdemp?'Matches! Overlap safe.':`Difference: +${s.combinedVal-s.trueAns} (CORRUPTED)`);

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Idempotence rule: min, max, gcd satisfy x ∘ x = x. Non-idempotent sums need disjoint blocks (O(log n)) or prefix sums (O(1)).');

    status.textContent=s.msg;
  });

  // RANGES 3: Lazy Segment Tree
  const rangesLazySegTree=make('Segment tree over 1, 2, 3, 4, 5, 6, 7, 8 after adding 5 to indices 2 through 7','Lazy Segment Tree: Range Updates with O(log n) Pushdown Tags','<label>Action <select data-action><option>1. Add +5 to range a[2..7] (Tag [2,3] & [4,7], stop)</option><option>2. Query sum of range a[4..5] (Triggers pushdown on [4,7])</option><option>3. Add +10 to range a[0..3] (Accumulate lazy tags)</option><option>4. Reset to Initial Clean Tree</option></select></label>');
  if(rangesLazySegTree)player(rangesLazySegTree,()=>{
    const mode=rangesLazySegTree.querySelector('select').selectedIndex;

    if(mode===0){
      // Add +5 to [2..7]
      return [
        {
          nodes:[
            {id:1,range:'[0,7]',sum:36,lazy:0,state:'clean'},
            {id:2,range:'[0,3]',sum:10,lazy:0,state:'clean'},
            {id:3,range:'[4,7]',sum:26,lazy:0,state:'clean'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:7,lazy:0,state:'clean'},
            {id:6,range:'[4,5]',sum:11,lazy:0,state:'clean'},
            {id:7,range:'[6,7]',sum:15,lazy:0,state:'clean'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'Initial clean segment tree over [1, 2, 3, 4, 5, 6, 7, 8]. Total sum = 36. Next: add +5 to range [2..7].'
        },
        {
          nodes:[
            {id:1,range:'[0,7]',sum:36,lazy:0,state:'path'},
            {id:2,range:'[0,3]',sum:10,lazy:0,state:'path'},
            {id:3,range:'[4,7]',sum:46,lazy:5,state:'tagged'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:17,lazy:5,state:'tagged'},
            {id:6,range:'[4,5]',sum:11,lazy:0,state:'stale'},
            {id:7,range:'[6,7]',sum:15,lazy:0,state:'stale'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'Nodes [2,3] and [4,7] are completely inside [2..7]! Store sum += 5×len, write lazy tag "+5", and STOP. Subtrees below are left stale.'
        },
        {
          nodes:[
            {id:1,range:'[0,7]',sum:66,lazy:0,state:'recomputed'},
            {id:2,range:'[0,3]',sum:20,lazy:0,state:'recomputed'},
            {id:3,range:'[4,7]',sum:46,lazy:5,state:'tagged'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:17,lazy:5,state:'tagged'},
            {id:6,range:'[4,5]',sum:11,lazy:0,state:'stale'},
            {id:7,range:'[6,7]',sum:15,lazy:0,state:'stale'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'On way back up: [0,3] recomputed to 3 + 17 = 20; root [0,7] recomputed to 20 + 46 = 66. Touched only 4 nodes instead of all 6 leaves!'
        }
      ];
    } else if(mode===1){
      // Query [4..5] forces pushdown
      return [
        {
          nodes:[
            {id:1,range:'[0,7]',sum:66,lazy:0,state:'clean'},
            {id:2,range:'[0,3]',sum:20,lazy:0,state:'clean'},
            {id:3,range:'[4,7]',sum:46,lazy:5,state:'tagged'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:17,lazy:5,state:'tagged'},
            {id:6,range:'[4,5]',sum:11,lazy:0,state:'stale'},
            {id:7,range:'[6,7]',sum:15,lazy:0,state:'stale'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'Query sum of [4..5]. Traversal reaches node [4,7], which holds lazy tag "+5". To visit child [4,5], we MUST push down first.'
        },
        {
          nodes:[
            {id:1,range:'[0,7]',sum:66,lazy:0,state:'clean'},
            {id:2,range:'[0,3]',sum:20,lazy:0,state:'clean'},
            {id:3,range:'[4,7]',sum:46,lazy:0,state:'clean'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:17,lazy:5,state:'tagged'},
            {id:6,range:'[4,5]',sum:21,lazy:5,state:'tagged'},
            {id:7,range:'[6,7]',sum:25,lazy:5,state:'tagged'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'PUSH DOWN: Lazy tag +5 passed to [4,5] (sum becomes 11 + 5×2 = 21) and [6,7] (sum becomes 15 + 5×2 = 25). Parent lazy cleared to 0.'
        },
        {
          nodes:[
            {id:1,range:'[0,7]',sum:66,lazy:0,state:'clean'},
            {id:2,range:'[0,3]',sum:20,lazy:0,state:'clean'},
            {id:3,range:'[4,7]',sum:46,lazy:0,state:'clean'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:17,lazy:5,state:'tagged'},
            {id:6,range:'[4,5]',sum:21,lazy:5,state:'active'},
            {id:7,range:'[6,7]',sum:25,lazy:5,state:'tagged'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'Query returns sum of [4,5] = 21. Exactly matches true updated array [1, 2, 8, 9, 10, 11, 12, 13] where a[4]+a[5] = 10 + 11 = 21!'
        }
      ];
    } else if(mode===2){
      // Add +10 to [0..3]
      return [
        {
          nodes:[
            {id:1,range:'[0,7]',sum:66,lazy:0,state:'clean'},
            {id:2,range:'[0,3]',sum:20,lazy:0,state:'clean'},
            {id:3,range:'[4,7]',sum:46,lazy:5,state:'tagged'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:17,lazy:5,state:'tagged'},
            {id:6,range:'[4,5]',sum:11,lazy:0,state:'stale'},
            {id:7,range:'[6,7]',sum:15,lazy:0,state:'stale'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'Add +10 to range [0..3]. Node [0,3] is fully covered! sum becomes 20 + 10×4 = 60. Node receives lazy tag "+10". Update stops here!'
        },
        {
          nodes:[
            {id:1,range:'[0,7]',sum:106,lazy:0,state:'recomputed'},
            {id:2,range:'[0,3]',sum:60,lazy:10,state:'tagged'},
            {id:3,range:'[4,7]',sum:46,lazy:5,state:'tagged'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'stale'},
            {id:5,range:'[2,3]',sum:17,lazy:5,state:'stale'},
            {id:6,range:'[4,5]',sum:11,lazy:0,state:'stale'},
            {id:7,range:'[6,7]',sum:15,lazy:0,state:'stale'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'Root recomputes to 60 + 46 = 106. Notice [2,3] still carries its prior tag "+5", which will compose with "+10" into "+15" when pushed!'
        }
      ];
    } else {
      // Reset
      return [
        {
          nodes:[
            {id:1,range:'[0,7]',sum:36,lazy:0,state:'clean'},
            {id:2,range:'[0,3]',sum:10,lazy:0,state:'clean'},
            {id:3,range:'[4,7]',sum:26,lazy:0,state:'clean'},
            {id:4,range:'[0,1]',sum:3,lazy:0,state:'clean'},
            {id:5,range:'[2,3]',sum:7,lazy:0,state:'clean'},
            {id:6,range:'[4,5]',sum:11,lazy:0,state:'clean'},
            {id:7,range:'[6,7]',sum:15,lazy:0,state:'clean'}
          ],
          leaves:[1,2,3,4,5,6,7,8],
          msg:'Reset: Complete binary segment tree restored. All lazy tags are 0.'
        }
      ];
    }
  },(svg,s,status)=>{
    text(svg,30,28,'Lazy Segment Tree: Deferred IOU Propagation');
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'Invariant: A node’s own sum is always up-to-date; its descendants are stale by the sum of lazy tags above them.');

    // Node coordinates on 900x350 canvas
    const coords={
      1:{x:450,y:85},
      2:{x:250,y:145},
      3:{x:650,y:145},
      4:{x:150,y:210},
      5:{x:350,y:210},
      6:{x:550,y:210},
      7:{x:750,y:210}
    };

    // Edges
    const edges=[[1,2],[1,3],[2,4],[2,5],[3,6],[3,7]];
    edges.forEach(([u,v])=>{
      const p1=coords[u],p2=coords[v];
      const targetState=s.nodes[v-1].state;
      const isStale=(targetState==='stale');
      node(svg,'line',{x1:p1.x,y1:p1.y+20,x2:p2.x,y2:p2.y-20,stroke:isStale?'#cbd5e1':'#94a3b8','stroke-width':isStale?1.5:2,'stroke-dasharray':isStale?'4,4':'none'});
    });

    // Draw tree nodes
    s.nodes.forEach(nd=>{
      const {x,y}=coords[nd.id];
      const isTagged=(nd.state==='tagged');
      const isRecomp=(nd.state==='recomputed'||nd.state==='path');
      const isStale=(nd.state==='stale');
      const isActive=(nd.state==='active');

      const fill=isTagged?'#fed7aa':(isActive?'#bfdbfe':(isRecomp?'#e0e7ff':(isStale?'#f1f5f9':'#f8fafc')));
      const stroke=isTagged?'#ea580c':(isActive?'#2563eb':(isRecomp?'#4f46e5':(isStale?'#cbd5e1':'#94a3b8')));

      node(svg,'rect',{x:x-60,y:y-22,width:120,height:nd.lazy>0?52:44,rx:6,fill,stroke,'stroke-width':isTagged||isActive?2.5:1.5});
      node(svg,'text',{x,y:y-5,'text-anchor':'middle',fill:'#64748b','font-size':11},nd.range);
      node(svg,'text',{x,y:y+14,'text-anchor':'middle',fill:isStale?'#94a3b8':'#172033','font-weight':'bold','font-size':13},`sum ${nd.sum}`);
      if(nd.lazy>0){
        node(svg,'text',{x,y:y+26,'text-anchor':'middle',fill:'#ea580c','font-weight':'bold','font-size':11},`lazy +${nd.lazy}`);
      }
    });

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Lazy updates cost O(log n) because we stop at the highest fully covered nodes and push tags down only on demand.');

    status.textContent=s.msg;
  });

  // RANGES 4: Two-Stack Queue for Sliding Windows
  const rangesTwoStackQueue=make('A sliding window 12, 18, 30, 10, 15 stored as two stacks','Two-Stack Queue: O(1) Amortised Window Aggregates Without Inverse','<label>Operation <select data-op><option>GCD (Monoid without inverse: gcd(6, 5) = 1)</option><option>Min (Monoid: min(6, 5) = 5)</option><option>Bitwise AND (Monoid: 6 & 5 = 4)</option></select></label><label>Step Action <select data-action><option>1. Initial Window [12, 18, 30, 10, 15] (Outbox: 12, 18, 30; Inbox: 10, 15)</option><option>2. Pop 12 from Outbox (Top becomes 18 · agg 6)</option><option>3. Pop 18 from Outbox (Top becomes 30 · agg 30)</option><option>4. Pop 30 from Outbox (Outbox becomes empty!)</option><option>5. Pour Inbox into Outbox (Reverses order, recomputing aggregates!)</option><option>6. Push 25 into Inbox (New item on right)</option></select></label>');
  if(rangesTwoStackQueue)player(rangesTwoStackQueue,()=>{
    const opMode=rangesTwoStackQueue.querySelectorAll('select')[0].selectedIndex;
    const actMode=rangesTwoStackQueue.querySelectorAll('select')[1].selectedIndex;

    function gcd(a,b){while(b){const t=b;b=a%b;a=t;}return a;}
    let opFn,opName;
    if(opMode===0){opFn=gcd;opName='gcd';}
    else if(opMode===1){opFn=Math.min;opName='min';}
    else {opFn=(a,b)=>a&b;opName='AND';}

    // Helper to compute stack aggregates from bottom to top
    function recomputeStack(vals){
      const res=[];
      for(let i=vals.length-1;i>=0;i--){
        const v=vals[i];
        const prevAgg=res.length>0?res[res.length-1].agg:null;
        const agg=prevAgg!==null?opFn(v,prevAgg):v;
        res.push({val:v,agg});
      }
      return res.reverse();
    }

    const steps=[
      {
        outbox:[{val:12,agg:opFn(12,opFn(18,30))},{val:18,agg:opFn(18,30)},{val:30,agg:30}],
        inbox:[{val:15,agg:opFn(10,15)},{val:10,agg:10}], // top is 15
        msg:`Initial state: Outbox top is 12 (agg ${opFn(12,opFn(18,30))}), Inbox top is 15 (agg ${opFn(10,15)}). Window ${opName} = ${opName}(${opFn(12,opFn(18,30))}, ${opFn(10,15)}) = ${opFn(opFn(12,opFn(18,30)),opFn(10,15))}.`
      },
      {
        outbox:[{val:18,agg:opFn(18,30)},{val:30,agg:30}],
        inbox:[{val:15,agg:opFn(10,15)},{val:10,agg:10}],
        msg:`Popped 12 from Outbox top in O(1)! Next element 18 already knows its aggregate ${opFn(18,30)} of itself and everything below it. Nothing had to be undone!`
      },
      {
        outbox:[{val:30,agg:30}],
        inbox:[{val:15,agg:opFn(10,15)},{val:10,agg:10}],
        msg:`Popped 18 from Outbox top in O(1)! Next element 30 already knows its aggregate ${30}. Window ${opName} = ${opName}(${30}, ${opFn(10,15)}).`
      },
      {
        outbox:[],
        inbox:[{val:15,agg:opFn(10,15)},{val:10,agg:10}],
        msg:'Popped 30 from Outbox! Outbox is now EMPTY. The next pop requires pouring the Inbox into the Outbox.'
      },
      {
        outbox:[{val:10,agg:opFn(10,15)},{val:15,agg:15}],
        inbox:[],
        msg:`POUR: Inbox items [10, 15] poured into Outbox (reversing order). Outbox top is now 10 (agg ${opFn(10,15)}). Inbox is empty. Cost is paid by banker’s amortized credits!`
      },
      {
        outbox:[{val:10,agg:opFn(10,15)},{val:15,agg:15}],
        inbox:[{val:25,agg:25}],
        msg:`Pushed 25 into Inbox top (agg 25). Window is now [10, 15, 25]. Window ${opName} = ${opName}(${opFn(10,15)}, 25).`
      }
    ];

    const cur=steps[actMode];
    const outTop=cur.outbox.length>0?cur.outbox[0].agg:null;
    const inTop=cur.inbox.length>0?cur.inbox[0].agg:null;
    let windowAgg='empty';
    if(outTop!==null&&inTop!==null)windowAgg=opFn(outTop,inTop);
    else if(outTop!==null)windowAgg=outTop;
    else if(inTop!==null)windowAgg=inTop;

    return [{
      outbox:cur.outbox,inbox:cur.inbox,outTop,inTop,windowAgg,opName,msg:cur.msg
    }];
  },(svg,s,status)=>{
    text(svg,30,28,`Two-Stack Queue for Sliding Windows (${s.opName.toUpperCase()})`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'Solves the “un-combine” impossibility: we never undo an operation, only pop precomputed prefixes.');

    // Outbox bin (Left)
    node(svg,'text',{x:220,y:80,'text-anchor':'middle',fill:'#1e293b','font-weight':'bold','font-size':14},'Outbox (Oldest on Top)');
    node(svg,'rect',{x:120,y:90,width:200,height:140,rx:8,fill:'#f8fafc',stroke:'#cbd5e1','stroke-width':1.5});

    // Inbox bin (Right)
    node(svg,'text',{x:680,y:80,'text-anchor':'middle',fill:'#1e293b','font-weight':'bold','font-size':14},'Inbox (Newest on Top)');
    node(svg,'rect',{x:580,y:90,width:200,height:140,rx:8,fill:'#f8fafc',stroke:'#cbd5e1','stroke-width':1.5});

    // Draw Outbox frames
    if(s.outbox.length===0){
      node(svg,'text',{x:220,y:165,'text-anchor':'middle',fill:'#94a3b8','font-size':13},'(empty outbox)');
    } else {
      s.outbox.forEach((item,idx)=>{
        const y=100+idx*40;
        const isTop=(idx===0);
        node(svg,'rect',{x:135,y,width:170,height:32,rx:5,fill:isTop?'#fed7aa':'#e2e8f0',stroke:isTop?'#ea580c':'#94a3b8','stroke-width':isTop?2:1});
        node(svg,'text',{x:220,y:y+21,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':13},`${item.val} · agg ${item.agg}`);
      });
    }

    // Draw Inbox frames
    if(s.inbox.length===0){
      node(svg,'text',{x:680,y:165,'text-anchor':'middle',fill:'#94a3b8','font-size':13},'(empty inbox)');
    } else {
      s.inbox.forEach((item,idx)=>{
        const y=100+idx*40;
        const isTop=(idx===0);
        node(svg,'rect',{x:595,y,width:170,height:32,rx:5,fill:isTop?'#bbf7d0':'#e2e8f0',stroke:isTop?'#16a34a':'#94a3b8','stroke-width':isTop?2:1});
        node(svg,'text',{x:680,y:y+21,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':13},`${item.val} · agg ${item.agg}`);
      });
    }

    // Middle calculation banner
    node(svg,'rect',{x:350,y:120,width:200,height:80,rx:8,fill:'#f1f5f9',stroke:'#cbd5e1'});
    node(svg,'text',{x:450,y:145,'text-anchor':'middle',fill:'#475569','font-size':12},`window ${s.opName} =`);
    node(svg,'text',{x:450,y:175,'text-anchor':'middle',fill:'#2563eb','font-weight':'bold','font-size':18},`= ${s.windowAgg}`);

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Amortised guarantee: each element is pushed to inbox once, poured to outbox once, and popped once = 3 ops total → O(1) amortised.');

    status.textContent=s.msg;
  });

  // BINARY SEARCH 3: Ship Packages Within D Days
  const bsShipPackages=make(location.pathname.endsWith('moves-search.html')?'Capacities 12 to 18 for weights':'Binary search on the answer for shipping weights','Binary Search on Answers: Ship Packages Within D Days','<label>Scenario <select data-scenario><option>Weights [1..10], D = 5 days (Answer: 15)</option><option>Weights [3, 2, 2, 4, 1, 4], D = 3 days (Answer: 6)</option><option>Weights [1, 2, 3, 1, 1], D = 4 days (Answer: 3)</option></select></label>');
  if(bsShipPackages)player(bsShipPackages,()=>{
    const mode=bsShipPackages.querySelector('select').selectedIndex;
    const scenarios=[
      {w:[1,2,3,4,5,6,7,8,9,10],D:5},
      {w:[3,2,2,4,1,4],D:3},
      {w:[1,2,3,1,1],D:4}
    ];
    const {w,D}=scenarios[mode];
    const loInit=Math.max(...w);
    const hiInit=w.reduce((a,b)=>a+b,0);
    let lo=loInit,hi=hiInit;
    const states=[];

    function simulate(cap){
      const days=[];
      let cur=[];
      let curSum=0;
      for(let x of w){
        if(curSum+x>cap){
          days.push({items:[...cur],sum:curSum});
          cur=[x];curSum=x;
        } else {
          cur.push(x);curSum+=x;
        }
      }
      if(cur.length>0)days.push({items:[...cur],sum:curSum});
      return days;
    }

    states.push({
      w,D,loInit,hiInit,lo,hi,mid:null,daysCount:null,daily:[],ok:null,done:false,
      msg:`Search space for capacity: lo = max(w) = ${loInit} (must fit largest single item), hi = sum(w) = ${hiInit} (1 day capacity). Goal: ship in ≤ ${D} days.`
    });

    let stepNum=1;
    while(lo<hi){
      const mid=Math.floor((lo+hi)/2);
      const daily=simulate(mid);
      const daysCount=daily.length;
      const ok=(daysCount<=D);
      states.push({
        w,D,loInit,hiInit,lo,hi,mid,daysCount,daily,ok,done:false,stepNum,
        msg:`Step ${stepNum}: Probe mid = ${mid}. Packing greedily needs ${daysCount} days. ${daysCount} ≤ ${D} is ${ok?'TRUE':'FALSE'}. ${ok?'Set hi = '+mid+' (try smaller capacity).':'Set lo = '+(mid+1)+' (capacity '+mid+' is too small).'}`
      });
      if(ok)hi=mid;
      else lo=mid+1;
      stepNum++;
    }

    const finalDaily=simulate(lo);
    states.push({
      w,D,loInit,hiInit,lo,hi,mid:lo,daysCount:finalDaily.length,daily:finalDaily,ok:true,done:true,stepNum,
      msg:`Search converged! lo == hi == ${lo}. Minimum capacity to ship within ${D} days is ${lo}. Feasible daily loads: ${finalDaily.map(d=>'['+d.items.join('+')+'='+d.sum+']').join(', ')}.`
    });

    return states;
  },(svg,s,status)=>{
    text(svg,30,28,`Ship Packages in ${s.D} Days: Weights [${s.w.join(', ')}]`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},'Monotone predicate: days(cap) ≤ D is False below answer, True at answer and above.');

    // Capacity number line (x: 50 to 850, y: 75)
    node(svg,'line',{x1:50,y1:75,x2:850,y2:75,stroke:'#94a3b8','stroke-width':3});
    node(svg,'text',{x:50,y:95,'text-anchor':'middle',fill:'#64748b','font-size':11},`lo_init=${s.loInit}`);
    node(svg,'text',{x:850,y:95,'text-anchor':'middle',fill:'#64748b','font-size':11},`hi_init=${s.hiInit}`);

    // Map capacity to X coordinate
    function capX(c){
      return 50+((c-s.loInit)/(s.hiInit-s.loInit||1))*800;
    }

    // Interval [lo, hi]
    const lx=capX(s.lo),hx=capX(s.hi);
    node(svg,'rect',{x:lx,y:67,width:Math.max(4,hx-lx),height:16,rx:3,fill:'#fed7aa',stroke:'#ea580c'});
    node(svg,'text',{x:lx,y:60,'text-anchor':'middle',fill:'#ea580c','font-weight':'bold','font-size':11},`lo=${s.lo}`);
    node(svg,'text',{x:hx,y:60,'text-anchor':'middle',fill:'#ea580c','font-weight':'bold','font-size':11},`hi=${s.hi}`);

    // Probe point
    if(s.mid!==null){
      const mx=capX(s.mid);
      node(svg,'polygon',{points:`${mx},75 ${mx-7,95} ${mx+7,95}`,fill:s.ok?'#16a34a':'#dc2626'});
      node(svg,'text',{x:mx,y:110,'text-anchor':'middle',fill:s.ok?'#16a34a':'#dc2626','font-weight':'bold','font-size':12},`mid=${s.mid}`);
    }

    // Daily cargo breakdown boxes (y: 125 to 255)
    node(svg,'rect',{x:30,y:125,width:840,height:135,rx:8,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:148,fill:'#1e293b','font-weight':'bold','font-size':13},s.mid!==null?`Greedy Simulation at Capacity ${s.mid} (${s.daysCount} days needed vs limit ${s.D}):`:'Initial Search Range:');

    if(s.daily.length>0){
      s.daily.forEach((day,idx)=>{
        const bx=45+(idx%5)*160;
        const by=165+Math.floor(idx/5)*45;
        const isOverflow=(day.sum>s.mid);
        node(svg,'rect',{x:bx,y:by,width:150,height:38,rx:5,fill:s.ok?'#dcfce7':'#fee2e2',stroke:s.ok?'#16a34a':'#ef4444'});
        node(svg,'text',{x:bx+75,y:by+18,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':12},`Day ${idx+1}: [${day.items.join(',')}]`);
        node(svg,'text',{x:bx+75,y:by+32,'text-anchor':'middle',fill:'#64748b','font-size':10},`Weight: ${day.sum} / ${s.mid}`);
      });
    }

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Binary search on answers: We search over possible answer values rather than array indices, using a greedy verifier.');

    status.textContent=s.msg;
  });

  // BINARY SEARCH 4: Median of Two Sorted Arrays
  const bsMedianTwoArrays=make('A is 1, 3, 8, 9, 15 and B is 7, 11, 18, 19, 21, 25','Median of Two Sorted Arrays: Partition Cuts & Crossing Checks','<label>Scenario <select data-scenario><option>A = [1, 3, 8, 9, 15], B = [7, 11, 18, 19, 21, 25] (Odd len 11: Median 11)</option><option>A = [1, 2], B = [3, 4] (Even len 4: Median 2.5)</option><option>A = [1, 3], B = [2] (Odd len 3: Median 2)</option></select></label>');
  if(bsMedianTwoArrays)player(bsMedianTwoArrays,()=>{
    const mode=bsMedianTwoArrays.querySelector('select').selectedIndex;
    const scenarios=[
      {A:[1,3,8,9,15],B:[7,11,18,19,21,25]},
      {A:[1,2],B:[3,4]},
      {A:[1,3],B:[2]}
    ];
    let {A,B}=scenarios[mode];
    // Ensure A is the shorter array
    const swapped=(A.length>B.length);
    if(swapped){const t=A;A=B;B=t;}

    const m=A.length,n=B.length;
    const total=m+n;
    const half=Math.floor((total+1)/2);
    let lo=0,hi=m;
    const states=[];

    states.push({
      A,B,m,n,total,half,i:null,j:null,L1:null,R1:null,L2:null,R2:null,c1:null,c2:null,ok:false,median:null,done:false,
      msg:`Array A (len ${m}) and Array B (len ${n}). Total elements = ${total} (${total%2===1?'odd':'even'}). Binary search partition cut i in [0..${m}].`
    });

    let stepNum=1;
    while(lo<=hi){
      const i=Math.floor((lo+hi)/2);
      const j=half-i;
      const L1=(i===0)?-Infinity:A[i-1];
      const R1=(i===m)?Infinity:A[i];
      const L2=(j===0)?-Infinity:B[j-1];
      const R2=(j===n)?Infinity:B[j];

      const c1=(L1<=R2);
      const c2=(L2<=R1);
      const ok=(c1&&c2);

      let median=null;
      if(ok){
        median=(total%2===1)?Math.max(L1,L2):(Math.max(L1,L2)+Math.min(R1,R2))/2;
      }

      let stepMsg=`Step ${stepNum}: Cut A after ${i} items, Cut B after ${j} items. Crossing checks: L1 ≤ R2 (${L1} ≤ ${R2}: ${c1?'PASS':'FAIL'}), L2 ≤ R1 (${L2} ≤ ${R1}: ${c2?'PASS':'FAIL'}). `;
      if(ok){
        stepMsg+=`PERFECT PARTITION! All left items ≤ all right items. Median = ${median}.`;
      } else if(L1>R2){
        stepMsg+=`L1 > R2: Too many large elements from A in left half! Move cut left: hi = ${i-1}.`;
      } else {
        stepMsg+=`L2 > R1: Too few elements from A in left half! Move cut right: lo = ${i+1}.`;
      }

      states.push({
        A,B,m,n,total,half,i,j,L1,R1,L2,R2,c1,c2,ok,median,done:ok,stepNum,msg:stepMsg
      });

      if(ok)break;
      if(L1>R2)hi=i-1;
      else lo=i+1;
      stepNum++;
    }

    return states;
  },(svg,s,status)=>{
    text(svg,30,28,`Median of Two Sorted Arrays: Partition Crossing Checks`);
    node(svg,'text',{x:30,y:48,fill:'#64748b','font-size':12},`Total len = ${s.total} · Left half needs ${s.half} items: i from A and j = ${s.half} − i from B.`);

    const startX=60,cellW=50,cellH=40;

    // Draw Array A
    text(svg,20,95,'A');
    for(let idx=0;idx<s.A.length;idx++){
      const x=startX+idx*(cellW+6);
      const isLeft=(s.i!==null&&idx<s.i);
      const fill=isLeft?'#dbeafe':'#dcfce7';
      const stroke=isLeft?'#3b82f6':'#16a34a';

      node(svg,'rect',{x,y:72,width:cellW,height:cellH,rx:5,fill,stroke,'stroke-width':1.5});
      node(svg,'text',{x:x+cellW/2,y:97,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':15},s.A[idx]);
    }
    // Cut marker A
    if(s.i!==null){
      const cx=startX+s.i*(cellW+6)-3;
      node(svg,'line',{x1:cx,y1:65,x2:cx,y2:120,stroke:'#dc2626','stroke-width':3,'stroke-dasharray':'4,3'});
      node(svg,'text',{x:cx,y:60,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold','font-size':11},`cut i=${s.i}`);
    }

    // Draw Array B
    text(svg,20,165,'B');
    for(let idx=0;idx<s.B.length;idx++){
      const x=startX+idx*(cellW+6);
      const isLeft=(s.j!==null&&idx<s.j);
      const fill=isLeft?'#dbeafe':'#dcfce7';
      const stroke=isLeft?'#3b82f6':'#16a34a';

      node(svg,'rect',{x,y:142,width:cellW,height:cellH,rx:5,fill,stroke,'stroke-width':1.5});
      node(svg,'text',{x:x+cellW/2,y:167,'text-anchor':'middle',fill:'#172033','font-weight':'bold','font-size':15},s.B[idx]);
    }
    // Cut marker B
    if(s.j!==null){
      const cx=startX+s.j*(cellW+6)-3;
      node(svg,'line',{x1:cx,y1:135,x2:cx,y2:190,stroke:'#dc2626','stroke-width':3,'stroke-dasharray':'4,3'});
      node(svg,'text',{x:cx,y:202,'text-anchor':'middle',fill:'#dc2626','font-weight':'bold','font-size':11},`cut j=${s.j}`);
    }

    // Crossing Check Display Box (Right side)
    node(svg,'rect',{x:520,y:70,width:350,height:185,rx:8,fill:s.ok?'#dcfce7':'#f8fafc',stroke:s.ok?'#16a34a':'#cbd5e1','stroke-width':s.ok?2:1});
    node(svg,'text',{x:535,y:95,fill:s.ok?'#166534':'#1e293b','font-weight':'bold','font-size':14},s.ok?'✓ VALID PARTITION FOUND':'Crossing Invariant Checks:');

    if(s.i!==null){
      const l1_str=s.L1===-Infinity?'-∞':s.L1;
      const r1_str=s.R1===Infinity?'+∞':s.R1;
      const l2_str=s.L2===-Infinity?'-∞':s.L2;
      const r2_str=s.R2===Infinity?'+∞':s.R2;

      node(svg,'text',{x:535,y:122,fill:'#334155','font-size':13},`L1 = ${l1_str},  R1 = ${r1_str}`);
      node(svg,'text',{x:535,y:142,fill:'#334155','font-size':13},`L2 = ${l2_str},  R2 = ${r2_str}`);

      node(svg,'text',{x:535,y:172,fill:s.c1?'#16a34a':'#dc2626','font-weight':'bold','font-size':13},`Check 1: L1 ≤ R2 (${l1_str} ≤ ${r2_str}) → ${s.c1?'PASS ✓':'FAIL ✗'}`);
      node(svg,'text',{x:535,y:195,fill:s.c2?'#16a34a':'#dc2626','font-weight':'bold','font-size':13},`Check 2: L2 ≤ R1 (${l2_str} ≤ ${r1_str}) → ${s.c2?'PASS ✓':'FAIL ✗'}`);

      if(s.ok){
        node(svg,'text',{x:535,y:232,fill:'#166534','font-weight':'bold','font-size':15},`Calculated Median: ${s.median}`);
      }
    }

    // Status box
    node(svg,'rect',{x:30,y:275,width:840,height:60,rx:6,fill:'#f8fafc',stroke:'#cbd5e1'});
    node(svg,'text',{x:45,y:302,fill:'#172033','font-size':13,'font-weight':'bold'},s.msg);
    node(svg,'text',{x:45,y:322,fill:'#64748b','font-size':11},'Binary search runs on cut i in the SHORTER array in O(log(min(m, n))) time and O(1) space.');

    status.textContent=s.msg;
  });

  // --- Lab: Recursion tree explosion vs. Memoized DAG ---
  const dpTreeVsDag = make(
    'Left: the recursion tree of f(5) has 15 calls',
    'Recursion tree explosion vs. Memoized DAG',
    '<label>Subproblem <select class="dp-tree-n"><option value="5" selected>f(5) [15 calls vs 6 states]</option><option value="4">f(4) [9 calls vs 5 states]</option><option value="3">f(3) [5 calls vs 4 states]</option></select></label>' +
    '<label>Mode <select class="dp-tree-mode"><option value="memo" selected>Top-Down Memoization (DAG: O(n) states)</option><option value="naive">Naive Recursion (Tree: O(2ⁿ) calls)</option></select></label>'
  );
  if (dpTreeVsDag) {
    player(dpTreeVsDag, () => {
      const nSelect = dpTreeVsDag.querySelector('.dp-tree-n');
      const modeSelect = dpTreeVsDag.querySelector('.dp-tree-mode');
      const n = parseInt(nSelect?.value || '5', 10);
      const mode = modeSelect?.value || 'memo';

      const steps = [];
      let callCount = 0;
      let memoHits = 0;
      const memo = {};
      const callCounts = {};
      const treeNodes = [];

      function rec(val, depth, leftBound, rightBound, parentId) {
        callCount++;
        const countSoFar = (callCounts[val] || 0) + 1;
        callCounts[val] = countSoFar;
        const isRepeat = countSoFar > 1;
        const nodeId = callCount;
        const x = (leftBound + rightBound) / 2;
        const y = 45 + depth * 46;

        if (mode === 'memo' && memo[val] !== undefined) {
          memoHits++;
          const node = { id: nodeId, val, x, y, parentId, depth, isRepeat: true, memoHit: true, done: true, result: memo[val] };
          treeNodes.push(node);
          steps.push({
            mode, n, currentId: nodeId,
            nodes: JSON.parse(JSON.stringify(treeNodes)),
            memo: { ...memo },
            callCount, memoHits,
            uniqueStates: Object.keys(memo).length,
            msg: `🎯 MEMO HIT on f(${val}): value ${memo[val]} is already cached! Returns in O(1) time without visiting any child branches.`
          });
          return memo[val];
        }

        const node = { id: nodeId, val, x, y, parentId, depth, isRepeat: (mode === 'naive' && isRepeat), memoHit: false, done: false, result: null };
        treeNodes.push(node);

        const repeatNotice = (mode === 'naive' && isRepeat)
          ? ` ⚠️ REDUNDANT WORK: f(${val}) was already computed earlier; re-evaluating its entire subtree!`
          : (mode === 'memo' ? ' (Cache miss: solving recursively)' : '');

        steps.push({
          mode, n, currentId: nodeId,
          nodes: JSON.parse(JSON.stringify(treeNodes)),
          memo: { ...memo },
          callCount, memoHits,
          uniqueStates: mode === 'memo' ? Object.keys(memo).length : Object.keys(callCounts).length,
          msg: `Call #${callCount}: computing f(${val}).${repeatNotice}`
        });

        if (val <= 1) {
          node.result = val;
          node.done = true;
          if (mode === 'memo') memo[val] = val;
          steps.push({
            mode, n, currentId: nodeId,
            nodes: JSON.parse(JSON.stringify(treeNodes)),
            memo: { ...memo },
            callCount, memoHits,
            uniqueStates: mode === 'memo' ? Object.keys(memo).length : Object.keys(callCounts).length,
            msg: `Base case f(${val}) = ${val} reached.${mode === 'memo' ? ` Cached in memo[${val}].` : ''}`
          });
          return val;
        }

        const mid = (leftBound + rightBound) / 2;
        const leftRes = rec(val - 1, depth + 1, leftBound, mid, nodeId);
        const rightRes = rec(val - 2, depth + 1, mid, rightBound, nodeId);
        node.result = leftRes + rightRes;
        node.done = true;
        if (mode === 'memo') memo[val] = node.result;

        steps.push({
          mode, n, currentId: nodeId,
          nodes: JSON.parse(JSON.stringify(treeNodes)),
          memo: { ...memo },
          callCount, memoHits,
          uniqueStates: mode === 'memo' ? Object.keys(memo).length : Object.keys(callCounts).length,
          msg: `f(${val}) = f(${val - 1}) + f(${val - 2}) = ${leftRes} + ${rightRes} = ${node.result}.${mode === 'memo' ? ` Stored memo[${val}] = ${node.result}.` : ''}`
        });
        return node.result;
      }

      rec(n, 0, 25, 490, null);

      steps.push({
        mode, n, currentId: null,
        nodes: JSON.parse(JSON.stringify(treeNodes)),
        memo: { ...memo },
        callCount, memoHits,
        uniqueStates: mode === 'memo' ? Object.keys(memo).length : Object.keys(callCounts).length,
        msg: mode === 'memo'
          ? `Complete! f(${n}) = ${treeNodes[0].result} evaluated in ${callCount} calls with ${memoHits} memo hits. Only ${n + 1} distinct states (O(n) DAG)!`
          : `Complete! f(${n}) = ${treeNodes[0].result} evaluated in ${callCount} recursive calls. Exponential explosion O(2ⁿ) from redundant branches!`
      });

      return steps;
    }, (svg, s, status) => {
      // Background panels
      node(svg, 'rect', { x: 10, y: 10, width: 505, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'rect', { x: 525, y: 10, width: 365, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });

      // Panel Headers
      node(svg, 'text', { x: 25, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        s.mode === 'memo' ? `Call Tree (Top-Down Memoization: ${s.callCount} calls)` : `Recursion Tree (Naive: ${s.callCount} calls)`
      );
      node(svg, 'text', { x: 540, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        'Memo Table & DAG State Chain'
      );

      // Draw Tree Edges
      s.nodes.forEach(nd => {
        if (nd.parentId) {
          const parent = s.nodes.find(p => p.id === nd.parentId);
          if (parent) {
            const isMemo = nd.memoHit;
            const isRep = nd.isRepeat;
            node(svg, 'line', {
              x1: parent.x, y1: parent.y + 12,
              x2: nd.x, y2: nd.y - 12,
              stroke: isMemo ? '#16a34a' : (isRep ? '#ef4444' : '#94a3b8'),
              'stroke-width': (isMemo || isRep) ? 2 : 1.2,
              'stroke-dasharray': isMemo ? '3,3' : 'none'
            });
          }
        }
      });

      // Draw Tree Nodes
      const nw = 36, nh = 22;
      s.nodes.forEach(nd => {
        const isActive = (s.currentId === nd.id);
        let fill = '#f1f5f9';
        let stroke = '#94a3b8';
        let strokeW = 1.2;

        if (isActive) {
          fill = '#fef08a';
          stroke = '#b45309';
          strokeW = 2.5;
        } else if (nd.memoHit) {
          fill = '#dcfce7';
          stroke = '#16a34a';
          strokeW = 1.8;
        } else if (nd.isRepeat) {
          fill = '#fee2e2';
          stroke = '#ef4444';
          strokeW = 1.5;
        } else if (nd.done) {
          fill = '#e2e8f0';
          stroke = '#64748b';
        }

        node(svg, 'rect', {
          x: nd.x - nw / 2, y: nd.y - nh / 2,
          width: nw, height: nh, rx: 4,
          fill, stroke, 'stroke-width': strokeW
        });

        const label = nd.done ? `f(${nd.val})=${nd.result}` : `f(${nd.val})`;
        node(svg, 'text', {
          x: nd.x, y: nd.y + 4,
          'text-anchor': 'middle',
          fill: nd.memoHit ? '#166534' : (nd.isRepeat ? '#991b1b' : '#0f172a'),
          'font-size': 10,
          'font-weight': isActive ? 'bold' : 'normal'
        }, label);
      });

      // Draw Right Panel: DAG chain & Memo table
      for (let k = 0; k <= s.n; k++) {
        const bx = 545 + (k % 3) * 115;
        const by = 50 + Math.floor(k / 3) * 55;
        const val = s.memo?.[k];
        const isFilled = val !== undefined;

        node(svg, 'rect', {
          x: bx, y: by, width: 105, height: 44, rx: 6,
          fill: isFilled ? '#dcfce7' : '#ffffff',
          stroke: isFilled ? '#16a34a' : '#cbd5e1',
          'stroke-width': isFilled ? 1.8 : 1
        });
        node(svg, 'text', { x: bx + 10, y: by + 18, fill: '#334155', 'font-size': 12, 'font-weight': 'bold' }, `State f(${k})`);
        node(svg, 'text', {
          x: bx + 10, y: by + 35,
          fill: isFilled ? '#166534' : '#94a3b8',
          'font-size': 13, 'font-weight': 'bold'
        }, isFilled ? `= ${val}` : 'unsolved');
      }

      // Comparison metrics box (Bottom of right panel)
      node(svg, 'rect', { x: 535, y: 170, width: 345, height: 90, rx: 6, fill: '#ffffff', stroke: '#e2e8f0' });
      node(svg, 'text', { x: 545, y: 190, fill: '#0f172a', 'font-size': 12, 'font-weight': 'bold' }, 'Complexity & Work Comparison:');
      node(svg, 'text', { x: 545, y: 210, fill: '#334155', 'font-size': 11 },
        `• Calls Made: ${s.callCount} | Memo Hits: ${s.memoHits} | Unique States: ${s.uniqueStates}/${s.n + 1}`
      );
      node(svg, 'text', { x: 545, y: 228, fill: '#16a34a', 'font-size': 11, 'font-weight': 'bold' },
        s.mode === 'memo' ? '✓ Top-down DP: each subproblem solved at most ONCE (O(n)).' : '✗ Naive recursion: redundant calls explode exponentially (O(2ⁿ)).'
      );
      node(svg, 'text', { x: 545, y: 246, fill: '#64748b', 'font-size': 10 },
        'At f(50): Naive requires 40,730,022,147 calls. DP takes 51 states (99 calls)!'
      );

      // Status Bar
      node(svg, 'rect', { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 305, fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, s.msg);
      node(svg, 'text', { x: 25, y: 326, fill: '#64748b', 'font-size': 11 },
        'Rule of Dynamic Programming: Recursion over choices, plus a rule: never solve the same subproblem twice.'
      );

      status.textContent = s.msg;
    });
  }

  // --- Lab: Burst balloons: First-burst coupling vs. Last-burst independence ---
  const dpBurst = make(
    'Left: if you choose which balloon bursts first',
    'Burst balloons: First-burst coupling vs. Last-burst independence',
    '<label>Balloons <select class="dp-bb-nums"><option value="3,1,5,8" selected>[3, 1, 5, 8] (Original figure)</option><option value="1,5">[1, 5]</option><option value="2,3,7">[2, 3, 7]</option></select></label>' +
    '<label>Candidate balloon k <select class="dp-bb-k"><option value="1" selected>k = 1 (val 1, between 3 & 5)</option><option value="2">k = 2 (val 5, between 1 & 8)</option><option value="0">k = 0 (val 3)</option><option value="3">k = 3 (val 8)</option></select></label>' +
    '<label>Strategy <select class="dp-bb-mode"><option value="last" selected>Decide LAST burst inside (i, j) [Optimal DP]</option><option value="first">Decide FIRST burst inside (i, j) [Coupled / Fails]</option></select></label>'
  );
  if (dpBurst) {
    player(dpBurst, () => {
      const numsStr = dpBurst.querySelector('.dp-bb-nums')?.value || '3,1,5,8';
      const kChoice = parseInt(dpBurst.querySelector('.dp-bb-k')?.value || '1', 10);
      const mode = dpBurst.querySelector('.dp-bb-mode')?.value || 'last';

      const origNums = numsStr.split(',').map(Number);
      const val = [1, ...origNums, 1];
      const n = origNums.length;
      const i = 0, j = n + 1;
      const k = Math.min(Math.max(1, kChoice + 1), n);

      const steps = [];

      if (mode === 'first') {
        steps.push({
          mode: 'first', val, origNums, i, j, k, stage: 0,
          msg: `Interval (i, j) = (${i}, ${j}) with boundary walls val[${i}]=1 and val[${j}]=1. Strategy: burst balloon k=${k} (val ${val[k]}) FIRST.`
        });
        const firstCoins = val[k - 1] * val[k] * val[k + 1];
        steps.push({
          mode: 'first', val, origNums, i, j, k, stage: 1, firstCoins,
          msg: `Burst balloon ${k} (val ${val[k]}) first! Immediate coins: val[${k-1}] × val[${k}] × val[${k+1}] = ${val[k-1]} × ${val[k]} × ${val[k+1]} = ${firstCoins}.`
        });
        steps.push({
          mode: 'first', val, origNums, i, j, k, stage: 2, firstCoins,
          msg: `Balloon ${k} disappears. Now balloons ${val[k-1]} and ${val[k+1]} become immediate adjacent neighbours!`
        });
        steps.push({
          mode: 'first', val, origNums, i, j, k, stage: 3, firstCoins,
          msg: `Coupling disaster: solving the left side now depends on what happens on the right side! The two parts interact across the missing k.`
        });
        steps.push({
          mode: 'first', val, origNums, i, j, k, stage: 4, firstCoins,
          msg: `Subproblems are NOT independent! You would need O(2ⁿ) bitmask states to know which balloons still stand. DP fails.`
        });
      } else {
        steps.push({
          mode: 'last', val, origNums, i, j, k, stage: 0,
          msg: `Interval (i, j) = (${i}, ${j}). "Work backwards" move: decide which balloon bursts LAST inside (i, j).`
        });
        steps.push({
          mode: 'last', val, origNums, i, j, k, stage: 1,
          msg: `Designate balloon k=${k} (val ${val[k]}) as the LAST balloon to burst inside open interval (${i}, ${j}).`
        });
        steps.push({
          mode: 'last', val, origNums, i, j, k, stage: 2,
          msg: `Because k bursts last, balloon k stands as an immovable boundary wall between (${i}, ${k}) and (${k}, ${j}) until both are finished!`
        });
        steps.push({
          mode: 'last', val, origNums, i, j, k, stage: 3,
          msg: `Independence proven: Subproblem (${i}, ${k}) is bounded by walls i and k. Subproblem (${k}, ${j}) is bounded by walls k and j. They NEVER interact!`
        });
        const lastCoins = val[i] * val[k] * val[j];
        steps.push({
          mode: 'last', val, origNums, i, j, k, stage: 4, lastCoins,
          msg: `When both subproblems finish, k bursts between walls i and j, earning exactly val[${i}] · val[${k}] · val[${j}] = ${val[i]} × ${val[k]} × ${val[j]} = ${lastCoins} coins!`
        });
        steps.push({
          mode: 'last', val, origNums, i, j, k, stage: 5, lastCoins,
          msg: `Recurrence: dp[i][j] = max(dp[i][k] + dp[k][j] + val[i]·val[k]·val[j]). Total intervals O(n²), transitions O(n) → O(n³) polynomial DP!`
        });
      }

      return steps;
    }, (svg, s, status) => {
      const isLast = (s.mode === 'last');
      node(svg, 'rect', { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });

      // Title & Mode Banner
      node(svg, 'text', { x: 25, y: 35, fill: '#0f172a', 'font-size': 14, 'font-weight': 'bold' },
        isLast ? 'DP Formulation: Decide the LAST burst in (i, j) → Independent Subproblems' : 'Naive Formulation: Decide the FIRST burst → Subproblems Couple and Destroy DP'
      );

      // Draw Balloons Row
      const startX = 80;
      const totalWidth = 720;
      const stepX = totalWidth / (s.val.length - 1);
      const cy = 115;

      for (let idx = 0; idx < s.val.length; idx++) {
        const cx = startX + idx * stepX;
        const isWall = (idx === s.i || idx === s.j);
        const isK = (idx === s.k);

        if (isWall) {
          // Boundary Wall
          node(svg, 'rect', {
            x: cx - 22, y: cy - 25, width: 44, height: 50, rx: 6,
            fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 2
          });
          node(svg, 'text', { x: cx, y: cy + 5, 'text-anchor': 'middle', fill: '#0f172a', 'font-size': 14, 'font-weight': 'bold' }, s.val[idx]);
          node(svg, 'text', { x: cx, y: cy + 42, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 11 }, idx === s.i ? 'wall i' : 'wall j');
        } else {
          // Balloon
          const isPopped = (!isLast && s.stage >= 2 && isK);
          let fill = '#bfdbfe';
          let stroke = '#3b82f6';
          let r = 24;

          if (isK) {
            fill = isLast ? '#fed7aa' : (isPopped ? '#fee2e2' : '#fecdd3');
            stroke = isLast ? '#d97706' : '#ef4444';
          }

          if (isPopped) {
            node(svg, 'circle', { cx, cy, r, fill: '#fee2e2', stroke: '#ef4444', 'stroke-dasharray': '4,4', 'stroke-width': 2 });
            node(svg, 'text', { x: cx, y: cy + 5, 'text-anchor': 'middle', fill: '#ef4444', 'font-size': 13, 'font-weight': 'bold' }, '💥');
            node(svg, 'text', { x: cx, y: cy - 32, 'text-anchor': 'middle', fill: '#ef4444', 'font-size': 11, 'font-weight': 'bold' }, 'popped first');
          } else {
            node(svg, 'circle', { cx, cy, r, fill, stroke, 'stroke-width': isK ? 2.5 : 1.5 });
            node(svg, 'text', { x: cx, y: cy + 5, 'text-anchor': 'middle', fill: '#0f172a', 'font-size': 14, 'font-weight': 'bold' }, s.val[idx]);
            if (isK) {
              node(svg, 'text', { x: cx, y: cy - 32, 'text-anchor': 'middle', fill: isLast ? '#b45309' : '#dc2626', 'font-size': 11, 'font-weight': 'bold' },
                isLast ? 'wall k (bursts last)' : 'bursts first'
              );
            }
          }
        }
      }

      if (!isLast) {
        // Draw Red Coupling Arc if balloon popped
        if (s.stage >= 2) {
          const xLeft = startX + (s.k - 1) * stepX;
          const xRight = startX + (s.k + 1) * stepX;
          const midX = (xLeft + xRight) / 2;
          node(svg, 'path', {
            d: `M ${xLeft} ${cy - 25} Q ${midX} ${cy - 70} ${xRight} ${cy - 25}`,
            fill: 'none', stroke: '#ef4444', 'stroke-width': 2.5, 'stroke-dasharray': '5,3'
          });
          node(svg, 'text', { x: midX, y: cy - 65, 'text-anchor': 'middle', fill: '#dc2626', 'font-size': 12, 'font-weight': 'bold' },
            '⚠️ NOW ADJACENT: Subproblems interact!'
          );
        }

        // Warning Box
        node(svg, 'rect', { x: 50, y: 185, width: 800, height: 70, rx: 6, fill: '#fff1f2', stroke: '#fca5a5' });
        node(svg, 'text', { x: 65, y: 210, fill: '#991b1b', 'font-size': 13, 'font-weight': 'bold' },
          'Why First Burst Fails for Dynamic Programming:'
        );
        node(svg, 'text', { x: 65, y: 232, fill: '#b91c1c', 'font-size': 12 },
          'Popping k first removes the barrier between left and right. Any future burst on the left depends on what remains on the right.'
        );
        node(svg, 'text', { x: 65, y: 248, fill: '#7f1d1d', 'font-size': 11 },
          'State requires full subset bitmask (2ⁿ combinations). DP optimal substructure is destroyed.'
        );
      } else {
        // Last burst: Draw subproblem brackets
        const xI = startX + s.i * stepX;
        const xK = startX + s.k * stepX;
        const xJ = startX + s.j * stepX;

        // Left bracket (i, k)
        if (s.k > s.i + 1) {
          node(svg, 'path', {
            d: `M ${xI + 25} ${cy + 30} L ${xI + 25} ${cy + 45} L ${xK - 25} ${cy + 45} L ${xK - 25} ${cy + 30}`,
            fill: 'none', stroke: '#2563eb', 'stroke-width': 2
          });
          node(svg, 'text', { x: (xI + xK) / 2, y: cy + 62, 'text-anchor': 'middle', fill: '#1d4ed8', 'font-size': 12, 'font-weight': 'bold' },
            'best(i, k)'
          );
        }

        // Right bracket (k, j)
        if (s.j > s.k + 1) {
          node(svg, 'path', {
            d: `M ${xK + 25} ${cy + 30} L ${xK + 25} ${cy + 45} L ${xJ - 25} ${cy + 45} L ${xJ - 25} ${cy + 30}`,
            fill: 'none', stroke: '#16a34a', 'stroke-width': 2
          });
          node(svg, 'text', { x: (xK + xJ) / 2, y: cy + 62, 'text-anchor': 'middle', fill: '#15803d', 'font-size': 12, 'font-weight': 'bold' },
            'best(k, j)'
          );
        }

        // Final burst formula
        node(svg, 'text', { x: xK, y: cy + 85, 'text-anchor': 'middle', fill: '#b45309', 'font-size': 13, 'font-weight': 'bold' },
          `+ val[i] · val[k] · val[j] (${s.val[s.i]} × ${s.val[s.k]} × ${s.val[s.j]} = ${s.val[s.i] * s.val[s.k] * s.val[s.j]})`
        );

        // Success Box
        node(svg, 'rect', { x: 50, y: 195, width: 800, height: 65, rx: 6, fill: '#f0fdf4', stroke: '#86efac' });
        node(svg, 'text', { x: 65, y: 218, fill: '#166534', 'font-size': 13, 'font-weight': 'bold' },
          'Why Last Burst Enables O(n³) Dynamic Programming:'
        );
        node(svg, 'text', { x: 65, y: 238, fill: '#15803d', 'font-size': 12 },
          'k stands as an immovable wall between (i, k) and (k, j) until the very end. The two sides NEVER interact.'
        );
        node(svg, 'text', { x: 65, y: 252, fill: '#166534', 'font-size': 11 },
          'When k finally bursts, its neighbors are guaranteed to be wall i and wall j! Recurrence is clean and polynomial.'
        );
      }

      // Status Bar
      node(svg, 'rect', { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 305, fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, s.msg);
      node(svg, 'text', { x: 25, y: 326, fill: '#64748b', 'font-size': 11 },
        'Discovery move: Work Backwards. Inverting the order of events turns an intractable problem into clean interval DP.'
      );

      status.textContent = s.msg;
    });
  }

  // --- Lab: Stock trading with cooldown state machine ---
  const dpStock = make(
    'State machine for stock trading with cooldown',
    'Stock trading with cooldown state machine',
    '<label>Prices <select class="dp-stock-p"><option value="1,2,3,0,2" selected>[1, 2, 3, 0, 2] (LeetCode 309)</option><option value="1,2,4">[1, 2, 4]</option><option value="3,2,6,5,0,3">[3, 2, 6, 5, 0, 3]</option><option value="2,1,4,5,2,9,7">[2, 1, 4, 5, 2, 9, 7]</option></select></label>'
  );
  if (dpStock) {
    player(dpStock, () => {
      const pStr = dpStock.querySelector('.dp-stock-p')?.value || '1,2,3,0,2';
      const prices = pStr.split(',').map(Number);
      const steps = [];

      let rest = 0;
      let hold = -Infinity;
      let sold = -Infinity;
      const history = [];

      steps.push({
        day: -1, price: null, rest, hold, sold,
        activeTransitions: [],
        history: [],
        prices,
        msg: 'Base State (Day -1): Initial bankroll = 0. rest = 0 (free to buy), hold = -∞ (no share held), sold = -∞.'
      });

      for (let day = 0; day < prices.length; day++) {
        const price = prices[day];
        const prevRest = rest;
        const prevHold = hold;
        const prevSold = sold;

        // Transitions:
        // hold' = max(hold, rest - price)
        const buyProfit = prevRest - price;
        const keepHold = prevHold;
        const newHold = Math.max(keepHold, buyProfit);
        const holdAction = buyProfit > keepHold ? 'buy' : 'keep';

        // sold' = hold + price
        const newSold = prevHold + price;

        // rest' = max(rest, sold)
        const cooldownDone = prevSold;
        const stayIdle = prevRest;
        const newRest = Math.max(stayIdle, cooldownDone);
        const restAction = cooldownDone > stayIdle ? 'cooldown_done' : 'idle';

        rest = newRest;
        hold = newHold;
        sold = newSold;

        const trans = [];
        if (holdAction === 'buy') trans.push('rest_to_hold'); else trans.push('hold_to_hold');
        trans.push('hold_to_sold');
        if (restAction === 'cooldown_done') trans.push('sold_to_rest'); else trans.push('rest_to_rest');

        history.push({
          day, price, rest, hold, sold,
          action: `Day ${day} ($${price}): Hold=${hold} (${holdAction}), Sold=${sold}, Rest=${rest} (${restAction})`
        });

        steps.push({
          day, price, rest, hold, sold,
          prevRest, prevHold, prevSold,
          holdAction, restAction,
          activeTransitions: trans,
          history: JSON.parse(JSON.stringify(history)),
          prices,
          msg: `Day ${day} (Price = $${price}): rest = max(${prevRest}, ${prevSold === -Infinity ? '-∞' : prevSold}) = ${rest}; hold = max(${prevHold === -Infinity ? '-∞' : prevHold}, ${prevRest} - ${price}) = ${hold}; sold = ${prevHold === -Infinity ? '-∞' : prevHold} + ${price} = ${sold}.`
        });
      }

      const bestProfit = Math.max(rest, sold);
      steps.push({
        day: prices.length, price: null, rest, hold, sold,
        activeTransitions: [],
        history: JSON.parse(JSON.stringify(history)),
        prices,
        msg: `Trading finished! Optimal profit = max(rest, sold) = max(${rest}, ${sold}) = ${bestProfit}. Forced cooldown safely prevented illegal consecutive buying!`
      });

      return steps;
    }, (svg, s, status) => {
      arrows(svg, 'stock-arrow');

      // Left Box: State Machine Diagram
      node(svg, 'rect', { x: 10, y: 10, width: 510, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        'Three-State Machine & Transitions'
      );

      // Node coordinates
      const nodesData = [
        { id: 'rest', x: 50, y: 155, w: 110, h: 56, title: 'rest', sub: 'free to buy', val: s.rest },
        { id: 'hold', x: 210, y: 55, w: 110, h: 56, title: 'hold', sub: 'own a share', val: s.hold },
        { id: 'sold', x: 370, y: 155, w: 110, h: 56, title: 'sold', sub: 'sold today', val: s.sold }
      ];

      // Draw Edges
      function drawEdge(id, pathD, label, lx, ly, isActive) {
        node(svg, 'path', {
          d: pathD, fill: 'none',
          stroke: isActive ? '#d97706' : '#94a3b8',
          'stroke-width': isActive ? 3 : 1.5,
          'marker-end': 'url(#stock-arrow)'
        });
        node(svg, 'text', {
          x: lx, y: ly, fill: isActive ? '#b45309' : '#475569',
          'font-size': 11, 'font-weight': isActive ? 'bold' : 'normal', 'text-anchor': 'middle'
        }, label);
      }

      // Edge 1: rest -> rest (loop)
      drawEdge('rest_to_rest', 'M 50 170 C 20 160 20 190 50 185', 'wait', 22, 178, s.activeTransitions.includes('rest_to_rest'));
      // Edge 2: rest -> hold (buy)
      drawEdge('rest_to_hold', 'M 140 155 L 210 105', s.price !== null ? `buy: -$${s.price}` : 'buy: -P', 160, 120, s.activeTransitions.includes('rest_to_hold'));
      // Edge 3: hold -> hold (loop)
      drawEdge('hold_to_hold', 'M 245 55 C 235 25 285 25 275 55', 'keep', 260, 28, s.activeTransitions.includes('hold_to_hold'));
      // Edge 4: hold -> sold (sell)
      drawEdge('hold_to_sold', 'M 320 105 L 390 155', s.price !== null ? `sell: +$${s.price}` : 'sell: +P', 370, 120, s.activeTransitions.includes('hold_to_sold'));
      // Edge 5: sold -> rest (cooldown arc)
      drawEdge('sold_to_rest', 'M 425 211 C 425 255 105 255 105 211', 'cooldown: next day free', 265, 250, s.activeTransitions.includes('sold_to_rest'));

      // Draw Nodes
      nodesData.forEach(nd => {
        const valStr = (nd.val === -Infinity ? '-∞' : (nd.val >= 0 ? `+${nd.val}` : `${nd.val}`));
        let stroke = '#94a3b8';
        if (nd.id === 'rest') { stroke = '#3b82f6'; }
        if (nd.id === 'hold') { stroke = '#d97706'; }
        if (nd.id === 'sold') { stroke = '#dc2626'; }

        node(svg, 'rect', { x: nd.x, y: nd.y, width: nd.w, height: nd.h, rx: 6, fill: '#ffffff', stroke, 'stroke-width': 1.8 });
        node(svg, 'text', { x: nd.x + nd.w / 2, y: nd.y + 18, 'text-anchor': 'middle', fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, nd.title);
        node(svg, 'text', { x: nd.x + nd.w / 2, y: nd.y + 33, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 10 }, nd.sub);
        node(svg, 'text', { x: nd.x + nd.w / 2, y: nd.y + 49, 'text-anchor': 'middle', fill: nd.val >= 0 ? '#166534' : '#b91c1c', 'font-size': 11, 'font-weight': 'bold' }, `val: ${valStr}`);
      });

      // Right Box: Day by Day Trace Table
      node(svg, 'rect', { x: 530, y: 10, width: 360, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 545, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        s.day >= 0 && s.day < s.prices.length
          ? `Trading Day ${s.day} of ${s.prices.length - 1} (Stock Price: $${s.price})`
          : 'Trading Execution Summary'
      );

      // Table Headers
      node(svg, 'text', { x: 545, y: 55, fill: '#64748b', 'font-size': 11, 'font-weight': 'bold' }, 'Day');
      node(svg, 'text', { x: 585, y: 55, fill: '#64748b', 'font-size': 11, 'font-weight': 'bold' }, 'Price');
      node(svg, 'text', { x: 635, y: 55, fill: '#64748b', 'font-size': 11, 'font-weight': 'bold' }, 'Rest');
      node(svg, 'text', { x: 685, y: 55, fill: '#64748b', 'font-size': 11, 'font-weight': 'bold' }, 'Hold');
      node(svg, 'text', { x: 735, y: 55, fill: '#64748b', 'font-size': 11, 'font-weight': 'bold' }, 'Sold');
      node(svg, 'line', { x1: 545, y1: 62, x2: 875, y2: 62, stroke: '#e2e8f0' });

      // Rows
      s.history.slice(-5).forEach((h, idx) => {
        const ry = 78 + idx * 24;
        const isCurrent = (h.day === s.day);
        if (isCurrent) {
          node(svg, 'rect', { x: 540, y: ry - 14, width: 340, height: 20, rx: 3, fill: '#fef3c7' });
        }
        node(svg, 'text', { x: 545, y: ry, fill: '#0f172a', 'font-size': 11 }, `d${h.day}`);
        node(svg, 'text', { x: 585, y: ry, fill: '#0f172a', 'font-size': 11 }, `$${h.price}`);
        node(svg, 'text', { x: 635, y: ry, fill: '#1d4ed8', 'font-size': 11, 'font-weight': 'bold' }, `${h.rest}`);
        node(svg, 'text', { x: 685, y: ry, fill: '#b45309', 'font-size': 11, 'font-weight': 'bold' }, `${h.hold === -Infinity ? '-∞' : h.hold}`);
        node(svg, 'text', { x: 735, y: ry, fill: '#b91c1c', 'font-size': 11, 'font-weight': 'bold' }, `${h.sold === -Infinity ? '-∞' : h.sold}`);
      });

      // Bottom Invariant Box in right panel
      node(svg, 'rect', { x: 540, y: 195, width: 340, height: 65, rx: 6, fill: '#ffffff', stroke: '#e2e8f0' });
      node(svg, 'text', { x: 550, y: 215, fill: '#0f172a', 'font-size': 11, 'font-weight': 'bold' },
        'Cooldown Invariant Enforced by Topology:'
      );
      node(svg, 'text', { x: 550, y: 232, fill: '#475569', 'font-size': 10 },
        'There is NO edge from "sold" directly to "hold".'
      );
      node(svg, 'text', { x: 550, y: 247, fill: '#166534', 'font-size': 10, 'font-weight': 'bold' },
        'After selling, you MUST spend ≥ 1 day in rest before buying!'
      );

      // Status Bar
      node(svg, 'rect', { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 305, fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, s.msg);
      node(svg, 'text', { x: 25, y: 326, fill: '#64748b', 'font-size': 11 },
        'Answer after last day: max(sold, rest). Hold is never optimal because cash from stock was not collected.'
      );

      status.textContent = s.msg;
    });
  }

  // --- Lab 1: Manacher's Algorithm ---
  const manacherLab = make(
    'Manacher mirror: inside the rightmost palindrome',
    "Manacher's Algorithm: Palindrome Radii via Symmetry Mirror",
    '<label>String <select class="man-str"><option value="xcabacdcabacx" selected>xcabacdcabacx (Book figure: center d)</option><option value="abacaba">abacaba</option><option value="aaaaa">aaaaa</option><option value="racecar">racecar</option></select></label>' +
    '<label>Mode <select class="man-mode"><option value="manacher" selected>Manacher with Mirror O(n)</option><option value="naive">Naive Expand-Around-Center O(n²)</option></select></label>'
  );
  if (manacherLab) {
    player(manacherLab, () => {
      const sStr = manacherLab.querySelector('.man-str')?.value || 'xcabacdcabacx';
      const mode = manacherLab.querySelector('.man-mode')?.value || 'manacher';

      const n = sStr.length;
      const d = Array(n).fill(0);
      let c = 0, r = -1;
      let totalComparisons = 0;
      let comparisonsSaved = 0;

      const steps = [];

      steps.push({
        sStr, n, c, r, i: -1, iPrime: -1, d: [...d], mode,
        comparisons: 0, saved: 0,
        msg: `Start: find odd-length palindrome radii for string "${sStr}". Rightmost palindrome boundary r = -1.`
      });

      for (let i = 0; i < n; i++) {
        let k = 0;
        let iPrime = -1;

        if (mode === 'manacher') {
          if (i <= r) {
            iPrime = 2 * c - i;
            const rBound = r - i;
            k = Math.min(d[iPrime], rBound);
            comparisonsSaved += k;

            steps.push({
              sStr, n, c, r, i, iPrime, d: [...d], mode,
              comparisons: totalComparisons, saved: comparisonsSaved,
              inherited: k,
              msg: `Center i=${i} ('${sStr[i]}') is inside [${2*c - r}..${r}] (center c=${c}). Mirror i'=${iPrime} ('${sStr[iPrime]}') has d[i']=${d[iPrime]}. Inherit radius d[i] = min(d[i'], r - i) = min(${d[iPrime]}, ${rBound}) = ${k} with ZERO comparisons!`
            });
          } else {
            steps.push({
              sStr, n, c, r, i, iPrime: -1, d: [...d], mode,
              comparisons: totalComparisons, saved: comparisonsSaved,
              inherited: 0,
              msg: `Center i=${i} ('${sStr[i]}') is past r=${r}. Initial radius d[i] = 0. Expanding from scratch.`
            });
          }
        }

        // Expand past k
        while (i - k - 1 >= 0 && i + k + 1 < n) {
          totalComparisons++;
          if (sStr[i - k - 1] === sStr[i + k + 1]) {
            k++;
          } else {
            break;
          }
        }

        d[i] = k;

        let updated = false;
        if (i + k > r) {
          c = i;
          r = i + k;
          updated = true;
        }

        steps.push({
          sStr, n, c, r, i, iPrime, d: [...d], mode,
          comparisons: totalComparisons, saved: comparisonsSaved,
          updated,
          msg: `Center i=${i} ('${sStr[i]}'): Final radius d[${i}] = ${k} (palindrome "${sStr.slice(i - k, i + k + 1)}").${updated ? ` New rightmost palindrome! c=${c}, r=${r}.` : ''}`
        });
      }

      steps.push({
        sStr, n, c, r, i: n, iPrime: -1, d: [...d], mode,
        comparisons: totalComparisons, saved: comparisonsSaved,
        msg: `Finished! Computed all ${n} palindrome radii in ${totalComparisons} character comparisons (${comparisonsSaved} comparisons saved by symmetry mirror). Strict O(n) linear time!`
      });

      return steps;
    }, (svg, s, status) => {
      // Background box
      node(svg, 'rect', { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });

      // Title & Status
      node(svg, 'text', { x: 25, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        s.mode === 'manacher' ? 'Manacher Mirror Symmetry: d[i] = min(d[2c − i], r − i)' : 'Naive Expand-Around-Center: Redundant Comparisons'
      );

      // Character boxes layout
      const boxW = Math.min(50, 780 / s.n);
      const startX = 450 - (s.n * boxW) / 2;
      const rowY = 70;

      // Draw rightmost palindrome bracket [2c - r .. r]
      if (s.r >= 0 && s.c >= 0) {
        const l = Math.max(0, 2 * s.c - s.r);
        const lx = startX + l * boxW;
        const rx = startX + (s.r + 1) * boxW;
        node(svg, 'rect', {
          x: lx - 2, y: rowY - 14, width: rx - lx + 4, height: 58, rx: 6,
          fill: '#fef3c7', opacity: 0.5, stroke: '#d97706', 'stroke-width': 1.5, 'stroke-dasharray': '4,3'
        });
        node(svg, 'text', { x: (lx + rx) / 2, y: rowY - 20, 'text-anchor': 'middle', fill: '#b45309', 'font-size': 11, 'font-weight': 'bold' },
          `Rightmost palindrome [l=${l} .. r=${s.r}], center c=${s.c}`
        );
      }

      // Draw Character Cells
      for (let idx = 0; idx < s.n; idx++) {
        const bx = startX + idx * boxW;
        const isCenterC = (idx === s.c && s.r >= 0);
        const isCenterI = (idx === s.i);
        const isMirror = (idx === s.iPrime && s.iPrime >= 0);

        let fill = '#ffffff';
        let stroke = '#cbd5e1';
        let strokeW = 1;

        if (isCenterI) {
          fill = '#dcfce7'; stroke = '#16a34a'; strokeW = 2.5;
        } else if (isMirror) {
          fill = '#dbeafe'; stroke = '#2563eb'; strokeW = 2;
        } else if (isCenterC) {
          fill = '#fef08a'; stroke = '#d97706'; strokeW = 2;
        }

        node(svg, 'rect', { x: bx, y: rowY, width: boxW - 4, height: 38, rx: 5, fill, stroke, 'stroke-width': strokeW });
        node(svg, 'text', { x: bx + (boxW - 4) / 2, y: rowY + 24, 'text-anchor': 'middle', fill: '#0f172a', 'font-size': 15, 'font-weight': 'bold' }, s.sStr[idx]);
        node(svg, 'text', { x: bx + (boxW - 4) / 2, y: rowY + 52, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 10 }, idx);
      }

      // Labels for i, c, i'
      if (s.i >= 0 && s.i < s.n) {
        const ix = startX + s.i * boxW + (boxW - 4) / 2;
        node(svg, 'text', { x: ix, y: rowY + 70, 'text-anchor': 'middle', fill: '#16a34a', 'font-size': 12, 'font-weight': 'bold' }, 'i');
      }
      if (s.iPrime >= 0 && s.iPrime < s.n) {
        const ipx = startX + s.iPrime * boxW + (boxW - 4) / 2;
        node(svg, 'text', { x: ipx, y: rowY + 70, 'text-anchor': 'middle', fill: '#2563eb', 'font-size': 12, 'font-weight': 'bold' }, "i' = 2c − i");

        // Arc connecting i' and i
        if (s.i >= 0 && s.i < s.n) {
          const ix = startX + s.i * boxW + (boxW - 4) / 2;
          const midX = (ipx + ix) / 2;
          node(svg, 'path', {
            d: `M ${ipx} ${rowY + 78} Q ${midX} ${rowY + 115} ${ix} ${rowY + 78}`,
            fill: 'none', stroke: '#2563eb', 'stroke-width': 2, 'stroke-dasharray': '3,3'
          });
          node(svg, 'text', { x: midX, y: rowY + 112, 'text-anchor': 'middle', fill: '#1d4ed8', 'font-size': 11, 'font-weight': 'bold' },
            `Inherited radius d[i'] = ${s.d[s.iPrime]}`
          );
        }
      }

      // Radii array row
      const radY = 195;
      node(svg, 'text', { x: 25, y: radY + 18, fill: '#334155', 'font-size': 12, 'font-weight': 'bold' }, 'Radius d:');
      for (let idx = 0; idx < s.n; idx++) {
        const bx = startX + idx * boxW;
        const val = (idx <= s.i && s.i >= 0) ? s.d[idx] : (s.i === s.n ? s.d[idx] : '?');
        const isCurrent = (idx === s.i);

        node(svg, 'rect', {
          x: bx, y: radY, width: boxW - 4, height: 26, rx: 4,
          fill: isCurrent ? '#dcfce7' : '#ffffff',
          stroke: isCurrent ? '#16a34a' : '#cbd5e1'
        });
        node(svg, 'text', {
          x: bx + (boxW - 4) / 2, y: radY + 18, 'text-anchor': 'middle',
          fill: val === '?' ? '#94a3b8' : '#0f172a',
          'font-size': 12, 'font-weight': 'bold'
        }, val);
      }

      // Metrics badge
      node(svg, 'rect', { x: 550, y: 228, width: 330, height: 35, rx: 5, fill: '#ffffff', stroke: '#e2e8f0' });
      node(svg, 'text', { x: 560, y: 250, fill: '#0f172a', 'font-size': 11, 'font-weight': 'bold' },
        `Comparisons: ${s.comparisons} | Saved by Mirror: ${s.saved}`
      );

      // Status Bar
      node(svg, 'rect', { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 305, fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, s.msg);
      node(svg, 'text', { x: 25, y: 326, fill: '#64748b', 'font-size': 11 },
        'Inside a known palindrome, the right half is the left half reversed, so i inherits its mirror\'s radius in O(1).'
      );

      status.textContent = s.msg;
    });
  }

  // --- Lab 2: Aho-Corasick Automaton ---
  const ahoCorasickLab = make(
    'Trie of he, she, his, hers with failure links',
    'Aho-Corasick Automaton: Multi-Pattern Matching with Failure Links',
    '<label>Search Text <select class="ac-text"><option value="ushers" selected>"ushers" (Classic: matches she, he, hers)</option><option value="shishe">"shishe" (Matches his, she, he)</option><option value="hehers">"hehers" (Matches he, hers)</option><option value="hershe">"hershe" (Matches hers, he, she)</option></select></label>'
  );
  if (ahoCorasickLab) {
    player(ahoCorasickLab, () => {
      const text = ahoCorasickLab.querySelector('.ac-text')?.value || 'ushers';

      const trieTransitions = {
        0: { h: 1, s: 2 },
        1: { e: 3, i: 4 },
        2: { h: 5 },
        3: { r: 6 },
        4: { s: 7 },
        5: { e: 8 },
        6: { s: 9 }
      };

      const failLinks = {
        0: 0, 1: 0, 2: 0,
        3: 0, 4: 0,
        5: 1,
        6: 0,
        7: 2,
        8: 3,
        9: 2
      };

      const patternMatches = {
        3: ['he'],
        7: ['his'],
        8: ['she'],
        9: ['hers']
      };

      function getOutputs(nodeId) {
        const matches = [];
        let curr = nodeId;
        while (curr > 0) {
          if (patternMatches[curr]) {
            matches.push(...patternMatches[curr]);
          }
          curr = failLinks[curr];
        }
        return matches;
      }

      const steps = [];
      let currentNode = 0;
      const foundMatches = [];

      steps.push({
        text, charIdx: -1, char: null,
        currentNode: 0, failTraversed: null,
        foundMatches: [],
        msg: `Start search on text "${text}". Automaton begins at root (Node 0). Patterns: ["he", "she", "his", "hers"].`
      });

      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        let node = currentNode;
        const failHops = [];

        while (node > 0 && !trieTransitions[node]?.[ch]) {
          failHops.push({ from: node, to: failLinks[node] });
          node = failLinks[node];
        }

        let nextNode = 0;
        if (trieTransitions[node]?.[ch] !== undefined) {
          nextNode = trieTransitions[node][ch];
        } else {
          nextNode = 0;
        }

        const matchesAtStep = getOutputs(nextNode);
        if (matchesAtStep.length) {
          matchesAtStep.forEach(m => {
            foundMatches.push({ pattern: m, endPos: i, startPos: i - m.length + 1 });
          });
        }

        currentNode = nextNode;

        const matchMsg = matchesAtStep.length
          ? ` 🎯 MATCH FOUND: ${matchesAtStep.map(m => `"${m}"`).join(', ')} ending at index ${i}!`
          : '';

        const failMsg = failHops.length
          ? ` Followed failure link(s): ${failHops.map(h => `${h.from} → ${h.to}`).join(', ')}.`
          : '';

        steps.push({
          text, charIdx: i, char: ch,
          currentNode: nextNode,
          failTraversed: failHops.length ? failHops : null,
          foundMatches: JSON.parse(JSON.stringify(foundMatches)),
          matchesAtStep,
          msg: `Step ${i + 1}: Read '${ch}' (index ${i}).${failMsg} Transition to state ${nextNode}.${matchMsg}`
        });
      }

      steps.push({
        text, charIdx: text.length, char: null,
        currentNode,
        foundMatches: JSON.parse(JSON.stringify(foundMatches)),
        msg: `Finished search! Total matches found: ${foundMatches.length} (${foundMatches.map(m => `"${m.pattern}" @ [${m.startPos}..${m.endPos}]`).join(', ')}). Text pointer never backed up!`
      });

      return steps;
    }, (svg, s, status) => {
      arrows(svg, 'ac-arrow');

      // Left Box: Trie & Automaton Graph
      node(svg, 'rect', { x: 10, y: 10, width: 560, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        'Aho-Corasick Trie with Failure & Output Links'
      );

      const nodes = {
        0: { x: 45, y: 135, label: 'root', pat: false },
        1: { x: 155, y: 75, label: 'h', pat: false },
        2: { x: 155, y: 195, label: 's', pat: false },
        3: { x: 265, y: 50, label: 'he', pat: true },
        4: { x: 265, y: 110, label: 'hi', pat: false },
        5: { x: 265, y: 195, label: 'sh', pat: false },
        6: { x: 375, y: 50, label: 'her', pat: false },
        7: { x: 375, y: 110, label: 'his', pat: true },
        8: { x: 375, y: 195, label: 'she', pat: true },
        9: { x: 485, y: 50, label: 'hers', pat: true }
      };

      const trieEdges = [
        [0, 1, 'h'], [0, 2, 's'],
        [1, 3, 'e'], [1, 4, 'i'],
        [2, 5, 'h'],
        [3, 6, 'r'],
        [4, 7, 's'],
        [5, 8, 'e'],
        [6, 9, 's']
      ];

      trieEdges.forEach(([u, v, ch]) => {
        const nu = nodes[u], nv = nodes[v];
        node(svg, 'line', {
          x1: nu.x + 22, y1: nu.y, x2: nv.x - 22, y2: nv.y,
          stroke: '#475569', 'stroke-width': 1.8, 'marker-end': 'url(#ac-arrow)'
        });
        node(svg, 'text', {
          x: (nu.x + nv.x) / 2, y: (nu.y + nv.y) / 2 - 6,
          fill: '#0f172a', 'font-size': 11, 'font-weight': 'bold', 'text-anchor': 'middle'
        }, ch);
      });

      const failEdges = [
        { from: 5, to: 1, d: 'M 265 180 Q 210 140 165 90' },
        { from: 8, to: 3, d: 'M 375 180 Q 320 120 275 65' },
        { from: 7, to: 2, d: 'M 375 125 Q 270 160 165 195' },
        { from: 9, to: 2, d: 'M 485 65 Q 325 240 165 205' }
      ];

      failEdges.forEach(fe => {
        const isTraversed = s.failTraversed?.some(h => h.from === fe.from && h.to === fe.to);
        node(svg, 'path', {
          d: fe.d, fill: 'none',
          stroke: isTraversed ? '#dc2626' : '#d97706',
          'stroke-width': isTraversed ? 3 : 1.4,
          'stroke-dasharray': '4,3',
          'marker-end': 'url(#ac-arrow)'
        });
      });

      Object.entries(nodes).forEach(([idStr, nd]) => {
        const id = parseInt(idStr, 10);
        const isCurrent = (s.currentNode === id);
        let fill = '#ffffff';
        let stroke = '#cbd5e1';
        let strokeW = 1.5;

        if (isCurrent) {
          fill = '#fef08a'; stroke = '#b45309'; strokeW = 2.5;
        } else if (nd.pat) {
          fill = '#dcfce7'; stroke = '#16a34a'; strokeW = 2;
        }

        node(svg, 'rect', {
          x: nd.x - 24, y: nd.y - 14, width: 48, height: 28, rx: 5,
          fill, stroke, 'stroke-width': strokeW
        });
        node(svg, 'text', {
          x: nd.x, y: nd.y + 4, 'text-anchor': 'middle',
          fill: nd.pat ? '#166534' : '#0f172a',
          'font-size': 11, 'font-weight': isCurrent || nd.pat ? 'bold' : 'normal'
        }, nd.label);
      });

      // Right Box: Stream Ticker & Match Log
      node(svg, 'rect', { x: 580, y: 10, width: 310, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 595, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' }, 'Search Execution & Matches');

      node(svg, 'text', { x: 595, y: 60, fill: '#64748b', 'font-size': 11 }, 'Input Text:');
      for (let ti = 0; ti < s.text.length; ti++) {
        const isPast = ti < s.charIdx;
        const isNow = ti === s.charIdx;
        node(svg, 'rect', {
          x: 595 + ti * 28, y: 70, width: 24, height: 28, rx: 4,
          fill: isNow ? '#fed7aa' : (isPast ? '#e2e8f0' : '#ffffff'),
          stroke: isNow ? '#ea580c' : '#cbd5e1'
        });
        node(svg, 'text', {
          x: 595 + ti * 28 + 12, y: 88, 'text-anchor': 'middle',
          fill: '#0f172a', 'font-size': 13, 'font-weight': isNow ? 'bold' : 'normal'
        }, s.text[ti]);
      }

      node(svg, 'text', { x: 595, y: 122, fill: '#166534', 'font-size': 12, 'font-weight': 'bold' },
        `Matches Detected (${s.foundMatches.length}):`
      );

      s.foundMatches.slice(-4).forEach((m, idx) => {
        const my = 145 + idx * 24;
        node(svg, 'rect', { x: 595, y: my - 14, width: 280, height: 20, rx: 3, fill: '#dcfce7' });
        node(svg, 'text', { x: 605, y: my, fill: '#166534', 'font-size': 11, 'font-weight': 'bold' },
          `✓ "${m.pattern}" @ indices [${m.startPos}..${m.endPos}]`
        );
      });

      node(svg, 'rect', { x: 590, y: 205, width: 290, height: 55, rx: 5, fill: '#ffffff', stroke: '#e2e8f0' });
      node(svg, 'text', { x: 600, y: 224, fill: '#0f172a', 'font-size': 11, 'font-weight': 'bold' },
        'Aho-Corasick Invariant:'
      );
      node(svg, 'text', { x: 600, y: 242, fill: '#475569', 'font-size': 10 },
        'Failure link lands on pattern end → matched!'
      );

      // Status Bar
      node(svg, 'rect', { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 305, fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, s.msg);
      node(svg, 'text', { x: 25, y: 326, fill: '#64748b', 'font-size': 11 },
        'Failure links make the trie behave like KMP for all patterns simultaneously in O(N + total pattern lengths).'
      );

      status.textContent = s.msg;
    });
  }

  // --- Lab 3: Tarjan's Bridges and Cut Vertices ---
  const tarjanLab = make(
    'DFS discovery and low values on two triangles joined by an edge',
    "Tarjan's Bridges and Cut Vertices: DFS Discovery & Low-Link Values",
    '<label>Inspect Edge <select class="tarj-edge"><option value="C-D" selected>Bridge C–D (connects two components)</option><option value="F-G">Bridge F–G (pendant vertex)</option><option value="A-B">Triangle Edge A–B (cycle protected)</option><option value="B-C">Triangle Edge B–C (cycle protected)</option><option value="D-E">Triangle Edge D–E (cycle protected)</option></select></label>'
  );
  if (tarjanLab) {
    player(tarjanLab, () => {
      const edgePick = tarjanLab.querySelector('.tarj-edge')?.value || 'C-D';

      const disc = [0, 1, 2, 3, 4, 5, 6];
      const low =  [0, 0, 0, 3, 3, 3, 6];

      const bridges = ['C-D', 'F-G'];
      const cutVertices = ['C', 'D', 'F'];

      const steps = [];

      steps.push({
        edgePick, stage: 0,
        disc, low, bridges, cutVertices,
        msg: 'Graph: Triangles A–B–C and D–E–F joined by bridge C–D; pendant vertex G attached by bridge F–G.'
      });

      steps.push({
        edgePick, stage: 1,
        disc, low, bridges, cutVertices,
        msg: 'DFS starts at A (disc=0). Back-edge C→A sets low[C]=0, bubbling low=0 through triangle A–B–C. No bridges inside A–B–C.'
      });

      steps.push({
        edgePick, stage: 2,
        disc, low, bridges, cutVertices,
        msg: 'Tree edge C–D: low[D]=3 > disc[C]=2! Nothing in D\'s subtree reaches C or above. Therefore, edge C–D is a BRIDGE!'
      });

      steps.push({
        edgePick, stage: 3,
        disc, low, bridges, cutVertices,
        msg: 'Triangle D–E–F: Back-edge F→D sets low=3 for D, E, F. No bridges inside D–E–F.'
      });

      steps.push({
        edgePick, stage: 4,
        disc, low, bridges, cutVertices,
        msg: 'Tree edge F–G: low[G]=6 > disc[F]=5! G cannot climb back. Therefore, edge F–G is a BRIDGE!'
      });

      const isBridge = bridges.includes(edgePick);
      steps.push({
        edgePick, stage: 5,
        disc, low, bridges, cutVertices,
        msg: isBridge
          ? `Selected edge ${edgePick}: It is a BRIDGE! low[v] > disc[u]. Removing ${edgePick} strictly disconnects the graph into two separate components.`
          : `Selected edge ${edgePick}: NOT a bridge (cycle protected). low[v] ≤ disc[u]. If ${edgePick} fails, traffic reroutes around the cycle!`
      });

      return steps;
    }, (svg, s, status) => {
      arrows(svg, 'tarj-arrow');

      node(svg, 'rect', { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        'DFS Discovery (disc) and Low-link (low) Values on Network'
      );

      const pos = {
        A: [90, 85],
        B: [90, 205],
        C: [210, 145],
        D: [370, 145],
        E: [490, 85],
        F: [490, 205],
        G: [630, 205]
      };

      const edges = [
        { u: 'A', v: 'B', type: 'tree' },
        { u: 'B', v: 'C', type: 'tree' },
        { u: 'C', v: 'A', type: 'back' },
        { u: 'C', v: 'D', type: 'bridge' },
        { u: 'D', v: 'E', type: 'tree' },
        { u: 'E', v: 'F', type: 'tree' },
        { u: 'F', v: 'D', type: 'back' },
        { u: 'F', v: 'G', type: 'bridge' }
      ];

      edges.forEach(e => {
        const [x1, y1] = pos[e.u], [x2, y2] = pos[e.v];
        const edgeName1 = `${e.u}-${e.v}`, edgeName2 = `${e.v}-${e.u}`;
        const isSelected = (s.edgePick === edgeName1 || s.edgePick === edgeName2);
        const isBridge = (e.type === 'bridge');

        let stroke = '#64748b';
        let strokeW = 2;
        let dash = 'none';

        if (e.type === 'back') {
          stroke = '#2563eb';
          dash = '4,3';
        } else if (isBridge) {
          stroke = '#dc2626';
          strokeW = 3.5;
        }

        if (isSelected) {
          stroke = '#ea580c';
          strokeW = 4;
        }

        node(svg, 'line', {
          x1, y1, x2, y2, stroke, 'stroke-width': strokeW, 'stroke-dasharray': dash,
          'marker-end': e.type === 'back' ? 'url(#tarj-arrow)' : 'none'
        });

        if (isBridge) {
          node(svg, 'text', {
            x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 8,
            fill: '#dc2626', 'font-size': 11, 'font-weight': 'bold', 'text-anchor': 'middle'
          }, 'BRIDGE');
        }
      });

      Object.entries(pos).forEach(([name, [x, y]], idx) => {
        const isCut = s.cutVertices.includes(name);
        const dVal = s.disc[idx];
        const lVal = s.low[idx];

        node(svg, 'circle', {
          cx: x, cy: y, r: 22,
          fill: isCut ? '#fee2e2' : '#ffffff',
          stroke: isCut ? '#dc2626' : '#475569',
          'stroke-width': isCut ? 2.5 : 1.5
        });
        node(svg, 'text', {
          x, y: y + 5, 'text-anchor': 'middle',
          fill: '#0f172a', 'font-size': 14, 'font-weight': 'bold'
        }, name);

        const labelY = (y < 120) ? (y - 30) : (y + 38);
        node(svg, 'text', {
          x, y: labelY, 'text-anchor': 'middle',
          fill: '#334155', 'font-size': 10
        }, `disc ${dVal} · low ${lVal}`);

        if (isCut) {
          node(svg, 'text', {
            x, y: labelY + 12, 'text-anchor': 'middle',
            fill: '#b91c1c', 'font-size': 9, 'font-weight': 'bold'
          }, 'cut vertex');
        }
      });

      node(svg, 'rect', { x: 690, y: 40, width: 190, height: 180, rx: 6, fill: '#ffffff', stroke: '#e2e8f0' });
      node(svg, 'text', { x: 705, y: 62, fill: '#0f172a', 'font-size': 12, 'font-weight': 'bold' }, 'Tarjan Invariants:');

      node(svg, 'line', { x1: 705, y1: 85, x2: 735, y2: 85, stroke: '#dc2626', 'stroke-width': 3 });
      node(svg, 'text', { x: 742, y: 89, fill: '#dc2626', 'font-size': 11, 'font-weight': 'bold' }, 'Bridge:');
      node(svg, 'text', { x: 742, y: 104, fill: '#475569', 'font-size': 10 }, 'low[v] > disc[u]');

      node(svg, 'circle', { cx: 720, cy: 130, r: 8, fill: '#fee2e2', stroke: '#dc2626', 'stroke-width': 1.5 });
      node(svg, 'text', { x: 742, y: 134, fill: '#b91c1c', 'font-size': 11, 'font-weight': 'bold' }, 'Cut Vertex:');
      node(svg, 'text', { x: 742, y: 149, fill: '#475569', 'font-size': 10 }, 'low[v] ≥ disc[u]');

      node(svg, 'line', { x1: 705, y1: 175, x2: 735, y2: 175, stroke: '#2563eb', 'stroke-width': 2, 'stroke-dasharray': '3,3' });
      node(svg, 'text', { x: 742, y: 179, fill: '#2563eb', 'font-size': 11 }, 'Back-edge (cycle)');

      // Status Bar
      node(svg, 'rect', { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 305, fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, s.msg);
      node(svg, 'text', { x: 25, y: 326, fill: '#64748b', 'font-size': 11 },
        'low[v] is the highest point reachable by a back-edge from v\'s subtree. If low[v] > disc[u], edge u–v is a bridge.'
      );

      status.textContent = s.msg;
    });
  }

  // --- Lab 4: Ford-Fulkerson Residual Graph & Max Flow ---
  const residualLab = make(
    'Left: flow after path s-a-b-t is stuck at 1',
    'Ford-Fulkerson Max Flow: Residual Graph & Augmenting Paths',
    '<label>Augmentation Path <select class="flow-path"><option value="greedy" selected>Step-by-step: Path 1 s→a→b→t, then Residual Path 2 s→b→a→t</option><option value="direct">Direct disjoint paths: s→a→t and s→b→t</option></select></label>'
  );
  if (residualLab) {
    player(residualLab, () => {
      const mode = residualLab.querySelector('.flow-path')?.value || 'greedy';

      const steps = [];

      if (mode === 'greedy') {
        steps.push({
          step: 0, flow: 0,
          originalFlow: { 's-a': 0, 's-b': 0, 'a-b': 0, 'a-t': 0, 'b-t': 0 },
          residualCap:  { 's-a': 1, 's-b': 1, 'a-b': 1, 'a-t': 1, 'b-t': 1, 'b-a': 0 },
          activePath: [],
          msg: 'Initial state: All forward capacities = 1, flow = 0. We search for augmenting paths from s to t.'
        });

        steps.push({
          step: 1, flow: 1,
          originalFlow: { 's-a': 1, 's-b': 0, 'a-b': 1, 'a-t': 0, 'b-t': 1 },
          residualCap:  { 's-a': 0, 's-b': 1, 'a-b': 0, 'a-t': 1, 'b-t': 0, 'b-a': 1 },
          activePath: ['s-a', 'a-b', 'b-t'],
          msg: 'Augmenting Path 1: Push 1 unit along s → a → b → t. Total flow = 1.'
        });

        steps.push({
          step: 2, flow: 1,
          originalFlow: { 's-a': 1, 's-b': 0, 'a-b': 1, 'a-t': 0, 'b-t': 1 },
          residualCap:  { 's-a': 0, 's-b': 1, 'a-b': 0, 'a-t': 1, 'b-t': 0, 'b-a': 1 },
          activePath: [],
          msg: '⚠️ GREEDY TRAP: In the original network, no forward path from s to t has spare capacity! Greedy search stops here at flow 1.'
        });

        steps.push({
          step: 3, flow: 1,
          originalFlow: { 's-a': 1, 's-b': 0, 'a-b': 1, 'a-t': 0, 'b-t': 1 },
          residualCap:  { 's-a': 0, 's-b': 1, 'a-b': 0, 'a-t': 1, 'b-t': 0, 'b-a': 1 },
          activePath: ['s-b', 'b-a', 'a-t'],
          msg: 'RESIDUAL GRAPH RESCUE: Pushing flow on a→b created a REVERSE EDGE b→a with capacity 1! Augmenting path found: s → b → a → t.'
        });

        steps.push({
          step: 4, flow: 2,
          originalFlow: { 's-a': 1, 's-b': 1, 'a-b': 0, 'a-t': 1, 'b-t': 1 },
          residualCap:  { 's-a': 0, 's-b': 0, 'a-b': 1, 'a-t': 0, 'b-t': 0, 'b-a': 0 },
          activePath: [],
          msg: 'Augment along s → b → a → t: Flow on a→b is CANCELLED (1 - 1 = 0)! Total flow increases to 2 (s→a→t + s→b→t).'
        });

        steps.push({
          step: 5, flow: 2,
          originalFlow: { 's-a': 1, 's-b': 1, 'a-b': 0, 'a-t': 1, 'b-t': 1 },
          residualCap:  { 's-a': 0, 's-b': 0, 'a-b': 1, 'a-t': 0, 'b-t': 0, 'b-a': 0 },
          activePath: [],
          msg: 'Max Flow = 2 reached! No augmenting paths remain in residual graph. Min Cut ({s,a,b} / {t}) capacity = 2.'
        });
      } else {
        steps.push({
          step: 0, flow: 0,
          originalFlow: { 's-a': 0, 's-b': 0, 'a-b': 0, 'a-t': 0, 'b-t': 0 },
          residualCap:  { 's-a': 1, 's-b': 1, 'a-b': 1, 'a-t': 1, 'b-t': 1, 'b-a': 0 },
          activePath: [],
          msg: 'Initial state: All forward capacities = 1, flow = 0.'
        });

        steps.push({
          step: 1, flow: 1,
          originalFlow: { 's-a': 1, 's-b': 0, 'a-b': 0, 'a-t': 1, 'b-t': 0 },
          residualCap:  { 's-a': 0, 's-b': 1, 'a-b': 1, 'a-t': 0, 'b-t': 1, 'b-a': 0 },
          activePath: ['s-a', 'a-t'],
          msg: 'Augment along disjoint path s → a → t. Flow = 1.'
        });

        steps.push({
          step: 2, flow: 2,
          originalFlow: { 's-a': 1, 's-b': 1, 'a-b': 0, 'a-t': 1, 'b-t': 1 },
          residualCap:  { 's-a': 0, 's-b': 0, 'a-b': 1, 'a-t': 0, 'b-t': 0, 'b-a': 0 },
          activePath: ['s-b', 'b-t'],
          msg: 'Augment along disjoint path s → b → t. Flow = 2. Maximum flow achieved directly!'
        });
      }

      return steps;
    }, (svg, s, status) => {
      arrows(svg, 'flow-arr');

      // Left Panel: Original Network
      node(svg, 'rect', { x: 10, y: 10, width: 425, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        `Original Network: Flow / Capacity (Total Flow: ${s.flow})`
      );

      // Right Panel: Residual Graph
      node(svg, 'rect', { x: 465, y: 10, width: 425, height: 260, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 480, y: 32, fill: '#1e293b', 'font-size': 13, 'font-weight': 'bold' },
        'Residual Graph: Remaining & Reverse (Undo) Capacities'
      );

      // Node coordinates Left
      const posL = {
        s: [70, 140],
        a: [200, 75],
        b: [200, 205],
        t: [330, 140]
      };

      // Node coordinates Right
      const posR = {
        s: [525, 140],
        a: [655, 75],
        b: [655, 205],
        t: [785, 140]
      };

      // Draw Left network edges
      const origEdges = [
        ['s', 'a', 's-a'],
        ['s', 'b', 's-b'],
        ['a', 'b', 'a-b'],
        ['a', 't', 'a-t'],
        ['b', 't', 'b-t']
      ];

      origEdges.forEach(([u, v, key]) => {
        const [x1, y1] = posL[u], [x2, y2] = posL[v];
        const f = s.originalFlow[key];
        const isFull = (f === 1);
        const isActive = s.activePath.includes(key);

        node(svg, 'line', {
          x1, y1, x2, y2,
          stroke: isActive ? '#d97706' : (isFull ? '#2563eb' : '#94a3b8'),
          'stroke-width': isActive ? 3.5 : (isFull ? 2.5 : 1.5),
          'marker-end': 'url(#flow-arr)'
        });
        node(svg, 'text', {
          x: (x1 + x2) / 2 + (u === 'a' && v === 'b' ? 14 : 0),
          y: (y1 + y2) / 2 + (u === 'a' && v === 'b' ? 0 : -8),
          fill: isFull ? '#1d4ed8' : '#64748b',
          'font-size': 11, 'font-weight': isFull ? 'bold' : 'normal', 'text-anchor': 'middle'
        }, `${f}/1`);
      });

      // Draw Left nodes
      Object.entries(posL).forEach(([name, [x, y]]) => {
        node(svg, 'circle', { cx: x, cy: y, r: 20, fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.8 });
        node(svg, 'text', { x, y: y + 5, 'text-anchor': 'middle', fill: '#0f172a', 'font-size': 14, 'font-weight': 'bold' }, name);
      });

      // Draw Right residual edges
      const resEdges = [
        ['s', 'a', 's-a', false],
        ['s', 'b', 's-b', false],
        ['a', 'b', 'a-b', false],
        ['b', 'a', 'b-a', true],
        ['a', 't', 'a-t', false],
        ['b', 't', 'b-t', false]
      ];

      resEdges.forEach(([u, v, key, isReverse]) => {
        const cap = s.residualCap[key];
        if (cap > 0 || isReverse) {
          const [x1, y1] = posR[u], [x2, y2] = posR[v];
          const isActive = s.activePath.includes(key);

          node(svg, 'line', {
            x1: isReverse ? x1 + 10 : x1,
            y1,
            x2: isReverse ? x2 + 10 : x2,
            y2,
            stroke: isActive ? '#ea580c' : (isReverse ? '#dc2626' : (cap > 0 ? '#16a34a' : '#cbd5e1')),
            'stroke-width': isActive ? 3.5 : (isReverse ? 2 : 1.5),
            'stroke-dasharray': isReverse ? '4,3' : 'none',
            'marker-end': 'url(#flow-arr)'
          });

          node(svg, 'text', {
            x: (x1 + x2) / 2 + (isReverse ? 38 : (u === 'a' && v === 'b' ? -18 : 0)),
            y: (y1 + y2) / 2 + (u === 'a' && v === 'b' ? 0 : -8),
            fill: isActive ? '#c2410c' : (isReverse ? '#dc2626' : '#166534'),
            'font-size': 11, 'font-weight': 'bold', 'text-anchor': 'middle'
          }, isReverse ? `${cap} (undo a→b)` : `${cap}`);
        }
      });

      // Draw Right nodes
      Object.entries(posR).forEach(([name, [x, y]]) => {
        node(svg, 'circle', { cx: x, cy: y, r: 20, fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.8 });
        node(svg, 'text', { x, y: y + 5, 'text-anchor': 'middle', fill: '#0f172a', 'font-size': 14, 'font-weight': 'bold' }, name);
      });

      // Status Bar
      node(svg, 'rect', { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
      node(svg, 'text', { x: 25, y: 305, fill: '#0f172a', 'font-size': 13, 'font-weight': 'bold' }, s.msg);
      node(svg, 'text', { x: 25, y: 326, fill: '#64748b', 'font-size': 11 },
        'Max-Flow Min-Cut Theorem: Flow is maximum if and only if no augmenting path exists in the residual graph.'
      );

      status.textContent = s.msg;
    });
  }

})();
