'use client';

import { WordGlobe } from './word-globe';
import { useMemo, useState } from 'react';
import { RootExplorer } from '@/app/playground/roots/root-explorer';
import { accountEntry, type Entry } from '@/app/playground/roots/search';
import type { MorphemeItem, RootUniverseResponse, VocabQuizItem, VocabWordItem } from '@api/learning';
import { Badge, Button, Card, Input } from '@/components/ui';
import { learningApi as api } from './rpc';
import { Resource } from './resource';

type ViewMode = 'list' | 'globe' | 'mindmap' | 'tree';

export function Vocabulary() {
  const [query, search] = useState('');
  const [level, filter] = useState('');
  const [saved, showSaved] = useState(false);
  const [morphemeFilter, setMorphemeFilter] = useState('');
  const [view, setView] = useState<ViewMode>('list');
  const [quiz, showQuiz] = useState(false);
  const [revision, refresh] = useState(0);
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
            ['tree', 'ต้นไม้คำศัพท์ V2'],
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
    </Resource> : view==='tree' ? (
      <Resource key={revision} load={api.getRootUniverse}>{data =>
        <AccountTree words={data.words} refresh={()=>refresh(n=>n+1)} />
      }</Resource>
    ) : <>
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
          fallbackList={() => setView('list')} openMap={()=>setView('mindmap')}
        />}
      </Resource>
    </>}
  </>;
}

function AccountTree({words,refresh}:{words:VocabWordItem[];refresh:()=>void}){
  const entries=useMemo(()=>words.filter(w=>w.slug && w.word.trim()).map(accountEntry),[words]);
  const [cards,setCards]=useState(()=>new Map(words.map(w=>[w.slug,{saved:w.saved,mastered:w.mastered}])));
  const [busy,setBusy]=useState(false);
  const [failed,setFailed]=useState(false);
  async function save(entry:Entry,keep:boolean,mastered=cards.get(entry.slug)?.mastered??false){
    setBusy(true);
    setFailed(false);
    try{
      const result=await api.saveVocabCard(entry.slug,keep,keep && mastered);
      if(result.wordSlug!==entry.slug)throw new Error('Unexpected vocabulary slug');
      setCards(old=>new Map(old).set(result.wordSlug,result));
      return true;
    }catch{
      setFailed(true);
      return false;
    }finally{
      setBusy(false);
    }
  }
  return <>
    <Button variant="secondary" disabled={busy} onClick={refresh}>โหลดคลังใหม่</Button>
    {!entries.length ? <Card>ยังไม่มีคำศัพท์ในคลัง</Card> :
      <RootExplorer entries={entries} ready={!busy} failed={failed}
        isSaved={entry=>!!cards.get(entry.slug)?.saved} save={save}
        card={(entry,close)=><AccountCard entry={entry} busy={busy} mark={async known=>{
          if(await save(entry,true,known))close();
        }}/>}/>}
  </>;
}

function AccountCard({entry,busy,mark}:{entry:Entry;busy:boolean;mark:(known:boolean)=>void}){
  const [answer,flip]=useState(false);
  return <div className="grid gap-4">
    <h2 className="text-3xl font-bold">{entry.word}</h2>
    <p>{answer?entry.definition:'ลองนึกความหมายก่อนพลิกบัตร'}</p>
    <p>{entry.example}</p>
    {answer ? <>
      <p>ประเมินแล้วจะบันทึกคำนี้ในบัญชี</p>
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} variant="secondary" onClick={()=>mark(false)}>ยังจำไม่ได้</Button>
        <Button disabled={busy} onClick={()=>mark(true)}>จำได้แล้ว</Button>
      </div>
    </> : <Button onClick={()=>flip(true)}>พลิกบัตร</Button>}
  </div>;
}

function Words({
  initial,
  query,
  level,
  saved,
  morphemeFilter,
  onPickMorpheme,
  view,
  fallbackList, openMap,
}: {
  initial: RootUniverseResponse;
  query: string;
  level: string;
  saved: boolean;
  morphemeFilter: string;
  onPickMorpheme: (slug: string) => void;
  view: ViewMode;
  fallbackList: () => void; openMap: () => void;
}) {
  const [words, update] = useState<VocabWordItem[]>(initial.words);
  const [selectedSlug, setSelectedSlug] = useState<string>(initial.words[0]?.slug ?? '');
  const [tilt, pitch] = useState(0);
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
          <WordGlobe angle={angle} rotate={rotate} tilt={tilt} pitch={pitch} zoom={zoom} scale={scale}
            flat={view === "mindmap"} parts={visible.map(w=>w.morphemes)} openMap={openMap} words={visible.map(w => w.word)}
            selected={visible.findIndex(w => w.slug === selectedWord?.slug)} select={i => setSelectedSlug(visible[i].slug)} />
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
            <button type="button" className="size-10" aria-label="ย่อ" onClick={() => scale(Math.max(0.68, zoom - 0.1))}>
              −
            </button>
            <button type="button" className="size-10" aria-label="ขยาย" onClick={() => scale(Math.min(1.52, zoom + 0.1))}>
              +
            </button>
            <button type="button" onClick={() => { pitch(0); rotate(0); scale(1); }}>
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
