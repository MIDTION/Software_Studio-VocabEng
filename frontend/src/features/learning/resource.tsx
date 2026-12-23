import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui';

export function Resource<T>({ load, children, fallback }: { load: () => Promise<T>; children: (data: T) => ReactNode; fallback?: ReactNode }) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    load().then(value => {
      if (active) setData(value);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [load, retry]);
  if (failed) return <><div role="alert" className="p-6 text-center">
    โหลดข้อมูลไม่ได้ ตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง
    <Button className="m-3" onClick={() => { setFailed(false); setRetry(n => n + 1); }}>ลองใหม่</Button>
  </div>{fallback}</>;
  if (data === undefined) return <p role="status" className="p-8 text-center">กำลังโหลด…</p>;
  return children(data);
}
