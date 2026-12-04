'use strict';
(()=>{
 const M=globalThis.WorkspaceModel, key='ai-workspace-personal-v1', el=id=>document.getElementById(id);
 let state=M.empty(), storageBlocked=false;
 const notify=msg=>{el('personal-message').textContent=msg;};
 try{const raw=localStorage.getItem(key);if(raw)state=M.parse(raw);}catch{storageBlocked=true;}
 function commit(next){
  if(storageBlocked){notify('Storage could not be read. Export any visible data and check browser storage before making changes.');return false;}
  try{localStorage.setItem(key,JSON.stringify(next));}catch{notify('Unable to save: browser storage is unavailable or full. No changes were made.');return false;}
  state=next;refresh();return true;
 }
 const fields={
  prompts:[['title','Title','text',120],['category','Category','category'],['tool','AI tool','text',120],['tags','Tags (comma separated)','text',800],['prompt','Prompt text','textarea',12000]],
  projects:[['title','Project name','text',120],['category','Category','category'],['status','Status','status'],['next','Next action','textarea',2000],['notes','Notes','textarea',8000]],
  tools:[['title','Tool name','text',120],['category','Category','category'],['url','Official HTTPS website','text',1000],['cost','Cost label (your own assessment)','cost'],['notes','Notes','textarea',4000]],
  characters:[['title','Character name','text',120],['appearance','Appearance / reference description','textarea',8000],['continuity','Fixed traits, wardrobe and movement','textarea',8000]]
 };
 const options={category:['video','music','coding','productivity'],status:['idea','active','blocked','done'],cost:['verify','free','freemium','paid','open-source']};
 const names={prompts:'prompt',projects:'project',characters:'character',tools:'tool'};
 const node=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
 const btn=(label,fn)=>{const b=node('button',label);b.type='button';b.addEventListener('click',fn);return b;};
 let editing=null;
 function newId(){return 'local-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));}
 function openEditor(kind,record={},duplicate=false){
  editing={kind,id:duplicate||!record.id?newId():record.id};
  el('editor-title').textContent=(duplicate?'Duplicate ':record.id?'Edit ':'New ')+names[kind];
  const form=el('editor-fields');form.replaceChildren();
  for(const [name,label,type,max] of fields[kind]){
   const wrap=node('label',label,'field'),input=node(type==='textarea'?'textarea':options[type]?'select':'input');
   input.name=name;if(options[type])for(const v of options[type]){const o=node('option',v);o.value=v;input.append(o);}
   else{if(type==='text')input.type='text';input.maxLength=max;input.required=['title','tool','prompt','appearance'].includes(name);if(type==='textarea')input.rows=name==='prompt'?8:4;}
   input.value=Array.isArray(record[name])?record[name].join(', '):record[name]??options[type]?.[0]??'';
   wrap.append(input);form.append(wrap);
  }
  el('editor-error').textContent='';el('editor').showModal();form.querySelector('input,textarea,select')?.focus();
 }
 el('editor-form').addEventListener('submit',e=>{
  e.preventDefault();if(!editing)return;
  const data=Object.fromEntries(new FormData(e.currentTarget));
  if(editing.kind==='prompts')data.tags=data.tags.split(',').map(x=>x.trim()).filter(Boolean);
  try{const next=M.save(state,editing.kind,{...data,id:editing.id});if(commit(next)){el('editor').close();notify('Saved on this browser.');}else el('editor-error').textContent='Could not save. See storage notice.';}
  catch(err){el('editor-error').textContent=err.message;}
 });
 el('cancel-edit').addEventListener('click',()=>el('editor').close());
 el('editor').addEventListener('close',()=>editing=null);
 function del(kind,record){if(confirm('Delete '+record.title+' from this browser?')){if(commit(M.remove(state,kind,record.id)))notify('Deleted.');}}
 function recordCard(kind,p){
  const a=node('article',undefined,'card'),h=node('h3',p.title);a.append(h);
  if(kind==='projects')a.append(node('p',p.category+' · '+p.status),node('p','Next: '+(p.next||'Not set')));
  const detail=node('details'),summary=node('summary',kind==='projects'?'Notes':'Character profile'),body=node('div',kind==='projects'?(p.notes||'No notes'):[p.appearance,p.continuity].filter(Boolean).join('\n\n'),'prompt');detail.append(summary,body);a.append(detail);
  const actions=node('div',undefined,'actions');actions.append(btn('Edit',()=>openEditor(kind,p)),btn('Delete',()=>del(kind,p)));a.append(actions);return a;
 }
 function refresh(){
  for(const kind of ['projects','characters']){
   const target=el(kind+'-cards');target.replaceChildren(...state[kind].map(p=>recordCard(kind,p)));
   if(!state[kind].length)target.append(node('p','Nothing here yet. Add your first '+names[kind]+'.','empty'));
   el(kind+'-count').textContent=state[kind].length;
  }
  el('custom-count').textContent=state.prompts.length;
  window.dispatchEvent(new Event('workspace-personal-change'));
 }
 for(const kind of Object.keys(fields))el('add-'+kind).addEventListener('click',()=>openEditor(kind));
 el('export-workspace').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(state)],{type:'application/json'}),url=URL.createObjectURL(blob),a=node('a');
  a.href=url;a.download='ai-workspace-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Backup download requested. Keep it somewhere safe.');
 });
 el('import-workspace').addEventListener('change',async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  try{if(file.size>M.MAX_BYTES)throw Error('Backup exceeds 2 MB.');
   const next=M.parse(await file.text());
   if(!confirm('Replace your personal workspace with '+next.prompts.length+' prompts, '+next.projects.length+' projects and '+next.characters.length+' characters, '+next.tools.length+' tools and '+next.workflows.length+' workflows? Export your current workspace first if needed.'))return;
   if(commit(next))notify('Backup restored. Starter records are unchanged.');
  }catch(err){notify('Import rejected: '+err.message);}
 });
 globalThis.PersonalWorkspace={prompts:()=>state.prompts.slice(),edit:p=>openEditor('prompts',p,!p.id.startsWith('local-')),remove:p=>del('prompts',p),records:kind=>state[kind].slice(),save:(kind,record)=>{try{return commit(M.save(state,kind,record));}catch(e){notify(e.message);return false;}},delete:(kind,record)=>del(kind,record),editTool:p=>openEditor('tools',p,!p.id.startsWith('local-')),newId,notify};
 if(storageBlocked)notify('Existing browser storage could not be read. No personal changes will be saved until this is resolved.');
 refresh();
})();
