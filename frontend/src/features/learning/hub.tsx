import { Button, Card, ProgressBar } from '@/components/ui';
import { catalog } from './catalog';
import { score, type Results } from './demo';
import { Berry } from './berry';
import { Assessment } from './exam';
import { Flashcards } from './words';
import { Community } from './community';
import { Report } from './practice';
import { menu, type Screen, type Go, type Update, type Model } from './workspace';

const labels = {
  ...menu,
  closet: 'Berry Closet',
  freeze: 'Streak Freeze',
  level: 'Level Up',
  result: 'เฉลย',
  map: 'แผนที่บทเรียน',
  practice: 'แบบฝึกหัด',
  roots: 'รากศัพท์ 3D',
};
type Props = {
  page: Screen;
  go: Go;
  model: Model;
  update: Update;
  xp: number;
  results: Results;
  lesson: number;
  practice: (i: number) => void;
};

export function Hub(props: Props) {
  const { page, go, model, results, lesson, practice } = props;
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
  const next = Math.max(
    0,
    results.findIndex((r) => !r),
  );
  return (
    <main className="mx-auto grid max-w-[1220px] gap-6 px-4 py-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12 lg:py-12">
      <nav
        aria-label="พื้นที่ผู้เรียน"
        className="grid min-w-0 grid-cols-2 gap-2 pb-3 sm:grid-cols-3 lg:flex lg:flex-col lg:gap-3"
      >
        {Object.entries(menu).map(([key, label]) => (
          <button
            className="min-h-11 shrink-0 rounded-control border border-line bg-white px-1 text-sm font-bold hover:border-berry aria-[current=page]:bg-berry aria-[current=page]:text-white sm:min-h-12 sm:px-4 sm:text-base"
            key={key}
            aria-current={active === key ? 'page' : undefined}
            onClick={() => go(key as Screen)}
          >
            {label}
          </button>
        ))}
      </nav>
      <section className="min-w-0">
        <h1 className="mb-6 text-3xl font-bold sm:text-4xl">
          {page === 'result' ? (lesson ? 'Listening • Transcript' : 'Grammar • Explanation') : labels[page]}
        </h1>
        <Card className="flex min-h-[475px] flex-col gap-6 lg:p-10">
          {page === 'dashboard' ? (
            <>
              <div className="grid items-center gap-6 sm:grid-cols-[2fr_1fr]">
                <div className="grid gap-6">
                  <h2 className="text-xl font-bold">ผลการฝึกครั้งล่าสุด</h2>
                  {catalog.map(({ skill }, i) => {
                    const result = results[i];
                    return result ? (
                      <ProgressBar key={skill} label={skill} value={score(i, result.answers)} max={5} />
                    ) : (
                      <p key={skill}>{skill} · ยังไม่ได้ทำบทนี้</p>
                    );
                  })}
                </div>
                <div className="max-w-48">
                  <Berry look={model.style} />
                </div>
              </div>
              <h2 className="text-xl font-bold text-berry">
                {results.every(Boolean) ? 'เรียนครบ Unit 01 แล้ว' : 'แนะนำให้ฝึกต่อ'}
              </h2>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-paper p-5">
                <b>{catalog[next].title}</b>
                <span>{catalog[next].skill} · 5 ข้อ</span>
                <Button onClick={() => practice(next)}>เปิดบทเรียน</Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Button onClick={() => go('mistakes')}>ทบทวนข้อผิด</Button>
                <Button variant="secondary" onClick={() => go('mock')}>
                  เริ่มข้อสอบจำลอง
                </Button>
                <Button variant="secondary" onClick={() => go('quests')}>
                  ดูภารกิจวันนี้
                </Button>
              </div>
            </>
          ) : page === 'mistakes' || page === 'result' ? (
            <Report
              key={page}
              results={results}
              lesson={page === 'result' ? lesson : null}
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
