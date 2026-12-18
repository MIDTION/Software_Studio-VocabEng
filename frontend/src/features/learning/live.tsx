'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { ExamSlug, LessonSlug, LearningOverviewResponse } from '@api/learning';
import { Brand } from '@/components/brand';
import { Badge, Button, Card, ProgressBar } from '@/components/ui';
import { learningApi as api } from './rpc';
import { LiveDashboard } from './live-dashboard';
import { Exercise } from './live-exercise';
import { Vocabulary } from './live-vocabulary';
import { Resource } from './resource';
import styles from './map.module.css';

const sections = ['Berry Island', 'ทบทวนข้อผิดพลาด', 'รากศัพท์', 'Advanced Exam'] as const;
type Page = typeof sections[number] | 'Dashboard' | { lesson: LessonSlug } | { exam: ExamSlug };

function Overview({ data, open }: { data: LearningOverviewResponse; open: (page: Page) => void }) {
  const next = data.lessons.find(item => item.slug === data.nextLesson);
  return <div className={styles.main}>
    <div className={styles.heading}><h1>Berry Island</h1><p>UNIT 01 / Campus life</p></div>
    <section className={data.lessons.length <= 4 ? styles.map : 'grid gap-3'} aria-label="แผนที่บทเรียน">
      {data.lessons.length <= 4 && <Image src="/images/berry-face.svg" width={124} height={104} alt="" className={styles.bear} />}
      {data.lessons.map((item, index) => (
        <button key={item.slug} className={data.lessons.length <= 4 ? styles.node : 'rounded-panel bg-white p-4'}
          data-state={item.completed ? 'done' : item === next ? 'next' : 'new'}
          onClick={() => open({ lesson: item.slug })}>
          <span>{item.completed ? '✓' : index + 1}</span>
          <b>{item.title}</b>
          <small>{item.completed ? 'จบแล้ว' : item.skill}</small>
        </button>
      ))}
    </section>
    <aside className={styles.side}>
      <section>
        <strong className="text-berry">{data.xp} EXP</strong>
        <h2>{next?.title ?? 'เรียนครบแล้ว'}</h2>
        <ProgressBar label="บทเรียน" value={data.completed} max={data.total} />
        <button className={styles.cta} onClick={() => open(next ? {lesson: next.slug} : sections[1])}>
          {next ? 'เริ่มเรียน' : sections[1]}
        </button>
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
              openMistakes={() => open(sections[1])}
              openExam={() => open(sections[3])}
              back={back}
            />
          )}
          {page === sections[1] && <Resource load={api.getMistakeReview}>{items =>
            items.length ? items.map(item => <Card key={item.lesson + item.position}>
              <Badge>{item.lesson}</Badge>
              <h2 className="my-3 text-xl font-bold">{item.prompt}</h2>
              <p>เลือก {item.selectedChoice} · เฉลย {item.correctChoice}</p>
              <p className="my-3">{item.explanation}</p>
              <Button onClick={() => open({lesson: item.lesson})}>ฝึกอีกครั้ง</Button>
            </Card>) : <Card>ยังไม่มีข้อผิดพลาดให้ทบทวน</Card>}
          </Resource>}
          {page === sections[2] && <Vocabulary />}
          {page === sections[3] && <Resource load={exams}>{({list, history}) => <>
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
