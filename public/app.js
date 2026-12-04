'use strict';
const cats=['video','music','coding','productivity'];
const $=id=>document.getElementById(id);
const storeKey='ai-workspace-favourites-v1';
let saved=new Set();
try { const v=JSON.parse(localStorage.getItem(storeKey)||'[]'); if(Array.isArray(v)) saved=new Set(v.filter(x=>typeof x==='string')); } catch {}
let starters=[], prompts=[], category='all', onlySaved=false, ready=false;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function persist(){try{localStorage.setItem(storeKey,JSON.stringify([...saved]));}catch{}}
function copyPrompt(p,btn,details,body){
  const fallback=()=>{details.open=true;const selection=window.getSelection();if(selection){const range=document.createRange();range.selectNodeContents(body);selection.removeAllRanges();selection.addRange(range);}btn.textContent='Selected — copy manually';};
  if(!navigator.clipboard?.writeText){fallback();return;}
  navigator.clipboard.writeText(p.prompt).then(()=>{btn.textContent='Copied!';setTimeout(()=>{btn.textContent='Copy prompt';},1800);}).catch(fallback);
}
function card(p){
  const article=make('article','card'),top=make('div','card-top'),badge=make('span','category '+p.category,p.category),star=make('button','star',saved.has(p.id)?'★':'☆');
  star.type='button';star.setAttribute('aria-label','Favourite '+p.title);star.setAttribute('aria-pressed',String(saved.has(p.id)));
  star.addEventListener('click',()=>{if(saved.has(p.id))saved.delete(p.id);else saved.add(p.id);persist();$('saved-count').textContent=saved.size;star.setAttribute('aria-pressed',String(saved.has(p.id)));star.textContent=saved.has(p.id)?'★':'☆';if(onlySaved&&!saved.has(p.id)){render();$('favourites').focus();}});
  top.append(badge,star);const title=make('h3','',p.title),tool=make('p','',p.tool),tags=make('div','tags');
  for(const t of p.tags)tags.append(make('span','tag',t));
  const details=make('details'),summary=make('summary','','View prompt'),body=make('div','prompt',p.prompt);details.append(summary,body);
  const actions=make('div','actions'),copy=make('button','copy','Copy prompt');copy.type='button';copy.addEventListener('click',()=>copyPrompt(p,copy,details,body));actions.append(copy);
  const edit=make('button','',p.id.startsWith('local-')?'Edit':'Duplicate');edit.type='button';edit.addEventListener('click',()=>PersonalWorkspace.edit(p));actions.append(edit);
  if(p.id.startsWith('local-')){const remove=make('button','','Delete');remove.type='button';remove.addEventListener('click',()=>PersonalWorkspace.remove(p));actions.append(remove);}
  article.append(top,title,tool,tags,details,actions);return article;
}
function render(){
  if(!ready)return;
  const terms=$('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=prompts.filter(p=>(category==='all'||p.category===category)&&(!onlySaved||saved.has(p.id))&&terms.every(t=>[p.title,p.category,p.tool,p.tags.join(' '),p.prompt].join(' ').toLowerCase().includes(t)));
  $('cards').replaceChildren(...matches.map(card));
  $('results').textContent=matches.length?matches.length+' of '+prompts.length+' prompts':'No matching prompts. Try a different search or filter.';
}
function syncPersonal(){
  prompts=[...starters,...PersonalWorkspace.prompts()];
  if(ready){saved=new Set([...saved].filter(id=>prompts.some(p=>p.id===id)));persist();$('total').textContent=prompts.length;$('saved-count').textContent=saved.size;render();}
}
window.addEventListener('workspace-personal-change',syncPersonal);
$('search').addEventListener('input',render);
$('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-category]');if(!b)return;category=b.dataset.category;for(const item of $('filters').querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===b));render();});
$('favourites').addEventListener('click',()=>{onlySaved=!onlySaved;$('favourites').setAttribute('aria-pressed',String(onlySaved));render();});
Promise.all(cats.map(async c=>{const r=await fetch('/data/'+c+'.json');if(!r.ok)throw Error('Load failed');const rows=await r.json();if(!Array.isArray(rows))throw Error('Invalid library');return rows;})).then(rows=>{starters=rows.flat();ready=true;syncPersonal();}).catch(()=>{$('results').textContent='Unable to load the prompt library. Reload this page or check the local server.';});
