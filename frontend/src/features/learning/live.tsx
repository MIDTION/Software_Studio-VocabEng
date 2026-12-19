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

  return (
    <div className={styles.main}>
      <div className={styles.mainTop}>
        <div className={styles.heading}>
          <h1>{activeUnit?.title ?? 'Berry Island'}</h1>
          <p>
            UNIT {String(activeUnit?.unit ?? 1).padStart(2, '0')} · {activeUnit?.subtitle ?? 'Campus life'}
          </p>
        </div>

        {units.length > 1 && (
          <div className={styles.unitTabs} role="tablist" aria-label="เลือกหน่วยเรียน">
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
                      ? 'border-berry bg-berry text-white shadow-sm'
                      : 'border-line bg-white text-ink hover:border-berry hover:text-berry-dark'
                  }`}
                >
                  UNIT {String(u.unit).padStart(2, '0')}: {u.title} ({u.completed}/{u.total})
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className={styles.overviewGrid}>
        <section
          className={useIslandMap ? styles.map : 'grid gap-4 sm:grid-cols-2'}
          aria-label={`แผนที่บทเรียน Unit ${activeUnit?.unit ?? 1}`}
        >
          {useIslandMap && (
            <div className={styles.bear}>
              <Berry look={3} />
            </div>
          )}
          {unitLessons.map((item, index) => {
            const state = item.completed ? 'done' : item === next ? 'next' : 'new';
            if (useIslandMap) {
              return (
                <button
                  key={item.slug}
                  className={styles.node}
                  data-state={state}
                  onClick={() => open({ lesson: item.slug })}
                >
                  <span>{item.completed ? '✓' : index + 1}</span>
                  <b>{item.title}</b>
                  <small>{item.completed ? 'จบแล้ว' : item === next ? `ถัดไป · ${item.skill}` : item.skill}</small>
                </button>
              );
            }
            return (
              <button
                key={item.slug}
                data-state={state}
                onClick={() => open({ lesson: item.slug })}
                className={`group flex min-h-[146px] flex-col items-start gap-3 rounded-panel border bg-white p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                  state === 'next'
                    ? 'border-berry/50 ring-2 ring-berry/15'
                    : state === 'done'
                      ? 'border-success/35'
                      : 'border-line hover:border-berry/40'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`inline-flex size-9 items-center justify-center rounded-full text-sm font-bold ${
                      state === 'done'
                        ? 'bg-success text-white'
                        : state === 'next'
                          ? 'bg-berry text-white'
                          : 'bg-blush text-berry-dark'
                    }`}
                  >
                    {item.completed ? '✓' : index + 1}
                  </span>
                  <Badge success={item.completed}>
                    {item.completed ? 'จบแล้ว' : item === next ? 'บทถัดไป' : item.skill}
                  </Badge>
                </div>
                <b className="text-lg font-bold text-ink group-hover:text-berry-dark">{item.title}</b>
                <small className="mt-auto text-xs font-semibold text-muted">
                  ทักษะ: {item.skill} · แตะเพื่อเริ่มฝึก
                </small>
              </button>
            );
          })}
        </section>

        <aside className={styles.side}>
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-2xl font-bold text-berry">{data.xp} EXP</strong>
              <Badge>เลเวล {1 + Math.floor(data.xp / 100)}</Badge>
            </div>
            <h2>{next?.title ?? 'เรียนครบแล้ว'}</h2>
            <ProgressBar label="บทเรียนทั้งหมด" value={data.completed} max={data.total} />
            <button
              className={styles.cta}
              onClick={() => open(next ? { lesson: next.slug } : sections[2])}
            >
              {next ? 'เริ่มเรียน' : sections[2]}
            </button>
            <Button variant="secondary" className="min-h-11 py-2 text-sm" onClick={() => open(sections[1])}>
              เปิดคู่มือไวยากรณ์
            </Button>
          </section>

          <section>
            <h2>ผลการเรียน</h2>
            {Object.entries(data.skills).map(([skill, score]) =>
              score.total === 0 ? (
                <div key={skill} className="flex items-center justify-between rounded-control border border-line bg-paper px-3.5 py-2.5 text-sm">
                  <span className="font-bold capitalize text-ink">{skill}</span>
                  <span className="text-muted">ยังไม่ได้ฝึก</span>
                </div>
              ) : (
                <ProgressBar key={skill} label={skill} value={score.correct} max={score.total} />
              ),
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

async function exams() {
  const [list, history] = await Promise.all([api.listAdvancedExams(), api.getAdvancedExamHistory()]);
  return { list, history };
}

function pageWidthClass(page: Page) {
  if (page === sections[3]) return 'max-w-[1200px]';
  if (page === sections[1] || page === sections[4] || page === 'Dashboard') return 'max-w-[1040px]';
  return 'max-w-3xl';
}

export function LiveLearning({ email, logout }: { email: string; logout: () => void }) {
  const [page, open] = useState<Page>(sections[0]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  const back = () => open(sections[0]);
  const handle = email ? email.split('@')[0] : 'ผู้เรียน';

  return (
    <>
      <header className={styles.top}>
        <div className={styles.bar}>
          <Brand />
          <nav aria-label="เมนูหลัก">
            {sections.map(name => (
              <button
                key={name}
                aria-current={page === name ? 'page' : undefined}
                onClick={() => open(name)}
              >
                {name}
              </button>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="โปรไฟล์และ Dashboard"
              aria-current={page === 'Dashboard' ? 'page' : undefined}
              onClick={() => open('Dashboard')}
              className={`flex min-h-10 items-center gap-2 rounded-full border px-3 py-1 text-sm font-bold transition ${
                page === 'Dashboard'
                  ? 'border-berry bg-blush text-berry-dark'
                  : 'border-line bg-white text-ink hover:border-berry'
              }`}
            >
              <Image src="/images/berry-face.svg" width={26} height={22} alt="" />
              <span className="hidden max-w-[96px] truncate sm:inline">{handle}</span>
            </button>
            <Button variant="plain" className="min-h-10 px-2.5 py-1 text-xs sm:px-3 sm:text-sm" onClick={logout}>
              ออกจากระบบ
            </Button>
          </div>
        </div>
      </header>

      <main className="pb-16">
        {page === sections[0] ? (
          <Resource load={api.getOverview}>{data => <Overview data={data} open={open} />}</Resource>
        ) : (
          <div className={`mx-auto grid w-[92%] gap-5 pt-7 ${pageWidthClass(page)}`}>
            {typeof page === 'string' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-3xl font-bold tracking-tight text-ink">{page}</h1>
                {page !== 'Dashboard' && (
                  <Button variant="plain" className="min-h-9 px-3 py-1 text-sm" onClick={back}>
                    ← กลับแผนที่เรียน
                  </Button>
                )}
              </div>
            )}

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

            {page === sections[2] && (
              <Resource load={api.getMistakeReview}>
                {items =>
                  items.length ? (
                    <div className="grid gap-4">
                      {items.map(item => (
                        <Card key={item.lesson + item.position} className="grid gap-3">
                          <Badge>{item.lesson}</Badge>
                          <h2 className="text-xl font-bold">{item.prompt}</h2>
                          <p className="text-sm text-muted">
                            เลือก <b className="text-berry-dark">{item.selectedChoice}</b> · เฉลย{' '}
                            <b className="text-success">{item.correctChoice}</b>
                          </p>
                          <p>{item.explanation}</p>
                          <div>
                            <Button onClick={() => open({ lesson: item.lesson })}>ฝึกอีกครั้ง</Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card className="text-center text-muted">ยังไม่มีข้อผิดพลาดให้ทบทวน</Card>
                  )
                }
              </Resource>
            )}

            {page === sections[3] && <Vocabulary />}

            {page === sections[4] && (
              <Resource load={exams}>
                {({ list, history }) => (
                  <div className="grid gap-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      {list.map(exam => (
                        <Card key={exam.slug} className="flex flex-col gap-3 p-5 sm:p-6">
                          <Badge>
                            {exam.targetLevel} · {exam.minutes} นาที · {exam.questionCount} ข้อ
                          </Badge>
                          <h2 className="text-xl font-bold text-ink">{exam.title}</h2>
                          <p className="mb-auto text-sm leading-relaxed text-muted">{exam.description}</p>
                          <div className="pt-2">
                            <Button onClick={() => open({ exam: exam.slug })}>เริ่มสอบ</Button>
                          </div>
                        </Card>
                      ))}
                    </div>

                    <Card className="grid gap-3">
                      <h2 className="text-xl font-bold">ประวัติการสอบ</h2>
                      {!history.length ? (
                        <p className="text-sm text-muted">ยังไม่มีผลสอบ</p>
                      ) : (
                        <div className="divide-y divide-line">
                          {history.map(item => (
                            <div
                              key={item.requestKey}
                              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                            >
                              <b className="text-ink">
                                {list.find(e => e.slug === item.examSlug)?.title ?? item.examSlug}
                              </b>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge success>
                                  {item.score}/{item.total}
                                </Badge>
                                <Badge>ประมาณการ {item.estimatedCefr}</Badge>
                                <span className="text-xs text-muted">
                                  {new Date(item.submittedAt).toLocaleString('th-TH')}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </Card>
                  </div>
                )}
              </Resource>
            )}

            {typeof page === 'object' && <Exercise target={page} back={back} />}
          </div>
        )}
      </main>
    </>
  );
}
