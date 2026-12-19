import { Sphere } from './sphere';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type PointerEvent,
  type SetStateAction,
} from 'react';
import styles from './universe.module.css';

type Change = Dispatch<SetStateAction<number>>;
type Point = { x: number; y: number };
type Part = { form: string; kind: 'root' | 'prefix' | 'suffix' };
type Props = {
  words: string[];
  parts: Part[][];
  selected: number;
  select: (index: number) => void;
  destination?: string;
  flat: boolean;
  openMap: () => void;
  angle: number;
  tilt: number;
  zoom: number;
  rotate: Change;
  pitch: Change;
  scale: Change;
};

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

const palette = {
  prefix: '#c4b5fd',
  root: '#ff80a6',
  suffix: '#fcd34d',
  word: '#7dd3c8',
} as const;

// V2 sends the selected word and one page of its relatives.
function buildMindMap(words: string[], selected: number, width: number, height: number) {
  const cx = width / 2, cy = height / 2;
  const focus = selected >= 0 && selected < words.length ? selected : 0;
  const neighbors = words.map((_, i) => i).filter(i => i !== focus);
  const nodes = [{ index: focus, x: cx, y: cy }];
  neighbors.forEach((index, slot) => {
    // Stagger the outer labels on narrow screens, keeping the middle row clear.
    const start = neighbors.length === 4 ? -Math.PI / 4 : -Math.PI / 2;
    const angle = start + 2 * Math.PI * slot / neighbors.length;
    const x = cx + Math.cos(angle) * width * .30;
    const y = neighbors.length === 5 && (slot === 1 || slot === 4)
      ? height * .29 : cy + Math.sin(angle) * height * .38;
    nodes.push({ index, x, y });
  });
  return nodes;
}

// Stable starfield generated once to keep SSR/CSR identical and avoid re-allocating on drags.
const stars = Array.from({ length: 72 }, (_, i) => {
  const a = i * 2.39996;
  const b = i * 1.74;
  return {
    cx: (50 + 48 * Math.sin(a)).toFixed(3) + '%',
    cy: (50 + 48 * Math.cos(b)).toFixed(3) + '%',
    r: i % 11 === 0 ? 1.5 : i % 4 === 0 ? 1.1 : 0.75,
    o: (0.2 + 0.25 * Math.abs(Math.sin(a + b))).toFixed(3),
  };
});

export function WordGlobe(props: Props) {
  const { flat, angle, tilt, zoom, rotate, pitch, scale, selected, select, openMap } = props;
  const box = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const [bounds, resize] = useState({ width: 640, height: 470 });
  const dragged = useRef(false);
  const [expanded, expand] = useState(false);

  // Batch rotation/pitch updates per animation frame so dragging feels silky 60fps.
  const pendingDrag = useRef<{ dx: number; dy: number } | null>(null);
  const dragRaf = useRef(0);

  useEffect(() => {
    const el = box.current!;
    const observer = new ResizeObserver(([e]) => {
      const w = Math.max(260, Math.round(e.contentRect.width));
      const h = Math.max(260, Math.round(e.contentRect.height));
      resize(prev => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    });
    observer.observe(el);

    const wheel = (e: WheelEvent) => {
      if (flat || !e.deltaY) return;
      const next = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.68, 1.52);
      if (next !== zoom) {
        e.preventDefault();
        scale(next);
      }
    };
    el.addEventListener('wheel', wheel, { passive: false });

    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
    };
    window.addEventListener('keydown', escape);

    return () => {
      observer.disconnect();
      el.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', escape);
      cancelAnimationFrame(dragRaf.current);
      pendingDrag.current = null;
    };
  }, [zoom, scale, flat]);

  function move(e: PointerEvent<HTMLDivElement>) {
    const points = pointers.current;
    const prev = points.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    const other = [...points.values()].find(p => p !== prev);
    if (!other && !dragged.current && Math.hypot(next.x - prev.x, next.y - prev.y) < 5) return;
    dragged.current = true;

    if (other && !flat) {
      const distance = (p: Point) => Math.hypot(p.x - other.x, p.y - other.y);
      const ratio = distance(next) / Math.max(1, distance(prev));
      scale(current => clamp(current * ratio, 0.68, 1.52));
    } else if (!flat) {
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      if (pendingDrag.current) {
        pendingDrag.current.dx += dx;
        pendingDrag.current.dy += dy;
      } else {
        pendingDrag.current = { dx, dy };
        dragRaf.current = requestAnimationFrame(() => {
          const delta = pendingDrag.current;
          pendingDrag.current = null;
          if (!delta) return;
          const speed = 2.4 / (Math.min(bounds.width, bounds.height) * zoom);
          rotate(current => current + delta.dx * speed);
          pitch(current => clamp(current + delta.dy * speed, -Math.PI / 2, Math.PI / 2));
        });
      }
    }
    points.set(e.pointerId, next);
  }

  const release = (e: PointerEvent<HTMLDivElement>) => pointers.current.delete(e.pointerId);

  const nodes = flat ? buildMindMap(props.words, selected, bounds.width, bounds.height) : [];

  // Guard globe against accidentally passing hundreds/thousands of pins directly.
  const maxSafeGlobe = props.words.length > 24;
  const globeWords = useMemo(
    () => (maxSafeGlobe ? props.words.slice(0, 14) : props.words),
    [maxSafeGlobe, props.words],
  );
  const globeSelected = maxSafeGlobe ? (selected < 14 ? selected : 0) : selected;

  return (
    <div className={expanded ? styles.expanded : styles.field}>
      <div className={styles.bar}>
        <span>
          {flat
            ? (nodes.length > 1 ? 'แตะคำรอบนอกเพื่อเปลี่ยนคำหลัก' : 'ยังไม่มีคำร่วมรากในคลัง')
            : `ลากเพื่อหมุน · แตะคำเพื่อเปิด ${props.destination ?? 'Mind Map'}`}
        </span>
        <button type="button" onClick={() => expand(!expanded)} aria-pressed={expanded}>
          {expanded ? 'ย่อหน้าต่าง' : 'เต็มจอ'}
        </button>
      </div>

      <div
        ref={box}
        data-globe={!flat}
        className={`${styles.space} ${flat ? 'touch-pan-y' : 'touch-none cursor-grab active:cursor-grabbing'}`}
        onPointerDown={e => {
          if (!pointers.current.size) dragged.current = false;
          (e.target as Element).setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          {!flat &&
            stars.map((s, i) => (
              <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#ffd8e9" opacity={s.o} />
            ))}
          {nodes.slice(1).map(node => (
            <line key={node.index} x1={nodes[0].x} y1={nodes[0].y}
              x2={node.x} y2={node.y} stroke="#e9a5cc" strokeWidth="1.6" opacity=".65" />
          ))}
        </svg>

        {!flat && (
          <Sphere
            width={bounds.width}
            height={bounds.height}
            angle={angle}
            tilt={tilt}
            zoom={zoom}
            words={globeWords}
            selected={globeSelected}
            focus={(a, b) => {
              rotate(a);
              pitch(b);
            }}
            pick={(i, keyboard) => {
              if (keyboard || !dragged.current) {
                select(i);
                openMap();
                expand(false);
              }
            }}
          />
        )}

        {nodes.map(({index,x,y}) => (
          <button key={index} type="button" aria-label={props.words[index]} aria-pressed={index === selected}
            className={styles.mapNode} data-kind="word"
            style={{left:x, top:y}}
            onClick={e => {
              if (e.detail && dragged.current) return;
              select(index);
              expand(false);
            }}>
            {props.words[index]}
          </button>
        ))}
      </div>

      <div className={styles.legend}>
        {!flat ? (
          <span>
            หมุนลูกโลกเพื่อดูคำอีกด้าน · {props.words.length} คำ
            {maxSafeGlobe ? ' (แสดง 14 คำต่อรอบ)' : ''}
          </span>
        ) : (
          props.parts[selected]?.length ? props.parts[selected].map((part,i) => (
            <span key={i} style={{color: palette[part.kind]}}>
              {part.kind} · <b>{part.form}</b>
            </span>
          )) : <span>ยังไม่มีข้อมูลส่วนคำ</span>
        )}
      </div>
    </div>
  );
}
