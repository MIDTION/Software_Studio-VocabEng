// Part of speech in the example sentence, not every possible use.
const categories: Record<string,string[]> = {
  noun: ['spectator','prospect','retrospect','player','playfulness'],
  adjective: ['portable','playful','playable'],
  verb: ['import','export','transport','support','report','inspect','respect','suspect',
    'replay','outplay','play','replayed','overplay'],
};
export function category(word:string) {
  return Object.keys(categories).find(key=>categories[key].includes(word));
}

const glosses: Record<string,string> = {
  im:'เข้า', ex:'ออก', trans:'ข้ามหรือผ่าน', sup:'จากด้านล่าง', re:'อีกครั้ง',
  in:'เข้าไปข้างใน', pro:'ไปข้างหน้า', retro:'ย้อนกลับ', sus:'จากด้านล่าง',
  out:'เหนือกว่า', over:'มากเกินไป', able:'สามารถทำได้', ator:'ผู้กระทำ',
  er:'ผู้กระทำ', ful:'มีลักษณะของ', ness:'เปลี่ยนคุณศัพท์เป็นคำนามบอกสภาพ',
  ed:'บอกอดีตในประโยคนี้',
};

export function gloss(part:string, entry:{word:string;root:string;meaning:string}) {
  if (part===entry.root || part==='pect') return entry.meaning;
  if (part==='re' && ['report','respect'].includes(entry.word)) return 'ย้อนกลับ';
  return glosses[part] ?? '';
}
