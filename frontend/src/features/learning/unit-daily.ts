import type {LessonSlug} from '@api/learning';

export const dayMs = 86400000;
export const thaiDay = (now=Date.now()) => Math.floor((now+7*3600000)/dayMs);
export const dayLabel = (day:number) => new Date(day*dayMs).toLocaleDateString('th-TH',{
  timeZone:'UTC',day:'numeric',month:'short',year:'numeric',
});
export type Round = {
  day:number; ids:number[]; review:number[]; answers:string[]; checked:boolean; first?:number; best?:number;
};
export type RecordBook = {
  rounds:Round[]; errors:Record<number,number>; best?:number;
};
export type Library = Partial<Record<LessonSlug,RecordBook>>;
export const blank = ():RecordBook=>({rounds:[],errors:{}});
export const storageKey = (scope:string) => 'berry:unit-daily:v1:'+scope;

export function createRound(book:RecordBook,day:number):Round {
  const recent = new Set(book.rounds.filter(r=>day-r.day<=7).flatMap(r=>r.ids));
  const shuffled = <T,>(values:T[]) => {
    for(let i=values.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [values[i],values[j]]=[values[j],values[i]];
    }
    return values;
  };
  // Pick one per pattern. Prioritize overdue mistakes, but keep room for new material.
  const eligible = Object.keys(book.errors).map(Number).filter(id=>!recent.has(id))
    .sort((a,b)=>book.errors[a]-book.errors[b]);
  const review:number[]=[];
  for(const id of eligible){
    if(!review.some(other=>Math.floor(other/10)===Math.floor(id/10))) review.push(id);
    if(review.length===2) break;
  }
  const ids = Array.from({length:10},(_,group)=>{
    const retry=review.find(id=>Math.floor(id/10)===group);
    if(retry!==undefined) return retry;
    const pool=shuffled(Array.from({length:10},(_,i)=>group*10+i).filter(id=>!recent.has(id)));
    const lastSeen=(id:number)=>book.rounds.find(r=>r.ids.includes(id))?.day ?? -1;
    return pool.sort((a,b)=>lastSeen(a)-lastSeen(b))[0];
  });
  return {day,ids:shuffled(ids),review,answers:[],checked:false};
}
