'use strict';
(function(root){
 const limits={title:100,premise:5000,scenes:5000,notes:5000,prompt:12000};
 const text=v=>typeof v==='string'?v.trim():'';
 function localOrigin(raw){
  let u;try{u=new URL(raw);}catch{throw new Error('Enter a valid local HTTP address.');}
  if(!['http:','https:'].includes(u.protocol)||!['127.0.0.1','localhost','[::1]'].includes(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw new Error('Use a loopback origin only, without credentials, path or query.');
  return u.origin;
 }
 function compose({project=null,workflow=null,character=null,prompt=null,title='',brief=''}={}){
  const heading=text(title)||text(project?.title)||text(workflow?.title)||text(prompt?.title);
  if(!heading)throw new Error('Enter a title or choose a project, workflow or prompt.');
  const projectNotes=[text(project?.notes),text(project?.next)?'Next action: '+text(project.next):''].filter(Boolean).join('\n\n');
  const premise=[text(brief),projectNotes].filter(Boolean).join('\n\n');
  const steps=(Array.isArray(workflow?.steps)?workflow.steps:[]).map((s,i)=>[
   (i+1)+'. '+text(s.title)+(text(s.tool)?' — '+text(s.tool):'')+(s.done?' [marked complete in Workspace]':''),
   text(s.instructions),text(s.promptId)?'Prompt reference: '+text(s.promptId):''
  ].filter(Boolean).join('\n')).join('\n\n');
  const profile=character?['Character: '+text(character.title),text(character.appearance),text(character.continuity)].filter(Boolean).join('\n'):'';
  const scenes=[profile,steps?('Production plan: '+text(workflow.title)+'\n'+steps):''].filter(Boolean).join('\n\n');
  const notes=[premise,scenes].filter(Boolean).join('\n\n');
  return {title:heading,premise,scenes,notes,prompt:text(prompt?.prompt)};
 }
 function issues(fields){
  return Object.entries(limits).filter(([key,max])=>typeof fields[key]!=='string'||fields[key].length>max||(key==='title'&&!fields[key].trim())).map(([key])=>key);
 }
 function asText(fields){
  return [['Title','title'],['Premise','premise'],['Scene / production notes','scenes'],['Content library notes','notes'],['Selected prompt (reference only)','prompt']].map(([label,key])=>label+'\n'+(fields[key]||'')).join('\n\n---\n\n')+'\n';
 }
 const api={limits,localOrigin,compose,issues,asText};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HandoffModel=api;
})(typeof globalThis==='object'?globalThis:this);
