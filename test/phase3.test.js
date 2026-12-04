'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),M=require('../public/workspace-model');
const tools=require('../data/tools.json'),templates=require('../data/workflows.json');
const cats=['video','music','coding','productivity'];
const ids=new Set(cats.flatMap(c=>require('../data/'+c+'.json').map(p=>p.id)));
test('v1 backups migrate without losing records',()=>{
 const p={id:'local-p',title:'Old prompt',category:'video',tool:'Tool',tags:[],prompt:'text'};
 const s=M.parse(JSON.stringify({version:1,prompts:[p],projects:[],characters:[]}));
 assert.equal(s.version,2);assert.deepEqual(s.prompts,[p]);assert.deepEqual(s.tools,[]);assert.deepEqual(s.workflows,[]);
});
test('tool CRUD and URL validation',()=>{
 const p={id:'local-tool',title:'Example',category:'music',url:'https://example.com/',cost:'verify',notes:''};
 let s=M.save(M.empty(),'tools',p);assert.deepEqual(M.parse(JSON.stringify(s)),s);
 s=M.save(s,'tools',{...p,cost:'paid'});assert.equal(s.tools[0].cost,'paid');assert.equal(M.remove(s,'tools',p.id).tools.length,0);
 for(const url of ['javascript:alert(1)','http://example.com','https://user:pass@example.com','data:text/html,x'])assert.throws(()=>M.save(M.empty(),'tools',{...p,url}));
});
test('workflow order, progress, validation and backup',()=>{
 const steps=[{title:'First',tool:'',instructions:'',promptId:'scene-director',done:false},{title:'Second',tool:'',instructions:'',promptId:'',done:true}];
 const w={id:'local-w',title:'Workflow',category:'video',steps};
 let s=M.save(M.empty(),'workflows',w);
 s=M.save(s,'workflows',{...w,steps:M.moveStep(steps,1,0)});
 assert.equal(s.workflows[0].steps[0].title,'Second');assert.equal(s.workflows[0].steps[0].done,true);
 assert.deepEqual(M.parse(JSON.stringify(s)),s);assert.equal(steps[0].title,'First');
 assert.throws(()=>M.save(s,'workflows',{...w,steps:Array(51).fill(steps[0])}));
 assert.throws(()=>M.save(s,'workflows',{...w,steps:[{...steps[0],done:'yes'}]}));
});
test('starter catalog and workflows have valid references',()=>{
 assert.equal(tools.length,12);assert.equal(templates.length,4);
 assert.equal(new Set(tools.map(x=>x.id)).size,tools.length);
 for(const t of tools){M.save(M.empty(),'tools',{...t,id:'local-'+t.id});assert.equal(t.cost,'verify');}
 for(const w of templates){M.save(M.empty(),'workflows',{...w,id:'local-'+w.id});for(const s of w.steps){assert.ok(!s.done);assert.ok(!s.promptId||ids.has(s.promptId));}}
});
