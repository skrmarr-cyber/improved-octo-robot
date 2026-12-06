'use strict';
(()=>{
 const M=HandoffModel,P=PersonalWorkspace,$=id=>document.getElementById(id);
 let starters=[],templates=[],outputs=null;
 const message=t=>{$('handoff-status').textContent=t;};
 const inputs={title:'handoff-title',premise:'handoff-premise',scenes:'handoff-scenes',notes:'handoff-notes',prompt:'handoff-prompt'};
 const select=(id,rows)=>{const e=$(id),old=e.value;e.replaceChildren(new Option('None',''),...rows.map(p=>new Option(p.title,p.id)));if(rows.some(p=>p.id===old))e.value=old;};
 const choices=()=>({project:P.records('projects'),workflow:[...templates,...P.records('workflows')],character:P.records('characters'),prompt:[...starters,...P.prompts()]});
 function refresh(){for(const [kind,rows] of Object.entries(choices()))select('handoff-source-'+kind,rows);}
 function current(){return Object.fromEntries(Object.entries(inputs).map(([key,id])=>[key,$(id).value]));}
 function update(){
  if(!outputs)return;
  const data=current(),invalid=new Set(M.issues(data));
  for(const [key,id] of Object.entries(inputs)){
   $(id+'-count').textContent=data[key].length+' / '+M.limits[key]+(invalid.has(key)?' — revise before copying':'');
   $('copy-'+key).disabled=invalid.has(key)||!data[key].trim();
  }
  $('handoff-download').disabled=invalid.size>0;
 }
 function stale(){if(outputs)message('Sources changed. Generate again to refresh the handoff; the current draft remains editable.');}
 window.addEventListener('workspace-personal-change',()=>{refresh();stale();});
 for(const id of ['handoff-source-project','handoff-source-workflow','handoff-source-character','handoff-source-prompt','handoff-override','handoff-brief'])$(id).addEventListener('input',stale);
 $('handoff-generate').addEventListener('click',()=>{
  if(outputs&&!confirm('Replace the current handoff draft? Copy or download any changes first.'))return;
  try{
   const source=Object.fromEntries(Object.entries(choices()).map(([kind,rows])=>[kind,rows.find(p=>p.id===$('handoff-source-'+kind).value)||null]));
   outputs=M.compose({...source,title:$('handoff-override').value,brief:$('handoff-brief').value});
   for(const [key,id] of Object.entries(inputs))$(id).value=outputs[key];
   $('handoff-output').hidden=false;update();message('Draft prepared locally. Review and copy only the fields you want to transfer.');
  }catch(err){message(err.message);}
 });
 for(const [key,id] of Object.entries(inputs)){
  $(id).addEventListener('input',update);
  $('copy-'+key).addEventListener('click',async()=>{
   const field=$(id);if(!outputs||M.issues(current()).includes(key)||!field.value.trim())return;
   try{await navigator.clipboard.writeText(field.value);message('Copied. Paste into the matching field in your content editor.');}
   catch{field.focus();field.select();message('Clipboard unavailable. Text selected; copy manually.');}
  });
 }
 $('handoff-download').addEventListener('click',()=>{
  const data=current();if(!outputs||M.issues(data).length)return;
  const url=URL.createObjectURL(new Blob([M.asText(data)],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='production-handoff.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Text file download requested. This is a reference file, not an automatic import.');
 });
 $('handoff-clear').addEventListener('click',()=>{
  if(outputs&&!confirm('Clear this unsaved handoff draft?'))return;
  outputs=null;for(const id of Object.values(inputs))$(id).value='';
  for(const id of ['handoff-source-project','handoff-source-workflow','handoff-source-character','handoff-source-prompt','handoff-override','handoff-brief'])$(id).value='';
  $('handoff-output').hidden=true;message('Draft cleared; saved Workspace records were not changed.');
 });
 $('handoff-open').addEventListener('click',()=>{
  try{const origin=M.localOrigin($('handoff-origin').value);
   const here=new URL(location.href);if(origin===here.origin||(here.port===new URL(origin).port&&['127.0.0.1','localhost','[::1]'].includes(here.hostname))){message('That port is already in use by AI Workspace. Run Workspace on port 3001 and your content editor on 3000.');return;}
   const a=document.createElement('a');a.href=origin+'/';a.target='_blank';a.rel='noopener noreferrer';a.click();message('Opened local editor address. Sign in there if required.');
  }catch(err){message(err.message);}
 });
 async function read(name){const r=await fetch('/data/'+name+'.json');if(!r.ok)throw Error('Load failed');const rows=await r.json();if(!Array.isArray(rows))throw Error('Invalid data');return rows;}
 refresh();
 Promise.allSettled([Promise.all(['video','music','coding','productivity'].map(read)),read('workflows')]).then(result=>{
  if(result[0].status==='fulfilled')starters=result[0].value.flat();
  if(result[1].status==='fulfilled')templates=result[1].value;
  refresh();if(result.some(x=>x.status==='rejected'))message('Some starter records could not load. Personal records and manual drafting still work.');
 });
})();
