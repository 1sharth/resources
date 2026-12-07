/* Dependency-free explorers; static illustrations remain available below. */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `.diagram-lab{border:1px solid #8491a0;border-radius:12px;padding:18px;margin:24px 0;color:inherit}.diagram-lab button,.diagram-lab select{font:inherit;padding:6px 12px;margin:6px;border-radius:6px}.diagram-lab svg{display:block;width:100%;height:auto;max-width:760px}.diagram-lab label{display:inline-block;margin:8px}.diagram-lab input{vertical-align:middle}.diagram-lab :focus-visible{outline:3px solid #dd8700;outline-offset:3px}`;
  document.head.append(style);
  function lab(anchor, title, controls) {
    const root = document.createElement('section');
    root.className = 'diagram-lab';
    root.innerHTML = `<h3>${title}</h3>${controls}<svg viewBox="0 0 760 260" role="img" aria-label="${title}"></svg><p role="status" aria-live="polite"></p>`;
    anchor.before(root);
    return root;
  }
  const ns = 'http://www.w3.org/2000/svg';
  function shape(svg, tag, attrs, text) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k,v]) => node.setAttribute(k,v));
    if (text !== undefined) node.textContent = text;
    svg.append(node); return node;
  }
  if (location.pathname.endsWith('dsa-binary-search.html')) {
    const anchor = document.querySelector('figure.fig-wide');
    if (anchor) {
      const root = lab(anchor, 'Try the binary-search invariant', '<label>First True (10 means none) <input type="range" min="0" max="10" value="5"></label><button data-step>Step</button><button data-play>Play</button><button data-reset>Reset</button>');
      const svg = root.querySelector('svg'), slider = root.querySelector('input'), status = root.querySelector('[role=status]');
      const step = root.querySelector('[data-step]'), play = root.querySelector('[data-play]');
      let lo=0, hi=10, timer=null, message='Choose a boundary, then predict the midpoint before stepping.';
      function stop(){ clearInterval(timer); timer=null; play.textContent='Play'; }
      function draw(){
        svg.replaceChildren();
        for(let i=0;i<=10;i++){
          const x=15+i*67, fill=i<lo?'#f8b4b4':i>=hi?'#a4d8f5':'#e2e5ea';
          shape(svg,'rect',{x,y:65,width:59,height:62,rx:6,fill,stroke:'#475569'});
          shape(svg,'text',{x:x+29,y:90,'text-anchor':'middle',fill:'#172033'},i===10?'end':i);
          shape(svg,'text',{x:x+29,y:114,'text-anchor':'middle',fill:'#172033'},i===10?'—':i>=+slider.value?'T':'F');
          if(i===lo) shape(svg,'text',{x:x+29,y:150,'text-anchor':'middle',fill:'currentColor'},'lo');
          if(i===hi) shape(svg,'text',{x:x+29,y:175,'text-anchor':'middle',fill:'currentColor'},'hi');
        }
        if(lo<hi) shape(svg,'text',{x:44+67*Math.floor((lo+hi)/2),y:45,'text-anchor':'middle',fill:'currentColor'},'mid ↓');
        shape(svg,'text',{x:15,y:220,fill:'currentColor'},'Red: known False • Blue: known True • Grey: not yet established');
        status.textContent=`First True = ${slider.value}. [lo, hi) = [${lo}, ${hi}). ${message}`;
        step.disabled=play.disabled=lo===hi;
      }
      function advance(){if(lo===hi)return; const mid=Math.floor((lo+hi)/2), yes=mid>=+slider.value; if(yes)hi=mid;else lo=mid+1;message=`P(${mid}) is ${yes?'True: hi = mid.':'False: lo = mid + 1.'}`;if(lo===hi){message+=lo===10?' Finished: no True value.':` Finished: first True is ${lo}.`;stop();}draw();}
      step.onclick=advance;
      play.onclick=()=>{if(timer){stop();return;}play.textContent='Pause';timer=setInterval(advance,900);};
      function reset(){stop();lo=0;hi=10;message='Predict the midpoint, then step.';draw();}
      slider.oninput=reset;root.querySelector('[data-reset]').onclick=reset;
      document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});draw();
    }
  }
  const anchor = document.getElementById('conjugateYoung') || [...document.querySelectorAll('p')].find(p => p.textContent.includes('A Ferrers diagram represents') || p.id==='p-907');
  if(anchor){
    const root=lab(anchor,'Transpose a Ferrers diagram','<label>Partition <select><option>5,3,3,2</option><option>4,4,3,1,1</option><option>5,3,2,1</option><option>6,4,2</option><option>4,4,4</option><option>7,1,1,1</option></select></label><label>Transpose <input type="range" min="0" max="100" value="0"></label><button>Animate transpose</button>');
    const svg=root.querySelector('svg'), select=root.querySelector('select'), slider=root.querySelector('input'), status=root.querySelector('[role=status]'), button=root.querySelector('button');
    let frame=null;
    function draw(){
      svg.replaceChildren();const parts=select.value.split(',').map(Number), conjugate=Array.from({length:parts[0]},(_,i)=>parts.filter(n=>n>i).length), t=+slider.value/100;
      shape(svg,'path',{d:'M 24 24 L 248 248',stroke:'#8491a0','stroke-dasharray':'5 5',fill:'none'});
      parts.forEach((n,r)=>{for(let c=0;c<n;c++)shape(svg,'circle',{cx:40+28*((1-t)*c+t*r),cy:40+28*((1-t)*r+t*c),r:10,fill:['#2563eb','#c2410c','#15803d','#9333ea'][r%4],stroke:'#fff'});});
      shape(svg,'text',{x:290,y:70,fill:'currentColor'},`Original: ${parts.join(' + ')}`);
      shape(svg,'text',{x:290,y:105,fill:'currentColor'},`Conjugate: ${conjugate.join(' + ')}`);
      status.textContent=`${slider.value}% transposed. ${parts.reduce((a,b)=>a+b,0)} dots are preserved. Rows become columns: ${parts.length} rows ↔ largest part ${conjugate[0]}.`;
    }
    function cancel(){cancelAnimationFrame(frame);frame=null;button.textContent='Animate transpose';}
    slider.oninput=()=>{cancel();draw();};select.onchange=()=>{cancel();slider.value=0;draw();};
    button.onclick=()=>{if(frame!==null){cancel();return;}const start=performance.now(), from=+slider.value, to=from<100?100:0;button.textContent='Pause';function tick(now){const t=Math.min(1,(now-start)/1400);slider.value=Math.round(from+(to-from)*t);draw();if(t<1)frame=requestAnimationFrame(tick);else cancel();}if(matchMedia('(prefers-reduced-motion: reduce)').matches){slider.value=to;draw();cancel();}else frame=requestAnimationFrame(tick);};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});draw();
  }
})();
