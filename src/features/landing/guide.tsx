/** The walking guide: an original little robot. Its limbs swing while the page is walking it. */
export function Guide() {
  return (
    <svg viewBox="0 0 120 170" className="guide h-full w-auto overflow-visible" aria-hidden>
      <ellipse cx="60" cy="166" rx="36" ry="5" fill="black" opacity="0.25" />
      <g className="guide-body">
        {/* Far arm and leg sit behind the body. */}
        <g className="limb limb-b" style={{ transformOrigin: "46px 82px" }}>
          <rect x="40" y="78" width="12" height="42" rx="6" fill="#5b2a6e" />
        </g>
        <g className="limb limb-a" style={{ transformOrigin: "50px 118px" }}>
          <rect x="44" y="114" width="13" height="44" rx="6" fill="#5b2a6e" />
          <rect x="42" y="152" width="24" height="12" rx="6" fill="#b98a2e" />
        </g>
        <g className="limb limb-b" style={{ transformOrigin: "70px 118px" }}>
          <rect x="63" y="114" width="13" height="44" rx="6" fill="#8a3fa6" />
          <rect x="61" y="152" width="24" height="12" rx="6" fill="#f2c45a" />
        </g>
        {/* Scarf tail, trailing behind. */}
        <path className="wave" d="M40 72 8 80l6 8-10 8 38-12Z" fill="#c0392b" />
        <rect x="32" y="70" width="56" height="56" rx="20" fill="#9b4bb8" />
        <path d="M60 85l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#ffd76a" />
        <rect x="34" y="66" width="52" height="12" rx="6" fill="#c0392b" />
        {/* Head, facing the way it walks. */}
        <rect x="24" y="14" width="76" height="56" rx="24" fill="#f4eefb" stroke="#9b4bb8" strokeWidth="4" />
        <rect x="45" y="27" width="50" height="30" rx="14" fill="#1d1530" />
        <g className="blink" fill="#7fe7ff">
          <circle cx="63" cy="41" r="5" />
          <circle cx="81" cy="41" r="5" />
        </g>
        <path d="M62 14V4" stroke="#9b4bb8" strokeWidth="4" />
        <circle className="twinkle" cx="62" cy="3" r="6" fill="#ffd76a" />
        <g className="limb limb-a" style={{ transformOrigin: "74px 82px" }}>
          <rect x="68" y="78" width="12" height="42" rx="6" fill="#b96bd4" />
          <circle cx="74" cy="120" r="7" fill="#f4eefb" />
        </g>
      </g>
    </svg>
  );
}
