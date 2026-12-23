import { catalog } from './catalog';

// Public UI fixtures only. Never use these keys or scores for real attempts.
export const transcript = 'Mina: Hi Ben, this is Mina. Shall we meet at the library at eight fifteen on Friday?\nBen: Yes, let us meet by the front door. Bring your student card. We can get coffee after studying.';
type Question = [prompt: string, choices: string[], answer: number, reason: string];
export const questions: Question[][] = [
  [
    ['Mina _____ to the library every Friday.', ['go', 'goes', 'going', 'gone'], 1, 'Mina เป็นประธานเอกพจน์บุรุษที่สาม จึงเติม es หลัง go'],
    ['They _____ English on Mondays.', ['studies', 'studying', 'study', 'studied'], 2, 'They ใช้กริยารูปพื้นฐาน study'],
    ['My class _____ at nine every day.', ['starts', 'start', 'starting', 'to start'], 0, 'My class เป็นเอกพจน์ จึงใช้ starts'],
    ['Ben and Mina _____ lunch on campus.', ['eats', 'eat', 'eating', 'eaten'], 1, 'ประธานสองคนใช้กริยารูปพื้นฐาน eat'],
    ['She _____ a student card.', ['have', 'having', 'has', 'had'], 2, 'เมื่อประธานเป็น she ให้เปลี่ยน have เป็น has'],
  ],
  [
    ['Where will they study?', ['At home', 'At the library', 'At a café', 'At the gym'], 1, 'Mina ชวนไปเจอกันที่ห้องสมุด (at the library)'],
    ['What time will they meet at the library?', ['At 8:15', 'At 8:30', 'At 9:15', 'At 9:30'], 0, 'Eight fifteen คือแปดโมงสิบห้านาที'],
    ['Which day will they meet?', ['Monday', 'Tuesday', 'Thursday', 'Friday'], 3, 'ฟังคำว่า on Friday ท้ายคำถามของ Mina'],
    ['What should Mina bring?', ['A laptop', 'Her lunch', 'Her student card', 'A book'], 2, 'Ben บอกว่า Bring your student card.'],
    ['What will they do after studying?', ['Get coffee', 'Go jogging', 'Watch a film', 'Go shopping'], 0, 'คำว่า after studying บอกว่าไปดื่มกาแฟหลังเรียน'],
  ],
];

export type Attempt = { answers: number[]; award: number };
export type Results = (Attempt | null)[];
export const storageKey = 'vocabeng:unit01:demo:v1';
export const empty = (): Results => catalog.map(() => null);
export function readDemo(): Results {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    return catalog.map((_, i) => {
      const item = data?.[i];
      return Number.isInteger(item?.award) && Array.isArray(item.answers)
        && item.answers.length === questions[i].length
        && questions[i].every(([, choices], j) => Number.isInteger(item.answers[j]) && choices[item.answers[j]])
        ? item : null;
    });
  } catch { return empty(); }
}
export function score(i: number, answers: number[]) {
  return questions[i].filter((q, j) => answers[j] === q[2]).length;
}

export function demoSkills(results: Results) {
  function latest(i: number) {
    const attempt = results[i];
    return attempt
      ? { correct: score(i, attempt.answers), total: questions[i].length }
      : { correct: 0, total: 0 };
  }
  return { grammar: latest(0), listening: latest(1) };
}
export function submitDemo(results: Results, lesson: number, answers: number[]) {
  const correct = score(lesson, answers);
  const award = results[lesson]?.award ?? (20 + 5 * correct + (correct === 5 ? 30 : 0));
  return results.map((result, i) => i === lesson ? { answers, award } : result);
}
