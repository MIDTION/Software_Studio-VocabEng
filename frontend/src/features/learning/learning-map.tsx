'use client';

import { clearDraft, useLearningHistory } from './learning-session';
import { ActivityPage, type Destination } from './activity-page';
import { DemoExams, ExamCenter } from './exam-center';
import { LearningNav } from './learning-nav';
import { IslandHome } from './island-home';
import { UnitDaily } from './unit-daily-panel';
import { storageKey as dailyKey } from './unit-daily';
import { useStudyPlan } from './study-plan';
import { Practice } from './practice';
import type { Filter } from './smart-review';
import { Hub } from './hub';
import { Universe } from './words';
import { initial, useWorkspace, unique, today, type Screen } from './workspace';
import { demoSkills, empty, readDemo, storageKey, submitDemo, type Results } from './demo';
import { useEffect, useState } from 'react';
import { Brand } from '@/components/brand';
import { Avatar, Modal } from '@/components/ui';
import { catalog } from './catalog';
import styles from './map.module.css';

const nodes = [
  ...catalog,
  { title: 'Past simple', skill: 'Grammar' },
  { title: 'Short talks', skill: 'Listening' },
];


export function LearningMap({ demo = false, entry = 'map' }: { demo?: boolean; entry?: Screen }) {
  const [results, setResults] = useState<Results>(empty);
  const [resetCount, resetHome] = useState(0);
  const plan = useStudyPlan();

  function review(skill: Filter = 'all') {
    setView('mistakes', selected, skill);
  }
  function go(page: Screen) {
    if (page === 'mistakes') review();
    else setView(page === 'map' ? 'lessons' : page);
  }
  const [saved, setSaved] = useState(true);
  const [preview, setPreview] = useState(1);
  type View = Screen | Destination | 'examCenter';
  const [route, navigate] = useLearningHistory<{ view: View; lesson: number; filter: Filter }>(
    demo ? 'demo:' + entry : 'playground', { view: entry, lesson: 1, filter: 'all' });
  const { filter } = route;
  const view = route.view === 'result' && !results[route.lesson] ? 'map' : route.view;
  function setView(view: View, lesson = selected, filter: Filter = 'all') {
    navigate({ view, lesson, filter });
  }
  useEffect(() => {
    const dismiss = () => setPanel('');
    window.addEventListener('popstate', dismiss);
    return () => window.removeEventListener('popstate', dismiss);
  }, []);
  const { model, update, failed, ready } = useWorkspace();
  useEffect(() => {
    if (demo) setResults(readDemo());
  }, [demo]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);
  const completed = demo ? results.filter(Boolean).length : preview;
  const next = demo
    ? Math.max(
        0,
        results.findIndex((r) => !r),
      )
    : preview;
  const xp = model.bonus + results.reduce((sum, item) => sum + (item?.award ?? 0), 0);
  function save(data: Results) {
    setResults(data);
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }
  const back = () => {
    setView('map');
    window.scrollTo(0, 0);
  };
  function practice(i: number) {
    setSelected(i);
    setPanel('');
    setView('practice', i);
  }

  const [panel, setPanel] = useState('');
  const [previewLesson, setSelected] = useState(1);
  const selected = panel ? previewLesson : route.lesson;
  const current = catalog[next];
  const start = (i: number) => {
    if (view !== 'map' && view !== 'lessons') setView('lessons');
    setSelected(i);
    setPanel(nodes[i].title);
  };
  const close = () => setPanel('');
  const profile = panel === 'ตัวอย่างผู้เรียน';
  const lesson = nodes.find((n) => n.title === panel);
  if (demo && !ready)
    return (
      <p role="status" className="p-8">
        กำลังเปิดข้อมูลตัวอย่าง…
      </p>
    );

  return (
    <>
      <header className={styles.top}>
        <div className={styles.bar}>
          <Brand />
          <LearningNav
            active={view === 'map' ? 'home' : ['roots', 'classroom', 'lessons'].includes(view) ? 'learn'
              : ['placement', 'mock', 'examCenter'].includes(view) ? 'exam'
              : ['training', 'practice', 'result', 'cards', 'mistakes'].includes(view) ? 'practice' : 'progress'}
            home={back}
            learn={() => setView('classroom')}
            practice={() => setView('training')}
            exam={() => setView('examCenter')}
            progress={() => setView('dashboard')}
          />
          <strong>{demo ? xp : completed ? '1,240' : '0'} EXP</strong>
          <button aria-label="ตัวอย่างผู้เรียน" onClick={() => setPanel('ตัวอย่างผู้เรียน')}>
            <Avatar name={model.name} />
          </button>
        </div>
      </header>
      {(!saved || failed) && <p role="alert">บันทึกลงเครื่องไม่ได้ ผลจะแสดงถึงก่อนรีเฟรชเท่านั้น</p>}
      {view === 'examCenter' ? (
        <main><ExamCenter><DemoExams records={model.exams} open={setView} /></ExamCenter></main>
      ) : view === 'classroom' || view === 'training' ? (
        <main>
          <ActivityPage key={view} page={view} map={() => setView('lessons')}
            grammar={() => start(0)} review={review}
            roots={() => demo ? setView('roots') : setPanel('รากศัพท์ 3D')}
            demo={{ listen: () => start(1), cards: () => setView('cards'), lesson: () => start(next), title: current.title }}
          />
        </main>
      ) : view === 'practice' ? (
        <Practice
          key={selected}
          lesson={selected}
          back={() => go('map')}
          submit={(answers) => {
            save(submitDemo(results, selected, answers));
            const daily = today(model);
            update({ ...daily, lessons: unique(daily.lessons, selected) });
            // Show feedback now, resume on the island after a refresh.
            navigate({ ...route, view: 'result' }, { ...route, view: 'map' });
          }}
        />
      ) : view === 'roots' ? (
        <Universe model={model} update={update} go={go} />
      ) : view !== 'map' && view !== 'lessons' ? (
        <Hub
          filter={filter}
          review={review}
          openExam={() => setView('examCenter')}
          page={view}
          go={go}
          model={model}
          update={update}
          xp={xp}
          results={results}
          lesson={selected}
          practice={practice}
        />
      ) : (
        <main className={styles.main}>
          {view === 'map' && <IslandHome key={resetCount}
            skills={demoSkills(results)}
            review={review}
            lesson={current.title}
            completed={completed}
            total={catalog.length}
            look={model.style}
            start={() => completed === catalog.length ? setView('examCenter') : practice(next)}
            links={[
              ['ไวยากรณ์', 'ฝึกเลือกคำกริยาให้ตรงกับประธาน', () => start(0)],
              ['ฝึกฟัง', 'ฟังบทสนทนาแล้วจับเวลานัดหมาย', () => start(1)],
              ...(demo ? [['สำรวจคำศัพท์', 'สำรวจคำที่มีรากเดียวกัน', () => setView('roots')] as [string, string, () => void]] : []),
            ]}
          />}
          <div className={styles.heading}>
            {view === 'map' ? <h2 id="lessons" tabIndex={-1}>แผนที่บทเรียน</h2> : <h1>แผนที่บทเรียน</h1>}
            <p>
              UNIT 01 <span>/</span> Campus life
            </p>
          </div>
          <UnitDaily key={'daily-'+resetCount} />
          <section className={styles.map} aria-label="แผนที่บทเรียน">
            {nodes.map((node, i) => {
              const done = demo ? !!results[i] : i < completed;
              const status = done
                ? 'จบแล้ว'
                : i === next
                  ? completed
                    ? 'แนะนำถัดไป'
                    : 'แนะนำให้เริ่ม'
                  : i > 1
                    ? 'แผนระยะถัดไป'
                    : 'ยังไม่เริ่ม';
              return (
                <button
                  key={node.title}
                  className={styles.node}
                  disabled={i > 1}
                  onClick={() => start(i)}
                  data-state={done ? 'done' : i === next ? 'next' : 'future'}
                >
                  <span>{done ? '✓' : '0' + (i + 1)}</span>
                  <b>{node.title}</b>
                  <small>
                    {node.skill} · {status}
                  </small>
                </button>
              );
            })}
          </section>
          <aside className={styles.side}>
            <section>
              <p className="text-label font-bold text-berry">
                {completed === 2 ? 'เรียนครบแล้ว' : completed ? 'เรียนต่อ' : 'เริ่มเรียน'}
              </p>
              <h2>{current.title}</h2>
              <p className="text-muted">{current.skill} · 5 ข้อ · ประมาณ 4 นาที</p>
              <p className="mt-5">{current.goal}</p>
              <button className={styles.cta} onClick={() => start(next)}>
                {completed === 2 ? 'ฝึกอีกครั้ง' : next ? 'เริ่มฝึกฟัง' : 'เริ่มไวยากรณ์'}　→
              </button>
            </section>
            <section>
              <div className="flex flex-wrap items-baseline gap-3 font-bold">
                <h3 className="text-[22px]">ความคืบหน้าใน Unit</h3>
                <span className="text-berry">{completed} / 2 บท</span>
              </div>
              <progress aria-label="ความคืบหน้าใน Unit" value={completed} max={2} />
              <p className="text-muted">
                {completed === 2
                  ? 'จบ Unit 01 แล้ว'
                  : completed
                    ? 'จบ ' + catalog[1 - next].title + ' แล้ว'
                    : 'ยังไม่ได้เริ่มบทเรียน'}
              </p>
              {demo && (
                <button
                  className="mt-4 min-h-12 rounded-control bg-blush font-bold text-berry-dark"
                  onClick={() => review()}
                >
                  ทบทวนข้อผิด
                </button>
              )}
            </section>
          </aside>
        </main>
      )}
      <Modal open={!!panel} title={panel} onClose={close}>
        {profile && demo ? (
          <>
            <p>ข้อมูลตัวอย่างในเครื่อง · {xp} EXP</p>
            <button
              className={styles.cta}
              onClick={() => {
                close();
                setView('profile');
              }}
            >
              เปิดโปรไฟล์
            </button>
            <button
              className={styles.cta}
              onClick={() => {
                plan?.clear();
                try { localStorage.removeItem(dailyKey('demo')); } catch { /* Storage disabled. */ }
                try { localStorage.removeItem('berry:trail:v1:demo'); } catch { /* Storage disabled. */ }
                resetHome(count => count + 1);
                try { localStorage.removeItem('berry:reviews:v1:demo'); } catch { /* Storage disabled. */ }
                for (const mode of ['order', 'translate', 'listen', 'write', 'TOEIC', 'Exit Exam', 'daily-TOEIC', 'daily-Exit Exam'])
                  clearDraft('round:demo:' + mode);
                for (const kind of ['placement', 'mock']) clearDraft('assessment:' + kind);
                catalog.forEach((_, i) => clearDraft('practice:' + i));
                save(empty());
                update(initial());
                back();
                close();
              }}
            >
              ล้างผลตัวอย่างและเริ่มใหม่
            </button>
          </>
        ) : profile ? (
          [0, 1].map((i) => (
            <button
              key={i}
              className={styles.cta}
              onClick={() => {
                setPreview(i);
                close();
              }}
            >
              {i ? 'ผู้เรียนที่กลับมา' : 'ผู้เรียนใหม่'}
            </button>
          ))
        ) : lesson ? (
          <>
            <p>{catalog[selected].goal}</p>
            {demo ? (
              <button className={styles.cta} onClick={() => practice(selected)}>
                เริ่มทำแบบฝึกหัด
              </button>
            ) : (
              <a href="/" className="mt-4 block text-berry">
                เปิดเดโม Unit 01
              </a>
            )}
            {results[selected] && (
              <button
                className={styles.cta}
                onClick={() => {
                  close();
                  setView('result');
                }}
              >
                ดูเฉลยล่าสุด
              </button>
            )}
          </>
        ) : panel === 'รากศัพท์ 3D' ? (
          <>
            <p>สำรวจ Globe, Mind Map และเกมคดีคำสุดท้ายบนเว็บเดิม แล้วกลับมาเรียนต่อในแท็บนี้</p>
            <a
              className="mt-5 block rounded-control bg-berry p-4 text-center font-bold text-white"
              href="https://vocab-eng-swart.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              เปิดเว็บเดิมในแท็บใหม่ ↗
            </a>
          </>
        ) : (
          <a href="/#unit01" className="text-berry">
            เปิดเดโม Unit 01 เพื่อดูผลการเรียน
          </a>
        )}
      </Modal>
    </>
  );
}
