'use strict';
(()=>{
 const M=WorkspaceModel,P=PersonalWorkspace,$=id=>document.getElementById(id);
 let catalog=[],templates=[],starterPrompts=[],draft=null,loadErrors=[];
 const cats=['video','music','coding','productivity'];
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const button=(text,fn)=>{const b=node('button',text);b.type='button';b.addEventListener('click',fn);return b;};
 const allTools=()=>[...catalog,...P.records('tools')];
 const allPrompts=()=>[...starterPrompts,...P.prompts()];
 function toolCard(p){
  const a=node('article',undefined,'card');a.append(node('span',p.category,'category '+p.category),node('h3',p.title),node('p',p.cost==='verify'?'Pricing: check provider':'Cost label: '+p.cost),node('p',p.notes));
  const actions=node('div',undefined,'actions');
  if(p.url){try{const href=M.safeURL(p.url);if(href){const link=node('a','Official website','tool-link');link.href=href;link.target='_blank';link.rel='noopener noreferrer';actions.append(link);}}catch{}}
  const personal=p.id.startsWith('local-');actions.append(button(personal?'Edit':'Duplicate',()=>P.editTool(p)));
  if(personal)actions.append(button('Delete',()=>P.delete('tools',p)));a.append(actions);return a;
 }
 function renderTools(){
  const q=$('tool-search').value.toLowerCase().trim(),c=$('tool-category').value,cost=$('tool-cost').value;
  const items=allTools().filter(p=>(c==='all'||p.category===c)&&(cost==='all'||p.cost===cost)&&[p.title,p.notes,p.category].join(' ').toLowerCase().includes(q));
  $('tool-cards').replaceChildren(...items.map(toolCard));$('tool-count').textContent=allTools().length;$('tool-results').textContent=items.length+' matching tools'+(loadErrors.includes('tools')?' · Starter directory unavailable':'');
 }
 function workflowCard(w,isTemplate){
  const a=node('article',undefined,'card'),done=w.steps.filter(s=>s.done).length;a.append(node('span',w.category,'category '+w.category),node('h3',w.title),node('p',isTemplate?w.steps.length+' steps · Starter template':done+' / '+w.steps.length+' completed'));
  const ol=node('ol',undefined,'workflow-steps');
  w.steps.forEach((s,i)=>{
   const li=node('li'),label=node('label',undefined,'step-check');
   if(!isTemplate){const cb=node('input');cb.type='checkbox';cb.checked=s.done;cb.addEventListener('change',()=>{const steps=w.steps.map((x,j)=>j===i?{...x,done:cb.checked}:x);if(!P.save('workflows',{...w,steps}))cb.checked=s.done;});label.append(cb);}
   label.append(node('span',s.title+(s.tool?' · '+s.tool:'')));li.append(label);
   if(s.instructions)li.append(node('p',s.instructions));
   if(s.promptId){const match=allPrompts().find(p=>p.id===s.promptId);if(match){const d=node('details');d.append(node('summary','Linked prompt: '+match.title),node('div',match.prompt,'prompt'));li.append(d);}else li.append(node('p','Linked prompt unavailable: '+s.promptId));}
   ol.append(li);
  });a.append(ol);
  const actions=node('div',undefined,'actions');actions.append(button(isTemplate?'Use template':'Edit workflow',()=>open(w,isTemplate)));
  if(!isTemplate){actions.append(button('Duplicate',()=>open(w,true)),button('Reset checklist',()=>{if(confirm('Reset all completion marks?'))P.save('workflows',{...w,steps:w.steps.map(s=>({...s,done:false}))});}),button('Delete',()=>P.delete('workflows',w)));}
  a.append(actions);return a;
 }
 function renderWorkflows(){
  const items=P.records('workflows');$('workflow-count').textContent=items.length;$('workflow-cards').replaceChildren(...items.map(w=>workflowCard(w,false)));
  if(!items.length)$('workflow-cards').append(node('p','Create a workflow or use a starter template.','empty'));
  $('template-cards').replaceChildren(...templates.map(w=>workflowCard(w,true)));
  if(loadErrors.includes('workflows'))$('template-cards').append(node('p','Starter templates unavailable. Personal workflows still work.'));
 }
 function render(){renderTools();renderWorkflows();}
 function field(label,value,onChange,max,textarea=false){
  const wrap=node('label',label,'field'),input=node(textarea?'textarea':'input');input.value=value;input.maxLength=max;if(textarea)input.rows=3;input.addEventListener('input',()=>onChange(input.value));wrap.append(input);return wrap;
 }
 function selection(label,value,entries,onChange){
  const wrap=node('label',label,'field'),select=node('select');for(const [id,name] of entries){const o=node('option',name);o.value=id;select.append(o);}
  if(value&&!entries.some(([id])=>id===value)){const o=node('option','Missing: '+value);o.value=value;select.append(o);}
  select.value=value;select.addEventListener('change',()=>onChange(select.value));wrap.append(select);return wrap;
 }
 function renderEditor(){
  const container=$('step-editor');container.replaceChildren();
  draft.steps.forEach((s,i)=>{
   const item=node('section',undefined,'card');item.append(node('h3','Step '+(i+1)),
   field('Step name',s.title,v=>s.title=v,120),field('Tool name',s.tool,v=>s.tool=v,120),
   selection('Choose a directory tool','',[['','Optional: select a tool'],...allTools().map(t=>[t.title,t.title])],v=>{if(v){s.tool=v;renderEditor();}}),
   field('Instructions',s.instructions,v=>s.instructions=v,4000,true),
   selection('Linked prompt',s.promptId,[['','None'],...allPrompts().map(p=>[p.id,p.title])],v=>s.promptId=v));
   const actions=node('div',undefined,'actions'),up=button('Move up',()=>{draft.steps=M.moveStep(draft.steps,i,i-1);renderEditor();}),down=button('Move down',()=>{draft.steps=M.moveStep(draft.steps,i,i+1);renderEditor();});
   up.disabled=i===0;down.disabled=i===draft.steps.length-1;actions.append(up,down,button('Remove step',()=>{draft.steps.splice(i,1);renderEditor();}));item.append(actions);container.append(item);
  });
  $('add-step').disabled=draft.steps.length>=50;
 }
 function open(w={},duplicate=false){
  draft={id:duplicate||!w.id?P.newId():w.id,title:w.title||'',category:w.category||'video',steps:(w.steps||[]).map(s=>({...s,done:duplicate?false:s.done}))};
  $('workflow-name').value=draft.title;$('workflow-category').value=draft.category;$('workflow-error').textContent='';renderEditor();$('workflow-editor').showModal();$('workflow-name').focus();
 }
 $('workflow-form').addEventListener('submit',e=>{
  e.preventDefault();if(!draft)return;draft.title=$('workflow-name').value;draft.category=$('workflow-category').value;
  if(!draft.steps.length){$('workflow-error').textContent='Add at least one step.';return;}
  try{M.save(M.empty(),'workflows',draft);if(P.save('workflows',draft)){$('workflow-editor').close();P.notify('Workflow saved in this browser.');}else $('workflow-error').textContent='Save failed. Check browser storage or backup limits.';}catch(err){$('workflow-error').textContent=err.message;}
 });
 $('workflow-editor').addEventListener('close',()=>draft=null);
 $('cancel-workflow').addEventListener('click',()=>$('workflow-editor').close());
 $('new-workflow').addEventListener('click',()=>open());
 $('add-step').addEventListener('click',()=>{if(draft&&draft.steps.length<50){draft.steps.push({title:'',tool:'',instructions:'',promptId:'',done:false});renderEditor();}});
 $('tool-search').addEventListener('input',renderTools);$('tool-category').addEventListener('change',renderTools);$('tool-cost').addEventListener('change',renderTools);
 window.addEventListener('workspace-personal-change',render);
 async function read(name){const res=await fetch('/data/'+name+'.json');if(!res.ok)throw Error('Load failed');const data=await res.json();if(!Array.isArray(data))throw Error('Invalid data');return data;}
 Promise.allSettled([read('tools'),read('workflows'),Promise.all(cats.map(read))]).then(results=>{
  if(results[0].status==='fulfilled')catalog=results[0].value;else loadErrors.push('tools');
  if(results[1].status==='fulfilled')templates=results[1].value;else loadErrors.push('workflows');
  if(results[2].status==='fulfilled')starterPrompts=results[2].value.flat();else loadErrors.push('prompts');
  render();
 });render();
})();
