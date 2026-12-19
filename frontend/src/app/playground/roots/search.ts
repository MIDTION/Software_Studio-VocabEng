import type {MorphemeItem,VocabWordItem} from '@api/learning';

export interface Entry {
  slug:string;
  word:string;
  definition:string;
  example:string;
  level?:string;
  category?:string;
  parts:MorphemeItem[];
  roots:MorphemeItem[];
}

export function accountEntry(w:VocabWordItem):Entry {
  const parts=(w.morphemes??[]).filter(m=>m?.form && m.slug);
  return {
    slug:w.slug,word:w.word,definition:w.meaning,example:w.exampleSentence,
    level:w.cefr,category:w.partOfSpeech,parts,roots:parts.filter(m=>m.kind==='root'),
  };
}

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

export function lookup(entries:Entry[],input:string,root:string,level:string){
  const q=input.trim().toLowerCase();
  const matches:number[][]=[[],[],[],[],[]];
  entries.forEach((row,id)=>{
    if((root && !row.roots.some(m=>m.slug===root))||(level && row.level!==level))return;
    const word=row.word.trim().toLowerCase();
    if(!/[a-z]{2}/.test(word))return;
    const definition=row.definition.toLowerCase();
    if(q.endsWith('-') || q.startsWith('-')){
      const kind=q.startsWith('-')?'suffix':'prefix';
      if(row.parts.some(m=>m.kind===kind && m.form.toLowerCase().split('/').some(alias=>{
        const stem=alias.trim().replace(/^-|-$/g,'');
        return q===(kind==='prefix'?stem+'-':'-'+stem);
      })))matches[0].push(id);
    }else if(!q || word===q)matches[0].push(id);
    else if(word.startsWith(q))matches[1].push(id);
    else if(definition===q || row.parts.some(m=>m.form.toLowerCase()===q))matches[2].push(id);
    else if(word.includes(q)||definition.includes(q)||row.parts.some(m=>
      m.form.toLowerCase().includes(q)||m.meaning.toLowerCase().includes(q)))matches[3].push(id);
    else if(near(q,word))matches[4].push(id);
  });
  const direct=matches.slice(0,matches[1].length?3:4).flat();
  return {ids:direct.length?direct:matches[4],suggested:!direct.length && !!matches[4].length};
}
