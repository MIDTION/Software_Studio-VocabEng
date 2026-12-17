'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Brand } from '@/components/brand';
import { Avatar, Modal } from '@/components/ui';
import { catalog } from './catalog';
import styles from './map.module.css';

const nodes = [...catalog, { title: 'Past simple', skill: 'Grammar' }, { title: 'Short talks', skill: 'Listening' }];
const sections = ['แผนที่บทเรียน', 'แบบฝึกหัด', 'รากศัพท์ 3D', 'Dashboard'];

export type Overview = {
  completed: number;
  xp: number;
  nextLesson: string | null;
  lessons: { slug: string; completed: boolean }[];
};

export function LearningMap({ overview, exit }: { overview?: Overview; exit?: React.ReactNode }) {
  const [preview, setCompleted] = useState(1);
  const completed = overview?.completed ?? preview;
  const next = overview ? catalog.findIndex(item => item.slug === overview.nextLesson) : preview;
  const recommended = Math.max(0, next);
  const [panel, setPanel] = useState('');
  const [selected, setSelected] = useState(1);
  const current = catalog[recommended];
  const start = (i: number) => { setSelected(i); setPanel(nodes[i].title); };
  const close = () => setPanel('');
  const profile = panel === 'ตัวอย่างผู้เรียน';
  const lesson = nodes.find(n => n.title === panel);

  return <>
    <header className={styles.top}>
      <div className={styles.bar}>
        <Brand />
        <nav aria-label="เมนูหลัก">
          {sections.map((name,i) => <button key={name} aria-current={!i ? 'page' : undefined}
            onClick={() => !i ? window.scrollTo(0,0) : i === 1 ? start(recommended) : setPanel(name)}>{name}</button>)}
        </nav>
        {!overview && <strong className="text-berry">{completed ? 7 : 0} day streak</strong>}
        <strong>{overview ? overview.xp : completed ? '1,240' : '0'} EXP</strong>
        {exit ?? <button aria-label="ตัวอย่างผู้เรียน" onClick={() => setPanel('ตัวอย่างผู้เรียน')}><Avatar name="MIDTION" /></button>}
      </div>
    </header>
    <main className={styles.main}>
      <div className={styles.heading}>
        <h1>Berry Island</h1>
        <p>UNIT 01 <span>/</span> Campus life</p>
      </div>
      <section className={styles.map} aria-label="แผนที่บทเรียน">
        <Image src="/images/berry-face.svg" width={124} height={104} alt="Berry" className={styles.bear} />
        {nodes.map((node,i) => {
          const done = overview ? overview.lessons.some(l => l.slug === catalog[i]?.slug && l.completed) : i < completed;
          const status = done ? 'จบแล้ว' : i === next ? completed ? 'แนะนำถัดไป' : 'แนะนำให้เริ่ม' : i > 1 ? 'แผนระยะถัดไป' : 'ยังไม่เริ่ม';
          return <button key={node.title} className={styles.node} disabled={i > 1} onClick={() => start(i)}
            data-state={done ? 'done' : i === next ? 'next' : 'future'}>
            <span>{done ? '✓' : '0' + (i+1)}</span>
            <b>{node.title}</b>
            <small>{node.skill} · {status}</small>
          </button>;
        })}
      </section>
      <aside className={styles.side}>
        <section>
          <p className="text-label font-bold text-berry">{next < 0 ? 'เรียนครบแล้ว' : completed ? 'เรียนต่อ' : 'เริ่มเรียน'}</p>
          <h2>{current.title}</h2>
          <p className="text-muted">{current.skill} · 5 ข้อ · ประมาณ 4 นาที</p>
          <p className="mt-5">{current.goal}</p>
          <button className={styles.cta} onClick={() => start(recommended)}>{next < 0 ? 'ทบทวนไวยากรณ์' : next ? 'เริ่มฝึกฟัง' : 'เริ่มไวยากรณ์'}　→</button>
        </section>
        <section>
          <div className="flex flex-wrap items-baseline gap-3 font-bold">
            <h3 className="text-[22px]">ความคืบหน้าใน Unit</h3><span className="text-berry">{completed} / 2 บท</span>
          </div>
          <progress aria-label="ความคืบหน้าใน Unit" value={completed} max={2} />
          <p className="text-muted">{completed === 2 ? 'จบ Unit 01 แล้ว' : completed ? `จบ ${catalog[1 - next].title} แล้ว` : 'ยังไม่ได้เริ่มบทเรียน'}</p>
        </section>
      </aside>
    </main>
    <Modal open={!!panel} title={panel} onClose={close}>
      {profile ? [0,1].map(i => <button key={i} className={styles.cta} onClick={() => {setCompleted(i); close();}}>
        {i ? 'ผู้เรียนที่กลับมา' : 'ผู้เรียนใหม่'}
      </button>) : lesson ? <>
        <p>{catalog[selected].goal}</p>
        <p className="mt-4 text-muted">ตัวอย่างหน้าจอ · ยังไม่ได้เชื่อมแบบฝึกหัดจริง</p>
      </> : <p>ส่วนนี้อยู่ในแผนพัฒนาระยะถัดไป</p>}
    </Modal>
  </>;
}
