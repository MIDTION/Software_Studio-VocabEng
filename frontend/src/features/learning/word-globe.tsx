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

type MapNode = {
  id: string;
  form: string;
  sublabel?: string;
  kind: Part['kind'] | 'word';
  x: number;
  y: number;
  wordIds: number[];
  isFocus?: boolean;
};

type MapLink = {
  from: MapNode;
  to: MapNode;
  kind: Part['kind'] | 'word';
  active: boolean;
  d: string;
};

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

const palette = {
  prefix: '#c4b5fd',
  root: '#ff80a6',
  suffix: '#fcd34d',
  word: '#7dd3c8',
} as const;

const MAX_MAP_WORDS = 12;

// Clean deterministic hub-and-spoke Mind Map with ZERO O(N^2) freezes and ZERO overlapping bubbles.
function buildMindMap(
  words: string[],
  parts: Part[][],
  selected: number,
  width: number,
  height: number,
) {
  const safeSelected = selected >= 0 && selected < words.length ? selected : 0;
  const count = words.length;
  if (!count) return { nodes: [] as MapNode[], links: [] as MapLink[], hiddenCount: 0 };

  // Limit displayed word nodes to keep the diagram legible and instant.
  const indices: number[] = [];
  if (count <= MAX_MAP_WORDS) {
    for (let i = 0; i < count; i++) indices.push(i);
  } else {
    indices.push(safeSelected);
    for (let i = 0; i < count && indices.length < MAX_MAP_WORDS; i++) {
      if (i !== safeSelected) indices.push(i);
    }
  }
  const hiddenCount = Math.max(0, count - indices.length);

  const cx = width / 2;
  const cy = height / 2;
  const isCompact = width < 520;

  // Center node: focus word's primary root if shared across multiple words, otherwise focus word itself.
  const focusParts = parts[safeSelected] ?? [];
  const primaryRoot = focusParts.find(p => p.kind === 'root');

  const uniqueParts = new Map<string, { form: string; kind: Part['kind']; wordIds: number[] }>();
  for (const idx of indices) {
    for (const part of parts[idx] ?? []) {
      const key = `${part.kind}:${part.form}`;
      const existing = uniqueParts.get(key);
      if (existing) {
        if (!existing.wordIds.includes(idx)) existing.wordIds.push(idx);
      } else {
        uniqueParts.set(key, { form: part.form, kind: part.kind, wordIds: [idx] });
      }
    }
  }

  // Group morphemes cleanly: roots in inner hub ring, prefixes/suffixes alongside focus word.
  const rootEntries = [...uniqueParts.values()].filter(p => p.kind === 'root');
  const affixEntries = [...uniqueParts.values()].filter(p => p.kind !== 'root');

  const nodes: MapNode[] = [];
  const nodeByPartKey = new Map<string, MapNode>();
  const wordNodes = new Map<number, MapNode>();

  const hasSharedRootHub = !!primaryRoot && rootEntries.length > 0 && indices.length > 1;
  let hubNode: MapNode | null = null;

  if (hasSharedRootHub && primaryRoot) {
    const key = `root:${primaryRoot.form}`;
    const entry = uniqueParts.get(key)!;
    hubNode = {
      id: `hub-${key}`,
      form: primaryRoot.form,
      sublabel: 'ROOT',
      kind: 'root',
      x: cx,
      y: cy,
      wordIds: entry.wordIds,
      isFocus: true,
    };
    nodes.push(hubNode);
    nodeByPartKey.set(key, hubNode);
  }

  // Place word pills around a spacious horizontal ellipse so text NEVER stacks on top of neighbors.
  const rx = isCompact ? width * 0.34 : width * 0.37;
  const ry = isCompact ? height * 0.36 : height * 0.36;
  const padX = isCompact ? 54 : 68;
  const padY = 30;

  indices.forEach((wordIndex, slot) => {
    // Keep selected word prominent at bottom-center or top-right cleanly when only 1–2 words exist.
    const angle =
      indices.length === 1
        ? -Math.PI / 2
        : indices.length === 2
          ? slot === 0 ? Math.PI : 0
          : -Math.PI / 2 + (slot * Math.PI * 2) / indices.length;

    const wx = indices.length === 1 ? cx : clamp(cx + Math.cos(angle) * rx, padX, width - padX);
    const wy =
      indices.length === 1
        ? clamp(cy - ry * 0.35, padY, height - padY)
        : clamp(cy + Math.sin(angle) * ry, padY, height - padY);

    const wNode: MapNode = {
      id: `word-${wordIndex}`,
      form: words[wordIndex],
      kind: 'word',
      x: wx,
      y: wy,
      wordIds: [wordIndex],
      isFocus: wordIndex === safeSelected,
    };
    nodes.push(wNode);
    wordNodes.set(wordIndex, wNode);
  });

  // Secondary roots & affixes placed on an inner neat ring so links flow cleanly center -> morpheme -> word.
  const secondaryMorphemes = [
    ...rootEntries.filter(r => !(hasSharedRootHub && primaryRoot && r.form === primaryRoot.form)),
    ...affixEntries,
  ].slice(0, isCompact ? 6 : 8);

  const innerRx = isCompact ? width * 0.19 : width * 0.18;
  const innerRy = isCompact ? height * 0.20 : height * 0.19;

  secondaryMorphemes.forEach((m, idx) => {
    const key = `${m.kind}:${m.form}`;
    if (nodeByPartKey.has(key)) return;
    const total = secondaryMorphemes.length;
    const a = total === 1
      ? Math.PI / 2
      : (idx * Math.PI * 2) / total - Math.PI / 4;
    const mx = clamp(cx + Math.cos(a) * innerRx, 48, width - 48);
    const my = clamp(
      indices.length === 1 ? cy + Math.max(54, height * 0.18) : cy + Math.sin(a) * innerRy,
      40,
      height - 36,
    );
    const mNode: MapNode = {
      id: `morph-${key}`,
      form: m.form,
      sublabel: m.kind.toUpperCase(),
      kind: m.kind,
      x: mx,
      y: my,
      wordIds: m.wordIds,
    };
    nodes.push(mNode);
    nodeByPartKey.set(key, mNode);
  });

  // Build smooth curved cubic Bézier links.
  const links: MapLink[] = [];
  const curve = (a: MapNode, b: MapNode) => {
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const c1x = a.x + dx * 0.35 - dy * 0.06;
    const c1y = a.y + dy * 0.35 + dx * 0.06;
    const c2x = midX + (b.x - midX) * 0.55;
    const c2y = midY + (b.y - midY) * 0.55;
    return `M${a.x.toFixed(1)},${a.y.toFixed(1)} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
  };

  for (const idx of indices) {
    const wNode = wordNodes.get(idx);
    if (!wNode) continue;
    const isWordActive = idx === safeSelected;
    const wParts = parts[idx] ?? [];
    let connected = false;

    for (const part of wParts) {
      const mNode = nodeByPartKey.get(`${part.kind}:${part.form}`);
      if (!mNode) continue;
      connected = true;
      links.push({
        from: mNode,
        to: wNode,
        kind: part.kind,
        active: isWordActive,
        d: curve(mNode, wNode),
      });
    }

    if (!connected && hubNode) {
      links.push({
        from: hubNode,
        to: wNode,
        kind: 'root',
        active: isWordActive,
        d: curve(hubNode, wNode),
      });
    }
  }

  return { nodes, links, hiddenCount };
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
      if (!e.deltaY) return;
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
    };
  }, [zoom, scale]);

  function move(e: PointerEvent<HTMLDivElement>) {
    const points = pointers.current;
    const prev = points.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    const other = [...points.values()].find(p => p !== prev);
    if (!other && !dragged.current && Math.hypot(next.x - prev.x, next.y - prev.y) < 5) return;
    dragged.current = true;

    if (other) {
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

  const mapData = useMemo(
    () =>
      flat
        ? buildMindMap(props.words, props.parts, selected, bounds.width, bounds.height)
        : { nodes: [], links: [], hiddenCount: 0 },
    [flat, props.words, props.parts, selected, bounds.width, bounds.height],
  );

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
            ? `แตะคำหรือรากเพื่อดูความเชื่อมโยง${mapData.hiddenCount ? ` · แสดง ${MAX_MAP_WORDS}/${props.words.length} คำ` : ''}`
            : `ลากเพื่อหมุน · แตะคำเพื่อเปิด ${props.destination ?? 'Mind Map'}`}
        </span>
        <button type="button" onClick={() => expand(!expanded)} aria-pressed={expanded}>
          {expanded ? 'ย่อหน้าต่าง' : 'เต็มจอ'}
        </button>
      </div>

      <div
        ref={box}
        data-globe={!flat}
        data-dense={mapData.nodes.length > 14}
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
          {flat && (
            <>
              <defs>
                <filter id="mindmap-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Concentric subtle radar guides */}
              <circle
                cx={bounds.width / 2}
                cy={bounds.height / 2}
                r={Math.min(bounds.width, bounds.height) * 0.21}
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.06"
                strokeDasharray="4 6"
              />
              <circle
                cx={bounds.width / 2}
                cy={bounds.height / 2}
                r={Math.min(bounds.width, bounds.height) * 0.39}
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.05"
              />
              {mapData.links.map((link, i) => (
                <path
                  key={i}
                  d={link.d}
                  fill="none"
                  stroke={palette[link.kind]}
                  strokeWidth={link.active ? 2.8 : 1.5}
                  strokeLinecap="round"
                  opacity={link.active ? 0.95 : 0.36}
                  filter={link.active ? 'url(#mindmap-glow)' : undefined}
                />
              ))}
            </>
          )}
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

        {flat &&
          mapData.nodes.map(node => {
            const active = node.wordIds.includes(selected);
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={active}
                aria-label={node.kind === 'word' ? node.form : `${node.kind} ${node.form}`}
                className={styles.mapNode}
                data-kind={node.kind}
                data-hub={node.isFocus && node.kind === 'root' ? 'true' : undefined}
                style={{
                  left: node.x,
                  top: node.y,
                  borderColor: palette[node.kind],
                  color: palette[node.kind],
                  zIndex: active ? 30 : node.kind === 'word' ? 18 : 22,
                }}
                onClick={e => {
                  if (e.detail && dragged.current) return;
                  select(
                    active && node.wordIds.length > 1
                      ? node.wordIds[(node.wordIds.indexOf(selected) + 1) % node.wordIds.length]
                      : node.wordIds[0],
                  );
                  expand(false);
                }}
              >
                {node.sublabel && <small>{node.sublabel}</small>}
                <span>{node.form}</span>
              </button>
            );
          })}
      </div>

      <div className={styles.legend}>
        {!flat ? (
          <span>
            หมุนลูกโลกเพื่อดูคำอีกด้าน · {props.words.length} คำ
            {maxSafeGlobe ? ' (แสดง 14 คำต่อรอบ)' : ''}
          </span>
        ) : (
          (['prefix', 'root', 'suffix', 'word'] as const).map(k => (
            <span key={k} style={{ color: palette[k] }}>
              ● {k[0].toUpperCase() + k.slice(1)}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
