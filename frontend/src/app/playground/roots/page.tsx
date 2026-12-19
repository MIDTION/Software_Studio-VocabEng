'use client';

import {families} from '@/features/learning/demo-families';
import {useWorkspace} from '@/features/learning/workspace';
import {Flashcards} from '@/features/learning/words';
import {category,gloss} from './word-notes';
import {RootExplorer} from './root-explorer';
import type {Entry} from './search';

const levels = new Map([['inspect','B1'],['respect','B1'],['portable','B1']]);
const entries:Entry[]=families.flatMap(({root,meaning,words})=>words.map(([word,definition,example,raw]):Entry=>{
  const forms=raw.split(' + ');
  const center=forms.findIndex(p=>p===root||p==='pect');
  const parts=forms.map((form,i)=>({
    slug:i===center?root:form,form,meaning:gloss(form,{root,meaning,word}),
    kind:i===center?'root' as const:i<center?'prefix' as const:'suffix' as const,
  }));
  return {slug:word,word,definition,example,parts,level:levels.get(word),category:category(word),
    roots:parts.filter(m=>m.kind==='root').map(m=>({...m,form:root}))};
}));

export default function RootsPreview(){
  const {model,update,ready,failed}=useWorkspace();
  return <RootExplorer entries={entries} demo ready={ready} failed={failed}
    isSaved={entry=>model.saved.includes(entry.word)}
    save={async ({word},keep)=>{
      update({saved:keep?[...model.saved,word]:model.saved.filter(w=>w!==word)});
      return true;
    }}
    card={(entry,close)=><Flashcards singleWord={entry.word} model={model} update={update} go={close}/>}/>;
}
