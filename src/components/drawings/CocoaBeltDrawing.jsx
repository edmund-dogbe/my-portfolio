import { DISTRICTS, FARMS, KM_PER_UNIT } from './cocoaBeltGeometry';

const SCALE = 0.268;
const BAR = (40 / KM_PER_UNIT) * SCALE;

export default function CocoaBeltDrawing() {
  return (
    <div className="drawing">
      <svg viewBox="0 0 340 300" role="img"
        aria-label="Map of Western North, Ghana, showing its nine districts and the locations of 20 synthetic farm plots.">
        <g transform={`translate(12 16) scale(${SCALE})`}>
          {DISTRICTS.map((district) => <path key={district.name} className="district" d={district.d} />)}
        </g>
        {FARMS.map(([x, y]) => (
          <path key={`${x}-${y}`} className="farm" transform={`translate(${12 + x * SCALE} ${16 + y * SCALE})`} d="M0 -5.5L5.5 0L0 5.5L-5.5 0Z" />
        ))}
        <g fontSize="15">
          <path className="farm" transform="translate(222 45)" d="M0 -7L7 0L0 7L-7 0Z" />
          <text x="236" y="50">20 synthetic</text>
          <text x="236" y="68">farm plots</text>
        </g>
        <g fontSize="15">
          <path className="stop" style={{ strokeWidth: 2 }} d={`M196 238V244H${196 + BAR}V238`} />
          <text x="196" y="230">40 km</text>
          <text className="soft" x="196" y="268" fontSize="14.5">Boundaries:</text>
          <text className="soft" x="196" y="285" fontSize="14.5">OCHA / HDX</text>
        </g>
      </svg>
    </div>
  );
}
