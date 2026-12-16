"use client";

import { useEffect, useRef } from "react";

// An original drawing of Edinburgh: Arthur's Seat, the castle on its rock, the Old Town,
// the Scott Monument, a clock tower and Calton Hill. Layers move at different speeds.

const stars = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 263) % 1440,
  y: (i * 97) % 230,
  r: 0.8 + (i % 3) * 0.5,
}));

const tenements = [
  [250, 396, 46], [296, 378, 40], [336, 404, 52], [640, 390, 44], [684, 368, 36],
  [800, 398, 52], [852, 372, 42], [894, 406, 58], [952, 386, 40], [992, 410, 54],
] as const;

const windows = tenements.flatMap(([x, y, w], house) =>
  [0, 1, 2].flatMap((row) =>
    [0, 1].map((column) => ({
      x: x + 9 + column * (w - 24),
      y: y + 16 + row * 22,
      lit: (house + row * 2 + column) % 3 !== 0,
    })),
  ),
);

export function Skyline() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      ref.current?.style.setProperty("--scroll", String(Math.min(window.scrollY, 900)));
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Far layers lag behind the page more than near ones.
  const layer = (speed: number) => ({ translate: `0 calc(var(--scroll, 0) * ${speed}px)` });

  return (
    <svg
      ref={ref}
      viewBox="0 0 1440 520"
      preserveAspectRatio="xMidYMax slice"
      className="block h-[22rem] w-full sm:-mt-16 sm:h-[30rem]"
      role="img"
      aria-label="Drawing of the Edinburgh skyline with the castle"
    >
      <g style={layer(0.3)}>
        <g className="hidden fill-white dark:block">
          {stars.map((star, i) => (
            <circle key={i} cx={star.x} cy={star.y} r={star.r} className="twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }} />
          ))}
        </g>
        <circle cx="900" cy="140" r="70" fill="var(--sun)" opacity="0.25" />
        <circle cx="900" cy="140" r="40" fill="var(--sun)" />
      </g>

      <g className="drift" fill="white" opacity="0.35">
        <path d="M180 120c10-30 60-34 74-8 22-16 58-4 56 18H170c-6-4 0-10 10-10Z" />
        <path d="M1090 160c8-24 48-28 60-7 18-13 47-3 45 15h-113c-5-3 0-8 8-8Z" />
      </g>

      <path style={layer(0.22)} fill="var(--hill)" d="M0 420c90-30 150-20 230-60s120-20 200 10c120 40 250 40 400 0 110-30 190-60 260-130 30-28 62-20 90 8 40 42 90 40 130 70 40 26 90 36 130 40v200H0Z" />

      {/* Castle Rock and the castle. */}
      <g style={layer(0.12)}>
        <path fill="var(--rock)" d="M300 520l34-62 18-8 14-52 24-18 8-44 26-20 20 6 30-18 70 4 50-8 40 14 34 2 22 34 20 8 12 46 30 26 16 46 38 44Z" />
        {/* Light and shadow on the cliff faces. */}
        <path fill="white" opacity="0.09" d="M366 398l24-18 8-44 26-20-8 56 18 30-30 40-6 78h-34l14-62-26-8Zm132-64 36 46-10 60 30 80h-44l-22-84 20-40Zm130-6 34 2 22 34-18 40 24 62-40-30-6-56Z" />
        <path fill="black" opacity="0.16" d="M444 320l18 60-24 44 14 96h-30l8-78-26-40 24-40Zm130-6 26 70-14 40 30 96h-40l-6-90 16-38-30-50Zm108 50 20 8 12 46 30 26-44-10-6-40Z" />
        <g fill="var(--stone)">
          <path d="M430 330v-50h10v-9h10v9h12v-9h10v9h12v-30h38v-34l20-22 20 22v26h28v-14h9v9h9v-9h9v9h9v-9h9v40h22v-9h10v9h10v-9h10v60l-14 16-30-6-26 14-34-8-40 12-36-12-34 6-26-8Z" />
          <path d="M492 240h38v60h-38zM604 236h28v40h-28z" />
          <path d="M488 242l23-22 23 22Zm112-4 18-20 18 20Z" />
          <rect x="561" y="150" width="3" height="46" />
        </g>
        <path className="wave" fill="var(--primary)" d="M564 151h30l-6 9 6 9h-30Z" />
        <g fill="var(--window)">
          {[455, 480, 508, 548, 570, 592, 640, 660].map((x) => (
            <rect key={x} x={x} y="290" width="6" height="11" rx="3" />
          ))}
        </g>
      </g>

      {/* Old Town, Scott Monument, clock tower and Calton Hill. */}
      <g style={layer(0.05)}>
        <path fill="var(--stone)" d="M1070 520c30-80 70-112 150-118s140 30 220 40v78Z" />
        <g fill="var(--town)">
          {/* National Monument columns. */}
          <path d="M1190 344h132v12h-132zM1186 398h140v10h-140z" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={1196 + i * 19} y="356" width="8" height="42" />
          ))}
          {/* Nelson Monument. */}
          <path d="M1102 410h36l-5-28h-4l-3-92h-12l-3 92h-4ZM1108 290h24v-10h-24zM1118 258h4v22h-4z" />
          {/* Scott Monument. */}
          <path d="M748 520V360l8-8v-44l8-6v-52l6-66 6 66v52l8 6v44l8 8v160ZM730 520V400l9-46 9 46v120Zm62 0V400l9-46 9 46v120Z" />
          {/* Clock tower. */}
          <path d="M1032 520V330h6v-18h8v-14c0-10 8-16 16-16s16 6 16 16v14h8v18h6v190Z" />
          {tenements.map(([x, y, w]) => (
            <path key={x} d={`M${x} 520V${y}l${w / 2}-22 ${w / 2} 22V520ZM${x + w - 12} ${y - 14}h7v12h-7Z`} />
          ))}
          <path d="M370 520V430h280v90ZM1060 520v-96h60v96Z" />
        </g>
        <circle cx="1062" cy="344" r="12" fill="var(--window)" />
        <path stroke="var(--town)" strokeWidth="2" fill="none" d="M1062 336v8l6 3" />
        <g fill="var(--window)">
          {windows.filter((w) => w.lit).map((w) => (
            <rect key={`${w.x}-${w.y}`} x={w.x} y={w.y} width="6" height="10" rx="1" />
          ))}
        </g>
      </g>

      <path fill="var(--ground)" d="M0 480c160-34 300-6 440 4s260-30 420-22 280 30 580 6v52H0Z" />
      <g fill="var(--ground)">
        {[40, 80, 130, 180, 1180, 1250, 1330, 1390].map((x, i) => (
          <path key={x} d={`M${x} ${490 - (i % 3) * 6}c-28 0-30-34-12-40-6-22 30-32 34-6 22 2 22 46-22 46Z`} />
        ))}
      </g>
    </svg>
  );
}
