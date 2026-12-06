'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('../index');
const cats=['video','music','coding','productivity'];
test('all four prompt libraries are valid and globally unique',async()=>{
 const ids=new Set();
 for(const c of cats){
  const rows=JSON.parse(await readFile(path.join(__dirname,'../data',c+'.json'),'utf8'));
  assert.ok(rows.length>=6);
  for(const p of rows){assert.match(p.id,/^[a-z0-9-]+$/);assert.ok(!ids.has(p.id));ids.add(p.id);assert.equal(p.category,c);assert.ok(p.title&&p.tool&&p.prompt.length>80);assert.ok(Array.isArray(p.tags)&&p.tags.every(t=>typeof t==='string'));}
 }
 assert.equal(ids.size,25);
});
test('server serves only allowed routes and sends security headers',async t=>{
 const server=createServer(); await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 for(const url of ['/','/app.js','/handoff.js','/handoff-model.js','/planner.js','/data/tools.json','/data/workflows.json','/workspace-model.js','/personal.js','/css/main.css','/logo.svg',...cats.map(c=>'/data/'+c+'.json')]){
  const r=await fetch(base+url);assert.equal(r.status,200);assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);await r.text();
 }
 const head=await fetch(base+'/',{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
 for(const url of ['/LICENSE','/.env','/package.json','/data/unknown.json','/%2e%2e%2fLICENSE','/index.js']){const r=await fetch(base+url);assert.equal(r.status,404);await r.text();}
 const post=await fetch(base+'/',{method:'POST'});assert.equal(post.status,405);assert.equal(post.headers.get('allow'),'GET, HEAD');await post.text();
});
