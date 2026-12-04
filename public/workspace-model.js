'use strict';
(function(root){
 const categories=['video','music','coding','productivity'],statuses=['idea','active','blocked','done'],costs=['verify','free','freemium','paid','open-source'];
 const MAX=500, MAX_BYTES=2000000;
 const fail=()=>{throw new Error('Invalid workspace backup or record. Check the format and limits.');};
 const str=(v,max,required=true)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim()))fail();return v.trim();};
 const id=v=>{if(typeof v!=='string'||!/^local-[a-z0-9-]{1,80}$/.test(v))fail();return v;};
 const one=(v,values)=>{if(!values.includes(v))fail();return v;};
 const cat=v=>one(v,categories);
 const list=(v,fn,max=MAX)=>{if(!Array.isArray(v)||v.length>max)fail();return v.map(fn);};
 const prompt=p=>({id:id(p?.id),title:str(p.title,120),category:cat(p.category),tool:str(p.tool,120),tags:list(p.tags,t=>str(t,40),20),prompt:str(p.prompt,12000)});
 const project=p=>({id:id(p?.id),title:str(p.title,120),category:cat(p.category),status:one(p.status,statuses),next:str(p.next,2000,false),notes:str(p.notes,8000,false)});
 const character=p=>({id:id(p?.id),title:str(p.title,120),appearance:str(p.appearance,8000),continuity:str(p.continuity,8000,false)});
 function safeURL(v){const s=str(v,1000,false);if(!s)return '';let u;try{u=new URL(s);}catch{fail();}if(u.protocol!=='https:'||u.username||u.password)fail();return u.href;}
 const tool=p=>({id:id(p?.id),title:str(p.title,120),category:cat(p.category),url:safeURL(p.url),cost:one(p.cost,costs),notes:str(p.notes,4000,false)});
 const step=p=>{if(typeof p?.done!=='boolean')fail();const promptId=str(p.promptId,100,false);if(promptId&&!/^[a-z0-9-]+$/.test(promptId))fail();return {title:str(p.title,120),tool:str(p.tool,120,false),instructions:str(p.instructions,4000,false),promptId,done:p.done};};
 const workflow=p=>({id:id(p?.id),title:str(p.title,120),category:cat(p.category),steps:list(p.steps,step,50)});
 function validate(v){
  if(!v||![1,2].includes(v.version))fail();
  const result={version:2,prompts:list(v.prompts,prompt),projects:list(v.projects,project),characters:list(v.characters,character),tools:list(v.version===1?[]:v.tools,tool),workflows:list(v.version===1?[]:v.workflows,workflow)};
  const ids=Object.values(result).filter(Array.isArray).flat().map(x=>x.id);
  if(new Set(ids).size!==ids.length||new TextEncoder().encode(JSON.stringify(result)).length>MAX_BYTES)fail();
  return result;
 }
 function empty(){return {version:2,prompts:[],projects:[],characters:[],tools:[],workflows:[]};}
 function parse(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BYTES)fail();return validate(JSON.parse(text));}
 const kinds=['prompts','projects','characters','tools','workflows'];
 function save(state,kind,record){if(!kinds.includes(kind))fail();return validate({...state,[kind]:[...state[kind].filter(x=>x.id!==record.id),record]});}
 function remove(state,kind,id){if(!kinds.includes(kind))fail();return validate({...state,[kind]:state[kind].filter(x=>x.id!==id)});}
 function moveStep(steps,from,to){const result=steps.slice();if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=result.length||to>=result.length)return result;result.splice(to,0,result.splice(from,1)[0]);return result;}
 const api={empty,parse,validate,save,remove,moveStep,safeURL,MAX_BYTES};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.WorkspaceModel=api;
})(typeof globalThis==='object'?globalThis:this);
