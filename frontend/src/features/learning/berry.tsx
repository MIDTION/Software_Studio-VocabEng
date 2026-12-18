'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Pose, mountBerry } from './berry-scene';

import { collection } from './costumes';
export const outfits = ['Study glasses', 'Berry Beats', 'Graduation', 'Berry Classic', ...collection.map(item=>item.name)];
export function Berry({ look = 0, action = 'Idle', replay }: { look?: number; replay?: number; action?: Pose }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [play, setPlay] = useState<Awaited<ReturnType<typeof mountBerry>>>();
  useEffect(() => {
    const controller = new AbortController();
    const node = canvas.current!;
    const fallback = () => {
      controller.abort();
      setPlay(undefined);
    };
    node.addEventListener('webglcontextlost', fallback);
    import('./berry-scene')
      .then(({ mountBerry }) => controller.signal.aborted ? undefined : mountBerry(node, controller.signal))
      .then(run => { if (!controller.signal.aborted && run) setPlay(() => run); })
      .catch(() => { if (!controller.signal.aborted) fallback(); });
    return () => {
      node.removeEventListener('webglcontextlost', fallback);
      controller.abort();
    };
  }, []);
  useEffect(() => { play?.(look, action); }, [play, look, action, replay]);
  return (
    <span role="img" aria-label={'Berry · ' + (outfits[look] ?? outfits[3])}
      data-action={action} data-renderer={play ? '3d' : 'svg'}
      className="relative block aspect-square w-full max-w-[320px] overflow-hidden rounded-panel bg-[#fce4e6]">
      {!play && (look >= 4 ? <img src={'/images/closet/'+look+'.png'} alt="" /> : <BerryDrawing look={look} />)}
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      {action === 'LevelUp' && play && Array.from({length:18}, (_,i) =>
        <i key={i} className="berry-confetti" style={{left: (i*37)%100+'%', animationDelay:i*27+'ms',
          backgroundColor:['#dc2045','#ffb635','#73479c'][i%3]}} />)}
    </span>
  );
}

function BerryDrawing({ look }: { look: number }) {
  const id = useId();
  const red = 'url(#' + id + ')';
  return (
    <svg
      viewBox="0 0 240 240"
      aria-hidden="true"
      className="aspect-square w-full max-w-[320px] rounded-panel bg-[#fce4e6]"
    >
      <defs>
        <radialGradient id={id} cx="32%" cy="20%" r="82%">
          <stop stopColor="#ff8590" />
          <stop offset=".35" stopColor="#ec334a" />
          <stop offset=".8" stopColor="#b41434" />
          <stop offset="1" stopColor="#74122d" />
        </radialGradient>
      </defs>
      {look === 2 &&
        Array.from({ length: 24 }, (_, i) => (
          <rect
            key={i}
            x={10 + ((i * 47) % 221)}
            y={8 + ((i * 73) % 160)}
            width="4"
            height="10"
            rx="2"
            fill={['#e49832', '#d92146', '#433458'][i % 3]}
            transform={
              'rotate(' + i * 41 + ' ' + (10 + ((i * 47) % 221)) + ' ' + (8 + ((i * 73) % 160)) + ')'
            }
          />
        ))}
      <ellipse cx="120" cy="219" rx="56" ry="7" fill="#712438" opacity=".18" />
      <g fill={red}>
        <ellipse cx="120" cy="165" rx="45" ry="49" />
        <ellipse cx="120" cy="170" rx="29" ry="32" fill="#ffe7c8" />
        {[1, -1].map((s) => (
          <g key={s} transform={'translate(120 0) scale(' + s + ' 1)'}>
            <ellipse cx="29" cy="202" rx="21" ry="17" />
            <ellipse cx="45" cy="156" rx="15" ry="25" transform="rotate(-32 45 156)" />
            <circle cx="49" cy="61" r="24" />
            <circle cx="49" cy="61" r="14" fill="#811531" />
          </g>
        ))}
        <rect x="47" y="49" width="146" height="99" rx="49" />
      </g>
      <ellipse cx="120" cy="119" rx="28" ry="21" fill="#fff1d9" />
      <ellipse cx="120" cy="112" rx="9" ry="6" fill="#43192b" />
      <path
        d="M120 117v5m-12 0q6 9 12 0q6 9 12 0"
        fill="none"
        stroke="#43192b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {[91, 149].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="95" rx="7" ry="9" fill="#291125" />
          <circle cx={x - 2} cy="92" r="2.5" fill="white" />
        </g>
      ))}
      {look === 0 ? (
        <g stroke="#36213d" strokeWidth="5" fill="none">
          <circle cx="88" cy="96" r="24" />
          <circle cx="152" cy="96" r="24" />
          <path d="M112 96q8-7 16 0" />
        </g>
      ) : look === 1 ? (
        <g>
          <path d="M43 98C32 6 208 6 197 98" stroke="#342642" strokeWidth="12" fill="none" />
          {[33, 181].map((x) => (
            <rect
              key={x}
              x={x}
              y="78"
              width="26"
              height="49"
              rx="13"
              fill="#35203b"
              stroke="#d89c47"
              strokeWidth="5"
            />
          ))}
        </g>
      ) : look === 2 ? (
        <g fill="#28233f">
          <path d="M71 34h98v27q-49 15-98 0z" />
          <path fill="#423959" d="M30 30l90-23 90 23-90 23z" />
          <path d="M183 37v28" stroke="#ffbe46" strokeWidth="5" />
        </g>
      ) : null}
    </svg>
  );
}
