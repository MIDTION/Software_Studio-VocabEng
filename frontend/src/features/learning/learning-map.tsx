'use client';

import Image from 'next/image';
import { Practice } from './practice';
import { Hub } from './hub';
import { Universe } from './words';
import { initial, useWorkspace, unique, today, type Screen } from './workspace';
import { empty, readDemo, storageKey, submitDemo, type Results } from './demo';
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
const sections = ['แผนที่บทเรียน', 'แบบฝึกหัด', 'รากศัพท์ 3D', 'Dashboard'];

export function LearningMap({ demo = false, entry = 'map' }: { demo?: boolean; entry?: Screen }) {
  const [results, setResults] = useState<Results>(empty);
  const [saved, setSaved] = useState(true);
  const [preview, setPreview] = useState(1);
  const [view, setView] = useState<Screen>(entry);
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
  const back = () => setView('map');
  function practice(i: number) {
    setSelected(i);
    setPanel('');
    setView('practice');
  }

  const [panel, setPanel] = useState('');
  const [selected, setSelected] = useState(1);
  const current = catalog[next];
  const start = (i: number) => {
    if (view !== 'map') back();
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
          <nav aria-label="เมนูหลัก">
            {sections.map((name, i) => (
              <button
                key={name}
                aria-label={demo && i === 3 && view !== 'map' ? 'เปิด Dashboard' : undefined}
                aria-current={
                  i === (view === 'map' ? 0 : view === 'roots' ? 2 : view === 'practice' ? 1 : 3)
                    ? 'page'
                    : undefined
                }
                onClick={() =>
                  !i
                    ? back()
                    : i === 1
                      ? start(next)
                      : demo
                        ? setView(i === 2 ? 'roots' : 'dashboard')
                        : setPanel(name)
                }
              >
                {name}
              </button>
            ))}
          </nav>
          {demo ? (
            <button className="hidden text-berry xl:block" onClick={() => setView('freeze')}>
              7 day streak
            </button>
          ) : (
            <strong className="text-berry">{completed ? 7 : 0} day streak</strong>
          )}
          <strong>{demo ? xp : completed ? '1,240' : '0'} EXP</strong>
          <button aria-label="ตัวอย่างผู้เรียน" onClick={() => setPanel('ตัวอย่างผู้เรียน')}>
            <Avatar name={model.name} />
          </button>
        </div>
      </header>
      {(!saved || failed) && <p role="alert">บันทึกลงเครื่องไม่ได้ ผลจะแสดงถึงก่อนรีเฟรชเท่านั้น</p>}
      {view === 'practice' ? (
        <Practice
          key={selected}
          lesson={selected}
          back={back}
          submit={(answers) => {
            save(submitDemo(results, selected, answers));
            const daily = today(model);
            update({ ...daily, lessons: unique(daily.lessons, selected) });
            setView('result');
          }}
        />
      ) : view === 'roots' ? (
        <Universe model={model} update={update} go={setView} />
      ) : view !== 'map' ? (
        <Hub
          page={view}
          go={setView}
          model={model}
          update={update}
          xp={xp}
          results={results}
          lesson={selected}
          practice={practice}
        />
      ) : (
        <main className={styles.main}>
          <div className={styles.heading}>
            <h1>Berry Island</h1>
            <p>
              UNIT 01 <span>/</span> Campus life
            </p>
          </div>
          <section className={styles.map} aria-label="แผนที่บทเรียน">
            <Image
              src="/images/berry-face.svg"
              width={124}
              height={104}
              alt="Berry"
              className={styles.bear}
            />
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
                  onClick={() => setView('mistakes')}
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
