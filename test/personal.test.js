'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),M=require('../public/workspace-model');
const p={id:'local-prompt',title:'My prompt',category:'video',tool:'Test',tags:['camera'],prompt:'<script>literal text</script>'};
test('personal prompt create, edit, remove and roundtrip',()=>{
 const original=M.empty(),one=M.save(original,'prompts',p),two=M.save(one,'prompts',{...p,title:'Updated'});
 assert.equal(original.prompts.length,0);assert.equal(two.prompts.length,1);assert.equal(two.prompts[0].title,'Updated');assert.equal(M.parse(JSON.stringify(two)).prompts[0].prompt,p.prompt);assert.equal(M.remove(two,'prompts',p.id).prompts.length,0);
});
test('project and character records roundtrip',()=>{
 let s=M.save(M.empty(),'projects',{id:'local-project',title:'Project',category:'music',status:'active',next:'Record',notes:''});
 s=M.save(s,'characters',{id:'local-character',title:'Character',appearance:'Original design',continuity:'Keep wardrobe'});
 assert.deepEqual(M.parse(JSON.stringify(s)),s);
});
test('reject invalid, oversized, duplicate and starter IDs',()=>{
 for(const input of [{...M.empty(),version:99},{...M.empty(),prompts:[{...p,id:'scene-director'}]},{...M.empty(),prompts:[p,p]},{...M.empty(),prompts:[{...p,category:'bad'}]},{...M.empty(),prompts:[{...p,prompt:'x'.repeat(12001)}]}])assert.throws(()=>M.validate(input));
 assert.throws(()=>M.parse('x'.repeat(M.MAX_BYTES+1)));assert.throws(()=>M.parse('{'));
});
