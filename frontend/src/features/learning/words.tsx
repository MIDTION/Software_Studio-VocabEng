import { WordGlobe } from './word-globe';
import { useState } from 'react';
import { Button, Card } from '@/components/ui';
import { Berry } from './berry';
import { today, unique, type Model, type Update, type Go } from './workspace';

import { families } from './demo-families';
const deck = families.flatMap((f) => f.words);
type Props = { model: Model; update: Update; go: Go };
export function Universe({ model, update, go }: Props) {
  const [family, change] = useState(0);
  const [allRoots, showAll] = useState(true);
  const [selected, select] = useState(0);
  const [flat, toggle] = useState(false);
  const [zoom, scale] = useState(1);
  const [tilt, pitch] = useState(0);
  const [angle, rotate] = useState(0);
  const [search, find] = useState('');
  const { root, meaning, words } = families[family];
  const [word, thai, example, parts] = words[selected];
  const overview = allRoots && !flat;
  const graph = families.flatMap((f, index) => !overview && index!==family ? [] :
    f.words.map(([text,,, decomposition], offset) => ({
      text, index, offset,
      parts: decomposition.split(' + ').map((form,i)=>{
        if(form===f.root || form==='pect') return {kind:'root' as const,form:f.root};
        return i===0?{kind:'prefix' as const,form:form+'-'}:{kind:'suffix' as const,form:'-'+form};
      }),
    })));
  const saved = model.saved.includes(word);
  const hits = families
    .flatMap((f, i) => f.words.map(([w, t], j) => ({ w, t, i, j, root: f.root })))
    .filter((item) => [item.w, item.t, item.root].some((x) => x.includes(search.trim().toLowerCase())));
  return (
    <main className="mx-auto max-w-[1216px] px-4 py-9">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Root Word Universe</h1>
          <p className="mt-2 text-muted">
            {deck.length} คำ · {families.length} รากศัพท์ · <a className="font-bold text-berry-dark underline" href="/playground/roots">ลองสำรวจต้นไม้คำศัพท์</a>
          </p>
        </div>
        <input
          aria-label="ค้นหารากศัพท์"
          type="search"
          placeholder="ค้นหาคำหรือรากศัพท์…"
          className="w-full rounded-control border border-line bg-white p-4 sm:w-80"
          value={search}
          onChange={(e) => find(e.target.value)}
        />
      </div>
      {search.trim() && (
        <div className="mb-4 flex flex-wrap gap-2">
          {hits.length
            ? hits.map((h) => (
                <Button
                  key={h.w}
                  variant="secondary"
                  onClick={() => {
                    change(h.i);
                    select(h.j); toggle(true);
                    find('');
                  }}
                >
                  {h.w}
                </Button>
              ))
            : 'ไม่พบคำ ลองค้นหา port หรือ spect'}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 overflow-hidden rounded-panel bg-[#321c34] p-3 text-white sm:p-5">
          <div className="flex flex-wrap gap-2">
            {['3D Globe', 'Mind Map'].map((name, i) => (
              <Button
                key={name}
                variant={flat === !!i ? 'primary' : 'secondary'}
                aria-pressed={flat === !!i}
                onClick={() => toggle(!!i)}
              >
                {name}
              </Button>
            ))}
            <select
              className="ml-auto bg-[#321c34] p-2"
              aria-label="รากศัพท์"
              value={overview ? -1 : family}
              onChange={(e) => {
                const index=Number(e.target.value);
                showAll(index===-1);
                if(index===-1) toggle(false);
                else change(index);
                select(0); pitch(0); rotate(0); scale(1);
              }}
            >
              <option value={-1}>ทุกราก</option>
              {families.map((f, i) => (
                <option key={f.root} value={i}>
                  {f.root}
                </option>
              ))}
            </select>
          </div>
          <WordGlobe angle={angle} rotate={rotate} tilt={tilt} pitch={pitch} zoom={zoom} scale={scale}
            flat={flat} openMap={()=>toggle(true)}
            parts={graph.map(item=>item.parts)} words={graph.map(item=>item.text)}
            selected={graph.findIndex(item=>item.text===word)}
            select={i=>{change(graph[i].index);select(graph[i].offset);}} />
          <div className="flex flex-wrap items-center justify-center gap-4">
            {!flat && (
              <input
                aria-label="หมุนโลก"
                type="range"
                min="-6.29"
                max="6.29"
                step="0.01"
                value={angle % 6.29}
                onChange={(e) => rotate(+e.target.value)}
              />
            )}
            <button className="size-11" aria-label="ย่อ" onClick={() => scale(Math.max(0.68, zoom - 0.1))}>
              −
            </button>
            <button className="size-11" aria-label="ขยาย" onClick={() => scale(Math.min(1.52, zoom + 0.1))}>
              +
            </button>
            <button
              onClick={() => {
                pitch(0); rotate(0);
                scale(1);
              }}
            >
              Reset
            </button>
          </div>
        </div>
        <Card className="flex flex-col gap-5">
          <b className="text-berry">WORD FAMILY　/　{root.toUpperCase()}</b>
          <h2 className="text-3xl font-bold">{word}</h2>
          <p>{thai}</p>
          <b className="rounded-control bg-blush p-4 text-center text-berry-dark">{parts}</b>
          <p>
            {root} · {meaning}
          </p>
          <p className="mb-auto text-lg font-bold">{example}</p>
          <Button
            onClick={() =>
              update({ saved: saved ? model.saved.filter((w) => w !== word) : [...model.saved, word] })
            }
          >
            {saved ? 'นำออกจากคำที่บันทึก' : 'บันทึกไว้ทบทวน'}
          </Button>
          <Button variant="secondary" onClick={() => go('cards')}>
            Flashcards
          </Button>
          <a
            href="https://vocab-eng-swart.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-center font-bold text-berry-dark"
          >
            เปิดเว็บเดิมในแท็บใหม่ · เกมคดีคำสุดท้าย ↗
          </a>
        </Card>
      </div>
      <Button className="mt-5" variant="secondary" onClick={() => go('map')}>
        กลับแผนที่
      </Button>
    </main>
  );
}

export function Flashcards({ model, update, go, singleWord }: Props & {singleWord?:string}) {
  const [filter, setFilter] = useState('all');
  const [index, advance] = useState(0);
  const [answer, flip] = useState(false);
  const cards = singleWord ? deck.filter(([word])=>word===singleWord) : deck.filter(
    ([w]) => filter === 'all' || (filter === 'saved' ? model.saved.includes(w) : !model.known.includes(w)),
  );
  const current = index % (cards.length || 1);
  const card = cards[current];
  function mark(known: boolean) {
    const daily = today(model);
    const word = card[0];
    update({
      ...daily,
      studied: unique(daily.studied, word),
      known: known ? unique(model.known, word) : model.known.filter((w) => w !== word),
    });
    flip(false);
    if (singleWord) return go('roots');
    if (!known || filter !== 'review') advance((current + 1) % cards.length);
  }
  return (
    <>
      {!singleWord && <div className="flex flex-wrap gap-2">
        {[
          ['all', 'ทั้งหมด'],
          ['saved', 'ที่บันทึก'],
          ['review', 'ยังจำไม่ได้'],
        ].map(([id, label]) => (
          <Button
            key={id}
            variant={filter === id ? 'primary' : 'secondary'}
            onClick={() => {
              setFilter(id);
              advance(0);
              flip(false);
            }}
          >
            {label}
          </Button>
        ))}
      </div>}
      {card ? (
        <>
          <p className="text-muted">
            ใบที่ {current + 1} / {cards.length} · จำได้แล้ว {model.known.length} คำ
          </p>
          <div className="grid items-center gap-6 rounded-panel bg-blush p-6 sm:grid-cols-[2fr_1fr] sm:p-10">
            <div className="space-y-6">
              <b className="text-berry">{answer ? 'คำตอบ' : 'WORD FAMILY'}</b>
              <h2 className="text-3xl font-bold sm:text-5xl">{card[0]}</h2>
              <p className="text-xl font-bold">{answer ? card[1] : 'ลองนึกความหมายก่อนพลิกบัตร'}</p>
              <p>{answer ? card[3] : card[2]}</p>
            </div>
            <Berry look={model.style} />
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {answer ? (
              <>
                <Button variant="secondary" onClick={() => mark(false)}>
                  ยังจำไม่ได้
                </Button>
                <Button onClick={() => mark(true)}>จำได้แล้ว</Button>
              </>
            ) : (
              <Button onClick={() => flip(true)}>พลิกบัตร</Button>
            )}
          </div>
        </>
      ) : (
        <>
          <p>ไม่มีบัตรในชุดนี้</p>
          <Button onClick={() => go('roots')}>สำรวจรากศัพท์</Button>
        </>
      )}
    </>
  );
}
