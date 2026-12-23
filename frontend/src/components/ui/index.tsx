'use client';

import { useState, useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react';
import { CheckCircle2, CircleAlert, Inbox, X } from 'lucide-react';

const variants = {
  primary: 'bg-berry text-white enabled:hover:bg-berry-dark',
  secondary: 'bg-blush text-berry-dark enabled:hover:bg-rose-200',
  plain: 'text-berry-dark enabled:hover:bg-paper',
};

export function Button({ variant = 'primary', type = 'button', className = '', ...props }:
  ComponentProps<'button'> & { variant?: keyof typeof variants }) {
  return <button type={type} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 py-3 font-bold transition-colors ease-berry disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} {...props} />;
}

export function Card({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={`min-w-0 rounded-panel border border-line bg-surface p-5 sm:p-8 ${className}`} {...props} />;
}

export function Badge({ children, success = false }: { children: ReactNode; success?: boolean }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${success ? 'bg-emerald-50 text-success' : 'bg-blush text-berry-dark'}`}>{children}</span>;
}

export function Avatar({ name }: { name: string }) {
  return <span role="img" aria-label={name} className="grid size-11 shrink-0 place-items-center rounded-control bg-ink font-bold text-white">{Array.from(name.trim())[0]?.toUpperCase() || '?'}</span>;
}

export function ProgressBar({ label, value, max }: { label: string; value: number; max: number }) {
  const count = Math.max(0, Math.min(value, max));
  return <div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-bold">
      <span>{label}</span><span className="text-berry">{count} / {max}</span>
    </div>
    <div role="progressbar" aria-label={label} aria-valuenow={count} aria-valuemin={0} aria-valuemax={max}
      className="h-3 overflow-hidden rounded-full bg-blush">
      <div className="h-full rounded-full bg-berry transition-[width] duration-300 ease-berry" style={{ width: max > 0 ? count / max * 100 + '%' : 0 }} />
    </div>
  </div>;
}

export function Input({ label, error, id, ...props }: ComponentProps<'input'> & { label: string; error?: string }) {
  const uid = useId();
  const field = id ?? uid;
  return <div>
    <label htmlFor={field} className="mb-2 block font-semibold">{label}</label>
    <input {...props} id={field} aria-invalid={!!error} aria-describedby={error ? field + '-error' : props['aria-describedby']}
      className="min-h-12 w-full rounded-control border border-line px-4 placeholder:text-muted aria-invalid:border-berry" />
    {error && <p role="alert" className="mt-2 text-sm text-berry-dark" id={field + '-error'}>{error}</p>}
  </div>;
}

export function Tabs({ label, items }: { label: string; items: { label: string; content: ReactNode }[] }) {
  const uid = useId();
  const [index, setIndex] = useState(0);
  return <>
    <div role="tablist" aria-label={label} className="mb-6 flex flex-wrap gap-1">
      {items.map((item, i) => <button key={item.label} role="tab" type="button"
        id={uid + 'tab' + i} aria-controls={uid + 'panel' + i} aria-selected={i === index}
        tabIndex={i === index ? 0 : -1} onClick={() => setIndex(i)}
        onKeyDown={event => {
          const next = new Map([['ArrowRight', i+1], ['ArrowLeft', i-1], ['Home', 0], ['End', items.length-1]]).get(event.key);
          if (next === undefined) return;
          event.preventDefault();
          const target = (next + items.length) % items.length;
          setIndex(target);
          document.getElementById(uid + 'tab' + target)?.focus();
        }}
        className="min-h-11 rounded-control px-4 font-semibold text-muted hover:bg-paper aria-selected:bg-blush aria-selected:text-berry-dark">{item.label}</button>)}
    </div>
    {items.map((item,i) => <div key={item.label} role="tabpanel" id={uid + 'panel' + i}
      aria-labelledby={uid + 'tab' + i} hidden={i !== index} tabIndex={0}>{item.content}</div>)}
  </>;
}

export function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  useEffect(() => {
    const dialog = ref.current!;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);
  return <dialog ref={ref} onCancel={onClose} aria-labelledby={uid} className="m-auto max-h-[92dvh] w-[min(92vw,26rem)] overflow-y-auto overscroll-contain rounded-panel bg-surface px-4 pb-5 text-ink shadow-floating backdrop:bg-ink/40 sm:px-6 sm:pb-6">
    <div className="sticky top-0 z-10 mb-3 flex items-center justify-between gap-2 bg-surface pt-3 pb-1">
      <h2 id={uid} className="text-xl font-bold">{title}</h2>
      <button aria-label="ปิด" onClick={onClose} className="grid size-11 place-items-center"><X /></button>
    </div>
    {children}
  </dialog>;
}

export function Toast({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return <div role="status" className="fixed inset-x-4 bottom-6 z-10 mx-auto flex max-w-sm items-center gap-3 rounded-control bg-ink px-4 py-2 text-white shadow-floating">
    <CheckCircle2 /><span className="flex-1">{children}</span><button className="grid size-11 place-items-center" aria-label="ปิดข้อความ" onClick={onClose}><X size={18} /></button>
  </div>;
}

export function Skeleton() {
  return <div role="status" className="space-y-3 py-4"><span className="sr-only">กำลังโหลด</span>
    <div className="h-5 w-1/2 animate-pulse rounded-full bg-blush" />
    <div className="h-4 animate-pulse rounded-full bg-blush" />
  </div>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-3 py-4 text-muted"><Inbox aria-hidden />{children}</div>;
}

export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return <div className="flex flex-wrap items-center gap-3">
    <p role="alert" className="flex items-center gap-2 text-berry-dark"><CircleAlert aria-hidden />{message}</p>
    <Button variant="secondary" onClick={retry}>ลองอีกครั้ง</Button>
  </div>;
}
