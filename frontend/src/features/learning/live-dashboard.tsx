'use client';

import { useRef, useState } from 'react';
import type {
  AdvancedExamHistoryItem,
  ClosetItem,
  DailyQuestItem,
  LearnerHubResponse,
  LearningOverviewResponse,
  LessonSlug,
} from '@api/learning';
import { Badge, Button, Card, ProgressBar } from '@/components/ui';
import { Berry } from './berry';
import { collection, firstCostume } from './costumes';
import { learningApi as api } from './rpc';
import { Resource } from './resource';

export function outfitToLook(slug: string): number {
  if (slug === 'study-glasses') return 0;
  if (slug === 'detective-coat') return 1;
  if (slug === 'grad-cap') return 2;
  const index = collection.findIndex(item=>item.slug===slug);
  return index<0 ? 3 : index+firstCostume;
}

export function LiveDashboard({
  email,
  openLesson,
  openMistakes,
  openExam,
  back,
}: {
  email: string;
  openLesson: (slug: LessonSlug) => void;
  openMistakes: () => void;
  openExam: () => void;
  back: () => void;
}) {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">สรุปผลการเรียนและโปรไฟล์ Berry จากข้อมูลจริงของคุณ</p>
        <Button variant="secondary" onClick={back}>กลับแผนที่บทเรียน</Button>
      </div>

      <Resource load={api.getOverview}>
        {overview => (
          <OverviewSection
            email={email}
            overview={overview}
            openLesson={openLesson}
            openMistakes={openMistakes}
          />
        )}
      </Resource>

      <Resource load={api.getAdvancedExamHistory}>
        {history => <ExamSummaryCard history={history} openExam={openExam} />}
      </Resource>

      <Resource load={api.getLearnerHub}>
        {initialHub => <HubSection initialHub={initialHub} />}
      </Resource>
    </div>
  );
}

function OverviewSection({
  email,
  overview,
  openLesson,
  openMistakes,
}: {
  email: string;
  overview: LearningOverviewResponse;
  openLesson: (slug: LessonSlug) => void;
  openMistakes: () => void;
}) {
  const level = 1 + Math.floor(overview.xp / 100);
  const next = overview.lessons.find(l => l.slug === overview.nextLesson);
  const skillList = Object.entries(overview.skills);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge>{overview.xp} EXP</Badge>
          <Badge>เลเวล {level} · ไม่ใช่ระดับ CEFR</Badge>
        </div>
        <h2 className="text-xl font-bold">ความคืบหน้าทุกหน่วยเรียน</h2>
        <p className="text-sm text-muted break-all">{email || 'ผู้เรียน'}</p>
        <ProgressBar label="บทเรียนที่จบแล้ว" value={overview.completed} max={overview.total} />
        <Button onClick={() => (next ? openLesson(next.slug) : openMistakes())}>
          {next ? `เรียนต่อ: ${next.title}` : 'ทบทวนข้อผิดพลาด'}
        </Button>
      </Card>

      <Card className="grid gap-4">
        <h2 className="text-xl font-bold">ความแม่นยำรายทักษะ (FR-07)</h2>
        {!skillList.length && <p className="text-muted">ยังไม่ได้ฝึก</p>}
        {skillList.map(([skill, score]) =>
          score.total === 0 ? (
            <div key={skill} className="flex items-center justify-between rounded-control border border-line px-4 py-3">
              <span className="font-bold capitalize">{skill}</span>
              <span className="text-sm text-muted">ยังไม่ได้ฝึก</span>
            </div>
          ) : (
            <ProgressBar key={skill} label={skill} value={score.correct} max={score.total} />
          ),
        )}
      </Card>
    </div>
  );
}

function ExamSummaryCard({
  history,
  openExam,
}: {
  history: AdvancedExamHistoryItem[];
  openExam: () => void;
}) {
  const latest = history[0];
  return (
    <Card className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">ผลสอบวัดระดับล่าสุด (ประมาณการ)</h2>
        <Button variant="secondary" onClick={openExam}>
          {latest ? 'ไปหน้า Advanced Exam' : 'เริ่มทำแบบทดสอบ'}
        </Button>
      </div>
      {!latest ? (
        <p className="text-muted">ยังไม่มีประวัติการสอบ ลองทำ Advanced Exam เพื่อประเมินระดับเบื้องต้น</p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Badge success>{latest.score}/{latest.total} ({latest.accuracyPercent}%)</Badge>
          <Badge>ประมาณการ {latest.estimatedCefr}</Badge>
          <span className="text-sm text-muted">
            {latest.examSlug} · {new Date(latest.submittedAt).toLocaleString('th-TH')}
          </span>
        </div>
      )}
    </Card>
  );
}

function HubSection({ initialHub }: { initialHub: LearnerHubResponse }) {
  const [hub, setHub] = useState(initialHub);
  const [nameInput, setNameInput] = useState(initialHub.displayName);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const claimKeys = useRef<Record<string, string>>({});
  const buyKeys = useRef<Record<string, string>>({});

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned || busy) return;
    setBusy('name');
    setError('');
    try {
      const next = await api.updateProfileName(cleaned);
      setHub(next);
      setNameInput(next.displayName);
    } catch {
      setError('บันทึกชื่อไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setBusy('');
    }
  }

  async function claimQuest(q: DailyQuestItem) {
    if (busy || !q.canClaim) return;
    setBusy(`quest:${q.slug}`);
    setError('');
    try {
      const key = (claimKeys.current[q.slug] ??= crypto.randomUUID());
      await api.claimDailyQuest(q.slug, key);
      delete claimKeys.current[q.slug];
      setHub(await api.getLearnerHub());
    } catch {
      setError('ยังรับรางวัลไม่ได้ ลองใหม่อีกครั้ง');
    } finally {
      setBusy('');
    }
  }

  async function buyItem(item: ClosetItem) {
    if (busy || item.owned || hub.coins < item.price) return;
    setBusy(`buy:${item.slug}`);
    setError('');
    try {
      const key = (buyKeys.current[item.slug] ??= crypto.randomUUID());
      await api.buyClosetItem(item.slug, key);
      delete buyKeys.current[item.slug];
      setHub(await api.getLearnerHub());
    } catch {
      setError('ซื้อชุดไม่สำเร็จ ตรวจสอบยอดเหรียญแล้วลองใหม่');
    } finally {
      setBusy('');
    }
  }

  async function equipItem(slug: string) {
    if (busy) return;
    setBusy(`equip:${slug}`);
    setError('');
    try {
      setHub(await api.equipClosetItem(slug));
    } catch {
      setError('เปลี่ยนชุดไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="grid gap-6">
      {error && <p role="alert" className="font-medium text-berry">{error}</p>}

      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <Card className="grid place-items-center gap-3 text-center">
          <div className="w-44">
            <Berry look={outfitToLook(hub.equippedItem)} />
          </div>
          <p className="text-lg font-bold">{hub.displayName}</p>
          <Badge>{hub.coins} เหรียญ</Badge>
        </Card>

        <Card className="grid gap-5">
          <h2 className="text-xl font-bold">โปรไฟล์และภารกิจประจำวัน</h2>
          <form onSubmit={saveName} className="flex flex-wrap items-end gap-3">
            <label className="grid min-w-[200px] flex-1 gap-1.5 text-sm font-bold">
              ชื่อที่แสดง
              <input
                className="rounded-control border border-line bg-white px-4 py-2.5 font-normal"
                maxLength={40}
                required
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
              />
            </label>
            <Button type="submit" disabled={!!busy}>
              {busy === 'name' ? 'กำลังบันทึก…' : 'บันทึกชื่อ'}
            </Button>
          </form>

          <div className="grid gap-3 border-t border-line pt-4">
            <h3 className="font-bold">Daily Quests (เวลาไทย)</h3>
            {hub.quests.map(q => (
              <div
                key={q.slug}
                className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line p-3"
              >
                <div>
                  <p className="font-bold">{q.title}</p>
                  <p className="text-sm text-muted">
                    วันนี้ทำแล้ว {q.completedToday}/{q.requiredLessons} บท · รางวัล +{q.rewardCoins} เหรียญ
                  </p>
                </div>
                {q.claimedToday ? (
                  <Badge success>รับแล้ววันนี้</Badge>
                ) : (
                  <Button
                    disabled={!!busy || !q.canClaim}
                    onClick={() => claimQuest(q)}
                  >
                    {busy === `quest:${q.slug}` ? 'กำลังรับ…' : q.canClaim ? 'รับเหรียญ' : 'จบบทเรียนวันนี้ก่อน'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Berry Closet</h2>
          <span className="text-sm text-muted">เหรียญที่ใช้ได้: {hub.coins}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hub.items.map(item => (
            <div
              key={item.slug}
              className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-paper/40 p-4 text-center"
            >
              {collection.some(costume=>costume.slug===item.slug) ? (
                <img className="h-24 w-24 object-contain" alt="" loading="lazy" src={'/images/closet/'+outfitToLook(item.slug)+'.png'} />
              ) : (
                <div className="grid h-24 w-24 place-items-center rounded-2xl bg-blush/60 text-xs font-bold text-berry-dark">
                  {item.isStarter ? 'Classic' : item.category}
                </div>
              )}
              <div>
                <p className="font-bold text-ink">{item.name}</p>
                <p className="text-sm text-muted">
                  {item.isStarter ? 'ชุดเริ่มต้น' : `${item.price} เหรียญ`}
                </p>
              </div>
              <div className="mt-auto">
                {item.equipped ? (
                  <Badge success>กำลังสวม</Badge>
                ) : item.owned ? (
                  <Button variant="secondary" className="min-h-10 px-4 py-2 text-sm" disabled={!!busy} onClick={() => equipItem(item.slug)}>
                    สวมชุด
                  </Button>
                ) : (
                  <Button
                    className="min-h-10 px-4 py-2 text-sm"
                    disabled={!!busy || hub.coins < item.price}
                    onClick={() => buyItem(item)}
                  >
                    {busy === `buy:${item.slug}` ? 'กำลังซื้อ…' : `ซื้อ (${item.price})`}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
