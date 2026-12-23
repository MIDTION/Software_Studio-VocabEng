// Each notice has a literal question and a follow-up that requires applying the information.
type Check = [prompt:string, answer:string, distractor:string, distractor:string, why:string];
type Scene = [text:string, detail:Check, inference:Check];
const campus: Scene[] = [
  ['The library opens at nine. During exams, students can use the study lounge from seven instead.',
    ['What opens at nine?', 'The library', 'The lounge', 'The exam hall', 'library opens at nine ระบุเวลาเปิดห้องสมุด'],
    ['Where can you study at eight during exams?', 'In the lounge', 'In the library', 'Nowhere on campus', 'ห้องอ่านหนังสือเปิดเจ็ดโมง ก่อนห้องสมุดสองชั่วโมง']],
  ['Upload your essay by Friday. Bring a printed copy to the seminar on Monday.',
    ['When is the upload due?', 'Friday', 'Monday', 'Sunday', 'by Friday คือภายในวันศุกร์'],
    ['You uploaded the essay. What else is required?', 'Print it for Monday', 'Email it again', 'Cancel the seminar', 'printed copy คือฉบับกระดาษที่ต้องนำไปด้วย']],
  ['The science lab is closed for repairs. Today’s class will meet online at the usual time.',
    ['Why is the lab closed?', 'Repairs', 'A holiday', 'A test', 'for repairs หมายถึงเพื่อซ่อมแซม'],
    ['What should students change?', 'How they attend', 'When they attend', 'Which course they take', 'ย้ายไปเรียนออนไลน์แต่เวลาเดิม']],
  ['One hundred students were invited to a survey. Sixty responded, and half of them preferred evening classes.',
    ['How many responded?', '60', '100', '30', 'responded คือจำนวนผู้ตอบจริง'],
    ['How many respondents preferred evenings?', '30', '50', '60', 'half of them หมายถึงครึ่งหนึ่งของผู้ตอบ 60 คน']],
  ['To borrow a camera, show your student card. Return it before noon the next day.',
    ['What must you show?', 'A student card', 'A receipt', 'A passport', 'show your student card คือต้องแสดงบัตรนักศึกษา'],
    ['You borrow a camera on Tuesday. Which return is on time?', 'Wednesday at eleven in the morning', 'Wednesday at noon', 'Thursday morning', 'before noon ต้องก่อนเที่ยงวันถัดไป']],
  ['The tutor is available on Tuesdays and Thursdays. Thursday is fully booked this week.',
    ['Which day is fully booked?', 'Thursday', 'Tuesday', 'Monday', 'fully booked หมายถึงจองเต็มแล้ว'],
    ['Which day is still an option this week?', 'Tuesday', 'Thursday', 'Wednesday', 'เหลือวันอังคารจากสองวันที่เปิดให้จอง']],
  ['Students may work in pairs on the experiment. Each student must write a separate report.',
    ['What can be done in pairs?', 'The experiment', 'The final report', 'The exam', 'in pairs คือทำเป็นคู่'],
    ['How many reports must a pair submit?', 'Two', 'One', 'None', 'each และ separate บอกให้ส่งคนละฉบับ']],
  ['The campus bus leaves every twenty minutes starting at eight. The journey takes ten minutes.',
    ['How long is the trip?', 'Ten minutes', 'Twenty minutes', 'Thirty minutes', 'journey คือระยะเวลาเดินทาง'],
    ['You miss the first bus by a minute. When can you arrive?', 'Eight thirty', 'Eight ten', 'Eight twenty', 'รอบถัดไปออก 8.20 และถึง 8.30']],
  ['The results suggest a link between sleep and memory. The researchers did not test whether sleep caused the change.',
    ['Which topics were studied?', 'Sleep and memory', 'Diet and sleep', 'Memory and music', 'a link between ระบุสองเรื่องที่ศึกษา'],
    ['Which conclusion is justified?', 'There may be an association', 'A cause was proven', 'No link was found', 'พบความสัมพันธ์แต่ยังไม่ได้ทดสอบเหตุและผล']],
  ['The workshop is free for students who register in advance. Everyone else pays fifty baht at the door.',
    ['What is the standard fee?', 'Fifty baht', 'Fifteen baht', 'Five baht', 'fifty คือห้าสิบ'],
    ['Which student pays nothing?', 'One who registered early', 'One who walks in unregistered', 'Every student', 'in advance หมายถึงล่วงหน้า เป็นเงื่อนไขเข้าฟรี']],
];
const office: Scene[] = [
  ['The client moved our meeting from Monday to Wednesday. Please keep the same room and time.',
    ['When is the meeting now?', 'Wednesday', 'Monday', 'Tuesday', 'from Monday to Wednesday ย้ายไปวันพุธ'],
    ['What needs updating in the invitation?', 'The date only', 'The location only', 'The start time only', 'วันเปลี่ยน แต่ห้องและเวลาคงเดิม']],
  ['Your order will arrive in two boxes. The second box will be delivered a day after the first.',
    ['How many boxes are expected?', 'Two', 'One', 'Three', 'two boxes หมายถึงสองกล่อง'],
    ['The first box arrived on Tuesday. When is the rest due?', 'Wednesday', 'Tuesday', 'Friday', 'a day after คือถัดไปหนึ่งวัน']],
  ['Visitors must sign in at reception. Staff may enter directly with their badges.',
    ['Where should visitors sign in?', 'Reception', 'The warehouse', 'The cafeteria', 'sign in at reception ลงชื่อที่จุดต้อนรับ'],
    ['Who can skip signing in?', 'Employees with badges', 'New visitors', 'All customers', 'เฉพาะพนักงานที่มีบัตรจึงเข้าได้โดยตรง']],
  ['Members get ten percent off orders of at least one hundred dollars. Shipping is extra.',
    ['What discount is offered?', 'Ten percent', 'Twenty percent', 'One percent', 'ten percent off คือลดสิบเปอร์เซ็นต์'],
    ['What does a member pay for a hundred-dollar order before shipping?', 'Ninety dollars', 'A hundred dollars', 'Ten dollars', 'at least รวมยอด 100 พอดี จึงลดได้ 10']],
  ['The printer is out of paper. New supplies will arrive after lunch, but the upstairs printer is ready now.',
    ['What does the printer need?', 'Paper', 'Ink', 'A cable', 'out of paper หมายถึงกระดาษหมด'],
    ['How can you print before lunch?', 'Go upstairs', 'Wait for delivery', 'Replace the ink', 'เครื่องชั้นบนพร้อมใช้ทันที']],
  ['The morning flight was canceled. Passengers may request a full refund or take the evening flight.',
    ['Which flight was canceled?', 'The morning flight', 'The evening flight', 'Both flights', 'canceled คือถูกยกเลิก'],
    ['Which option returns all your money?', 'A full refund', 'An evening ticket', 'A seat upgrade', 'full refund หมายถึงคืนเงินเต็มจำนวน']],
  ['Invoices received by noon are paid today. Later invoices are processed the next business day.',
    ['What is the cutoff time?', 'Noon', 'Midnight', 'Five in the evening', 'by noon คือภายในเที่ยงวัน'],
    ['An invoice arrives at two on Friday. The office closes on weekends. When is it processed?', 'Monday', 'Friday', 'Saturday', 'next business day คือวันทำการถัดไป']],
  ['Our store opens an hour later than usual tomorrow for staff training. Closing time remains six.',
    ['Why will the store open late?', 'Staff training', 'A delivery', 'Repairs', 'for staff training คือเพื่ออบรมพนักงาน'],
    ['What happens to business hours tomorrow?', 'One hour shorter', 'One hour longer', 'No change', 'เปิดช้าแต่ปิดเวลาเดิมจึงเปิดน้อยลงหนึ่งชั่วโมง']],
  ['Sales increased this quarter, but higher transport costs reduced profits.',
    ['Which costs increased?', 'Transport', 'Rent', 'Advertising', 'higher transport costs ค่าขนส่งสูงขึ้น'],
    ['Which statement is accurate?', 'Sales rose while profits fell', 'Both figures rose', 'Sales fell while profits rose', 'ยอดขายเพิ่ม แต่กำไรลดเพราะต้นทุนสูงขึ้น']],
  ['To change your booking free of charge, contact us at least two days before arrival. Later changes cost thirty dollars.',
    ['How much is a late change?', 'Thirty dollars', 'Thirteen dollars', 'Twenty dollars', 'thirty คือสามสิบ'],
    ['You arrive on Friday. What is the last day for a free change?', 'Wednesday', 'Thursday', 'Friday', 'ต้องแจ้งล่วงหน้าอย่างน้อยสองวัน จึงช้าที่สุดวันพุธ']],
];

export function story(work:boolean, stage:number, listening:boolean) {
  const bank = work ? office : campus;
  const [text, detail, inference] = bank[(stage + (listening ? 0 : 5)) % bank.length];
  const [prompt, answer, b, c, note] = stage < 10 ? detail : inference;
  return {text,prompt,answer,b,c,note};
}
