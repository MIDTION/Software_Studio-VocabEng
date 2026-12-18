import { useState } from 'react';
import type { VocabQuizItem, VocabWordItem } from '@api/learning';
import { Badge, Button, Card, Input } from '@/components/ui';
import { learningApi as api } from './rpc';
import { Resource } from './resource';

export function Vocabulary() {
  const [query, search] = useState('');
  const [level, filter] = useState('');
  const [saved, showSaved] = useState(false);
  const [quiz, showQuiz] = useState(false);
  return <>
    <Button variant="secondary" onClick={() => showQuiz(!quiz)}>{quiz ? 'กลับคลังศัพท์' : 'ฝึกคำศัพท์'}</Button>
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
        </div>
      </Card>
      <Resource load={api.getRootUniverse}>{data =>
        <Words initial={data.words} query={query} level={level} saved={saved} />}
      </Resource>
    </>}
  </>;
}

function Words({ initial, query, level, saved }: {
  initial: VocabWordItem[]; query: string; level: string; saved: boolean;
}) {
  const [words, update] = useState(initial);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(false);
  const term = query.trim().toLowerCase();
  const visible = words.filter(w => (!saved || w.saved) && (!level || w.cefr === level) &&
    [w.word, w.meaning, ...w.morphemes.flatMap(m => [m.form, m.meaning])]
      .some(value => value.toLowerCase().includes(term)));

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
  return <>
    {error && <p role="alert">บันทึกคำไม่ได้ กรุณาลองอีกครั้ง</p>}
    {!visible.length && <Card>ไม่พบคำศัพท์</Card>}
    {visible.map(w => <Card key={w.slug} className="grid gap-3">
      <h2 className="text-2xl font-bold">{w.word} <Badge>{w.cefr} · {w.partOfSpeech}</Badge></h2>
      <p>{w.meaning}</p>
      <p className="italic">{w.exampleSentence}</p>
      <div className="flex flex-wrap gap-2">{w.morphemes.map(m =>
        <Badge key={m.slug}>{m.form} ({m.kind}) · {m.meaning}</Badge>)}</div>
      <div className="flex flex-wrap gap-3">
        <Button disabled={!!busy} onClick={() => save(w.slug, !w.saved, false)}>
          {busy === w.slug ? 'กำลังบันทึก…' : w.saved ? 'เลิกบันทึก' : 'บันทึกคำ'}
        </Button>
        {w.saved && <Button variant="secondary" disabled={!!busy} onClick={() => save(w.slug, true, !w.mastered)}>
          {w.mastered ? 'ฝึกอีกครั้ง' : 'จำได้แล้ว'}
        </Button>}
      </div>
    </Card>)}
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
