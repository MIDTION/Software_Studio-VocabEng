import { Brand } from '../components/brand';
import { catalog } from '../features/learning/catalog';

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <header className="flex items-center justify-between border-b border-rose-100 pb-5">
        <Brand />
        <span className="text-sm text-berry">ตัวอย่างสำหรับทีม</span>
      </header>
      <section className="py-12">
        <p className="text-sm font-bold tracking-widest text-berry">BERRY ISLAND · UNIT 01</p>
        <h1 className="mt-3 text-5xl font-bold tracking-tight">Campus life</h1>
        <p className="mt-4">ฝึกภาษาอังกฤษในชีวิตมหาวิทยาลัยก่อนสอบ Exit Exam</p>
      </section>
      <ol className="grid gap-5 sm:grid-cols-2">
        {catalog.map((lesson, i) => (
          <li key={lesson.slug} className="rounded-3xl border border-rose-100 bg-white p-7">
            <p className="font-semibold text-berry">0{i + 1} / {lesson.skill}</p>
            <h2 className="my-2 text-2xl font-bold">{lesson.title}</h2>
            <p>{lesson.goal}</p>
          </li>
        ))}
      </ol>
      <footer className="mt-8 text-sm leading-7 text-stone-600">
        หน้านี้แสดงโครงบทเรียน ยังไม่เปิดให้ทำโจทย์หรือบันทึกผล ·{' '}
        <a className="font-semibold text-berry underline" href="https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=44-2">ดูต้นแบบใน Figma</a>
      </footer>
    </main>
  );
}
