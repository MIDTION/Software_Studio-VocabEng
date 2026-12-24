import { Button, Card } from '@/components/ui';
import { catalog } from './catalog';
import { demoSkills, type Results } from './demo';
import { CalendarCheck, Trophy, ShoppingBag, UserRound } from 'lucide-react';
import { SmartReview, demoRows, type Filter } from './smart-review';
import { ProgressSummary } from './progress-summary';
import { Assessment } from './exam';
import { Flashcards } from './words';
import { Community } from './community';
import { Report } from './practice';
import { menu, type Screen, type Go, type Update, type Model } from './workspace';

const labels = {
  ...menu,
  placement: 'วัดระดับ',
  mock: 'จำลองการสอบ',
  cards: 'บัตรคำ',
  quests: 'ภารกิจวันนี้',
  board: 'อันดับผู้เรียน',
  shop: 'ร้านค้า Berry',
  profile: 'โปรไฟล์',
  closet: 'ตู้เสื้อผ้า Berry',
  freeze: 'รักษาสถิติเรียนต่อเนื่อง',
  level: 'รางวัลเลื่อนระดับ',
  result: 'เฉลย',
  map: 'แผนที่บทเรียน',
  practice: 'แบบฝึกหัด',
  roots: 'รากศัพท์ 3D',
};
const tools = [
  ['quests', CalendarCheck], ['board', Trophy], ['shop', ShoppingBag], ['profile', UserRound],
] as const;

type Props = {
  filter: Filter;
  review: (filter: Filter) => void;
  page: Screen;
  openExam: () => void;
  go: Go;
  model: Model;
  update: Update;
  xp: number;
  results: Results;
  lesson: number;
  practice: (i: number) => void;
};

export function Hub(props: Props) {
  const { page, go, model, results, lesson, practice, filter, review } = props;
  const active =
    page === 'result'
      ? 'mistakes'
      : page === 'closet'
        ? 'shop'
        : page === 'level'
          ? 'profile'
          : page === 'freeze'
            ? 'quests'
            : page;
  const next = results.findIndex(result => !result);
  return (
    <main className="mx-auto grid max-w-[1220px] gap-6 px-4 py-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12 lg:py-12">
      <nav aria-label="พื้นที่ผู้เรียน" className="grid min-w-0 grid-cols-2 content-start gap-2 lg:grid-cols-1">
        <h2 className="col-span-full mb-1 font-bold text-muted">พื้นที่ของฉัน</h2>
        {tools.map(([key, Icon]) => (
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-white px-2 text-sm font-bold hover:border-berry aria-[current=page]:bg-blush aria-[current=page]:text-berry-dark lg:justify-start lg:px-4"
            key={key}
            aria-current={active === key ? 'page' : undefined}
            onClick={() => go(key)}
          >
            <Icon size={18} aria-hidden />{labels[key]}
          </button>
        ))}
      </nav>
      <section className="order-first min-w-0 lg:order-none">
        <h1 className="mb-6 text-3xl font-bold sm:text-4xl">
          {page === 'result' ? (lesson ? 'เฉลยการฟัง · Transcript' : 'เฉลยไวยากรณ์') : page === 'dashboard' ? 'ผลการเรียน' : page === 'mistakes' ? 'ทบทวนข้อผิดพลาด' : labels[page]}
        </h1>
        <Card className="flex min-h-[475px] flex-col gap-6 lg:p-10">
          {page === 'dashboard' ? (
            <ProgressSummary xp={props.xp}
                demo
                completed={results.filter(Boolean).length}
                total={catalog.length}
                skills={Object.entries(demoSkills(results)).map(([key, result]) => ({
                  name: key[0].toUpperCase() + key.slice(1), ...result,
                }))}
                next={next < 0 ? undefined : { title: catalog[next].title, start: () => practice(next) }}
                review={review}
                exam={props.openExam}
              />
          ) : page === 'mistakes' ? (
            <>
              <SmartReview key={filter} rows={demoRows(results)} initial={filter} empty="ยังไม่มีข้อผิดให้ทบทวน"
                start={slug => practice(catalog.findIndex(item => item.slug === slug))} />
              <Button variant="secondary" onClick={() => go('map')}>กลับแผนที่</Button>
            </>
          ) : page === 'result' ? (
            <Report
              key={page}
              results={results}
              lesson={lesson}
              start={practice}
              back={() => go('map')}
            />
          ) : page === 'placement' || page === 'mock' ? (
            <Assessment key={page} kind={page} {...props} />
          ) : page === 'cards' ? (
            <Flashcards {...props} />
          ) : (
            <Community key={page} {...props} />
          )}
        </Card>
        {page !== 'mistakes' && page !== 'result' && page !== 'level' && (
          <Button className="mt-4" variant="plain" onClick={() => go('map')}>
            กลับแผนที่
          </Button>
        )}
      </section>
    </main>
  );
}
