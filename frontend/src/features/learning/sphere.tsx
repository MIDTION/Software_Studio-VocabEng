import { useId, useMemo } from 'react';
import styles from './universe.module.css';

const rad = Math.PI / 180;
function unit(lon: number, lat: number) {
  const r = Math.cos(lat);
  return [r * Math.sin(lon), Math.sin(lat), r * Math.cos(lon)];
}

// Stylised land mask for the dotted globe, in degrees.
const land = [
  [-168,66,-147,71,-127,69,-110,73,-87,72,-65,60,-54,50,-78,41,-81,25,-89,30,-97,25,-83,10,-92,15,-112,24,-125,48,-136,57,-161,56],
  [-82,10,-65,12,-50,2,-35,-7,-43,-23,-57,-36,-68,-55,-75,-43,-70,-22,-81,-6],
  [-73,78,-40,84,-17,76,-43,60,-58,66],
  [-17,15,-8,35,12,37,34,30,43,12,51,11,42,-1,34,-23,19,-35,12,-17,9,3,-6,5],
  [-10,36,-9,44,5,48,-4,55,12,56,6,62,24,71,40,65,67,72,108,75,143,70,177,66,161,55,141,58,133,44,120,39,122,26,106,17,105,3,95,17,87,22,78,7,67,24,54,27,47,12,37,31,24,42,20,37,12,44,4,41],
  [112,-22,131,-12,139,-17,145,-11,154,-27,147,-39,131,-32,115,-35],
  [95,5,128,2,141,-8,112,-8],[129,32,145,46,141,35],[-9,51,0,58,2,52],[47,-13,51,-16,45,-26],
];
function contains(poly: number[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) {
    if ((poly[i + 1] > y) !== (poly[j + 1] > y) &&
      x < (poly[j] - poly[i]) * (y - poly[i + 1]) / (poly[j + 1] - poly[i + 1]) + poly[i]) {
      inside = !inside;
    }
  }
  return inside;
}

// Slightly coarser step keeps the dotted landmass crisp AND lightweight during drags.
const dots: number[][] = [];
for (let y = -56; y <= 82; y += 4.2) {
  for (let x = -178; x < 180; x += 4.2 / Math.cos(y * rad)) {
    if (land.some(poly => contains(poly, x, y))) dots.push(unit((x - 26) * rad, y * rad));
  }
}

export function position(i: number, count: number) {
  if (count <= 1) return [0, 0, 1];
  // Golden-angle distribution, with the first word facing the viewer.
  const [x, y, z] = unit(i * 2.39996323, Math.asin(1 - (2 * i + 1) / count));
  const top = 1 - 1 / count;
  const side = Math.sqrt(1 - top * top);
  return [x, y * side - z * top, y * top + z * side];
}

// Precompute static wireframe sample points once at module load.
const wireframeSamples = {
  meridians: Array.from({ length: 12 }, (_, m) => {
    const lon = m * 30 * rad;
    return Array.from({ length: 49 }, (_, k) => unit(lon, (k * 3.75 - 90) * rad));
  }),
  parallels: Array.from({ length: 7 }, (_, p) => {
    const lat = (p * 24 - 72) * rad;
    return Array.from({ length: 49 }, (_, k) => unit((k * 7.5 - 180) * rad, lat));
  }),
};

type Props = {
  width: number;
  height: number;
  angle: number;
  tilt: number;
  zoom: number;
  words: string[];
  selected: number;
  pick: (index: number, keyboard: boolean) => void;
  focus: (angle: number, tilt: number) => void;
};

export function Sphere({ width, height, angle, tilt, zoom, words, selected, pick, focus }: Props) {
  const id = useId();
  const safeCount = Math.max(1, words.length);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width * 0.40, height * 0.42) * zoom;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);

  const unitPositions = useMemo(
    () => words.map((_, i) => position(i, safeCount)),
    [words.length, safeCount],
  );

  function project([x, y, z]: number[]) {
    const depth = z * ca - x * sa;
    return {
      x: cx + radius * (x * ca + z * sa),
      y: cy - radius * (y * ct - depth * st),
      z: depth * ct + y * st,
    };
  }

  function traceSamples(samples: number[][]) {
    let path = '';
    let pen = false;
    for (let i = 0; i < samples.length; i++) {
      const p = project(samples[i]);
      if (p.z < -0.02) {
        pen = false;
        continue;
      }
      path += (pen ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
      pen = true;
    }
    return path;
  }

  const gridPath =
    wireframeSamples.meridians.map(traceSamples).join('') +
    wireframeSamples.parallels.map(traceSamples).join('');

  let landPath = '';
  for (let i = 0; i < dots.length; i++) {
    const p = project(dots[i]);
    if (p.z > 0.04) {
      landPath += 'M' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + 'h.01';
    }
  }

  // Always preserve exact projection coordinates for every pin so focus/center tests remain exact.
  const points = unitPositions.map(pos => project(pos));
  const selectedPoint = selected >= 0 && selected < points.length ? points[selected] : null;

  return (
    <>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <defs>
          <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="56%" stopColor="#f43f75" stopOpacity="0.22" />
            <stop offset="78%" stopColor="#a855f7" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#1d1026" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-body`} cx="32%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#b84a7c" />
            <stop offset="32%" stopColor="#6f2858" />
            <stop offset="74%" stopColor="#2c1330" />
            <stop offset="94%" stopColor="#4c1c45" />
            <stop offset="100%" stopColor="#a63c6e" />
          </radialGradient>
          <radialGradient id={`${id}-spec`} cx="28%" cy="22%" r="42%">
            <stop offset="0%" stopColor="#ffe4f0" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#ffe4f0" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff9ec4" stopOpacity="0" />
            <stop offset="35%" stopColor="#ffbfd8" stopOpacity="0.35" />
            <stop offset="70%" stopColor="#ffe4a3" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#ff9ec4" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Atmospheric glow behind globe */}
        <circle cx={cx} cy={cy} r={radius * 1.32} fill={`url(#${id}-halo)`} />

        {/* Subtle tilted orbital ring */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={radius * 1.18}
          ry={radius * 0.24}
          transform={`rotate(-14 ${cx} ${cy})`}
          fill="none"
          stroke={`url(#${id}-ring)`}
          strokeWidth="1.2"
        />

        {/* Core globe body */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill={`url(#${id}-body)`}
          stroke="#ff9ec2"
          strokeOpacity="0.55"
          strokeWidth="1.35"
        />

        {/* Merged latitude/longitude wireframe */}
        <path d={gridPath} fill="none" stroke="#ffd2e6" strokeOpacity="0.16" strokeWidth="0.8" />

        {/* Dotted continents */}
        <path
          d={landPath}
          strokeLinecap="round"
          stroke="#ffc4d6"
          opacity="0.58"
          strokeWidth={Math.max(2, radius * 0.025)}
        />

        {/* Soft specular sheen */}
        <circle cx={cx} cy={cy} r={radius} fill={`url(#${id}-spec)`} />

        {/* Inner rim shadow highlight */}
        <circle
          cx={cx}
          cy={cy}
          r={radius - 1}
          fill="none"
          stroke="#ffdceb"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />

        {/* Glowing anchor dots on visible front hemisphere */}
        {points.map((p, i) => {
          if (p.z <= 0.02) return null;
          const isSelected = selected === i;
          return (
            <g key={i}>
              {isSelected && (
                <circle cx={p.x} cy={p.y} r="9" fill="#ffd984" opacity="0.28" />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isSelected ? 4.2 : 3}
                fill={isSelected ? '#ffe082' : '#ff99bd'}
                opacity={Math.min(1, 0.35 + p.z * 0.7)}
              />
            </g>
          );
        })}

        {/* Active focus reticle */}
        {selectedPoint && selectedPoint.z > 0.12 && (
          <circle
            cx={selectedPoint.x}
            cy={selectedPoint.y}
            r="14"
            fill="none"
            stroke="#ffe082"
            strokeOpacity="0.4"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}
      </svg>

      {points.map(({ x, y, z }, i) => {
        const isSelected = selected === i;
        const word = words[i];
        const size = Math.min(width * 0.38, Math.max(66, word.length * 8.2 + 24));
        const clampedX = Math.max(size / 2 + 4, Math.min(width - size / 2 - 4, x));
        const scale = isSelected ? Math.max(1.02, 0.85 + 0.22 * z) : 0.74 + 0.26 * Math.max(0, z);
        const visibleOpacity = isSelected && z > -0.15
          ? 1
          : z <= 0.06
            ? 0
            : Math.min(1, (z - 0.06) * 2.2);

        return (
          <button
            key={`${word}-${i}`}
            type="button"
            aria-pressed={isSelected}
            className={styles.pin}
            style={{
              left: clampedX,
              top: y,
              width: size,
              opacity: visibleOpacity,
              pointerEvents: z > 0.08 || isSelected ? 'auto' : 'none',
              transform: `translate(-50%,-50%) scale(${scale.toFixed(3)})`,
              zIndex: isSelected ? 40 : Math.round(10 + z * 12),
            }}
            onFocus={e => {
              if (z < 0.35 && e.currentTarget.matches(':focus-visible')) {
                const [a, b, c] = unitPositions[i];
                focus(-Math.atan2(a, c), Math.asin(b));
              }
            }}
            onClick={e => pick(i, e.detail === 0)}
          >
            {word}
          </button>
        );
      })}
    </>
  );
}
