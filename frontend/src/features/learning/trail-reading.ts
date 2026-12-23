// Advanced reading uses independent texts so a previous listening prompt cannot reveal the answer.
type Passage = [text:string, prompt:string, answer:string, b:string, c:string, note:string];
const university: Passage[] = [
  ['The reading room is open to everyone. Only library members may reserve a desk. A reservation expires if the member arrives more than fifteen minutes late.',
    'A member arrives twenty minutes late. What has the member lost?', 'A guaranteed desk', 'Library membership', 'Access to the room', 'สิทธิ์จองหมดเมื่อสายเกิน 15 นาที แต่ทุกคนยังใช้ห้องได้'],
  ['The department accepts scanned certificates while applications are being reviewed. Students who receive an offer must present the originals before registering.',
    'When are original certificates required?', 'After an offer and before registration', 'Before submitting any application', 'After the first semester', 'แยกช่วงสมัครที่ส่งสำเนาได้ออกจากช่วงลงทะเบียนที่ต้องใช้ฉบับจริง'],
  ['Last year the college trip cost 800 baht per student, including lunch. This year the ticket costs 750 baht and lunch is an optional 100 baht.',
    'How does the cost with lunch compare with last year?', '50 baht more', '50 baht less', '100 baht more', 'รวมค่าอาหารปีนี้เป็น 850 บาท มากกว่าปีก่อน 50 บาท'],
  ['The researchers found that students who used the practice app achieved higher scores. However, those students also studied more hours each week.',
    'Why is the difference difficult to explain?', 'Study time may also affect scores', 'The researchers measured no scores', 'All students studied equally long', 'เวลาเรียนเป็นอีกปัจจัยหนึ่ง จึงยังแยกผลของแอปออกมาไม่ได้'],
  ['To reduce waste, the cafeteria stopped offering disposable cups. Students can borrow a cup for a deposit of 30 baht, refunded in full when the cup is returned.',
    'What is the final cost of borrowing and returning a cup?', 'Nothing', '30 baht', '60 baht', 'deposit คือเงินมัดจำที่ได้คืนเต็มจำนวนเมื่อคืนแก้ว'],
  ['Both teams completed the same task. Team A finished sooner but made four errors. Team B worked for an extra hour and made none.',
    'Which team should be chosen if accuracy is the only criterion?', 'Team B', 'Team A', 'Both teams are equally suitable', 'accuracy เน้นความถูกต้อง จึงเลือกทีมที่ไม่มีข้อผิดพลาด'],
  ['Applicants must either pass the language test or submit a valid certificate. All applicants must attend the interview regardless of their test results.',
    'A student has a valid certificate. What must the student still do?', 'Attend the interview', 'Retake the test', 'Submit a second certificate', 'regardless of หมายถึงไม่ว่าผลจะเป็นอย่างไร ทุกคนต้องสัมภาษณ์'],
  ['The university increased the number of evening courses. Enrollment doubled, yet the number of students attending the final session stayed the same.',
    'What happened to the proportion attending the final session?', 'It fell by half', 'It doubled', 'It remained unchanged', 'เมื่อจำนวนผู้เข้าเรียนวันสุดท้ายเท่าเดิมแต่ตัวหารเพิ่มสองเท่า สัดส่วนจึงลดครึ่งหนึ่ง'],
  ['A new study collected responses only from students who visited the sports center. The authors advise caution when applying the results to all students.',
    'What is the main limitation?', 'The sample may not represent all students', 'The survey included no students', 'The study compared too many campuses', 'กลุ่มตัวอย่างมีเฉพาะผู้ใช้ศูนย์กีฬา จึงอาจไม่แทนนักศึกษาทั้งหมด'],
  ['The scholarship covers tuition but excludes housing. Recipients must complete ten hours of community service per term. Failure to do so affects renewal, not the current award.',
    'What may happen if a recipient completes only eight hours?', 'Funding for the next term may be denied', 'This term’s tuition must be repaid', 'Housing becomes free', 'renewal คือการต่อทุน เงื่อนไขนี้กระทบเทอมถัดไป'],
];
const business: Passage[] = [
  ['The supplier can ship the replacement today at no charge. Express delivery costs extra, but the client has already agreed to cover that fee.',
    'Who will pay for express delivery?', 'The client', 'The supplier', 'The courier', 'cover that fee หมายถึงรับผิดชอบค่าใช้จ่ายเพิ่มเติม'],
  ['The workshop has moved to the fourth floor. The elevators are being serviced, so visitors who need step-free access should contact reception for an alternative route.',
    'What should a visitor who cannot use stairs do?', 'Call reception', 'Wait beside the elevator', 'Cancel the workshop', 'step-free access คือทางที่ไม่ต้องขึ้นบันได ให้ติดต่อประชาสัมพันธ์'],
  ['Employees normally submit expenses within ten days of a trip. During the year-end closure, the finance office will accept reports up to five days later than usual.',
    'What is the extended deadline after a trip?', 'Fifteen days', 'Five days', 'Ten days', 'later than usual คือเพิ่มจากเดิมอีก 5 วัน รวมเป็น 15 วัน'],
  ['The retailer sold fewer items in May than in April, but revenue increased. The average selling price rose after the company introduced a premium line.',
    'What best explains the higher revenue?', 'A higher price per item', 'A larger number of items sold', 'A reduction in all prices', 'จำนวนชิ้นลดลงแต่ราคาเฉลี่ยสูงขึ้น รายรับจึงเพิ่มได้'],
  ['A meeting room costs 400 baht per hour. A package of three hours costs 1,000 baht. Both options include the projector.',
    'How much does the package save for a three-hour meeting?', '200 baht', '400 baht', '600 baht', 'จ่ายรายชั่วโมง 3 × 400 = 1,200 บาท แพ็กเกจถูกกว่า 200 บาท'],
  ['The manufacturer will repair any defect reported within a year of purchase. Damage caused by dropping the product is excluded, even during the first month.',
    'Which case qualifies for free repair?', 'A manufacturing defect reported after six months', 'A fall on the first day', 'A defect reported after two years', 'ต้องเป็นความบกพร่องในระยะหนึ่งปี และไม่ใช่ความเสียหายจากการทำตก'],
  ['The hiring team will review applications as they arrive. The position may close before the advertised deadline if a suitable candidate is found.',
    'What is the best advice for an interested applicant?', 'Apply promptly', 'Wait until the final day', 'Apply only after the deadline', 'ตำแหน่งอาจปิดก่อนกำหนด จึงควรสมัครทันที'],
  ['The branch will close for renovation on Monday. Online orders will continue, but in-store pickup will be suspended until the branch reopens.',
    'Which service remains available during renovation?', 'Placing an order online', 'Collecting an order at the branch', 'Shopping inside the branch', 'continue คือดำเนินต่อ ส่วน suspended หมายถึงระงับชั่วคราว'],
  ['The proposed software would lower monthly fees by 500 baht. Installation costs 3,000 baht once. No other costs would change.',
    'When will the savings equal the installation cost?', 'After six months', 'After three months', 'After twelve months', 'นำค่าติดตั้ง 3,000 หารด้วยเงินที่ประหยัดได้เดือนละ 500'],
  ['All orders submitted before noon qualify for same-day dispatch, provided the items are in stock. A customer orders at eleven, but one item is temporarily unavailable.',
    'Why is same-day dispatch not guaranteed?', 'The stock requirement is not met', 'The order was submitted after noon', 'All morning orders are excluded', 'provided หมายถึงมีเงื่อนไขว่า ต้องมีสินค้าพร้อมส่งด้วย'],
];
export function advancedReading(work:boolean, stage:number){
  const [text,prompt,answer,b,c,note]=(work?business:university)[stage-10];
  return {text,prompt,answer,b,c,note};
}
