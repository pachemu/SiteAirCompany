import type { RoomParams } from "../model/estimate";

export function RoomScene({ area, people, sunny }: RoomParams) {
  const width = 200 + ((area - 10) / 60) * 180;
  const left = (400 - width) / 2;

  return (
    <svg
      viewBox="0 0 400 240"
      role="img"
      aria-label={`Комната ${area} м², людей: ${people}, ${sunny ? "солнечная" : "теневая"} сторона`}
      className="h-auto w-full rounded-2xl bg-[#f8fafc]"
    >
      <rect x={left} y="20" width={width} height="200" rx="12" fill={sunny ? "#e0f2fe" : "#cbd5e1"} stroke="#bae6fd" strokeWidth="2" className="transition-all duration-500" />
      <rect x={left} y="190" width={width} height="30" fill="#94a3b8" className="transition-all duration-500" />

      {/* окно */}
      <g style={{ transform: `translateX(${left + width - 70}px)` }} className="transition-transform duration-500">
        <rect y="60" width="52" height="60" rx="4" fill={sunny ? "#7dd3fc" : "#475569"} stroke="#fff" strokeWidth="4" />
        {sunny && <circle cx="34" cy="78" r="10" fill="#fff" className="animate-pulse" />}
      </g>

      {/* кондиционер и воздух */}
      <g style={{ transform: `translateX(${left + 18}px)` }} className="transition-transform duration-500">
        <rect y="36" width="96" height="30" rx="9" fill="#fff" stroke="#0e7490" strokeWidth="2" />
        <rect x="10" y="57" width="76" height="3" rx="1.5" fill="#0e7490" />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${18 + i * 20} 72 q -10 20 4 40 t 2 44`}
            fill="none"
            stroke="#0891b2"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="10 14"
            style={{ animation: `breeze 1.2s linear ${i * 0.2}s infinite` }}
          />
        ))}
      </g>

      {Array.from({ length: people }, (_, i) => (
        <g key={i} transform={`translate(${left + 22 + i * ((width - 44) / 6)} 158)`} fill="#0c1527">
          <circle r="8" />
          <rect x="-9" y="10" width="18" height="30" rx="8" />
        </g>
      ))}
    </svg>
  );
}
