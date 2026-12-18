'use client';

import { useState } from 'react';
import type { MorphemeItem, RootUniverseResponse, VocabQuizItem, VocabWordItem } from '@api/learning';
import { Badge, Button, Card, Input } from '@/components/ui';
import { learningApi as api } from './rpc';
import { Resource } from './resource';

type ViewMode = 'list' | 'globe' | 'mindmap';

export function Vocabulary() {
  const [query, search] = useState('');
  const [level, filter] = useState('');
  const [saved, showSaved] = useState(false);
  const [morphemeFilter, setMorphemeFilter] = useState('');
  const [view, setView] = useState<ViewMode>('list');
  const [quiz, showQuiz] = useState(false);
  return <>
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => showQuiz(!quiz)}>
        {quiz ? 'กลับคลังศัพท์' : 'ฝึกคำศัพท์'}
      </Button>
      {!quiz && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="มุมมองคลังศัพท์">
          {([
            ['list', 'รายการ'],
            ['globe', '3D Globe'],
            ['mindmap', 'Mind Map'],
          ] as const).map(([id, label]) => (
            <Button
              key={id}
              variant={view === id ? 'primary' : 'secondary'}
              aria-pressed={view === id}
              onClick={() => setView(id)}
            >
              {label}
            </Button>
          ))}
        </div>
      )}
    </div>
    {quiz ? <Resource load={api.getVocabQuiz}>{items =>
      items.length ? items.map(item => <Quiz key={item.slug} item={item} />) : <Card>ยังไม่มีคำให้ฝึก</Card>}
    </Resource> : <>
      <Card className="grid gap-4">
        <Input label="ค้นหาคำหรือรากศัพท์" value={query} onChange={e => search(e.target.value)} />
        <div className="flex flex-wrap gap-4">
          <select className="rounded-control border border-line p-3" aria-label="ระดับ CEFR"
            value={level} onChange={e => filter(e.target.value)}>
            <option value="">ทุกระดับ</option>
            {['A1','A2','B1','B2','C1','C2'].map(l => <option key={l}>{l}</option>)}
          </select>
          <Button aria-pressed={saved} variant={saved ? 'primary' : 'secondary'}
            onClick={() => showSaved(!saved)}>คำที่บันทึกไว้</Button>
          {morphemeFilter && (
            <Button variant="plain" onClick={() => setMorphemeFilter('')}>
              ล้างราก: {morphemeFilter}
            </Button>
          )}
        </div>
      </Card>
      <Resource load={api.getRootUniverse}>{data =>
        <Words
          initial={data}
          query={query}
          level={level}
          saved={saved}
          morphemeFilter={morphemeFilter}
          onPickMorpheme={setMorphemeFilter}
          view={view}
          fallbackList={() => setView('list')}
        />}
      </Resource>
    </>}
  </>;
}

function Words({
  initial,
  query,
  level,
  saved,
  morphemeFilter,
  onPickMorpheme,
  view,
  fallbackList,
}: {
  initial: RootUniverseResponse;
  query: string;
  level: string;
  saved: boolean;
  morphemeFilter: string;
  onPickMorpheme: (slug: string) => void;
  view: ViewMode;
  fallbackList: () => void;
}) {
  const [words, update] = useState<VocabWordItem[]>(initial.words);
  const [selectedSlug, setSelectedSlug] = useState<string>(initial.words[0]?.slug ?? '');
  const [angle, rotate] = useState(0);
  const [zoom, scale] = useState(1);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(false);

  const term = query.trim().toLowerCase();
  const visible = words.filter(w =>
    (!saved || w.saved) &&
    (!level || w.cefr === level) &&
    (!morphemeFilter || w.morphemes.some(m => m.slug === morphemeFilter)) &&
    [w.word, w.meaning, ...w.morphemes.flatMap(m => [m.form, m.meaning])]
      .some(value => value.toLowerCase().includes(term)),
  );

  const selectedWord = visible.find(w => w.slug === selectedSlug) ?? visible[0];
  const centerLabel =
    initial.morphemes.find(m => m.slug === morphemeFilter)?.form ??
    (level || 'Vocab');

  async function save(slug: string, keep: boolean, mastered: boolean) {
    setBusy(slug);
    setError(false);
    try {
      const result = await api.saveVocabCard(slug, keep, mastered);
      update(old => old.map(w => w.slug === slug ? { ...w, ...result } : w));
    } catch {
      setError(true);
    } finally {
      setBusy('');
    }
  }

  function WordCard({ w }: { w: VocabWordItem }) {
    return (
      <Card className="grid gap-3">
        <h2 className="text-2xl font-bold">{w.word} <Badge>{w.cefr} · {w.partOfSpeech}</Badge></h2>
        <p>{w.meaning}</p>
        <p className="italic">{w.exampleSentence}</p>
        <div className="flex flex-wrap gap-2">
          {w.morphemes.map((m: MorphemeItem) => (
            <button
              key={m.slug}
              type="button"
              onClick={() => onPickMorpheme(morphemeFilter === m.slug ? '' : m.slug)}
              className="rounded-full border border-line bg-blush px-3 py-1 text-xs font-bold text-berry-dark"
            >
              {m.form} ({m.kind}) · {m.meaning}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button disabled={!!busy} onClick={() => save(w.slug, !w.saved, false)}>
            {busy === w.slug ? 'กำลังบันทึก…' : w.saved ? 'เลิกบันทึก' : 'บันทึกคำ'}
          </Button>
          {w.saved && (
            <Button variant="secondary" disabled={!!busy} onClick={() => save(w.slug, true, !w.mastered)}>
              {w.mastered ? 'ฝึกอีกครั้ง' : 'จำได้แล้ว'}
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return <>
    {error && <p role="alert">บันทึกคำไม่ได้ กรุณาลองอีกครั้ง</p>}

    <div className="flex flex-wrap gap-2" aria-label="ตัวกรองรากศัพท์">
      <Button
        variant={!morphemeFilter ? 'primary' : 'secondary'}
        onClick={() => onPickMorpheme('')}
      >
        ทุกราก ({words.length})
      </Button>
      {initial.morphemes.filter(m => m.kind === 'root').map(m => (
        <Button
          key={m.slug}
          variant={morphemeFilter === m.slug ? 'primary' : 'secondary'}
          aria-pressed={morphemeFilter === m.slug}
          onClick={() => onPickMorpheme(morphemeFilter === m.slug ? '' : m.slug)}
        >
          {m.form}
        </Button>
      ))}
    </div>

    {!visible.length && <Card>ไม่พบคำศัพท์</Card>}

    {visible.length > 0 && view === 'list' && visible.map(w => <WordCard key={w.slug} w={w} />)}

    {visible.length > 0 && view !== 'list' && (
      <div className="grid gap-5">
        <div className="min-w-0 overflow-hidden rounded-panel bg-[#321c34] p-4 text-white">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{view === 'globe' ? '3D Root Word Globe' : 'Mind Map'} · {visible.length} คำ</span>
            <Button variant="secondary" onClick={fallbackList}>กลับแบบรายการ</Button>
          </div>
          <div
            className="relative mx-auto my-3 aspect-square max-w-[440px] touch-pan-y"
            onPointerDown={e => {
              if (!(e.target instanceof HTMLButtonElement)) e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={e => {
              const dx = e.movementX;
              if (view === 'globe' && e.buttons && e.currentTarget.hasPointerCapture(e.pointerId)) {
                rotate(a => a + dx * 0.014);
              }
            }}
          >
            {view === 'globe' && (
              <svg viewBox="-110 -110 220 220" className="absolute inset-0 w-full" aria-hidden="true">
                <circle r="92" fill="#52253f" />
                {Array.from({ length: 140 }, (_, i) => {
                  const y = 1 - i / 70;
                  const r = Math.sqrt(Math.max(0, 1 - y * y));
                  const a = i * 2.4 + angle;
                  return (
                    <circle
                      key={i}
                      cx={90 * r * Math.cos(a)}
                      cy={90 * y}
                      r={1.1 + r * Math.sin(a) * 0.7}
                      fill="#ffa2bc"
                      opacity={0.6 + r * Math.sin(a) * 0.4}
                    />
                  );
                })}
              </svg>
            )}
            {visible.map((w, i) => {
              const step = (2 * Math.PI) / visible.length;
              const a = i * step + (view === 'mindmap' ? 0 : angle);
              const z = view === 'mindmap' ? 0 : Math.sin(a) * 0.45;
              const x = 50 + Math.cos(a) * 33 * zoom;
              const y = 50 + Math.sin(a) * 33 * zoom;
              const active = selectedWord?.slug === w.slug;
              return (
                <div key={w.slug}>
                  <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
                    <line x1="50%" y1="50%" x2={x + '%'} y2={y + '%'} stroke="#fcbace" />
                  </svg>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSlug(w.slug)}
                    style={{
                      left: x + '%',
                      top: y + '%',
                      transform: 'translate(-50%,-50%) scale(' + (1 + z * 0.22) + ')',
                    }}
                    className="absolute z-10 min-h-10 rounded-xl bg-white px-2.5 text-xs font-bold text-ink aria-pressed:bg-blush aria-pressed:ring-2 aria-pressed:ring-berry sm:px-3 sm:text-sm"
                  >
                    {w.word}
                  </button>
                </div>
              );
            })}
            <b className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-berry px-3 py-1.5 text-sm sm:text-base">
              {centerLabel}
            </b>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {view === 'globe' && (
              <input
                aria-label="หมุนโลก"
                type="range"
                min="-6.29"
                max="6.29"
                step="0.01"
                value={angle % 6.29}
                onChange={e => rotate(+e.target.value)}
              />
            )}
            <button type="button" className="size-10" aria-label="ย่อ" onClick={() => scale(Math.max(0.8, zoom - 0.1))}>
              −
            </button>
            <button type="button" className="size-10" aria-label="ขยาย" onClick={() => scale(Math.min(1.15, zoom + 0.1))}>
              +
            </button>
            <button type="button" onClick={() => { rotate(0); scale(1); }}>
              Reset
            </button>
          </div>
        </div>
        {selectedWord && <WordCard w={selectedWord} />}
      </div>
    )}
  </>;
}

function Quiz({ item }: { item: VocabQuizItem }) {
  const [choice, choose] = useState('');
  const [options] = useState(() => {
    const list = [...item.distractors];
    list.splice(Math.floor(Math.random() * (list.length + 1)), 0, item.answer);
    return list;
  });
  return <Card className="grid gap-3">
    <h2 className="text-xl font-bold">{item.word}</h2>
    {options.map(option => <Button key={option} variant={choice === option ? 'primary' : 'secondary'}
      onClick={() => choose(option)}>{option}</Button>)}
    {choice && <p role="status">{choice === item.answer ? 'ถูกต้อง' : 'เฉลย ' + item.answer}</p>}
  </Card>;
}
