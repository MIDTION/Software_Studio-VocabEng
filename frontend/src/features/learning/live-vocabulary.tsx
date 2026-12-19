'use client';

import { useMemo, useState } from 'react';
import { RootExplorer } from '@/app/playground/roots/root-explorer';
import { accountEntry, type Entry } from '@/app/playground/roots/search';
import type { MorphemeItem, RootUniverseResponse, VocabQuizItem, VocabWordItem } from '@api/learning';
import { Badge, Button, Card } from '@/components/ui';
import { learningApi as api } from './rpc';
import { Resource } from './resource';

type ViewMode = 'list' | 'tree';

const LIST_PAGE_SIZE = 24;
const INITIAL_ROOT_CHIPS = 12;

function speakWord(word: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  } catch {
    // Pronunciation is best-effort only.
  }
}

export function Vocabulary() {
  const [query, search] = useState('');
  const [level, filter] = useState('');
  const [saved, showSaved] = useState(false);
  const [morphemeFilter, setMorphemeFilter] = useState('');
  const [view, setView] = useState<ViewMode>('tree');
  const [quiz, showQuiz] = useState(false);
  const [revision, refresh] = useState(0);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-line bg-white p-3 sm:p-4">
        {!quiz ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="มุมมองคลังศัพท์">
            {([
              ['tree', 'Root Word Universe V2'],
              ['list', 'รายการ'],
            ] as const).map(([id, label]) => (
              <Button
                key={id}
                variant={view === id ? 'primary' : 'secondary'}
                aria-pressed={view === id}
                className="min-h-10 px-4 py-2 text-sm"
                onClick={() => setView(id)}
              >
                {label}
              </Button>
            ))}
          </div>
        ) : (
          <p className="px-2 text-sm font-bold text-berry-dark">โหมดฝึกคำศัพท์</p>
        )}

        <Button
          variant={quiz ? 'primary' : 'secondary'}
          className="min-h-10 px-4 py-2 text-sm"
          onClick={() => showQuiz(!quiz)}
        >
          {quiz ? 'กลับคลังศัพท์' : 'ฝึกคำศัพท์'}
        </Button>
      </div>

      {quiz ? (
        <Resource load={api.getVocabQuiz}>
          {items =>
            items.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {items.map(item => (
                  <Quiz key={item.slug} item={item} />
                ))}
              </div>
            ) : (
              <Card>ยังไม่มีคำให้ฝึก</Card>
            )
          }
        </Resource>
      ) : view === 'tree' ? (
        <Resource key={revision} load={api.getRootUniverse}>
          {data => <AccountTree words={data.words} refresh={() => refresh(n => n + 1)} />}
        </Resource>
      ) : (
        <div className="grid gap-4">
          <Card className="grid gap-3 p-3.5 sm:p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-center">
              <div className="min-w-0">
                <label htmlFor="vocab-search" className="sr-only">ค้นหาคำหรือรากศัพท์</label>
                <input
                  id="vocab-search"
                  type="search"
                  aria-label="ค้นหาคำหรือรากศัพท์"
                  placeholder="ค้นหาคำหรือรากศัพท์ เช่น inspect, spect, ตรวจสอบ…"
                  value={query}
                  onChange={e => search(e.target.value)}
                  className="min-h-11 w-full rounded-control border border-line bg-paper/60 px-4 text-sm placeholder:text-muted focus:bg-white"
                />
              </div>
              <select
                className="min-h-11 rounded-control border border-line bg-white px-4 text-sm font-semibold"
                aria-label="ระดับ CEFR"
                value={level}
                onChange={e => filter(e.target.value)}
              >
                <option value="">ทุกระดับ</option>
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(l => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              <Button
                aria-pressed={saved}
                variant={saved ? 'primary' : 'secondary'}
                className="min-h-11 px-4 py-2 text-sm"
                onClick={() => showSaved(!saved)}
              >
                คำที่บันทึกไว้
              </Button>
              {morphemeFilter && (
                <Button variant="plain" className="min-h-11 px-3 py-2 text-sm" onClick={() => setMorphemeFilter('')}>
                  ล้างราก: {morphemeFilter}
                </Button>
              )}
            </div>
          </Card>

          <Resource load={api.getRootUniverse}>
            {data => (
              <Words
                initial={data}
                query={query}
                level={level}
                saved={saved}
                morphemeFilter={morphemeFilter}
                onPickMorpheme={setMorphemeFilter}
              />
            )}
          </Resource>
        </div>
      )}
    </div>
  );
}

function AccountTree({ words, refresh }: { words: VocabWordItem[]; refresh: () => void }) {
  const entries = useMemo(
    () => words.filter(w => w.slug && w.word.trim()).map(accountEntry),
    [words],
  );
  const [cards, setCards] = useState(
    () => new Map(words.map(w => [w.slug, { saved: w.saved, mastered: w.mastered }])),
  );
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save(entry: Entry, keep: boolean, mastered = cards.get(entry.slug)?.mastered ?? false) {
    setBusy(true);
    setFailed(false);
    try {
      const result = await api.saveVocabCard(entry.slug, keep, keep && mastered);
      if (result.wordSlug !== entry.slug) throw new Error('Unexpected vocabulary slug');
      setCards(old => new Map(old).set(result.wordSlug, result));
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3">
      <div className="flex justify-end">
        <Button variant="secondary" disabled={busy} onClick={refresh} className="min-h-10 px-4 py-2 text-sm">
          โหลดคลังใหม่
        </Button>
      </div>
      {!entries.length ? (
        <Card>ยังไม่มีคำศัพท์ในคลัง</Card>
      ) : (
        <RootExplorer
          entries={entries}
          ready={!busy}
          failed={failed}
          isSaved={entry => !!cards.get(entry.slug)?.saved}
          save={save}
          card={(entry, close) => (
            <AccountCard
              entry={entry}
              busy={busy}
              mark={async known => {
                if (await save(entry, true, known)) close();
              }}
            />
          )}
        />
      )}
    </div>
  );
}

function AccountCard({ entry, busy, mark }: { entry: Entry; busy: boolean; mark: (known: boolean) => void }) {
  const [answer, flip] = useState(false);
  return (
    <div className="grid gap-4">
      <h2 className="text-3xl font-bold">{entry.word}</h2>
      <p>{answer ? entry.definition : 'ลองนึกความหมายก่อนพลิกบัตร'}</p>
      <p className="italic text-muted">{entry.example}</p>
      {answer ? (
        <>
          <p className="text-sm text-muted">ประเมินแล้วจะบันทึกคำนี้ในบัญชี</p>
          <div className="flex flex-wrap gap-2">
            <Button disabled={busy} variant="secondary" onClick={() => mark(false)}>
              ยังจำไม่ได้
            </Button>
            <Button disabled={busy} onClick={() => mark(true)}>
              จำได้แล้ว
            </Button>
          </div>
        </>
      ) : (
        <Button onClick={() => flip(true)}>พลิกบัตร</Button>
      )}
    </div>
  );
}

function Words({
  initial,
  query,
  level,
  saved,
  morphemeFilter,
  onPickMorpheme,
}: {
  initial: RootUniverseResponse;
  query: string;
  level: string;
  saved: boolean;
  morphemeFilter: string;
  onPickMorpheme: (slug: string) => void;
}) {
  const [words, update] = useState<VocabWordItem[]>(initial.words);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(false);
  const [showAllRoots, setShowAllRoots] = useState(false);
  const [listLimit, setListLimit] = useState(LIST_PAGE_SIZE);

  const term = query.trim().toLowerCase();
  const pool = useMemo(
    () =>
      words.filter(
        w =>
          (!saved || w.saved) &&
          (!level || w.cefr === level) &&
          (!morphemeFilter || w.morphemes.some(m => m.slug === morphemeFilter)),
      ),
    [words, saved, level, morphemeFilter],
  );
  const visible = useMemo(
    () => !term ? pool : pool.filter(w =>
      [w.word, w.meaning, ...w.morphemes.flatMap(m => [m.form, m.meaning])].some(value =>
        value.toLowerCase().includes(term),
      ),
    ),
    [pool, term],
  );

  // Rank root morphemes by how many words use them so the best roots show first.
  const rootOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const w of words) {
      for (const m of w.morphemes) {
        if (m.kind === 'root') counts.set(m.slug, (counts.get(m.slug) ?? 0) + 1);
      }
    }
    return initial.morphemes
      .filter(m => m.kind === 'root')
      .map(m => ({ ...m, count: counts.get(m.slug) ?? 0 }))
      .sort((a, b) => b.count - a.count || a.form.localeCompare(b.form));
  }, [initial.morphemes, words]);

  const displayedRoots = showAllRoots ? rootOptions : rootOptions.slice(0, INITIAL_ROOT_CHIPS);

  function pickMorpheme(slug: string) {
    onPickMorpheme(slug);
    setListLimit(LIST_PAGE_SIZE);
  }

  async function save(slug: string, keep: boolean, mastered: boolean) {
    setBusy(slug);
    setError(false);
    try {
      const result = await api.saveVocabCard(slug, keep, mastered);
      update(old => old.map(w => (w.slug === slug ? { ...w, ...result } : w)));
    } catch {
      setError(true);
    } finally {
      setBusy('');
    }
  }

  function WordCard({ w }: { w: VocabWordItem }) {
    return (
      <Card className="grid gap-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-ink">{w.word}</h2>
              <button
                type="button"
                aria-label={`ฟังเสียง ${w.word}`}
                onClick={() => speakWord(w.word)}
                className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-bold text-berry-dark transition hover:bg-blush"
              >
                ▶ ฟังเสียง
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge>{w.cefr}</Badge>
              <Badge>{w.partOfSpeech}</Badge>
              {w.mastered && <Badge success>จำได้แล้ว</Badge>}
            </div>
          </div>
        </div>

        <p className="text-base font-medium text-ink">{w.meaning}</p>
        <blockquote className="rounded-xl border-l-3 border-berry/40 bg-paper px-3.5 py-2.5 text-sm italic text-muted">
          {w.exampleSentence}
        </blockquote>

        {w.morphemes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {w.morphemes.map((m: MorphemeItem) => (
              <button
                key={m.slug}
                type="button"
                onClick={() => pickMorpheme(morphemeFilter === m.slug ? '' : m.slug)}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                  morphemeFilter === m.slug
                    ? 'border-berry bg-berry text-white'
                    : 'border-line bg-blush/70 text-berry-dark hover:border-berry'
                }`}
              >
                {m.form} <span className="opacity-75">({m.kind})</span> · {m.meaning}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <Button
            className="min-h-10 px-4 py-2 text-sm"
            disabled={!!busy}
            onClick={() => save(w.slug, !w.saved, false)}
          >
            {busy === w.slug ? 'กำลังบันทึก…' : w.saved ? 'เลิกบันทึก' : 'บันทึกคำ'}
          </Button>
          {w.saved && (
            <Button
              className="min-h-10 px-4 py-2 text-sm"
              variant="secondary"
              disabled={!!busy}
              onClick={() => save(w.slug, true, !w.mastered)}
            >
              {w.mastered ? 'ฝึกอีกครั้ง' : 'จำได้แล้ว'}
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      {error && (
        <p role="alert" className="rounded-control border border-berry/30 bg-blush px-4 py-3 text-sm font-semibold text-berry-dark">
          บันทึกคำไม่ได้ กรุณาลองอีกครั้ง
        </p>
      )}

      {/* Compact Root Filter Strip */}
      <div className="flex flex-wrap items-center gap-2" aria-label="ตัวกรองรากศัพท์">
        <button
          type="button"
          onClick={() => pickMorpheme('')}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
            !morphemeFilter
              ? 'border-berry bg-berry text-white'
              : 'border-line bg-white text-ink hover:border-berry'
          }`}
        >
          ทุกราก ({words.length})
        </button>
        {displayedRoots.map(m => (
          <button
            key={m.slug}
            type="button"
            aria-pressed={morphemeFilter === m.slug}
            onClick={() => pickMorpheme(morphemeFilter === m.slug ? '' : m.slug)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
              morphemeFilter === m.slug
                ? 'border-berry bg-berry text-white'
                : 'border-line bg-white text-ink hover:border-berry'
            }`}
          >
            {m.form} <span className="opacity-60">{m.count}</span>
          </button>
        ))}
        {rootOptions.length > INITIAL_ROOT_CHIPS && (
          <button
            type="button"
            onClick={() => setShowAllRoots(v => !v)}
            className="rounded-full border border-dashed border-berry/40 bg-paper px-3 py-1.5 text-xs font-bold text-berry-dark hover:bg-blush"
          >
            {showAllRoots ? 'ย่อรายการราก' : `ดูทั้งหมด (${rootOptions.length} ราก)`}
          </button>
        )}
      </div>

      {!visible.length && <Card className="text-center text-muted">ไม่พบคำศัพท์ที่ตรงกับเงื่อนไข</Card>}

      {/* Paginated List View */}
      {visible.length > 0 && (
        <div className="grid gap-4">
          <p className="text-sm font-medium text-muted">
            แสดง {Math.min(listLimit, visible.length)} จาก {visible.length} คำ
          </p>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visible.slice(0, listLimit).map(w => (
              <WordCard key={w.slug} w={w} />
            ))}
          </div>
          {listLimit < visible.length && (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                onClick={() => setListLimit(n => n + LIST_PAGE_SIZE)}
              >
                โหลดเพิ่มอีก {Math.min(LIST_PAGE_SIZE, visible.length - listLimit)} คำ (เหลือ {visible.length - listLimit} คำ)
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Quiz({ item }: { item: VocabQuizItem }) {
  const [choice, choose] = useState('');
  const [options] = useState(() => {
    const list = [...item.distractors];
    list.splice(Math.floor(Math.random() * (list.length + 1)), 0, item.answer);
    return list;
  });
  return (
    <Card className="grid gap-3">
      <h2 className="text-xl font-bold">{item.word}</h2>
      <div className="grid gap-2">
        {options.map(option => (
          <Button
            key={option}
            variant={choice === option ? 'primary' : 'secondary'}
            className="min-h-10 justify-start px-4 py-2 text-left text-sm"
            onClick={() => choose(option)}
          >
            {option}
          </Button>
        ))}
      </div>
      {choice && (
        <p role="status" className={`text-sm font-bold ${choice === item.answer ? 'text-success' : 'text-berry-dark'}`}>
          {choice === item.answer ? 'ถูกต้อง' : 'เฉลย ' + item.answer}
        </p>
      )}
    </Card>
  );
}
