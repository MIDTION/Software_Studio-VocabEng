'use client';

import Image from 'next/image';
import { Berry } from './berry';
import { useEffect, useState } from 'react';
import type { ExamSlug, LessonSlug, LearningOverviewResponse, UnitSummary } from '@api/learning';
import { Brand } from '@/components/brand';
import { Badge, Button, Card, ProgressBar } from '@/components/ui';
import { learningApi as api } from './rpc';
import { LiveDashboard } from './live-dashboard';
import { Exercise } from './live-exercise';
import { StudyGuide } from './study-guide';
import { Vocabulary } from './live-vocabulary';
import { Resource } from './resource';
import styles from './map.module.css';

const sections = ['Berry Island', 'คู่มือไวยากรณ์', 'ทบทวนข้อผิดพลาด', 'รากศัพท์', 'Advanced Exam'] as const;
type Page = typeof sections[number] | 'Dashboard' | { lesson: LessonSlug } | { exam: ExamSlug };

function getUnits(data: LearningOverviewResponse): UnitSummary[] {
  if (data.units?.length) return data.units;
  const counts = new Map<number, { completed: number; total: number }>();
  for (const lesson of data.lessons) {
    const unitNum = lesson.unit ?? 1;
    const prev = counts.get(unitNum) ?? { completed: 0, total: 0 };
    counts.set(unitNum, {
      completed: prev.completed + (lesson.completed ? 1 : 0),
      total: prev.total + 1,
    });
  }
  return Array.from(counts.entries())
    .sort(([a], [b]) => a - b)
    .map(([unit, stat]) => ({
      unit,
      title: unit === 1 ? 'Berry Island' : `Unit ${String(unit).padStart(2, '0')}`,
      subtitle: unit === 1 ? 'Campus life' : 'Grammar & practice',
      completed: stat.completed,
      total: stat.total,
    }));
}

function Overview({ data, open }: { data: LearningOverviewResponse; open: (page: Page) => void }) {
  const units = getUnits(data);
  const next = data.lessons.find(item => item.slug === data.nextLesson);
  const initialUnit = next?.unit ?? units[0]?.unit ?? 1;
  const [selectedUnit, setSelectedUnit] = useState<number>(initialUnit);
  const activeUnit = units.find(u => u.unit === selectedUnit) ?? units[0];
  const unitLessons = data.lessons.filter(item => (item.unit ?? 1) === (activeUnit?.unit ?? 1));
  const useIslandMap = (activeUnit?.unit ?? 1) === 1 && unitLessons.length <= 4;

  return <div className={styles.main}>
    <div className={styles.heading}>
      <h1>{activeUnit?.title ?? 'Berry Island'}</h1>
      <p>UNIT {String(activeUnit?.unit ?? 1).padStart(2, '0')} / {activeUnit?.subtitle ?? 'Campus life'}</p>
    </div>
    {units.length > 1 && (
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="เลือกหน่วยเรียน" style={{ gridColumn: '1 / -1' }}>
        {units.map(u => {
          const isCurrent = u.unit === activeUnit?.unit;
          return (
            <button
              key={u.unit}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setSelectedUnit(u.unit)}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                isCurrent
                  ? 'border-berry bg-berry text-white'
                  : 'border-line bg-white text-ink hover:border-berry'
              }`}
            >
              UNIT {String(u.unit).padStart(2, '0')}: {u.title} ({u.completed}/{u.total})
            </button>
          );
        })}
      </div>
    )}
    <section
      className={useIslandMap ? styles.map : 'grid gap-3 sm:grid-cols-2'}
      aria-label={`แผนที่บทเรียน Unit ${activeUnit?.unit ?? 1}`}
    >
      {useIslandMap && <div className={styles.bear}><Berry look={3} /></div>}
      {unitLessons.map((item, index) => (
        <button
          key={item.slug}
          className={
            useIslandMap
              ? styles.node
              : 'flex flex-col items-start gap-2 rounded-panel border border-line bg-white p-5 text-left transition hover:border-berry'
          }
          data-state={item.completed ? 'done' : item === next ? 'next' : 'new'}
          onClick={() => open({ lesson: item.slug })}
        >
          <span className={useIslandMap ? undefined : 'inline-flex h-8 w-8 items-center justify-center rounded-full bg-berry/10 text-sm font-bold text-berry'}>
            {item.completed ? '✓' : index + 1}
          </span>
          <b>{item.title}</b>
          <small className={useIslandMap ? undefined : 'text-xs text-muted'}>
            {item.completed ? 'จบแล้ว' : item === next ? 'ถัดไป · ' + item.skill : item.skill}
          </small>
        </button>
      ))}
    </section>
    <aside className={styles.side}>
      <section>
        <strong className="text-berry">{data.xp} EXP</strong>
        <h2>{next?.title ?? 'เรียนครบแล้ว'}</h2>
        <ProgressBar label="บทเรียนทั้งหมด" value={data.completed} max={data.total} />
        <button className={styles.cta} onClick={() => open(next ? {lesson: next.slug} : sections[2])}>
          {next ? 'เริ่มเรียน' : sections[2]}
        </button>
        <Button variant="plain" onClick={() => open(sections[1])}>เปิดคู่มือไวยากรณ์</Button>
      </section>
      <section className="gap-4">
        <h2>ผลการเรียน</h2>
        {Object.entries(data.skills).map(([skill, score]) =>
          score.total === 0 ? (
            <p key={skill} className="text-sm text-muted">{skill}: ยังไม่ได้ฝึก</p>
          ) : (
            <ProgressBar key={skill} label={skill} value={score.correct} max={score.total} />
          ))}
      </section>
    </aside>
  </div>;
}

async function exams() {
  const [list, history] = await Promise.all([api.listAdvancedExams(), api.getAdvancedExamHistory()]);
  return { list, history };
}

export function LiveLearning({ email, logout }: { email: string; logout: () => void }) {
  const [page, open] = useState<Page>(sections[0]);
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  const back = () => open(sections[0]);
  const handle = email ? email.split('@')[0] : 'ผู้เรียน';
  return <>
    <header className={styles.top}>
      <div className={styles.bar}>
        <Brand />
        <nav aria-label="เมนูหลัก">
          {sections.map(name => <button key={name} aria-current={page === name ? 'page' : undefined}
            onClick={() => open(name)}>{name}</button>)}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="โปรไฟล์และ Dashboard"
            aria-current={page === 'Dashboard' ? 'page' : undefined}
            onClick={() => open('Dashboard')}
            className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-sm font-bold text-ink hover:border-berry"
          >
            <Image src="/images/berry-face.svg" width={28} height={24} alt="" />
            <span className="max-w-[110px] truncate">{handle}</span>
          </button>
          <Button variant="plain" onClick={logout}>ออกจากระบบ</Button>
        </div>
      </div>
    </header>
    <main className="pb-14">
      <p className="mx-auto w-[90%] max-w-[1140px] truncate pt-4 text-right text-sm text-muted">{email}</p>
      {page === sections[0] ?
        <Resource load={api.getOverview}>{data => <Overview data={data} open={open} />}</Resource> :
        <div className="mx-auto grid w-[90%] max-w-3xl gap-5 pt-6">
          {typeof page === 'string' && <h1 className="text-3xl font-bold">{page}</h1>}
          {page === 'Dashboard' && (
            <LiveDashboard
              email={email}
              openLesson={lesson => open({ lesson })}
              openMistakes={() => open(sections[2])}
              openExam={() => open(sections[4])}
              back={back}
            />
          )}
          {page === sections[1] && <StudyGuide />}
          {page === sections[2] && <Resource load={api.getMistakeReview}>{items =>
            items.length ? items.map(item => <Card key={item.lesson + item.position}>
              <Badge>{item.lesson}</Badge>
              <h2 className="my-3 text-xl font-bold">{item.prompt}</h2>
              <p>เลือก {item.selectedChoice} · เฉลย {item.correctChoice}</p>
              <p className="my-3">{item.explanation}</p>
              <Button onClick={() => open({lesson: item.lesson})}>ฝึกอีกครั้ง</Button>
            </Card>) : <Card>ยังไม่มีข้อผิดพลาดให้ทบทวน</Card>}
          </Resource>}
          {page === sections[3] && <Vocabulary />}
          {page === sections[4] && <Resource load={exams}>{({list, history}) => <>
            {list.map(exam => <Card key={exam.slug}>
              <Badge>{exam.targetLevel} · {exam.minutes} นาที · {exam.questionCount} ข้อ</Badge>
              <h2 className="mt-4 text-xl font-bold">{exam.title}</h2>
              <p className="my-4">{exam.description}</p>
              <Button onClick={() => open({exam: exam.slug})}>เริ่มสอบ</Button>
            </Card>)}
            <Card><h2 className="mb-3 text-xl font-bold">ประวัติการสอบ</h2>
              {!history.length && 'ยังไม่มีผลสอบ'}
              {history.map(item => <p key={item.requestKey} className="border-t border-line py-3">
                {list.find(e => e.slug === item.examSlug)?.title ?? item.examSlug} · {item.score}/{item.total} · ประมาณการ {item.estimatedCefr} · {new Date(item.submittedAt).toLocaleString('th-TH')}
              </p>)}
            </Card>
          </>}</Resource>}
          {typeof page === 'object' && <Exercise target={page} back={back} />}
        </div>}
    </main>
  </>;
}
