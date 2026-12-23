import { decks, type Deck } from './exam-vocabulary';
import { story } from './trail-stories';
import { advancedReading } from './trail-reading';

const grammar = [
  ['Every student ___ a pass.', 'needs', 'need', 'needing', 'Every student เป็นเอกพจน์'],
  ['We ___ the results yesterday.', 'received', 'receive', 'receiving', 'yesterday บอกอดีต'],
  ['Can you ___ this file?', 'open', 'opens', 'opened', 'หลัง can ใช้กริยารูปพื้นฐาน'],
  ['She is ___ a report now.', 'writing', 'write', 'writes', 'is + V-ing บอกสิ่งที่กำลังทำ'],
  ['There ___ two chairs here.', 'are', 'is', 'has', 'two chairs เป็นพหูพจน์'],
  ['He arrived ___ noon.', 'at', 'on', 'to', 'ใช้ at กับจุดเวลา'],
  ['Please read the notes ___.', 'carefully', 'careful', 'care', 'ขยาย read ด้วยคำกริยาวิเศษณ์'],
  ['They have lived here ___ May.', 'since', 'for', 'during', 'ใช้ since กับจุดเริ่มต้น'],
  ['This route is ___ than that one.', 'shorter', 'shortest', 'short', 'than ใช้เปรียบเทียบขั้นกว่า'],
  ['Neither answer ___ correct.', 'is', 'are', 'be', 'Neither ตามด้วยคำนามเอกพจน์'],
  ['If I had known, I ___ earlier.', 'would have left', 'will leave', 'leave', 'สมมติอดีตที่ไม่เกิดขึ้น ใช้ would have + V3'],
  ['The forms must ___ by Friday.', 'be submitted', 'submitting', 'submit', 'แบบฟอร์มถูกส่ง ใช้ must be + V3'],
  ['I look forward to ___ you.', 'meeting', 'meet', 'met', 'to ในวลีนี้เป็นบุพบท ตามด้วย V-ing'],
  ['The person ___ bag was lost called us.', 'whose', 'whom', 'which', 'whose แสดงความเป็นเจ้าของ'],
  ['By next June, she ___ the course.', 'will have completed', 'has completed', 'completing', 'เสร็จก่อนเวลาในอนาคต ใช้ will have + V3'],
  ['___ the delay, we arrived on time.', 'Despite', 'Although', 'Even though', 'Despite ตามด้วยกลุ่มคำนาม'],
  ['Not until noon ___ the news.', 'did we hear', 'we heard', 'we hear', 'ขึ้นต้นด้วย Not until ต้องสลับกริยาช่วยกับประธาน'],
  ['The tutor suggested that he ___ again.', 'try', 'tries to', 'trying', 'suggest that ตามด้วยประธานและกริยารูปพื้นฐานเพื่อเสนอแนะ'],
  ['The more we practice, ___ we become.', 'the better', 'better than', 'the best', 'ใช้ the + ขั้นกว่า ทั้งสองส่วน'],
  ['Had they called, we ___ them.', 'would have helped', 'will help', 'are helping', 'Had they called มีความหมายเดียวกับ If they had called'],
];
const parts = [
  ['reread','อีกครั้ง','ก่อน','ระหว่าง','re-'], ['preview','ล่วงหน้า','ตรงข้าม','ครึ่งหนึ่ง','pre-'],
  ['unfair','ไม่','อีกครั้ง','ข้าม','un-'], ['misread','ผิดพลาด','ล่วงหน้า','ร่วมกัน','mis-'],
  ['bilingual','สอง','หนึ่ง','หลาย','bi-'], ['international','ระหว่าง','ใต้','หลัง','inter-'],
  ['subway','ใต้','ไกล','ก่อน','sub-'], ['coauthor','ร่วมกัน','ลำพัง','ผิดพลาด','co-'],
  ['postwar','หลัง','ก่อน','ระหว่าง','post-'], ['multilingual','หลาย','หนึ่ง','สอง','multi-'],
];

export function lesson(goal: Deck, stage: number, guided: boolean, version = 3) {
  const deck = decks[goal];
  const advanced = stage >= 10;
  const review = stage % 10 === 9;
  const size = advanced ? 4 : 3;
  const indices = Array.from({length: 8}, (_, i) => {
    const base = (stage % 10) * 5;
    if (review) return i < 5 ? base + i : (stage * 7 + i * 13) % 45;
    return advanced ? (stage * 3 + i * 7) % 50 : (base + i % 5) % 50;
  });
  function question(skill: string, prompt: string, answer: string, others: string[], note: string, i: number, audio = '') {
    const options = others.slice(0, size - 1);
    options.splice((stage * 7 + i * 5 + answer.length) % (options.length + 1), 0, answer);
    return {skill, prompt, answer, options, note, audio};
  }
  const items = indices.map((id, i) => {
    if (version >= 2 && (i === 6 || i === 7)) {
      const audio = i === 6;
      const s = version === 3 && advanced && !audio
        ? advancedReading(goal === 'TOEIC',stage) : story(goal === 'TOEIC', stage, audio);
      return question(audio ? 'Listening' : 'Reading', audio ? s.prompt : s.text + ' ' + s.prompt,
        s.answer, [s.b,s.c], s.note, i, audio ? s.text : '');
    }
    const [word, thai, example] = deck[id];
    const reverse = i === 1 || i === 4;
    const listen = i === 2 || i === 6;
    const context = i === 3 || i === 7;
    const column = reverse || context ? 0 : 1;
    const others = [1, 9, 17].map(n => deck[(id+n)%deck.length][column]);
    const gap = example.replace(new RegExp(word, 'i'), '___');
    const prompt = listen ? 'ฟังคำศัพท์แล้วเลือกความหมาย' : reverse ? thai :
      context ? gap + ' (' + thai + ')' : advanced || !guided ? example + ' · คำว่า ' + word + ' หมายถึงอะไร' : word;
    return question(listen ? 'Listening' : reverse ? 'Translation' : context ? 'Reading' : 'Vocabulary',
      prompt, deck[id][column], others, word + ' · ' + thai + ' — ' + example, i, listen ? word : '');
  });
  const [sentence, verb, b, c, reason] = grammar[stage];
  const [word, meaning, x, y, prefix] = parts[(stage + (advanced ? 3 : 0)) % parts.length];
  items.push(question('Word building', prefix + ' ใน ' + word + ' หมายถึงอะไร', meaning, [x,y], prefix + ' หมายถึง ' + meaning, 8));
  items.push(question('Grammar', sentence, verb, [b,c], reason, 9));
  return items;
}

export const interval = 5 * 3600000;
export function recover(hearts: number, next: number, now: number) {
  if (!next || now < next) return { hearts, next };
  const gained = 1 + Math.floor((now - next) / interval);
  return { hearts: Math.min(5, hearts + gained), next: hearts + gained >= 5 ? 0 : next + gained * interval };
}
