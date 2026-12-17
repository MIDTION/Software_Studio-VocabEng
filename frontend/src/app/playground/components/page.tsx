'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { Brand } from '@/components/brand';
import { Avatar, Badge, Button, Card, EmptyState, ErrorState, Input, Modal, ProgressBar, Skeleton, Tabs, Toast } from '@/components/ui';
import { catalog } from '@/features/learning/catalog';

const colors = [
  ['Berry', 'bg-berry', '#D92146'], ['Blush', 'bg-blush', '#FFE5EC'],
  ['Paper', 'bg-paper', '#FFF8FA'], ['Ink', 'bg-ink', '#361B2A'],
  ['Success', 'bg-success', '#25694E'],
];

export default function Playground() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState('MIDTION');
  const [retried, setRetried] = useState(false);
  const lesson = catalog[count];

  return <>
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-gutter py-5">
        <Link href="/"><Brand /></Link>
        <div className="flex items-center gap-4"><span className="hidden font-semibold sm:block">{user}</span><Avatar name={user} /></div>
      </div>
    </header>
    <main className="mx-auto max-w-[1280px] space-y-7 px-gutter py-10">
      <div>
        <p className="mb-2 text-sm font-bold tracking-widest text-berry">BERRY ISLAND / UI PLAYGROUND</p>
        <h1 className="text-3xl font-bold sm:text-title">ลองใช้คอมโพเนนต์</h1>
        <p className="mt-2 text-muted">ข้อมูลจำลองสำหรับทดสอบหน้าจอ ไม่มีการบันทึกผลการเรียน</p>
      </div>
      <section aria-label="ตัวอย่างบทเรียน" className="grid gap-6 lg:grid-cols-[1.75fr_1fr]">
        <div className="flex min-w-0 flex-col justify-between rounded-panel bg-blush p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Unit 01 · Campus life</h2>
            <button className="flex min-h-11 items-center gap-2 font-semibold text-berry-dark" onClick={() => {setCount(0); setNotice('');}}>
              <RotateCcw size={17} />เริ่มใหม่
            </button>
          </div>
          <Image src="/images/island.svg" width={620} height={210} priority alt="Berry บนเกาะสีชมพู" className="mx-auto w-full" />
          <ol className="mt-4 flex flex-wrap justify-around gap-2">
            {catalog.map((item,i) => <li key={item.slug} className="flex items-center gap-2 font-semibold">
              <span className={`grid size-9 place-items-center rounded-full ${i < count ? 'bg-success text-white' : i === count ? 'bg-berry-dark text-white' : 'bg-surface text-muted'}`}>
                {i < count ? <Check aria-label="จบแล้ว" size={18} /> : '0' + (i+1)}
              </span>{item.title}
            </li>)}
          </ol>
        </div>
        <Card className="flex flex-col justify-between gap-6">
          <div aria-live="polite">
            <Badge success={!lesson}>{lesson?.skill ?? 'จบ Unit แล้ว'}</Badge>
            <h2 className="mt-4 text-3xl font-bold">{lesson?.title ?? 'เรียนครบทั้งสองบท'}</h2>
            <p className="mt-2 text-muted">{lesson?.goal ?? 'ลองเริ่มใหม่เพื่อดูสถานะผู้เรียนครั้งแรก'}</p>
          </div>
          <ProgressBar label="ความคืบหน้าใน Unit" value={count} max={catalog.length} />
          <Button disabled={!lesson} onClick={() => {setNotice(''); setOpen(true);}}>
            {lesson ? 'จำลองการจบบท' : 'เรียนครบแล้ว'} {lesson && <ArrowRight size={19} />}
          </Button>
        </Card>
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-label font-bold">ข้อมูลผู้เรียน</h2>
          <form className="space-y-4" onSubmit={event => {
            event.preventDefault();
            if (!name.trim()) return setError('กรอกชื่อที่ต้องการแสดง');
            setUser(name.trim()); setNotice('เปลี่ยนชื่อในตัวอย่างแล้ว');
          }}>
            <Input label="ชื่อที่แสดง" maxLength={24} placeholder="เช่น MIDTION" value={name} error={error}
              onChange={e => {setName(e.target.value); setError('');}} />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="secondary">ลองเปลี่ยนชื่อ</Button>
              <Button variant="plain" onClick={() => {setName(''); setError(''); setUser('MIDTION'); setNotice('');}}>คืนค่าเดิม</Button>
            </div>
          </form>
        </Card>
        <Card>
          <h2 className="mb-5 text-label font-bold">สถานะการโหลดข้อผิด</h2>
          <Tabs label="สถานะ" items={[
            {label: 'กำลังโหลด', content: <Skeleton />},
            {label: 'ว่าง', content: <EmptyState>ยังไม่มีข้อผิดให้ทบทวน</EmptyState>},
            {label: 'ผิดพลาด', content: retried
              ? <Button variant="plain" onClick={() => setRetried(false)}>โหลดสำเร็จ · จำลองซ้ำ</Button>
              : <ErrorState message="โหลดข้อมูลไม่ได้" retry={() => setRetried(true)} />},
          ]} />
        </Card>
      </div>
      <Card>
        <h2 className="text-label font-bold">สีและตัวอักษร</h2>
        <p className="mt-1 text-muted">Inter · Noto Sans Thai</p>
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {colors.map(([label, color, hex]) => <li key={label}>
            <div className={`mb-2 h-14 rounded-control border border-line ${color}`} />
            <strong>{label}</strong><p className="text-sm text-muted">{hex}</p>
          </li>)}
        </ul>
      </Card>
    </main>
    <Modal open={open} onClose={() => setOpen(false)} title="ยืนยันการจบบท">
      <p className="mb-6">จำลองว่าเรียน {lesson?.title} จบแล้วในตัวอย่างนี้</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="plain" onClick={() => setOpen(false)}>ยกเลิก</Button>
        <Button onClick={() => {setOpen(false); setCount(count + 1); setNotice('จบบท ' + lesson?.title + ' แล้ว');}}>ยืนยัน</Button>
      </div>
    </Modal>
    {notice && <Toast onClose={() => setNotice('')}>{notice}</Toast>}
  </>;
}
