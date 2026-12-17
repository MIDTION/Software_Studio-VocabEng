'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { Brand } from '@/components/brand';
import { Button, Input } from '@/components/ui';
import { LearningMap, type Overview } from '@/features/learning/learning-map';
import { getBrowserClient } from '@/lib/supabase/client';

const configured = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export default function Home() {
  const [user, setUser] = useState<User | null>();
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    if (!configured) return;
    const { data } = getBrowserClient().auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      if (!session) setRecovery(false);
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  if (configured && user === undefined) return <p role="status" className="p-8">กำลังตรวจสอบบัญชี…</p>;
  if (user && !recovery) return <Account key={user.id} />;
  return <Login key={String(recovery)} recovery={recovery} finish={() => setRecovery(false)} />;
}

function Account() {
  const [overview, setOverview] = useState<Overview>();
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const { data, error } = await getBrowserClient().rpc('learning_overview').abortSignal(controller.signal);
        if (error || !data) throw error;
        if (!controller.signal.aborted) setOverview(data);
      } catch {
        if (!controller.signal.aborted) setError('โหลดความคืบหน้าไม่ได้');
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  async function logout() {
    setLeaving(true);
    try {
      const { error } = await getBrowserClient().auth.signOut({ scope: 'local' });
      if (error) throw error;
    } catch {
      setLeaving(false);
      setError('ออกจากระบบไม่สำเร็จ');
    }
  }
  const exit = <Button variant="secondary" disabled={leaving} onClick={logout}>ออกจากระบบ</Button>;
  if (overview && !error) return <LearningMap overview={overview} exit={exit} />;
  return <main className="flex flex-wrap items-center gap-4 p-8">
    {error ? <><p role="alert">{error}</p><Button onClick={() => { setError(''); retry(attempt + 1); }}>ลองอีกครั้ง</Button></>
      : <p role="status">กำลังโหลดบทเรียน…</p>}
    {exit}
  </main>;
}

const titles = { login: 'ยินดีต้อนรับกลับมา', signup: 'สมัครสมาชิก', forgot: 'ลืมรหัสผ่าน', reset: 'ตั้งรหัสผ่านใหม่' };

function Login({ recovery, finish }: { recovery: boolean; finish: () => void }) {
  const [mode, setMode] = useState<keyof typeof titles>(recovery ? 'reset' : 'login');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  function switchMode(next: keyof typeof titles) {
    setMode(next);
    setMessage('');
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!configured) return setMessage('ยังไม่ได้ตั้งค่า Supabase สำหรับเว็บไซต์นี้');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    setBusy(true);
    setMessage('');
    try {
      const auth = getBrowserClient().auth;
      if (mode === 'reset') {
        const { error } = await auth.updateUser({ password });
        if (error) throw error;
        finish();
      } else if (mode === 'forgot') {
        const { error } = await auth.resetPasswordForEmail(email, { redirectTo: location.origin });
        if (error) throw error;
        setMessage('หากมีบัญชีนี้ โปรดตรวจอีเมลเพื่อตั้งรหัสผ่านใหม่');
      } else if (mode === 'signup') {
        const { data, error } = await auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) setMessage('โปรดตรวจอีเมลเพื่อยืนยันบัญชี');
      } else {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch {
      setMessage(mode === 'login' ? 'เข้าสู่ระบบไม่ได้ ตรวจสอบอีเมล รหัสผ่าน และการเชื่อมต่อ' : 'ทำรายการไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองอีกครั้ง');
    } finally {
      setBusy(false);
    }
  }
  return <>
    <header className="flex h-18 items-center bg-white px-gutter md:h-22 md:[&>span]:text-[26px] md:[&_img]:w-12"><Brand /></header>
    <main className="mx-auto grid max-w-[1280px] px-4 pb-8 md:grid-cols-2 md:px-8">
      <section className="flex flex-col items-center rounded-[36px] bg-blush px-3 py-5 text-center md:min-h-[760px] md:pt-[84px]">
        <p className="font-bold text-berry">EXIT EXAM　/　ENGLISH</p>
        <h2 className="mt-2 text-xl font-bold md:mt-5 md:text-3xl lg:text-[38px] lg:leading-14">วันละนิด พิชิต Exit Exam</h2>
        <p className="mt-3 text-muted md:text-xl">ฝึกไวยากรณ์และการฟังกับเบอร์รี</p>
        <div className="relative mt-4 flex aspect-square w-24 max-w-full flex-col items-center justify-center gap-6 rounded-full bg-[#ffd1dd] md:mt-[53px] md:w-[422px]">
          <span aria-hidden className="absolute top-[5%] -left-3 text-3xl text-berry md:text-6xl">✦</span>
          <Image src="/images/berry-face.svg" width={300} height={252} className="w-[71%]" alt="Berry" />
          <span aria-hidden className="absolute top-1/2 right-0 text-3xl text-white md:text-5xl">✦</span>
          <b className="hidden rounded-control bg-white px-10 py-3 text-xl text-berry md:block">Let’s practice!</b>
        </div>
      </section>
      <form onSubmit={submit} method="post" className="mx-auto w-full max-w-[402px] pt-8 md:w-[80%] md:pt-[114px] xl:translate-x-[13px] [&_input]:h-[58px] [&_input]:bg-white">
        <h1 className="text-3xl font-bold lg:text-[38px] lg:leading-14">{titles[mode]}</h1>
        {mode === 'login' && <p className="mt-3 text-lg text-muted">เข้าสู่ระบบเพื่อเรียนต่อจากครั้งล่าสุด</p>}
        <fieldset disabled={busy} className="mt-8 min-w-0 md:mt-11">
          {mode !== 'reset' && <Input label="อีเมล" type="email" name="email" autoComplete="email" placeholder="you@example.com" required />}
          {mode !== 'forgot' && <div className="mt-5"><Input key={mode} label="รหัสผ่าน" name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="••••••••••" required /></div>}
          {mode === 'login' && <button type="button" className="mt-2 ml-auto block p-2 text-sm font-bold text-berry" onClick={() => switchMode('forgot')}>ลืมรหัสผ่าน?</button>}
          {message && <p role="status" className="mt-3 text-berry-dark">{message}</p>}
          <Button type="submit" className="mt-6 h-[58px] w-full">{busy ? 'กำลังดำเนินการ…' : mode === 'login' ? 'เข้าสู่ระบบ' : mode === 'forgot' ? 'ส่งลิงก์ทางอีเมล' : titles[mode]}</Button>
          {mode !== 'reset' && <button type="button" className="my-5 block w-full py-3 font-bold text-berry" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'ยังไม่มีบัญชี?　สมัครสมาชิก' : 'กลับไปเข้าสู่ระบบ'}</button>}
          {mode === 'login' && <Button variant="secondary" className="w-full" onClick={() => setMessage('แบบวัดระดับยังไม่เปิดให้ใช้งาน')}>ผู้เรียนใหม่ · วัดระดับก่อนเรียน</Button>}
        </fieldset>
      </form>
    </main>
  </>;
}
