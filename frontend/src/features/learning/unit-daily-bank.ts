import type {LessonSlug} from '@api/learning';

export const topics = {
  'present-simple': 'Present simple',
  'campus-calls': 'Campus calls',
  'past-simple': 'Past simple',
  'short-talks': 'Short talks',
  'tenses-in-action': 'Tenses in action',
  'past-and-future': 'Past and future',
  'modals-conditionals': 'Modals and conditionals',
  'clauses-voice': 'Clauses and voice',
  'thai-common-errors': 'Common errors',
} satisfies Record<LessonSlug,string>;
export const slugs = Object.keys(topics) as LessonSlug[];
export const unitOf = (slug: LessonSlug) => slugs.indexOf(slug)<4 ? 1 : 2;

// base, third person, past, participle, progressive, object
const actions = [
  ['write','writes','wrote','written','writing','the report'],
  ['take','takes','took','taken','taking','the photo'],
  ['check','checks','checked','checked','checking','the schedule'],
  ['send','sends','sent','sent','sending','the invitation'],
  ['prepare','prepares','prepared','prepared','preparing','the presentation'],
  ['choose','chooses','chose','chosen','choosing','the topic'],
  ['copy','copies','copied','copied','copying','the file'],
  ['make','makes','made','made','making','the poster'],
  ['review','reviews','reviewed','reviewed','reviewing','the proposal'],
  ['print','prints','printed','printed','printing','the worksheet'],
];
const names = ['Mina','Ben','Lily','Sam','Noah','Jill','Kim','May','Alex','Jane'];
const rooms = ['library','bookstore','gym','cafeteria','main hall','science lab','music room','student center','art studio','language center'];
const things = ['a pencil','a notebook','a calculator','a laptop','a water bottle','a dictionary','a ruler','a camera','a ticket','a student card'];
const events = ['writing workshop','art exhibition','science fair','career talk','coding class','book sale','film screening','club meeting','music rehearsal','safety briefing'];
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const hours = ['eight','nine','ten','eleven','twelve','one','two','three','four','five'];

type Item = [prompt:string,answer:string,b:string,c:string,reason:string,audio?:string];
function listening(talk:boolean, pattern:number, variant:number):Item {
  const a=variant, b=(a+3)%10, c=(a+7)%10;
  const place=rooms[a], time=hours[a], day=days[a%7], event=events[a];
  const rows:Item[] = talk ? [
    ['Where should everyone go?',place,rooms[b],rooms[c],'move to ระบุสถานที่ใหม่',
      'The '+event+' was going to be in the '+rooms[b]+'. Please move to the '+place+' instead.'],
    ['When does the event begin?',time,hours[b],hours[c],'begins บอกเวลาเริ่มงาน',
      'Welcome to our '+event+'. It begins at '+time+' sharp. Please turn off your phones.'],
    ['What should visitors bring?',things[a],things[b],things[c],'remember to bring บอกสิ่งที่ต้องนำมา',
      'Before you leave for the '+event+', remember to bring '+things[a]+'. Everything else is provided.'],
    ['Which event is canceled?',event,events[b],events[c],'canceled หมายถึงยกเลิก',
      'The '+events[b]+' is still on. Unfortunately, the '+event+' has been canceled.'],
    ['Which day is the final session?',day,days[(a+1)%7],days[(a+3)%7],'final session คือรอบสุดท้าย',
      'This announcement concerns the '+event+'. The final session is on '+day+'.'],
    ['Which venue is closed?',place,rooms[b],rooms[c],'closed for cleaning คือปิดเพื่อทำความสะอาด',
      'The '+place+' is closed for cleaning. The '+rooms[b]+' is open as usual.'],
    ['Who is leading the event?',names[a],names[b],names[c],'in charge of หมายถึงเป็นผู้ดูแล',
      names[b]+' will introduce the speakers. '+names[a]+' is in charge of the '+event+'.'],
    ['What is available for free?',things[a],things[b],things[c],'at no cost คือไม่มีค่าใช้จ่าย',
      'Each visitor to the '+event+' can collect '+things[a]+' at no cost from the front desk.'],
    ['What time is the deadline?',time,hours[b],hours[c],'no later than กำหนดเวลาช้าที่สุด',
      'To join the '+event+', submit your name no later than '+time+' o’clock today.'],
    ['Which activity has a waiting list?',event,events[b],events[c],'waiting list คือรายชื่อรอที่ว่าง',
      'There are still seats for the '+events[b]+'. For the '+event+', please join the waiting list.'],
  ] : [
    ['Where will they meet?',place,rooms[b],rooms[c],'instead บอกว่าตกลงเปลี่ยนสถานที่',
      'Are we meeting at the '+rooms[b]+'? No, let’s meet at the '+place+' instead.'],
    ['What time do they agree on?',time,hours[b],hours[c],'ฟังเวลาที่ตกลงหลังเปลี่ยนแผน',
      'Can we change our meeting time? Sure, how about '+time+' o’clock? Perfect.'],
    ['What does the caller need?',things[a],things[b],things[c],'borrow แปลว่าขอยืม',
      'Hi, this is '+names[b]+'. Could I borrow '+things[a]+' for class? Of course.'],
    ['Who will call back?',names[a],names[b],names[c],'call back คือโทรกลับ',
      'Is '+names[a]+' there? Sorry, this is '+names[b]+'. '+names[a]+' will call you back after class.'],
    ['When will they visit?',day,days[(a+2)%7],days[(a+4)%7],'ฟังวันที่ตอบตกลงไปเยี่ยมชม',
      'When can we visit the '+place+'? Let’s go on '+day+'. That works for me.'],
    ['What are they signing up for?',event,events[b],events[c],'sign up for คือสมัครเข้าร่วม',
      'Did you sign up for the '+event+'? Yes, I registered both of us this morning.'],
    ['Where was the item found?',place,rooms[b],rooms[c],'found บอกตำแหน่งที่พบของ',
      'I lost my keys near the '+rooms[c]+'. Good news! Someone found them inside the '+place+'.'],
    ['What should the caller leave at home?',things[a],things[b],things[c],'won’t need คือไม่จำเป็นต้องใช้',
      'Should I bring '+things[a]+' to the '+event+'? No, you won’t need one. Just bring '+things[b]+'.'],
    ['When does the bus leave?',time,hours[b],hours[c],'leaves คือเวลาออกเดินทาง',
      'Do you know the bus schedule for the '+event+'? Yes. The bus leaves at '+time+' o’clock.'],
    ['Who will pick up the tickets?',names[a],names[b],names[c],'pick up หมายถึงไปรับ',
      'Will '+names[c]+' collect our tickets? No, '+names[a]+' will pick them up at the '+place+'.'],
  ];
  return rows[pattern];
}

function grammar(slug:LessonSlug,k:number,i:number):Item {
  const [v,s,p,pp,ing,o]=actions[i];
  const a=names[i], pair=a+' and '+names[(i+3)%10], object=o[0].toUpperCase()+o.slice(1);
  const rows:Partial<Record<LessonSlug,Item[]>>={
    'present-simple':[
      [a+' ___ '+o+' every Friday.',s,v,ing,'ประธานคนเดียว ใช้กริยาเอกพจน์ใน present simple'],
      [pair+' usually ___ '+o+'.',v,s,ing,'ประธานสองคน ใช้กริยารูปพื้นฐาน'],
      ['Does '+a+' ___ '+o+' every week?',v,s,p,'หลัง Does ใช้กริยารูปพื้นฐาน'],
      [a+' does not ___ '+o+' on Sundays.',v,s,ing,'หลัง does not ใช้กริยารูปพื้นฐาน'],
      ['Who usually ___ '+o+' for the team?',s,v,ing,'เมื่อ Who เป็นประธานที่ไม่ระบุคน ปกติใช้รูปเอกพจน์'],
      ['My classmates often ___ '+o+' together.',v,s,ing,'classmates เป็นพหูพจน์'],
      ['___ '+a+' usually '+v+' '+o+'?', 'Does','Do','Is','คำถาม present simple ที่ประธานเป็นคนเดียวใช้ Does'],
      ['Each student ___ '+o+' once a month.',s,v,ing,'Each student ใช้กริยาเอกพจน์'],
      [pair+' ___ not '+v+' '+o+' on weekends.','do','does','are','ปฏิเสธกับประธานหลายคนใช้ do not'],
      ['How often does '+a+' ___ '+o+'?',v,s,ing,'does บอกกาลแล้ว กริยาหลักจึงใช้รูปพื้นฐาน'],
    ],
    'past-simple':[
      [a+' ___ '+o+' yesterday.',p,v,s,'yesterday บอกอดีตที่จบแล้ว'],
      ['Did '+a+' ___ '+o+' last week?',v,p,ing,'หลัง Did ใช้กริยารูปพื้นฐาน'],
      [pair+' did not ___ '+o+' last night.',v,p,s,'ใช้ did not + กริยารูปพื้นฐาน'],
      ['When did '+a+' ___ '+o+'?',v,p,ing,'did บอกอดีตแล้ว'],
      ['Last month, '+pair+' ___ '+o+'.',p,s,ing,'last month ต้องใช้กริยาช่องสอง'],
      [a+' ___ '+o+' two days ago.',p,s,v,'ago ระบุเวลาที่ผ่านมาแล้ว'],
      ['___ '+a+' '+v+' '+o+' yesterday?', 'Did','Does','Is','คำถามเกี่ยวกับอดีตใช้ Did'],
      ['In 2021, '+a+' ___ '+o+' alone.',p,v,ing,'เหตุการณ์จบในปีที่ระบุ ใช้ past simple'],
      [a+' went home after the team ___ '+o+'.',p,s,ing,'ทั้งสองเหตุการณ์เกิดในอดีต'],
      ['Why didn’t '+a+' ___ '+o+' on time?',v,p,s,'didn’t ตามด้วยกริยารูปพื้นฐาน'],
    ],
    'tenses-in-action':[
      [a+' is ___ '+o+' right now.',ing,v,p,'is + V-ing กำลังทำ'],
      [pair+' have already ___ '+o+'.',pp,ing,s,'have + กริยาช่องสาม'],
      [a+' has just ___ '+o+'.',pp,v,ing,'has just + กริยาช่องสาม ใช้กับสิ่งที่เพิ่งทำ'],
      ['Look! '+pair+' ___ '+ing+' '+o+'.','are','is','has','ประธานพหูพจน์ใช้ are ใน present continuous'],
      ['At this time yesterday, '+a+' was ___ '+o+'.',ing,v,s,'was + V-ing กำลังเกิดในอดีต'],
      ['By the time I arrived, '+a+' had ___ '+o+'.',pp,s,ing,'had + กริยาช่องสาม เกิดก่อนอีกเหตุการณ์ในอดีต'],
      [a+' normally ___ '+o+' before lunch.',s,v,ing,'normally บอกกิจวัตรของคนเดียว'],
      ['Have you ever ___ '+o+' on your own?',pp,v,ing,'ถามประสบการณ์ด้วย Have you ever + V3'],
      [pair+' were ___ '+o+' when I called.',ing,v,pp,'were + V-ing กำลังเกิดตอนที่โทรไป'],
      [a+' has been ___ '+o+' for an hour.',ing,v,s,'has been + V-ing เน้นระยะเวลาต่อเนื่อง'],
    ],
    'past-and-future':[
      ['Tomorrow, '+a+' will ___ '+o+'.',v,p,s,'will ตามด้วยกริยารูปพื้นฐาน'],
      [a+' was ___ '+o+' when the alarm rang.',ing,v,s,'was + V-ing บอกเหตุการณ์ที่กำลังดำเนินอยู่'],
      [pair+' are going to ___ '+o+' next week.',v,s,p,'be going to + กริยารูปพื้นฐาน'],
      ['By Friday, '+a+' will have ___ '+o+'.',pp,ing,s,'will have + V3 จะเสร็จก่อนเวลาที่กำหนด'],
      ['Before the meeting began, '+a+' had ___ '+o+'.',pp,v,ing,'had + V3 เกิดก่อนการประชุม'],
      ['Will '+a+' ___ '+o+' tomorrow?',v,p,s,'Will + ประธาน + กริยารูปพื้นฐาน'],
      [a+' promised to ___ '+o+' the next day.',v,p,ing,'promise to ตามด้วยกริยารูปพื้นฐาน'],
      ['This time tomorrow, '+pair+' will be ___ '+o+'.',ing,s,v,'will be + V-ing กำลังทำในอนาคต'],
      [a+' ___ '+o+' last Tuesday.',p,s,v,'last Tuesday เป็นอดีต'],
      ['They had already ___ '+o+' before '+a+' arrived.',pp,ing,s,'had already + V3'],
    ],
    'modals-conditionals':[
      [a+' can ___ '+o+' without help.',v,s,p,'can + กริยารูปพื้นฐาน'],
      ['If '+a+' has time, the team will ___ '+o+'.',v,s,ing,'เงื่อนไขที่เป็นไปได้ใช้ will + V1'],
      ['If '+a+' had more time, the team would ___ '+o+'.',v,p,s,'สมมติปัจจุบันใช้ would + V1'],
      ['If we had known, we would have ___ '+o+' for '+a+'.',pp,s,ing,'สมมติอดีตใช้ would have + V3'],
      [a+' should ___ '+o+' before class.',v,s,ing,'should ใช้ให้คำแนะนำ ตามด้วย V1'],
      ['If '+a+' ___ '+o+' today, we will finish on time.',s,v,ing,'If + present simple กับประธานเอกพจน์'],
      [a+' must not ___ '+o+' here.',v,p,s,'must not + V1 บอกข้อห้าม'],
      ['Could '+a+' ___ '+o+' for me?',v,p,ing,'Could + ประธาน + V1 ใช้ขอความช่วยเหลือ'],
      [a+' might have ___ '+o+' already.',pp,ing,s,'might have + V3 คาดเดาอดีต'],
      ['Unless '+a+' ___ '+o+', we will be late.',s,v,ing,'Unless ให้ความหมายว่า ถ้าไม่ ตามด้วย present simple'],
    ],
    'clauses-voice':[
      [object+' was ___ by '+a+' yesterday.',pp,v,ing,'กรรมวาจกในอดีตใช้ was + V3'],
      ['The student ___ will '+v+' '+o+' is here.','who','whose','whom','who ทำหน้าที่ประธานของ will'],
      [object+' must be ___ before class.',pp,v,ing,'must be + V3 ใช้กับสิ่งที่ถูกกระทำ'],
      [a+' is the person ___ job is to '+v+' '+o+'.','whose','which','whom','whose แสดงความเป็นเจ้าของ job'],
      [object+' is being ___ by '+a+'.',pp,v,ing,'is being + V3 คือกำลังถูกกระทำ'],
      ['This is the room ___ '+a+' will '+v+' '+o+'.','where','whose','who','where ใช้ขยายสถานที่'],
      [object+' has been ___ by the team.',pp,v,ing,'has been + V3 บอกสิ่งที่ถูกทำแล้ว'],
      [a+' stayed late ___ the team needed help with '+o+'.','because','because of','despite','because ตามด้วยประโยค'],
      ['This is '+o+' ___ '+a+' prepared.','that','who','where','that ใช้แทนสิ่งของที่เป็นกรรม'],
      [object+' will be ___ by '+a+' tomorrow.',pp,v,ing,'will be + V3 กรรมวาจกในอนาคต'],
    ],
    'thai-common-errors':[
      [a+' wants to ___ '+o+'.',v,ing,p,'want to ตามด้วยกริยารูปพื้นฐาน'],
      [a+' enjoys ___ '+o+'.',ing,v,s,'enjoy ตามด้วย V-ing'],
      ['Please let '+a+' ___ '+o+'.',v,'to '+v,ing,'let + คน + V1 ไม่ต้องเติม to'],
      [a+' is interested in ___ '+o+'.',ing,v,s,'หลังบุพบท in ใช้ V-ing'],
      ['It took '+a+' an hour ___ '+o+'.','to '+v,v,ing,'It took + คน + เวลา + to + V1'],
      [a+' finished ___ '+o+' at noon.',ing,v,'to '+v,'finish ตามด้วย V-ing'],
      ['The teacher asked '+a+' ___ '+o+'.','to '+v,v,ing,'ask + คน + to + V1'],
      [a+' looks forward to ___ '+o+'.',ing,v,s,'to ใน look forward to เป็นบุพบท'],
      ['Would you mind ___ '+o+' for '+a+'?',ing,v,'to '+v,'Would you mind ตามด้วย V-ing'],
      [a+' is responsible for ___ '+o+'.',ing,v,s,'for เป็นบุพบท ตามด้วย V-ing'],
    ],
  };
  return rows[slug]![k];
}

export function dailyItem(slug:LessonSlug,id:number){
  const k=Math.floor(id/10), i=id%10;
  const [prompt,answer,b,c,reason,audio]=slug==='campus-calls'||slug==='short-talks'
    ? listening(slug==='short-talks',k,i) : grammar(slug,k,i);
  const options=[b,c];
  options.splice((i*7+k*5+answer.length)%3,0,answer);
  return {id,prompt,answer,options,reason,audio};
}
