import { useState, useRef } from 'react';
import { collection } from './costumes';
import { Button, Input, ProgressBar } from '@/components/ui';
import { Berry, outfits } from './berry';
import { today, unique, type Go, type Model, type Screen, type Update } from './workspace';

type Props = {
  model: Model;
  update: Update;
  go: Go;
  xp: number;
  page: Screen;
  practice: (i: number) => void;
};

function Wardrobe({ model, update, go, page }: Props) {
  const [preview, setPreview] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const price = [0, 120, 200, 0, ...collection.map(item=>item.price)];
  const dialog = useRef<HTMLDialogElement>(null);
  const closet = page === 'closet';
  function wear(i: number) {
    update({ style: i });
    setMessage('กำลังสวม ' + outfits[i]);
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <b className="text-berry">{model.coins} Coins</b>
        <Button variant="secondary" onClick={() => go(closet ? 'shop' : 'closet')}>
          {closet ? 'ไปที่ร้านค้า' : 'เปิดตู้เสื้อผ้า'}
        </Button>
      </div>
      <p role="status">{message}</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {outfits.map((name, i) => {
          const owned = i === 3 || model.owned.includes(i);
          const wearing = model.style === i;
          return (
            <div key={name} className="grid content-start gap-3">
              <img src={'/images/closet/'+i+'.png'} width={480} height={480} alt={'Berry · '+name}
                loading="lazy" className="aspect-square w-full rounded-panel bg-[#fce4e6]" />
              <b>{name}</b>
              <p className="text-muted">{wearing ? 'สวมอยู่' : owned ? 'มีแล้ว' : price[i] + ' Coins'}</p>
              <Button
                disabled={wearing}
                variant={owned ? 'secondary' : 'primary'}
                onClick={() => {
                  if (owned) wear(i);
                  else if (closet) go('shop');
                  else {
                    setPreview(i);
                    dialog.current?.showModal();
                    setMessage('');
                  }
                }}
              >
                {wearing ? 'สวมอยู่' : owned ? 'ลองสวม' : closet ? 'ไปที่ร้าน' : 'ดูตัวอย่าง'}
              </Button>
            </div>
          );
        })}
      </div>
      <dialog ref={dialog} aria-label="ลองชุด" onClose={()=>setPreview(null)}
        className="m-auto w-[min(92vw,380px)] rounded-panel bg-paper p-4 backdrop:bg-black/40">
      {preview !== null && (<>
        <div className="mx-auto max-w-[min(320px,46vh)]"><Berry look={preview} /></div>
        <div className="flex flex-wrap items-center gap-4 rounded-control bg-paper p-5">
          <b>
            {outfits[preview]} · {price[preview]} Coins
          </b>
          <Button
            disabled={model.coins < price[preview]}
            onClick={() => {
              if (model.owned.includes(preview) || model.coins < price[preview]) return;
              update({
                coins: model.coins - price[preview],
                owned: unique(model.owned, preview),
                style: preview,
              });
              setMessage('ปลดล็อกและสวม ' + outfits[preview] + ' แล้ว');
              dialog.current?.close();
            }}
          >
            {model.coins < price[preview] ? 'Coins ไม่พอ' : 'ยืนยันแลกและสวม'}
          </Button>
          <Button variant="plain" onClick={() => dialog.current?.close()}>
            ยกเลิก
          </Button>
        </div>
      </>)}
      </dialog>
    </>
  );
}

export function Community(props: Props) {
  const { model, update, go, xp, page, practice } = props;
  const [name, edit] = useState(model.name);
  const [editing, toggle] = useState(false);
  const daily = today(model);
  const level = Math.floor(xp / 100) + 1;
  if (page === 'shop' || page === 'closet') return <Wardrobe {...props} />;
  if (page === 'quests') {
    const tasks = [
      {
        label: 'ฝึก Grammar 5 ข้อ',
        value: daily.lessons.includes(0) ? 5 : 0,
        max: 5,
        open: () => practice(0),
      },
      { label: 'ฟังบทสนทนา 1 บท', value: daily.lessons.includes(1) ? 1 : 0, max: 1, open: () => practice(1) },
      {
        label: 'ทบทวน Flashcards 5 คำ',
        value: Math.min(5, daily.studied.length),
        max: 5,
        open: () => go('cards'),
      },
    ];
    return (
      <>
        <ProgressBar label="เป้าหมายรายวัน" value={tasks.filter((t) => t.value === t.max).length} max={3} />
        {tasks.map(({ label, value, max, open }) => {
          const claimed = daily.claimed.includes(label);
          return (
            <div className="flex flex-wrap items-center gap-4 rounded-control bg-paper p-5" key={label}>
              <b className="mr-auto">{label}</b>
              <span>
                {value} / {max} · 10 Coins
              </span>
              <Button
                disabled={claimed}
                onClick={() =>
                  value < max
                    ? open()
                    : update({ ...daily, claimed: unique(daily.claimed, label), coins: model.coins + 10 })
                }
              >
                {claimed ? 'รับแล้ว' : value < max ? 'ฝึกเลย' : 'รับ Coins'}
              </Button>
            </div>
          );
        })}
        <div className="flex flex-wrap justify-between gap-3">
          <Button variant="secondary" onClick={() => go('freeze')}>
            ดู Streak
          </Button>
          <Button onClick={() => go('shop')}>เปิดร้านค้า</Button>
        </div>
      </>
    );
  }
  if (page === 'board') {
    const people = [
      { name: 'Mali', points: 560 },
      { name: 'New', points: 485 },
      { name: 'Ploy', points: 395 },
      { name: 'Nine', points: 360 },
      { name: model.name, points: xp, self: true },
    ];
    return (
      <>
        <p>อันดับตัวอย่าง · เรียงตาม EXP รวม</p>
        <ol className="grid gap-3">
          {people
            .sort((a, b) => b.points - a.points)
            .map((p, i) => (
              <li
                key={i}
                className={
                  'flex flex-wrap items-center gap-4 rounded-control p-5 ' +
                  (p.self ? 'bg-blush' : 'bg-paper')
                }
              >
                <b>0{i + 1}</b>
                <b className="mr-auto break-all">
                  {p.name}
                  {p.self ? ' · คุณ' : ''}
                </b>
                {p.points} EXP
              </li>
            ))}
        </ol>
        <Button onClick={() => go('map')}>เรียนเพิ่ม EXP</Button>
      </>
    );
  }
  if (page === 'freeze')
    return (
      <>
        <div className="grid items-center gap-6 sm:grid-cols-[2fr_1fr]">
          <div className="grid gap-6">
            <h2 className="text-3xl font-bold text-berry">7 day streak</h2>
            <p>ตัวอย่างการฝึกต่อเนื่อง 7 วัน</p>
            <div className="flex flex-wrap gap-2">
              {['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map((day) => (
                <b
                  className="grid size-10 place-items-center rounded-full bg-blush text-berry-dark"
                  key={day}
                >
                  {day}
                </b>
              ))}
            </div>
            <p>ใช้สิทธิ์ป้องกันสถิติขาดได้ 1 วันในเดโม</p>
          </div>
          <Berry look={model.style} action={model.frozen ? 'Encourage' : 'Lonely'} />
        </div>
        <Button disabled={model.frozen} onClick={() => update({ frozen: true })}>
          {model.frozen ? 'ใช้สิทธิ์แล้ว · เหลือ 0 สิทธิ์' : 'ใช้ Streak Freeze · เหลือ 1 สิทธิ์'}
        </Button>
        <Button variant="secondary" onClick={() => go('quests')}>
          กลับไปทำภารกิจ
        </Button>
      </>
    );
  if (page === 'level')
    return (
      <div className="grid items-center gap-8 sm:grid-cols-2">
        <Berry look={model.style} action="LevelUp" />
        <div className="grid gap-6">
          <h2 className="text-4xl font-bold text-berry">Level {level}!</h2>
          <ProgressBar
            label={'อีก ' + (100 - (xp % 100)) + ' EXP ถึง Level ' + (level + 1)}
            value={xp % 100}
            max={100}
          />
          <Button onClick={() => go('closet')}>เปิดตู้เสื้อผ้า</Button>
          <Button variant="secondary" onClick={() => go('map')}>
            กลับแผนที่
          </Button>
        </div>
      </div>
    );
  return (
    <>
      <div className="grid items-center gap-6 sm:grid-cols-[1fr_2fr]">
        <Berry look={model.style} />
        <div className="grid gap-4">
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim()) {
                  update({ name: name.trim() });
                  toggle(false);
                }
              }}
            >
              <Input
                label="ชื่อที่แสดง"
                value={name}
                maxLength={24}
                onChange={(e) => edit(e.target.value)}
                required
              />
              <Button className="mt-3" type="submit" disabled={!name.trim()}>
                บันทึกชื่อ
              </Button>
            </form>
          ) : (
            <h2 className="break-all text-3xl font-bold">{model.name}</h2>
          )}
          <b className="text-berry">
            Level {level}　·　{xp} EXP　·　{model.coins} Coins
          </b>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => go('closet')}>แต่งตัว Berry</Button>
            {!editing && (
              <Button variant="secondary" onClick={() => toggle(true)}>
                แก้ไขชื่อ
              </Button>
            )}
          </div>
        </div>
      </div>
      <Button variant="secondary" onClick={() => go('freeze')}>
        7 วันต่อเนื่อง · Streak Freeze
      </Button>
      <Button variant="secondary" onClick={() => go('level')}>
        ดูระดับและรางวัล
      </Button>
      <Button onClick={() => go('board')}>ดูอันดับ</Button>
    </>
  );
}
