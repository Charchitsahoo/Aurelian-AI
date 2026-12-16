// One drawing for each stop, standing on the bottom edge of its box.

const box = "h-full w-auto overflow-visible";

function Castle() {
  return (
    <svg viewBox="0 0 320 260" className={box} aria-hidden>
      <path fill="var(--rock)" d="M0 260l30-50 18-8 16-54 26-20 14-30h120l40 24 14 52 26 22 16 64Z" />
      <path fill="black" opacity="0.15" d="M110 98l16 70-30 40 14 52H80l8-60-22-30 24-30Zm110 0 26 60-18 40 24 62h-36l-4-80 16-30Z" />
      <path fill="var(--stone)" d="M70 130V72h10v10h10V72h12v10h10V72h10v20h26V56l24-26 24 26v36h20V70h10v10h10V70h10v10h10V70h10v60l-20 10-34-6-30 12-40-10-34 8Z" />
      <path stroke="var(--stone)" strokeWidth="3" d="M172 32V4" />
      <path className="wave" fill="var(--primary)" d="M173 5h30l-6 9 6 9h-30Z" />
      <g fill="var(--window)">
        {[84, 108, 156, 170, 184, 232, 256].map((x) => (
          <rect key={x} x={x} y="100" width="7" height="13" rx="3.5" />
        ))}
      </g>
    </svg>
  );
}

function CaltonHill() {
  return (
    <svg viewBox="0 0 320 260" className={box} aria-hidden>
      <path fill="var(--rock)" d="M0 260c40-70 90-100 170-100s120 40 150 100Z" />
      <g fill="var(--stone)">
        {/* Nelson Monument. */}
        <path d="M66 190h46l-7-30h-5l-4-110H82l-4 110h-5ZM74 50h30V38H74ZM87 4h4v34h-4Z" />
        {/* National Monument. */}
        <path d="M140 76h160v16H140zM134 160h172v12H134z" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={146 + i * 24} y="92" width="11" height="68" />
        ))}
      </g>
    </svg>
  );
}

const fronts = [
  { colour: "#d96b7f", height: 176 },
  { colour: "#e8a33d", height: 196 },
  { colour: "#3fa7a0", height: 184 },
  { colour: "#5b7fd1", height: 208 },
  { colour: "#9b4bb8", height: 188 },
];

function VictoriaStreet() {
  return (
    <svg viewBox="0 0 320 260" className={box} aria-hidden>
      {fronts.map(({ colour, height }, i) => {
        const x = 10 + i * 61;
        const top = 260 - height;
        return (
          <g key={colour}>
            <path fill="var(--town)" d={`M${x} 190V${top + 24}l29-24 29 24v${166 - top}Z`} />
            <rect x={x} y="186" width="58" height="74" fill={colour} />
            <rect x={x - 2} y="180" width="62" height="10" rx="3" fill="var(--stone)" />
            <rect x={x + 8} y="212" width="18" height="48" rx="9" fill="var(--ground)" />
            <rect x={x + 32} y="212" width="18" height="24" rx="3" fill="var(--window)" />
            <g fill="var(--window)">
              <rect x={x + 12} y={top + 36} width="10" height="16" rx="2" />
              <rect x={x + 36} y={top + 36} width="10" height="16" rx="2" />
              <rect x={x + 12} y={top + 66} width="10" height="16" rx="2" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

function ScottMonument() {
  return (
    <svg viewBox="0 0 320 260" className={box} aria-hidden>
      <path fill="var(--stone)" d="M148 260V110l8-8V66l6-6 0-20 6-40 6 40v20l6 6v36l8 8v150h-12v-60c0-22-16-22-16 0v60ZM104 260V150l16-70 16 70v110Zm96 0V150l16-70 16 70v110Z" />
      <path stroke="var(--stone)" strokeWidth="6" fill="none" d="M128 160l24-30m40 30-24-30" />
      <path className="twinkle" fill="var(--window)" d="M250 30l8 22 22 8-22 8-8 22-8-22-22-8 22-8Z" />
      <g fill="var(--ground)">
        <circle cx="60" cy="232" r="32" />
        <circle cx="274" cy="236" r="28" />
        <path d="M56 232h8v28h-8zM270 236h8v24h-8z" />
      </g>
    </svg>
  );
}

export const landmarks = [Castle, CaltonHill, VictoriaStreet, ScottMonument];
