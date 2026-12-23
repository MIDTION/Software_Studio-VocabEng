'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Brand } from '@/components/brand';
import { Button, Input, Modal } from '@/components/ui';
import { LearningMap } from '@/features/learning/learning-map';
import { StudyPlanProvider } from '@/features/learning/study-plan';
import { LiveLearning } from '@/features/learning/live';
import { getBrowserClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

const configured = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export default function Home() {
  const [preview, setPreview] = useState<'map' | 'placement' | null>(null);
  const [notice, setNotice] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(configured);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!configured) return;
    try {
      const { data } = getBrowserClient().auth.onAuthStateChange((_, session) => {
        setUser(session?.user ?? null);
        setBusy(false);
      });
      return () => data.subscription.unsubscribe();
    } catch {
      setError('ตรวจสอบการตั้งค่า Supabase');
      setBusy(false);
    }
  }, []);

  async function authenticate(form?: FormData) {
    setBusy(true);
    setError('');
    setStatusMessage('');
    try {
      const { auth } = getBrowserClient();
      if (!form) {
        const result = await auth.signOut({ scope: 'local' });
        if (result.error) throw result.error;
        return;
      }

      const email = String(form.get('email')).trim();
      const password = String(form.get('password'));

      if (mode === 'signup') {
        if (password.length < 6) {
          setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
          return;
        }
        const result = await auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (result.error) throw result.error;
        if (!result.data.session) {
          setStatusMessage('สร้างบัญชีแล้ว กรุณาตรวจสอบอีเมลเพื่อยืนยันก่อนเข้าสู่ระบบ');
          setMode('signin');
        }
        return;
      }

      const result = await auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
    } catch (err) {
      if (!form) {
        setError('ออกจากระบบไม่ได้ ลองอีกครั้ง');
      } else if (mode === 'signup') {
        const message = err instanceof Error ? err.message : '';
        const errCode = typeof err === 'object' && err && 'code' in err ? String(err.code) : '';
        setError(
          /already registered|already exists/i.test(message) || errCode === 'user_already_exists'
            ? 'อีเมลนี้สมัครไว้แล้ว กรุณาเข้าสู่ระบบ'
            : /rate limit/i.test(message) || errCode === 'over_email_send_rate_limit'
              ? 'ส่งอีเมลยืนยันเกินโควตาชั่วคราว (Supabase Free จำกัด 2 ฉบับ/ชั่วโมง) กรุณารอสักครู่หรือให้ผู้ดูแลตั้งค่า Auth เพิ่มเติม'
              : 'สมัครสมาชิกไม่สำเร็จ ตรวจสอบอีเมล รหัสผ่านอย่างน้อย 6 ตัวอักษร และการเชื่อมต่อ',
        );
      } else {
        setError('เข้าสู่ระบบไม่ได้ ตรวจสอบอีเมล รหัสผ่าน และการเชื่อมต่อ');
      }
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const sync = () =>
      setPreview(location.hash === '#placement' ? 'placement' : location.hash === '#unit01' ? 'map' : null);
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  if (user) return <>
    <meta name="robots" content="noindex, nofollow, nosnippet" />
    {error && <p role="alert">{error}</p>}
    <StudyPlanProvider key={user.id} scope={user.id}>
      <LiveLearning userId={user.id} email={user.email ?? ''} logout={() => authenticate()} />
    </StudyPlanProvider>
  </>;
  if (preview)
    return (
      <>
        <div className="flex items-center justify-center gap-4 bg-blush">
          ข้อมูลตัวอย่าง
          <Button variant="plain" onClick={() => (location.hash = '')}>
            กลับหน้าเข้าสู่ระบบ
          </Button>
        </div>
        <StudyPlanProvider scope="demo">
          <LearningMap key={preview} demo entry={preview} />
        </StudyPlanProvider>
      </>
    );
  return (
    <>
      <header className="flex h-18 items-center bg-white px-gutter md:h-22 md:[&>span]:text-[26px] md:[&_img]:w-12">
        <Brand />
      </header>
      <main className="mx-auto grid max-w-[1280px] px-4 pb-8 md:grid-cols-2 md:px-8">
        <section className="flex flex-col items-center rounded-[36px] bg-blush px-3 py-5 text-center md:min-h-[760px] md:pt-[84px]">
          <p className="font-bold text-berry-dark">EXIT EXAM　/　TOEIC</p>
          <h2 className="mt-2 text-xl font-bold md:mt-5 md:text-3xl lg:text-[38px] lg:leading-14">
            ฝึกภาษาอังกฤษกับ Berry
          </h2>
          <p className="mt-3 text-muted md:text-xl">เลือกเป้าหมายสอบ แล้วเริ่มฝึกวันละ 5 นาที</p>
          <div className="relative mt-4 flex aspect-square w-24 max-w-full flex-col items-center justify-center gap-6 rounded-full bg-[#ffd1dd] md:mt-[53px] md:w-[422px]">
            <span aria-hidden className="absolute top-[5%] -left-3 text-3xl text-berry md:text-6xl">
              ✦
            </span>
            <Image src="/images/berry-face.svg" width={300} height={252} className="w-[71%]" alt="Berry" />
            <span aria-hidden className="absolute top-1/2 right-0 text-3xl text-white md:text-5xl">
              ✦
            </span>
            <b className="hidden rounded-control bg-white px-10 py-3 text-xl text-berry md:block">
              Let’s practice!
            </b>
          </div>
        </section>
        <section className="mx-auto w-full max-w-[402px] pt-8 md:w-[80%] md:pt-[114px] xl:translate-x-[13px] [&_input]:h-[58px] [&_input]:bg-white">
          <h1 className="text-3xl font-bold lg:text-[38px] lg:leading-14">
            {mode === 'signup' && configured ? 'สร้างบัญชีผู้เรียน' : 'ยินดีต้อนรับกลับมา'}
          </h1>
          <p className="mt-3 text-lg text-muted">
            {configured
              ? (mode === 'signup' ? 'ใช้อีเมลและรหัสผ่านอย่างน้อย 6 ตัวอักษร' : 'ใช้บัญชีผู้เรียนของคุณ')
              : 'ยังไม่ได้ตั้งค่า Supabase · ลองใช้โหมดตัวอย่างได้'}
          </p>
          <form onSubmit={event => {
            event.preventDefault();
            if (!busy && configured) void authenticate(new FormData(event.currentTarget));
          }}>
          <fieldset disabled={!configured || busy} className="mt-8 min-w-0 md:mt-11">
            <Input label="อีเมล" name="email" autoComplete="username" required type="email" placeholder="you@example.com" />
            <div className="mt-5">
              <Input
                label="รหัสผ่าน"
                name="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                minLength={mode === 'signup' ? 6 : undefined}
                required
                type="password"
                placeholder="••••••••••"
              />
            </div>
            {configured && (
              <Button type="submit" className="mt-5 w-full">
                {busy ? 'กำลังตรวจสอบ…' : mode === 'signup' ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}
              </Button>
            )}
          </fieldset>
          {statusMessage && <p role="status" className="mt-3 text-sm font-medium text-berry">{statusMessage}</p>}
          {error && <p role="alert" className="mt-3 text-sm font-medium text-berry">{error}</p>}
          </form>
          {!configured && (
          <button
            type="button"
            className="mt-2 ml-auto block p-2 text-sm font-bold text-berry"
            onClick={() => setNotice('ลืมรหัสผ่าน?')}
          >
            ลืมรหัสผ่าน?
          </button>
          )}
          <Button variant={configured ? 'secondary' : 'primary'} className="mt-6 h-[58px] w-full" onClick={() => (location.hash = 'unit01')}>
            เข้าสู่ระบบตัวอย่าง · Demo Login
          </Button>
          {configured ? (
            <button
              type="button"
              className="my-5 block w-full py-3 font-bold text-berry"
              onClick={() => {
                setError('');
                setStatusMessage('');
                setMode(current => (current === 'signin' ? 'signup' : 'signin'));
              }}
            >
              {mode === 'signin' ? 'ยังไม่มีบัญชี?　สมัครสมาชิก' : 'มีบัญชีอยู่แล้ว?　เข้าสู่ระบบ'}
            </button>
          ) : (
            <button
              className="my-5 block w-full py-3 font-bold text-berry"
              onClick={() => setNotice('สมัครสมาชิก')}
            >
              ยังไม่มีบัญชี?　สมัครสมาชิก
            </button>
          )}
          <Button onClick={() => (location.hash = 'placement')} variant="plain" className="w-full">
            {configured && 'ตัวอย่าง · '}
            ผู้เรียนใหม่ · วัดระดับก่อนเรียน
          </Button>
        </section>
      </main>
      <Modal title={notice} open={!!notice} onClose={() => setNotice('')}>
        <p>
          เดโมนี้ใช้ข้อมูลในเบราว์เซอร์ ไม่สร้างบัญชีหรือส่งอีเมล คุณลองเรียนได้ทันทีโดยไม่ต้องใช้รหัสผ่าน
        </p>
        <Button
          className="mt-5 w-full"
          onClick={() => {
            setNotice('');
            location.hash = 'unit01';
          }}
        >
          ลองเรียนด้วยบัญชีตัวอย่าง
        </Button>
      </Modal>
    </>
  );
}
