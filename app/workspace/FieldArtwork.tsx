// Decorative line studies used only when the published article has no first image.
// The patterns contain no vault values, measurements or private-project counts.
const layers = Array.from({ length: 46 }, (_, i) => i);

export default function FieldArtwork({ title }: { title: string }) {
  const folds = title.toLowerCase() === 'malsight';
  return (
    <svg className="field-artwork" data-pattern={folds ? 'folds' : 'waves'} viewBox="0 0 480 220"
      preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none">
      <g stroke="currentColor" strokeWidth=".85">
        {layers.map(i => {
          const t = i / (layers.length - 1);
          const point = (x: number, y: number) => Math.round(x + (y - x) * t);
          const d = folds
            ? `M${point(-42, 84)} ${point(112, 247)} L${point(106, 194)} ${point(-44, 153)} L${point(375, 137)} ${point(155, 84)} L${point(239, 401)} ${point(67, 242)} L${point(339, 441)} ${point(130, -40)} L530 ${point(202, 74)}`
            : `M-20 ${point(158, 35)} C104 ${point(230, -10)} 155 ${point(-102, 260)} ${point(260, 275)} ${point(84, 147)} S418 ${point(22, 52)} 515 ${point(42, 202)}`;
          return <path key={i} d={d} strokeOpacity={.24 + .66 * Math.sin(Math.PI * (.95 * t + .025))} />;
        })}
      </g>
    </svg>
  );
}
