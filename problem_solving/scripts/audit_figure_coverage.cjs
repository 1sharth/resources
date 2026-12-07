/* Browser-level structural audit. A companion is evidence of mounting, not correctness. */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const files=[...fs.readdirSync(path.join(root,'mathematics')).filter(f=>f.endsWith('.html')).map(f=>'mathematics/'+f),...fs.readdirSync(path.join(root,'problem_solving/book')).filter(f=>f.endsWith('.html')).map(f=>'problem_solving/book/'+f)];
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=await browser.newPage();await page.route('https://**/*',r=>r.abort());
 const rows=[];
 for(const file of files){
  await page.goto('http://127.0.0.1:8765/'+file,{waitUntil:'domcontentloaded'});
  const result=await page.evaluate(()=>[...document.querySelectorAll('figure')].filter(f=>f.querySelector('svg,img,canvas')).map((f,i)=>{
   const previous=f.previousElementSibling;
   const companion=previous?.matches('.algorithm-lab,.concept-lab,.learning-lab,.diagram-lab,.combinatorics-lab');
   const builtIn=!!f.querySelector('button:not(.fig-expand),input,select,[role="button"]');
   return {index:i+1,id:f.id,label:f.querySelector('svg')?.getAttribute('aria-label')||f.querySelector('figcaption')?.textContent.trim()||f.querySelector('img')?.getAttribute('src')||'unlabelled',mounted:!!companion||builtIn};
  }));rows.push({file,figures:result});
 }
 await browser.close();
 const figures=rows.flatMap(r=>r.figures),mounted=figures.filter(f=>f.mounted).length;
 const lines=['# Runtime figure coverage','','Structural audit only: a nearby companion or built-in control is not proof of useful interaction, correct behavior, or visual quality. Figures outside `<figure>` and prose/code/CSS diagrams need separate inspection.','',`Detected ${figures.length} figures; ${mounted} with nearby/contained controls; ${figures.length-mounted} require inspection.`, ''];
 for(const row of rows){const pending=row.figures.filter(f=>!f.mounted);lines.push(`## ${row.file}`,``,`${row.figures.length-pending.length}/${row.figures.length} figures have detected controls.`, '');for(const f of pending)lines.push(`- Figure ${f.index}${f.id?' (#'+f.id+')':''}: ${f.label.replace(/\s+/g,' ')}`);lines.push('');}
 fs.writeFileSync(path.join(root,'FIGURE_COVERAGE.md'),lines.join('\n'));
 console.log(`Audited ${files.length} HTML pages: ${mounted}/${figures.length} figures have structurally detected controls.`);
})().catch(e=>{console.error(e);process.exit(1)});
