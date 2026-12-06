'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),M=require('../public/handoff-model');
const fs=require('node:fs');
test('compose selected records without changing them or inventing generated output',()=>{
 const source={project:{title:'Project',notes:'My brief',next:'Review'},workflow:{title:'Plan',steps:[{title:'First',tool:'Editor',instructions:'Edit',done:true,promptId:'review'}]},character:{title:'Hero',appearance:'Original design',continuity:'Same coat'},prompt:{title:'Prompt',prompt:'<script>literal</script>'}};
 const before=JSON.stringify(source),v=M.compose(source);assert.equal(JSON.stringify(source),before);assert.equal(v.title,'Project');assert.match(v.premise,/My brief/);assert.match(v.scenes,/First/);assert.match(v.scenes,/Same coat/);assert.match(v.scenes,/marked complete/);assert.match(v.notes,/Production plan/);assert.equal(v.prompt,source.prompt.prompt);assert.deepEqual(M.issues(v),[]);assert.match(M.asText(v),/reference only/);
});
test('manual title, missing source, and over-limit fields are explicit',()=>{
 assert.throws(()=>M.compose({}));const v=M.compose({title:'x'.repeat(101),brief:'y'.repeat(5001)});assert.equal(v.title.length,101);assert.deepEqual(M.issues(v),['title','premise','notes']);assert.equal(M.compose({title:'Manual'}).title,'Manual');
});
test('loopback launcher rejects remote hosts, embedded credentials and ambiguous destinations',()=>{
 for(const value of ['https://example.com','javascript:alert(1)','http://127.0.0.1.evil.example','http://localhost@evil.example','http://user:pass@localhost:3000','http://localhost:3000/?token=x','http://localhost:3000/#secret','http://localhost:3000/api'])assert.throws(()=>M.localOrigin(value));
 assert.equal(M.localOrigin('http://127.0.0.1:3000'),'http://127.0.0.1:3000');assert.equal(M.localOrigin('http://localhost:3001/'),'http://localhost:3001');assert.equal(M.localOrigin('http://[::1]:3000'),'http://[::1]:3000');
});
test('handoff UI has required controls and scripts, no inline handlers',()=>{
 const html=fs.readFileSync(require('node:path').join(__dirname,'../public/index.html'),'utf8');
 for(const id of ['handoff','handoff-generate','handoff-open','handoff-clear','handoff-download','handoff-source-project','handoff-source-workflow','handoff-source-character','handoff-source-prompt',...Object.keys(M.limits).flatMap(k=>['handoff-'+k,'handoff-'+k+'-count','copy-'+k])])assert.ok(html.includes('id="'+id+'"'),id);
 assert.match(html,/<script src="\/handoff-model.js" defer><\/script>/);assert.match(html,/<script src="\/handoff.js" defer><\/script>/);assert.doesNotMatch(html,/\son(?:click|submit|change)=/i);
});
