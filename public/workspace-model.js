'use strict';
(function(root){
 const categories=['video','music','coding','productivity'];
 const statuses=['idea','active','blocked','done'];
 const MAX=500, MAX_BYTES=2000000;
 const fail=()=>{throw new Error('Invalid workspace backup or record. Check the format and limits.');};
 const str=(v,max,required=true)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim()))fail();return v.trim();};
 const id=v=>{if(typeof v!=='string'||!/^local-[a-z0-9-]{1,80}$/.test(v))fail();return v;};
 const cat=v=>{if(!categories.includes(v))fail();return v;};
 const status=v=>{if(!statuses.includes(v))fail();return v;};
 const list=(v,fn)=>{if(!Array.isArray(v)||v.length>MAX)fail();return v.map(fn);};
 const prompt=p=>({id:id(p?.id),title:str(p.title,120),category:cat(p.category),tool:str(p.tool,120),tags:list(p.tags,t=>str(t,40)).slice(0,20),prompt:str(p.prompt,12000)});
 const project=p=>({id:id(p?.id),title:str(p.title,120),category:cat(p.category),status:status(p.status),next:str(p.next,2000,false),notes:str(p.notes,8000,false)});
 const character=p=>({id:id(p?.id),title:str(p.title,120),appearance:str(p.appearance,8000),continuity:str(p.continuity,8000,false)});
 function validate(v){
  if(!v||v.version!==1)fail();
  const result={version:1,prompts:list(v.prompts,prompt),projects:list(v.projects,project),characters:list(v.characters,character)};
  const ids=[...result.prompts,...result.projects,...result.characters].map(x=>x.id);
  if(new Set(ids).size!==ids.length||JSON.stringify(result).length>MAX_BYTES)fail();
  return result;
 }
 function empty(){return {version:1,prompts:[],projects:[],characters:[]};}
 function parse(text){if(typeof text!=='string'||text.length>MAX_BYTES)fail();return validate(JSON.parse(text));}
 function save(state,kind,record){if(!['prompts','projects','characters'].includes(kind))fail();return validate({...state,[kind]:[...state[kind].filter(x=>x.id!==record.id),record]});}
 function remove(state,kind,id){if(!['prompts','projects','characters'].includes(kind))fail();return validate({...state,[kind]:state[kind].filter(x=>x.id!==id)});}
 const api={empty,parse,validate,save,remove,MAX_BYTES};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.WorkspaceModel=api;
})(typeof globalThis==='object'?globalThis:this);
