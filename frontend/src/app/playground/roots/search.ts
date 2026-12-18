import {families} from '@/features/learning/demo-families';

// Only assign levels present in the project's vocabulary seed.
const levels = new Map([['inspect','B1'],['respect','B1'],['portable','B1']]);
export const entries=families.flatMap(({root,meaning,words})=>words.map(([word,thai,example,parts])=>({
  root,meaning,word,thai,example,parts:parts.split(' + '),level:levels.get(word),
})));
export const historyKey='vocabeng:root-history:v1';
export const initialPins=entries.slice(0,12).map((_,i)=>i);

// Allow one omitted, extra, substituted or transposed letter.
function near(a:string,b:string){
  if(a.length<4 || Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(i<a.length && a[i]===b[i])i++;
  if(a.length!==b.length)return a.length>b.length
    ?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}

export function lookup(input:string,root:string,level:string){
  const q=input.trim().toLowerCase();
  const matches:number[][]=[[],[],[],[],[]];
  entries.forEach((row,id)=>{
    if((root && row.root!==root)||(level && row.level!==level))return;
    const rootIndex=row.parts.findIndex(p=>p===row.root||p==='pect');
    if(q.endsWith('-') || q.startsWith('-')){
      if(row.parts.some((p,i)=>i<rootIndex?q===p+'-':i>rootIndex&&q==='-'+p))matches[0].push(id);
    }else if(!q || row.word===q || row.thai===q)matches[0].push(id);
    else if(row.word.startsWith(q))matches[1].push(id);
    else if(row.root===q || row.parts.includes(q))matches[2].push(id);
    else if([row.word,row.thai,row.root,row.meaning].some(value=>value.includes(q)))matches[3].push(id);
    else if(near(q,row.word))matches[4].push(id);
  });
  const direct=matches.slice(0,4).flat();
  return {ids:direct.length?direct:matches[4],suggested:!direct.length && !!matches[4].length};
}
